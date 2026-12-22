<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use RuntimeException;

final class AddMathSingleAttemptState extends Migration
{
    public function up(): void
    {
        $driver = $this->db->DBDriver;
        $database = $this->db->getDatabase();
        if (ENVIRONMENT !== 'testing' && (ENVIRONMENT !== 'development'
            || !($driver === 'SQLite3' && $database === WRITEPATH.'lantern.sqlite'
                || $driver === 'MySQLi' && $database === 'luminova'))) {
            throw new RuntimeException('Target migrasi Math Single tidak diizinkan.');
        }
        $table = $this->db->getPrefix().'attempts';
        if (!$this->db->fieldExists('math_state', $table)) {
            $this->db->query("ALTER TABLE $table ADD COLUMN math_state TEXT NULL");
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Riwayat Math Single harus dipertahankan.');
    }
}
