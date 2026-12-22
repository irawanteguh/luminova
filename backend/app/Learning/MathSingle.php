<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;

final class MathSingle
{
    public const RELEASE = 'math-single-1';
    public const LEVELS = 20;
    public const PAIRS = 5;
    public const ROUNDS = 2;

    private static function batch(int $level, int $round): array
    {
        if ($round === 3) {
            static $extra;
            $extra ??= json_decode(file_get_contents(__DIR__.'/math-battle-extra.json'), true, flags: JSON_THROW_ON_ERROR);
            return $extra[$level-1];
        }
        static $bank;
        $bank ??= json_decode(file_get_contents(__DIR__.'/math-cards.json'), true, flags: JSON_THROW_ON_ERROR);
        return array_slice($bank[$level-1], ($round-1)*self::PAIRS, self::PAIRS);
    }

    private static function deck(array $cards, string $side, int $seed): array
    {
        // Stable for reloads, independent on each side. IDs only indicate display positions.
        usort($cards, static fn(string $a, string $b) =>
            strcmp(hash('sha256', "$seed:$side:$a"), hash('sha256', "$seed:$side:$b")));
        $result = [];
        foreach ($cards as $i=>$label) {
            $english = strtr($label, [
                '1 puluhan'=>'1 ten', 'puluhan'=>'tens', '1 satuan'=>'1 one', 'satuan'=>'ones',
                'Selisih '=>'Difference between ', ' dan '=>' and ',
                'lebih besar dari '=>'greater than ', 'lebih kecil dari '=>'less than ', 'sama dengan '=>'equal to ',
            ]);
            $result[] = ['id'=>$side.$i, 'text'=>['id'=>$label,'en'=>$english]];
        }
        return $result;
    }

    public static function generate(int $index, int $seed): array
    {
        $level = intdiv($index,self::ROUNDS) + 1;
        $round = $index % self::ROUNDS + 1;
        return self::deal($level,$round,$seed);
    }

    public static function deal(int $level, int $round, int $seed): array
    {
        $pairs = self::batch($level,$round);
        return [
            'levelId'=>$level, 'round'=>$round,
            'questions'=>self::deck(array_column($pairs,0),'q',$seed),
            'answers'=>self::deck(array_column($pairs,1),'a',$seed), 'options'=>[],
        ];
    }

    /** Check the entire proposed selection against this session's own shuffled cards. */
    public static function evaluate(array $challenge, mixed $answer): bool
    {
        if (!is_array($answer) || array_keys($answer) !== ['pairs'] || !is_array($answer['pairs'])) {
            throw new DomainException('pairs',422);
        }
        $pairs = $answer['pairs'];
        $left = array_column($challenge['questions'],'text','id');
        $right = array_column($challenge['answers'],'text','id');
        if (!$pairs || count($pairs) > self::PAIRS || array_diff_key($pairs,$left)) {
            throw new DomainException('cards',422);
        }
        $solutions = array_column(self::batch($challenge['levelId'],$challenge['round']),1,0);
        $correct = true;
        foreach ($pairs as $question=>$option) {
            if (!is_string($option) || !isset($right[$option])) {
                throw new DomainException('card',422);
            }
            if ($solutions[$left[$question]['id']] !== $right[$option]['id']) {
                $correct = false;
            }
            unset($right[$option]);
        }
        return $correct;
    }
}
