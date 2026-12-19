<?php

declare(strict_types=1);

namespace App\Learning;

use App\Adventure\WorldCatalog;
use DomainException;

final class Stage
{
    private const TEMPLATES = ['matching-1'=>Matching::class];
    private const RELEASES = [
        'lantern-1'=>[
            'stage'=>'kebun-lentera', 'template'=>'matching-1', 'skill'=>'color.match',
            'palette'=>['rose','sky','sun'], 'levels'=>[2,2,3],
            'hints'=>['repeat','compare','example'], 'instruction'=>'match.light',
        ],
    ];

    public static function load(string $version): array
    {
        $spec = self::RELEASES[$version] ?? null;
        foreach (WorldCatalog::read('stages', 'color-kingdom')['stages'] as $stage) {
            if ($spec && $stage['id'] === $spec['stage'] && $stage['version'] === $version
                && $stage['status'] === 'preview' && !$stage['prerequisites']) {
                return $spec + ['engine'=>self::TEMPLATES[$spec['template']]];
            }
        }
        throw new DomainException('withdrawn', 410);
    }

    public static function challenge(array $spec, array $session): array
    {
        $level = (int) $session['checkpoint'];
        return [
            'stageVersion'=>$session['release_id'], 'levelId'=>$level+1,
            'templateVersion'=>$spec['template'], 'skill'=>$spec['skill'],
            'instruction'=>$spec['instruction'], 'hints'=>$spec['hints'], 'taskMode'=>$session['task_mode'],
        ] + $spec['engine']::generate($spec['palette'], $spec['levels'][$level], $level, (int) $session['seed']);
    }
}
