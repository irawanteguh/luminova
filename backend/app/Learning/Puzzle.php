<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;
use Random\Engine\Mt19937;
use Random\Randomizer;

final class Puzzle
{
    private const SHAPES = ['circle','triangle','square'];
    private const MOVES = ['right','up','down','left'];

    public static function generate(array $palette, int|string $parameter, int $level, int $seed): array
    {
        $kind = $palette[0] ?? '';
        if ($level<0 || $level>2 || ($kind!=='pattern' && !is_int($parameter))
            || ($kind==='letter' && ($parameter<2 || $parameter>4))) {
            throw new DomainException('level',409);
        }
        $random = new Randomizer(new Mt19937($seed ^ ($level+1)));
        $shapes = $random->shuffleArray(self::SHAPES);
        $slots = 1;
        $extra = [];
        switch ($kind) {
            case 'count':
                if (!in_array($parameter,[3,5,10],true)) {
                    throw new DomainException('range',409);
                }
                $amount = $random->getInt(1,$parameter);
                $cue = array_fill(0,$amount,'apple');
                $pool = array_values(array_diff(range(1,$parameter),[$amount]));
                $options = array_map('strval',[$amount,...array_slice($random->shuffleArray($pool),0,2)]);
                break;
            case 'letter':
                $options = array_slice($random->shuffleArray(['A','B','K','M','S','T']),0,$parameter);
                $cue = [$options[0]];
                break;
            case 'shape':
                $options = array_slice($shapes,0,$level===0?2:3);
                $slots = $parameter;
                $cue = array_slice($options,0,$slots);
                break;
            case 'pattern':
                if (!in_array($parameter,['AB','AAB','ABC'],true)) {
                    throw new DomainException('pattern',409);
                }
                $period = array_map(static fn ($key)=>$shapes[ord($key)-65],str_split($parameter));
                $cue = [...$period,...$period,...array_slice($period,0,-1)];
                $extra['period'] = count($period);
                $options = $shapes;
                break;
            case 'robot':
                $options = self::MOVES;
                $slots = $parameter;
                $route = [['right'],['up','right'],['right','up','right']][$level];
                $cue = self::walk($route);
                if ($level===2) {
                    $extra['draft'] = ['right','down','right'];
                }
                break;
            default:
                throw new DomainException('template',409);
        }
        $view = ['kind'=>$kind,'cue'=>$cue,'slots'=>$slots,'options'=>[]]+$extra;
        foreach ($random->shuffleArray($options) as $i=>$ref) {
            $view['options'][] = ['id'=>'piece-'.$i,'ref'=>$ref];
        }
        self::validate($view);
        return $view;
    }

    private static function walk(array $moves): array
    {
        if (count($moves)>3) {
            throw new DomainException('steps',422);
        }
        $path = [6];
        foreach ($moves as $move) {
            $cell = end($path);
            $next = match ($move) {
                'right'=>$cell%3===2 ? -1 : $cell+1,
                'left'=>$cell%3===0 ? -1 : $cell-1,
                'up'=>$cell-3, 'down'=>$cell+3,
                default=>throw new DomainException('instruction',422),
            };
            if ($next<0 || $next>8) {
                return [];
            }
            $path[] = $next;
        }
        return $path;
    }

    private static function matches(array $view,array $refs): bool
    {
        $cue = $view['cue'];
        return match ($view['kind']) {
            'robot'=>self::walk($refs)===$cue,
            'count'=>$refs===[(string) count($cue)],
            'shape','letter'=>$refs===$cue,
            'pattern'=>$refs===[$cue[count($cue)%$view['period']]],
            default=>false,
        };
    }

    public static function validate(array $view): void
    {
        if ($view['kind']==='pattern') {
            $period = $view['period'] ?? 0;
            if (!in_array($period,[2,3],true) || count($view['cue'])!==3*$period-1) {
                throw new DomainException('period',409);
            }
            foreach ($view['cue'] as $i=>$tile) {
                if ($tile!==$view['cue'][$i%$period]) {
                    throw new DomainException('ambiguous',409);
                }
            }
        }
        $refs = array_column($view['options'],'ref');
        if (!$view['cue'] || count($refs)<2 || count($refs)>4 || count(array_unique($refs))!==count($refs)
            || $view['slots']<1 || $view['slots']>3) {
            throw new DomainException('configuration',409);
        }
        $candidates = [[]];
        for ($i=0;$i<$view['slots'];$i++) {
            $next = [];
            foreach ($candidates as $prefix) {
                foreach ($refs as $ref) {
                    $next[] = [...$prefix,$ref];
                }
            }
            $candidates = $next;
        }
        foreach ($candidates as $answer) {
            if (self::matches($view,$answer)) {
                return;
            }
        }
        throw new DomainException('unsolvable',409);
    }

    public static function evaluate(array $view,mixed $answer): bool
    {
        if (!is_array($answer) || array_keys($answer)!==['pieces'] || !is_array($answer['pieces'])
            || !array_is_list($answer['pieces']) || count($answer['pieces'])!==$view['slots']) {
            throw new DomainException('pieces',422);
        }
        $options = array_column($view['options'],'ref','id');
        $refs = [];
        foreach ($answer['pieces'] as $id) {
            if (!is_string($id) || !isset($options[$id])) {
                throw new DomainException('piece',422);
            }
            $refs[] = $options[$id];
        }
        return self::matches($view,$refs);
    }
}
