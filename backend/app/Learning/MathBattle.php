<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;

/** Local two-player practice. No child progress, stars or reward ledger writes. */
final class MathBattle
{
    private static function check(bool $valid, int $status = 422): void
    {
        if (!$valid) {
            throw new DomainException('battle', $status);
        }
    }

    public static function visible(?array $match, array $roster, string $host): ?array
    {
        $ids = array_column($roster, 'id');
        self::check(in_array($host, $ids, true), 404);
        return $match && $match['host'] === $host && in_array($match['opponent'], $ids, true) ? $match : null;
    }

    private static function begin(array $game, int $now): array
    {
        $game['round']++;
        $game['status'] = 'playing';
        $game['deadline'] = $game['timed'] ? $now + 12 * $game['questions'] : null;
        $game['seed'] = random_int(1, 1000000000);
        $game['scores'] = [0,0];
        return $game;
    }

    private static function deck(array $game, int $index): array
    {
        // Rotate the three five-card sets. Both sides see exactly the same board.
        $set = ($game['round'] - 1 + $index) % 3 + 1;
        return MathSingle::deal($game['level'], $set, $game['seed'] + $index);
    }

    public static function view(?array $game): ?array
    {
        if (!$game) {
            return null;
        }
        $game['decks'] = [];
        if ($game['status'] === 'playing') {
            for ($i=0; $i < intdiv($game['questions'], MathSingle::PAIRS); $i++) {
                $game['decks'][] = self::deck($game,$i);
            }
        }
        unset($game['seed']);
        return $game;
    }

    private static function score(array $game, mixed $sets): int
    {
        self::check(is_array($sets) && array_is_list($sets) && count($sets) <= intdiv($game['questions'], MathSingle::PAIRS));
        $score = 0;
        foreach ($sets as $i=>$pairs) {
            self::check($score === $i * MathSingle::PAIRS);
            self::check(MathSingle::evaluate(self::deck($game,$i), ['pairs'=>$pairs]));
            $score += count($pairs);
        }
        return $score;
    }

    public static function play(?array $game, array $roster, string $host, array $input, int $now): ?array
    {
        $game = self::visible($game,$roster,$host);
        $action = $input['action'] ?? '';
        if ($action === 'start') {
            self::check(!array_diff(array_keys($input), ['action','opponent','level','rounds','questions','timed']));
            $opponent = $input['opponent'] ?? null;
            self::check($opponent !== $host && in_array($opponent,array_column($roster,'id'),true), 403);
            self::check(is_int($input['level'] ?? null) && $input['level'] >= 1 && $input['level'] <= MathSingle::LEVELS
                && in_array($input['rounds'] ?? null, [3,5,7], true) && in_array($input['questions'] ?? null, [5,10,15], true)
                && is_bool($input['timed'] ?? null));
            unset($input['action']);
            return self::begin($input + ['id'=>bin2hex(random_bytes(16)), 'host'=>$host,
                'round'=>0, 'wins'=>[0,0]], $now);
        }
        self::check($game && ($input['id'] ?? null) === $game['id'] && ($input['round'] ?? null) === $game['round'], 409);
        self::check(!array_diff(array_keys($input), $action === 'finish' ? ['action','id','round','answers'] : ['action','id','round']));
        if ($action === 'leave') {
            return null;
        }
        if ($action === 'next') {
            self::check($game['status'] === 'round',409);
            return self::begin($game,$now);
        }
        self::check($action === 'finish' && is_array($input['answers'] ?? null) && array_keys($input['answers']) === [0,1]);
        self::check($game['status'] === 'playing',409);
        [$a,$b] = $game['scores'] = array_map(static fn($sets)=>self::score($game,$sets),$input['answers']);
        self::check(max($a,$b) === $game['questions'] || ($game['timed'] && $now >= $game['deadline']),409);
        if ($a !== $b) {
            $game['wins'][$a > $b ? 0 : 1]++;
        }
        $game['status'] = $game['round'] === $game['rounds'] ? 'done' : 'round';
        $game['deadline'] = null;
        return $game;
    }
}
