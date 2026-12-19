<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use RuntimeException;

final class CreateAvatars extends Migration
{
    public function up(): void
    {
        $mysql = $this->db->DBDriver === 'MySQLi';
        if ($mysql ? (ENVIRONMENT !== 'development' || $this->db->getDatabase() !== 'luminova')
            : ($this->db->DBDriver !== 'SQLite3' || ENVIRONMENT !== 'testing')) {
            throw new RuntimeException('Target migrasi avatar tidak diizinkan.');
        }
        $prefix = $this->db->getPrefix();
        if (!$this->db->tableExists($prefix . 'children', false) || $this->db->tableExists($prefix . 'avatars', false)) {
            throw new RuntimeException('Periksa prasyarat skema avatar.');
        }
        if ($mysql && (int) $this->db->query('SELECT @@SESSION.foreign_key_checks AS enabled')->getRow()->enabled !== 1) {
            throw new RuntimeException('Periksa FK pada koneksi migrasi.');
        }
        $id = $mysql ? 'BIGINT UNSIGNED' : 'INTEGER';
        $options = $mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci' : '';
        if (!$this->db->query("CREATE TABLE {$prefix}avatars (
            child_id $id PRIMARY KEY, manifest_version VARCHAR(64) NOT NULL, rig_version VARCHAR(32) NOT NULL,
            selections_json TEXT NOT NULL, version INTEGER NOT NULL, created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL, FOREIGN KEY(child_id) REFERENCES {$prefix}children(id)
        )$options")) {
            throw new RuntimeException('Pembuatan tabel avatar gagal. Periksa skema sebelum mencoba ulang.');
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Gunakan migrasi korektif yang disetujui.');
    }
}
