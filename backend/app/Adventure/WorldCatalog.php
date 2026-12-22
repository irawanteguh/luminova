<?php

declare(strict_types=1);

namespace App\Adventure;

use DomainException;

final class WorldCatalog
{
    public static function validate(array $stages): void
    {
        $graph = array_column($stages,'prerequisites','id');
        $seen = [];
        $visit = static function(string $id) use (&$visit,&$seen,$graph): void {
            if (!isset($graph[$id]) || ($seen[$id] ?? null) === false || !is_array($graph[$id])) {
                throw new DomainException('dependency',409);
            }
            if (isset($seen[$id])) {
                return;
            }
            $seen[$id] = false;
            foreach ($graph[$id] as $next) {
                $visit($next);
            }
            $seen[$id] = true;
        };
        if (count($graph)!==count($stages) || count(array_unique(array_column($stages,'version')))!==count($stages)) {
            throw new DomainException('duplicate',409);
        }
        foreach (array_keys($graph) as $id) {
            $visit($id);
        }
    }

    public static function read(string $action, string $world): array
    {
        $catalog = json_decode(file_get_contents(ROOTPATH . '../config/adventure.json'), true, flags: JSON_THROW_ON_ERROR);
        self::validate($catalog['stages']);
        $manifest = ['version' => $catalog['version']];
        if ($action === 'worlds') {
            return $manifest + ['groups' => $catalog['groups'], 'worlds' => $catalog['worlds']];
        }
        foreach ($catalog['worlds'] as $item) {
            if ($item['id'] === $world) {
                if ($item['status'] !== 'available') {
                    throw new DomainException('world', 403);
                }
                return $manifest + ['stages' => array_values(array_filter(
                    $catalog['stages'],
                    static fn (array $stage): bool => $stage['world'] === $world
                ))];
            }
        }
        throw new DomainException('world', 404);
    }
}
