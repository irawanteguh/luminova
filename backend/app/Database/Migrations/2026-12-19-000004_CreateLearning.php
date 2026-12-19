<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use RuntimeException;

final class CreateLearning extends Migration
{
    public function up(): void
    {
        $mysql = $this->db->DBDriver === 'MySQLi';
        $demo = ENVIRONMENT === 'development' && $this->db->getDatabase() === WRITEPATH.'lantern.sqlite';
        if ($mysql ? (ENVIRONMENT !== 'development' || $this->db->getDatabase() !== 'luminova'
            || (int) $this->db->query('SELECT @@SESSION.foreign_key_checks AS enabled')->getRow()->enabled !== 1)
            : ($this->db->DBDriver !== 'SQLite3' || (!$demo && ENVIRONMENT !== 'testing'))) {
            throw new RuntimeException('Target tidak diizinkan.');
        }
        $p = $this->db->getPrefix();
        $id = $mysql ? 'BIGINT UNSIGNED' : 'INTEGER';
        $storage = $mysql ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci' : '';
        $tables = [
            'learning_sessions'=>"id CHAR(32) PRIMARY KEY, release_id VARCHAR(64) NOT NULL, stage_id VARCHAR(64) NOT NULL,
                status VARCHAR(16) NOT NULL, open_slot INTEGER NULL, task_mode VARCHAR(20) NOT NULL, seed INTEGER NOT NULL,
                checkpoint INTEGER NOT NULL, version INTEGER NOT NULL, active_seconds INTEGER NOT NULL,
                started_at INTEGER NOT NULL, touched INTEGER NOT NULL, finished INTEGER NULL, UNIQUE(child_id,open_slot), UNIQUE(child_id,id)",
            'challenges'=>"id CHAR(32) PRIMARY KEY, session_id CHAR(32) NOT NULL, ordinal INTEGER NOT NULL,
                hints INTEGER NOT NULL, tries INTEGER NOT NULL, UNIQUE(session_id,ordinal), UNIQUE(child_id,id),
                FOREIGN KEY(child_id,session_id) REFERENCES {$p}learning_sessions(child_id,id)",
            'attempts'=>"challenge_id CHAR(32) NOT NULL, seq INTEGER NOT NULL, outcome VARCHAR(12) NOT NULL,
                assisted INTEGER NOT NULL, PRIMARY KEY(challenge_id,seq),
                FOREIGN KEY(child_id,challenge_id) REFERENCES {$p}challenges(child_id,id)",
            'stage_progress'=>"release_id VARCHAR(64) NOT NULL, checkpoint INTEGER NOT NULL, completed_at INTEGER NULL,
                mastery_code VARCHAR(32) NULL, PRIMARY KEY(child_id,release_id)",
            'reward_ledger'=>"source_key VARCHAR(96) NOT NULL, session_id CHAR(32) NOT NULL, granted_at INTEGER NOT NULL,
                rule_version VARCHAR(24) NOT NULL, PRIMARY KEY(child_id,source_key),
                FOREIGN KEY(child_id,session_id) REFERENCES {$p}learning_sessions(child_id,id)",
            'learning_requests'=>"key_hash CHAR(64) NOT NULL, fingerprint CHAR(64) NOT NULL, session_id CHAR(32) NOT NULL,
                revision INTEGER NOT NULL, outcome VARCHAR(16) NULL, PRIMARY KEY(child_id,key_hash),
                FOREIGN KEY(child_id,session_id) REFERENCES {$p}learning_sessions(child_id,id)",
        ];
        if (!$this->db->tableExists($p.'children', false) || array_intersect($this->db->listTables(), array_map(
            static fn ($table) => $p.$table, array_keys($tables)))) {
            throw new RuntimeException('Periksa skema pembelajaran.');
        }
        foreach ($tables as $name=>$columns) {
            if (!$this->db->query("CREATE TABLE $p$name (child_id $id NOT NULL, $columns,
                FOREIGN KEY(child_id) REFERENCES {$p}children(id))$storage")) {
                throw new RuntimeException('Migrasi belum lengkap.');
            }
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Gunakan migrasi korektif yang disetujui.');
    }
}
