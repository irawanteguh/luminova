<?php

declare(strict_types=1);

namespace App\Learning;

use DomainException;
use Random\Engine\Mt19937;
use Random\Randomizer;

final class Animals
{
    public const RELEASE = 'animals-1';
    public const LEVELS = 20;
    public const ROUNDS = 5;
    private const FOOD = ['rabbit'=>'carrot','monkey'=>'banana','squirrel'=>'nut','cat'=>'fish','dog'=>'biscuit'];
    private const MENU = ['carrot','banana','nut','fish','biscuit','cheese','apple','leaf','seed','stone','radish','pear'];

    public static function generate(int $index, int $seed): array
    {
        $level = intdiv($index,self::ROUNDS) + 1;
        $round = $index % self::ROUNDS + 1;
        $random = new Randomizer(new Mt19937($seed ^ (($index+1)*65537)));
        $animals = array_keys(self::FOOD);
        $count = match (true) { $level >= 18 => 3, $level >= 15 => 2, default => 1 };
        $phase = match (true) {
            $level >= 18 => 'silhouette', $level >= 15 => 'group',
            $level >= 11 => 'similar', $level >= 6 => 'piece', default => 'whole',
        };
        $first = $animals[($level + $round - 2) % count($animals)];
        $animals = $count === 1 ? [$first] : array_slice($random->shuffleArray($animals),0,$count);
        if ($round === 1) {
            $animals = match ($level) {
                1 => ['rabbit'], 6 => ['monkey'], 11 => ['squirrel'],
                15 => ['rabbit','monkey'], 18 => ['cat','dog','rabbit'], default => $animals,
            };
        }
        $wanted = array_map(static fn($animal)=>self::FOOD[$animal],$animals);
        $similar = [
            'carrot'=>['radish','leaf','pear'], 'banana'=>['pear','cheese','carrot'],
            'nut'=>['stone','seed','leaf'], 'fish'=>['leaf','stone','carrot'],
            'biscuit'=>['cheese','seed','stone'],
        ];
        $example = $level === 1 && $round === 1 ? ['biscuit','banana','cheese'] : null;
        $pool = $phase === 'similar' ? $similar[$wanted[0]]
            : ($example ?? $random->shuffleArray(array_values(array_diff(
                $count === 1 ? [...array_values(self::FOOD),'cheese'] : self::MENU,$wanted
            ))));
        $foods = $random->shuffleArray([...$wanted,...array_slice($pool,0,3)]);
        return ['levelId'=>$level,'round'=>$round,'animalClue'=>$phase,'animals'=>$animals,
            'options'=>array_map(static fn($food)=>['id'=>$food,'ref'=>$food],$foods)];
    }

    public static function evaluate(array $challenge, mixed $answer): bool
    {
        if (!is_array($answer) || array_keys($answer)!==['servings'] || !is_array($answer['servings'])) {
            throw new DomainException('servings',422);
        }
        $servings = $answer['servings'];
        $targets = $challenge['animals'];
        if (count($servings)!==count($targets) || array_diff(array_keys($servings),$targets)) {
            throw new DomainException('animals',422);
        }
        $choices = array_column($challenge['options'],'id');
        foreach ($servings as $food) {
            if (!is_string($food) || !in_array($food,$choices,true)) throw new DomainException('food',422);
        }
        if (count(array_unique($servings))!==count($servings)) throw new DomainException('duplicate food',422);
        foreach ($targets as $animal) if ($servings[$animal]!==self::FOOD[$animal]) return false;
        return true;
    }
}
