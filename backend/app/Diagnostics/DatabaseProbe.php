<?php

declare(strict_types=1);

namespace App\Diagnostics;

use Config\Database;
use RuntimeException;

final class DatabaseProbe
{
    public function measure(): array
    {
        $config = config(Database::class)->default;
        foreach (['hostname', 'username', 'database'] as $key) {
            if (trim((string) $config[$key]) === '') {
                throw new RuntimeException('Konfigurasi database belum lengkap.');
            }
        }
        $port = filter_var($config['port'], FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1, 'max_range' => 65535]]);
        if ($config['DBDriver'] !== 'MySQLi' || !$port) {
            throw new RuntimeException('Konfigurasi driver tidak valid.');
        }

        $connection = Database::connect('default', false);
        try {
            $start = hrtime(true);
            $connection->initialize();
            $connected = hrtime(true);
            $result = $connection->query('SELECT 1 AS ready, DATABASE() AS selected_db');
            if (!$result || ($row = $result->getRowArray()) === null
                || (int) $row['ready'] !== 1 || $row['selected_db'] !== $config['database']) {
                throw new RuntimeException('Database tidak siap.');
            }

            return [
                'connected' => true,
                'connectMs' => round(($connected - $start) / 1e6, 2),
                'queryMs' => round((hrtime(true) - $connected) / 1e6, 2),
            ];
        } finally {
            $connection->close();
        }
    }
}
