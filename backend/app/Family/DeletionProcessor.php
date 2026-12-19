<?php

declare(strict_types=1);

namespace App\Family;

use CodeIgniter\Database\BaseConnection;
use RuntimeException;
use Throwable;

final readonly class DeletionProcessor
{
    public function __construct(private BaseConnection $db)
    {
        // Belum ada kebijakan retensi nyata. Worker hanya beroperasi pada fixture terisolasi.
        if (ENVIRONMENT !== 'testing' || $db->DBDriver !== 'SQLite3' || $db->getDatabase() !== ':memory:') {
            throw new RuntimeException('Pemrosesan dibatasi ke simulasi terisolasi.');
        }
    }

    public function process(string $job): void
    {
        $row = $this->db->table('deletion_jobs')->where('public_id',$job)->get()->getRowArray();
        if (!$row || $row['status'] === 'completed') {
            return;
        }
        $this->db->transBegin();
        try {
            $this->erase((int) $row['parent_id'], (int) $row['child_id']);
            $this->db->table('deletion_jobs')->where('id',$row['id'])
                ->update(['status'=>'completed', 'completed_at'=>gmdate('Y-m-d H:i:s')]);
            if (!$this->db->transStatus() || !$this->db->transCommit()) {
                throw new RuntimeException();
            }
        } catch (Throwable $error) {
            $this->db->transRollback();
            $this->db->resetTransStatus();
            $this->db->table('deletion_jobs')->where('id',$row['id'])->set('retry_count','retry_count+1',false)
                ->update(['status'=>'failed']);
            throw $error;
        }
    }

    // Daftar penghapusan diambil terpisah sebelum membuka salinan pemulihan.
    public function replay(array $tombstones): void
    {
        foreach ($tombstones as $digest) {
            foreach ($this->db->table('children')->select('id,parent_id,public_id')->get()->getResultArray() as $row) {
                if (hash_equals($digest, hash('sha256',$row['public_id']))) {
                    $this->erase((int) $row['parent_id'],(int) $row['id']);
                }
            }
        }
    }

    private function erase(int $parent, int $child): void
    {
        $this->db->table('family_sessions')->where('parent_id',$parent)->where('active_child_id',$child)
            ->update(['active_child_id'=>null,'revoked_at'=>gmdate('Y-m-d H:i:s')]);
        if ($this->db->tableExists($this->db->getPrefix().'learning_sessions',false)) {
            foreach (['learning_requests','reward_ledger','attempts','challenges','stage_progress','learning_sessions'] as $table) {
                $this->db->table($table)->where('child_id',$child)->delete();
            }
        }
        if ($this->db->tableExists($this->db->getPrefix() . 'avatars', false)) {
            $this->db->table('avatars')->where('child_id',$child)->delete();
        }
        $this->db->table('child_settings')->where('child_id',$child)->delete();
        $this->db->table('children')->where('parent_id',$parent)->where('id',$child)->update([
            'alias'=>null,'avatar'=>null,'request_digest'=>null,'used_seconds'=>0,'lease_until'=>null,'status'=>'deleted',
        ]);
        if ($this->db->table('child_settings')->where('child_id',$child)->countAllResults()
            || !$this->db->table('children')->where(['id'=>$child,'parent_id'=>$parent,'status'=>'deleted',
                'alias'=>null,'avatar'=>null])->countAllResults()) {
            throw new RuntimeException('Verifikasi penghapusan gagal.');
        }
    }
}
