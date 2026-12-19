<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use RuntimeException;

final class CreateParentIdentity extends Migration
{
    public function up(): void
    {
        $mysql = $this->db->DBDriver === 'MySQLi';
        if ($mysql && ($this->db->getDatabase() !== 'luminova' || ENVIRONMENT !== 'development')) {
            throw new RuntimeException('Migrasi khusus database development luminova.');
        }
        if ($mysql) {
            $this->db->query('SET SESSION foreign_key_checks = 1');
        }
        if ($mysql && (int) $this->db->query('SELECT @@SESSION.foreign_key_checks AS enabled')
            ->getRow()->enabled !== 1) {
            throw new RuntimeException('Aktifkan pemeriksaan FK pada koneksi migrasi sebelum melanjutkan.');
        }
        foreach (['parents', 'parent_identities', 'parent_credentials', 'family_sessions', 'consents',
            'email_verifications', 'password_resets', 'authentication_logs'] as $table) {
            if ($this->db->tableExists($table)) {
                throw new RuntimeException('Tabel identitas sudah ada. Periksa skema sebelum melanjutkan.');
            }
        }

        $options = $mysql ? ['ENGINE' => 'InnoDB'] : [];
        $id = ['type' => $mysql ? 'BIGINT' : 'INTEGER', 'unsigned' => true];
        $pk = ['id' => $id + ['auto_increment' => true]];
        $binary = static fn (int $size) => ['type' => $mysql ? 'VARBINARY' : 'TEXT', 'constraint' => $size];
        $date = $mysql ? ['type' => 'DATETIME', 'constraint' => 3] : ['type' => 'TEXT'];
        $this->forge->addField($pk + [
            'email' => $binary(254),
            'full_name' => ['type' => 'VARCHAR', 'constraint' => 120, 'null' => true],
            'verified_at' => $date + ['null' => true],
            'status' => $binary(24),
            'last_login_at' => $date + ['null' => true],
            'created_at' => $date,
            'updated_at' => $date,
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('email');
        if (!$this->forge->createTable('parents', false, $options)) {
            throw new RuntimeException('Gagal membuat tabel parents. Periksa skema sebelum mencoba lagi.');
        }

        $childTable = function (string $name, array $fields, array $unique, array $indexes = []) use (
            $pk, $id, $mysql, $options
        ): void {
            $this->forge->addField($pk + ['parent_id' => $id] + $fields);
            $this->forge->addPrimaryKey('id');
            foreach ($unique as $columns) {
                $this->forge->addUniqueKey($columns);
            }
            foreach ($indexes as $columns) {
                $this->forge->addKey($columns);
            }
            $this->forge->addForeignKey('parent_id', 'parents', 'id', 'RESTRICT', 'RESTRICT',
                $mysql ? 'fk_' . $name . '_parent' : '');
            if (!$this->forge->createTable($name, false, $options)) {
                throw new RuntimeException('Verifikasi struktur identitas sebelum mencoba lagi.');
            }
        };
        $childTable('parent_identities', [
            'issuer' => $binary(64), 'subject' => $binary(255), 'linked_at' => $date,
        ], [['issuer', 'subject'], ['parent_id', 'issuer']]);
        $childTable('parent_credentials', [
            'password_hash' => $binary(255), 'changed_at' => $date,
        ], [['parent_id']]);
        foreach (['email_verifications', 'password_resets'] as $name) {
            $childTable($name, [
                'token_digest' => $binary(64), 'created_at' => $date, 'expires_at' => $date,
                'used_at' => $date + ['null' => true],
            ], [['token_digest']], [['parent_id', 'used_at'], ['expires_at']]);
        }
        $childTable('authentication_logs', [
            'event_type' => $binary(40), 'recorded_at' => $date,
        ], [], [['parent_id', 'recorded_at']]);

        $this->forge->addField($pk + [
            'session_digest' => $binary(64),
            'parent_id' => $id,
            'mode' => $binary(24),
            'auth_at' => $date,
            'guardian_verified_at' => $date + ['null' => true],
            'last_seen_at' => $date,
            'expires_at' => $date,
            'revoked_at' => $date + ['null' => true],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('session_digest');
        $this->forge->addKey(['parent_id', 'revoked_at']);
        $this->forge->addKey('expires_at');
        $this->forge->addForeignKey('parent_id', 'parents', 'id', 'RESTRICT', 'RESTRICT', $mysql ? 'fk_session_parent' : '');
        if (!$this->forge->createTable('family_sessions', false, $options)) {
            throw new RuntimeException('Gagal membuat tabel family_sessions. Periksa skema sebelum mencoba lagi.');
        }

        $this->forge->addField($pk + [
            'parent_id' => $id,
            'purpose' => $binary(64),
            'policy_version' => $binary(64),
            'action' => $binary(16),
            'recorded_at' => $date,
            'verification_method' => $binary(64),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey(['parent_id', 'purpose', 'recorded_at', 'id']);
        $this->forge->addForeignKey('parent_id', 'parents', 'id', 'RESTRICT', 'RESTRICT', $mysql ? 'fk_consent_parent' : '');
        if (!$this->forge->createTable('consents', false, $options)) {
            throw new RuntimeException('Gagal membuat tabel consents. Periksa skema sebelum mencoba lagi.');
        }
    }

    public function down(): void
    {
        throw new RuntimeException('Pertahankan data identitas. Perlu rencana migrasi korektif terpisah.');
    }
}
