<?php

declare(strict_types=1);

namespace App\Learning;

use App\Adventure\WorldCatalog;
use DomainException;

final class Stage
{
    private const TEMPLATES = [MathSingle::RELEASE=>MathSingle::class,
        'matching-1'=>Matching::class, 'robo-rules-1'=>RoboRules::class,
        'count-1'=>Puzzle::class,'letter-1'=>Puzzle::class,'shape-1'=>Puzzle::class,
        'pattern-1'=>Puzzle::class];
    private const RELEASES = [
        MathSingle::RELEASE=>['stage'=>'math-single','world'=>'math-mountain','template'=>MathSingle::RELEASE,
            'skill'=>'math.pairs','rounds'=>MathSingle::ROUNDS],
        'robo-rules-1'=>['stage'=>'robo-rules','world'=>'coding-city','template'=>'robo-rules-1',
            'skill'=>'coding.rules','palette'=>[], 'levels'=>[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]],
        'count-1'=>['stage'=>'dermaga-buah','world'=>'number-island','template'=>'count-1',
            'skill'=>'number.count','palette'=>['count'],'levels'=>[3,5,10]],
        'letter-1'=>['stage'=>'pohon-berbisik','world'=>'alphabet-forest','template'=>'letter-1',
            'skill'=>'letter.visual','palette'=>['letter'],'levels'=>[2,3,4]],
        'shape-1'=>['stage'=>'jembatan-bentuk','world'=>'math-mountain','template'=>'shape-1',
            'skill'=>'geometry.match','palette'=>['shape'],'levels'=>[1,1,3]],
        'pattern-1'=>['stage'=>'jalan-ubin','world'=>'logic-land','template'=>'pattern-1',
            'skill'=>'logic.pattern','palette'=>['pattern'],'levels'=>["AB","AAB","ABC"]],
        'lantern-1'=>[
            'world'=>'color-kingdom','stage'=>'kebun-lentera', 'template'=>'matching-1', 'skill'=>'color.match',
            'palette'=>['rose','sky','sun'], 'levels'=>[2,2,3],
            'hints'=>['repeat','compare','example'], 'instruction'=>'match.light',
        ],
    ];

    public static function load(string $version): array
    {
        $spec = self::RELEASES[$version] ?? null;
        if (!$spec) {
            throw new DomainException('withdrawn',410);
        }
        foreach (WorldCatalog::read('stages', $spec['world'])['stages'] as $stage) {
            if ($spec && $stage['id'] === $spec['stage'] && $stage['version'] === $version
                && $stage['status'] === 'preview' && !$stage['prerequisites']) {
                return $spec + ['engine'=>self::TEMPLATES[$spec['template']],
                    'instruction'=>$spec['skill'],'hints'=>['repeat','compare','example']];
            }
        }
        throw new DomainException('withdrawn', 410);
    }

    public static function challenge(array $spec, array $session): array
    {
        $level = (int) $session['checkpoint'];
        if ($spec['engine'] === MathSingle::class) {
            return ['stageVersion'=>$session['release_id'],'templateVersion'=>$spec['template'],
                'skill'=>$spec['skill'],'instruction'=>$spec['instruction'],'taskMode'=>'visual']
                + MathSingle::generate($level, (int) $session['seed']);
        }
        return [
            'stageVersion'=>$session['release_id'], 'levelId'=>$level+1,
            'templateVersion'=>$spec['template'], 'skill'=>$spec['skill'],
            'instruction'=>$spec['instruction'], 'hints'=>$spec['hints'], 'taskMode'=>$session['task_mode'],
        ] + $spec['engine']::generate($spec['palette'], $spec['levels'][$level], $level, (int) $session['seed']);
    }
}
