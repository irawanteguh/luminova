<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;

final class RoboRules
{
    private static function check(bool $ok): void
    {
        if (!$ok) {
            throw new DomainException('program', 422);
        }
    }

    public static function generate(array $palette, int $number, int $index, int $seed): array
    {
        $levels = json_decode(file_get_contents(ROOTPATH.'../config/robo-rules.json'), true, flags: JSON_THROW_ON_ERROR);
        $level = $levels[$index];
        self::validate($level);
        return ['arena'=>$level,'options'=>[]];
    }

    public static function validate(array $level): void
    {
        foreach (['grid','allowed','links'] as $key) {
            self::check(is_array($level[$key] ?? null) && array_is_list($level[$key]));
        }
        foreach (['name','tip','instruction'] as $key) {
            foreach (['id','en'] as $lang) {
                self::check(is_string($level[$key][$lang] ?? null) && trim($level[$key][$lang]) !== '');
            }
        }
        self::check(isset($level['maxMoves'],$level['maxBlocks']) && count($level['grid']) === 10 && is_int($level['maxMoves']) && $level['maxMoves'] > 0
            && $level['maxMoves'] <= 512 && is_int($level['maxBlocks']) && $level['maxBlocks'] >= 1
            && $level['maxBlocks'] <= 64 && !empty($level['allowed']));
        foreach ($level['grid'] as $line) {
            self::check(is_string($line) && preg_match('/^[.RX*CHSDBOG]{10}$/D', $line) === 1);
        }
        foreach ($level['allowed'] as $op) {
            self::check(is_string($op) && preg_match('/^(REPEAT|[MRLPA]|[BOGCS]:[MRLPA])$/D', $op) === 1);
        }
        $grid = implode($level['grid']);
        self::check(substr_count($grid,'R') === 1 && substr_count($grid,'*') === 1);
        foreach (['button'=>'S','gate'=>'D'] as $field=>$symbol) {
            $cells = array_column($level['links'],$field);
            self::check(count($level['links']) === count(array_unique($cells)) && count($cells) === substr_count($grid,$symbol));
            foreach ($cells as $cell) {
                self::check(is_int($cell) && $cell >= 0 && ($grid[$cell] ?? '') === $symbol);
            }
        }
        $ids = array_column($level['links'],'id');
        self::check(count(array_unique($ids)) === count($level['links']));
        foreach ($ids as $id) {
            self::check(is_int($id) && $id > 0);
        }
    }

    private static function parse(array $level, mixed $program): array
    {
        self::check(is_array($program) && array_is_list($program) && count($program) > 0 && count($program) <= 128);
        $stack = $ends = [];
        $depth = $blocks = 0;
        $condition = '';
        foreach ($program as $i=>$op) {
            self::check(is_string($op));
            if ($op === 'end') {
                self::check((bool) $stack);
                [$start,$depth,$condition] = array_pop($stack);
                self::check($i > $start+1);
                $ends[$start] = $i;
                continue;
            }
            self::check(++$blocks <= min(64,$level['maxBlocks']));
            $allows = static fn(string $key): bool => in_array($key,$level['allowed'],true);
            if (preg_match('/^x([1-9]|1[0-2])$/D',$op)) {
                self::check($allows('REPEAT') && $depth < 2);
                $stack[] = [$i,$depth++,$condition];
            } elseif (preg_match('/^[BOGCS]$/D',$op)) {
                self::check((bool) array_filter($level['allowed'],static fn($item)=>str_starts_with($item,$op.':')));
                $stack[] = [$i,$depth,$condition];
                $condition = $op;
            } else {
                self::check(preg_match('/^[MRLPA]$/D',$op) === 1 && ($allows($op) || $allows($condition.':'.$op)));
            }
        }
        self::check(!$stack);
        return $ends;
    }

    public static function run(array $level, mixed $program): array
    {
        $ends = self::parse($level,$program);
        $grid = implode($level['grid']);
        $pos = strpos($grid,'R');
        $grid[$pos] = '.';
        $links = array_column($level['links'],'gate','button');
        $dir = $moves = $ticks = 0;
        $reason = 'short';
        $loops = [];
        for ($i=0; $i<count($program); $i++) {
            $op = $program[$i];
            if ($op === 'end') {
                if (isset($loops[$i]) && --$loops[$i][0] > 0) {
                    $i = $loops[$i][1];
                } else {
                    unset($loops[$i]);
                }
                continue;
            }
            if (++$ticks > 512) {
                $reason = 'limit';
                break;
            }
            $delta = [1,10,-1,-10][$dir];
            $at = static fn(int $n)=>($pos%10 + [1,0,-1,0][$dir]*$n < 0 || $pos%10 + [1,0,-1,0][$dir]*$n > 9
                || $pos+$n*$delta < 0) ? '!' : ($grid[$pos+$n*$delta] ?? '!');
            if ($op[0] === 'x') {
                $loops[$ends[$i]] = [(int) substr($op,1),$i];
            } elseif (isset($ends[$i])) {
                if (!($op === 'C' ? $at(1) === 'C' : strtoupper($grid[$pos]) === $op)) {
                    $i = $ends[$i];
                }
            } elseif ($grid[$pos] === '*') {
                $reason = $op === 'M' && $at(1) === '!' ? 'edge' : 'win';
                break;
            } elseif ($moves >= $level['maxMoves']) {
                $reason = 'moves';
                break;
            } else {
                $moves++;
                if ($op === 'R' || $op === 'L') {
                    $dir = ($dir+($op === 'R' ? 1 : 3))%4;
                } elseif ($op === 'A') {
                    if (!isset($links[$pos])) {
                        $reason = 'button';
                        break;
                    }
                    $grid[$pos] = 's';
                    $grid[$links[$pos]] = 'd';
                } elseif ($grid[$pos] === 'S') {
                    $reason = 'short';
                    break;
                } elseif ($op === 'P') {
                    if ($at(1) !== 'C' || !in_array($at(2),['.','H'],true)) {
                        $reason = 'push';
                        break;
                    }
                    $grid[$pos+2*$delta] = $at(2) === 'H' ? '=' : 'C';
                    $pos += $delta;
                    $grid[$pos] = '.';
                } elseif (str_contains('!XCDH',$at(1))) {
                    $reason = match ($at(1)) { '!'=>'edge','H'=>'hole',default=>'blocked' };
                    break;
                } else {
                    $pos += $delta;
                }
                // $at uses the pre-move position. Defer a boundary win until the next action.
                if ($grid[$pos] === '*' && $at(2) !== '!') {
                    $reason = 'win';
                    break;
                }
            }
        }
        if ($reason === 'short' && $grid[$pos] === '*') {
            $reason = 'win';
        }
        return compact('pos','dir','grid','moves','reason');
    }

    public static function evaluate(array $challenge, mixed $answer): bool
    {
        self::check(is_array($answer) && array_keys($answer) === ['program']);
        return self::run($challenge['arena'],$answer['program'])['reason'] === 'win';
    }
}
