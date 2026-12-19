<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;

final class Matching
{
    public static function generate(array $palette, int $count, int $level, int $seed): array
    {
        $random = new \Random\Randomizer(new \Random\Engine\Mt19937($seed));
        $colors = $random->shuffleArray(array_values(array_unique($palette)));
        if ($count < 2 || $count > count($colors) || !isset($colors[$level])) {
            throw new DomainException('configuration', 409);
        }
        $target = $colors[$level];
        $others = $random->shuffleArray(array_values(array_diff($colors, [$target])));
        $choices = $random->shuffleArray([$target, ...array_slice($others, 0, $count - 1)]);
        $options = [];
        foreach ($choices as $index => $color) {
            $options[] = ['id'=>'orb-'.$index, 'ref'=>$color];
        }
        return ['target'=>$target, 'options'=>$options];
    }

    public static function evaluate(array $view, mixed $answer): bool
    {
        if (is_array($answer) && array_keys($answer) === ['optionId']) {
            foreach ($view['options'] as $option) {
                if ($option['id'] === $answer['optionId']) {
                    return $option['ref'] === $view['target'];
                }
            }
        }
        throw new DomainException('answer', 422);
    }
}
