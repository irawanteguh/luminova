<?php

declare(strict_types=1);

namespace App\Adventure;

use DomainException;

final class WorldCatalog
{
    public static function read(string $action, string $world): array
    {
        $catalog = json_decode(file_get_contents(ROOTPATH . '../config/adventure.json'), true, flags: JSON_THROW_ON_ERROR);
        $manifest = ['version' => $catalog['version']];
        if ($action === 'worlds') {
            return $manifest + ['worlds' => $catalog['worlds']];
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
