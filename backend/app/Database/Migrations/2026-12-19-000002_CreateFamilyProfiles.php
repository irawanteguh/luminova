<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use RuntimeException;

final class CreateFamilyProfiles extends Migration
{
    public function up(): void
    {
        $mysql = $this->db->DBDriver === 'MySQLi';
        if ($mysql ? (ENVIRONMENT !== 'development' || $this->db->getDatabase() !== 'luminova')
            : ($this->db->DBDriver !== 'SQLite3' || ENVIRONMENT !== 'testing')) {
            throw new RuntimeException('Target migrasi keluarga tidak diizinkan.');
        }
        foreach (['children', 'child_settings', 'deletion_jobs'] as $name) {
            if ($this->db->tableExists($name)) {
                throw new RuntimeException('Periksa skema parsial sebelum melanjutkan.');
            }
        }
        if ($this->db->fieldExists('active_child_id', 'family_sessions') || !$this->db->tableExists('consents')) {
            throw new RuntimeException('Periksa prasyarat Phase 06.');
        }
        if ($mysql) {
            $this->db->query('SET SESSION foreign_key_checks = 1');
        }
        if ($mysql && !(int) $this->db->query('SELECT @@SESSION.foreign_key_checks AS enabled')->getRow()->enabled) {
            throw new RuntimeException('Koneksi migrasi memerlukan pemeriksaan FK aktif.');
        }

        $p = $this->db->getPrefix();
        $id = $mysql ? 'BIGINT UNSIGNED' : 'INTEGER';
        $pk = $mysql ? "$id AUTO_INCREMENT PRIMARY KEY" : 'INTEGER PRIMARY KEY AUTOINCREMENT';
        $options = $mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci' : '';
        $ddl = function (string $sql): void {
            if (!$this->db->query($sql)) {
                throw new RuntimeException('DDL gagal. Periksa skema parsial sebelum mencoba lagi.');
            }
        };
        $ddl("CREATE TABLE {$p}children (
            id $pk, parent_id $id NOT NULL, public_id CHAR(32) NOT NULL UNIQUE,
            alias VARCHAR(96), avatar INTEGER, status VARCHAR(16) NOT NULL,
            version INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL,
            create_key CHAR(64) NOT NULL, request_digest CHAR(64),
            used_seconds INTEGER NOT NULL DEFAULT 0, lease_until $id,
            UNIQUE(parent_id,id), UNIQUE(parent_id,create_key),
            FOREIGN KEY(parent_id) REFERENCES {$p}parents(id)
        )$options");
        $ddl("CREATE INDEX family_list ON {$p}children(parent_id,status,id)");
        $ddl("CREATE TABLE {$p}child_settings (
            child_id $id PRIMARY KEY, preferences TEXT NOT NULL, limit_seconds INTEGER,
            version INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY(child_id) REFERENCES {$p}children(id)
        )$options");
        $ddl("CREATE TABLE {$p}deletion_jobs (
            id $pk, public_id CHAR(32) NOT NULL UNIQUE, parent_id $id NOT NULL, child_id $id NOT NULL UNIQUE,
            request_key CHAR(64) NOT NULL, status VARCHAR(16) NOT NULL,
            requested_at DATETIME NOT NULL, completed_at DATETIME, retry_count INTEGER NOT NULL DEFAULT 0,
            UNIQUE(parent_id,request_key),
            FOREIGN KEY(parent_id,child_id) REFERENCES {$p}children(parent_id,id)
        )$options");
        $ddl("CREATE INDEX family_jobs ON {$p}deletion_jobs(status,requested_at)");
        if ($mysql) {
            $ddl("ALTER TABLE {$p}family_sessions ADD COLUMN active_child_id $id NULL,
                ADD INDEX family_context(parent_id,active_child_id),
                ADD CONSTRAINT fk_active_profile FOREIGN KEY(parent_id,active_child_id)
                REFERENCES {$p}children(parent_id,id)");
        } else {
            // SQLite tidak mendukung ADD CONSTRAINT gabungan pada tabel yang sudah ada.
            $ddl("ALTER TABLE {$p}family_sessions ADD COLUMN active_child_id INTEGER REFERENCES {$p}children(id)");
            foreach (['INSERT', 'UPDATE'] as $event) {
                $ddl("CREATE TRIGGER {$p}owner_$event BEFORE $event ON {$p}family_sessions
                    WHEN NEW.active_child_id IS NOT NULL AND NOT EXISTS
                    (SELECT 1 FROM {$p}children WHERE parent_id=NEW.parent_id AND id=NEW.active_child_id)
                    BEGIN SELECT RAISE(ABORT,'owner'); END");
            }
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Gunakan migrasi korektif yang disetujui.');
    }
}
