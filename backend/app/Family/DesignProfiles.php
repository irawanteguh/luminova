<?php

declare(strict_types=1);

namespace App\Family;

use CodeIgniter\Database\BaseConnection;
use DomainException;
use RuntimeException;

/** Account-scoped DEV designs. Never promote a design to an active child. */
final readonly class DesignProfiles
{
    public function __construct(private BaseConnection $db, private int $parent)
    {
    }

    private function rows()
    {
        return $this->db->table('children')->where(['parent_id'=>$this->parent,'status'=>'preview']);
    }

    private function present(array $row): array
    {
        $avatar = (new AvatarRepository($this->db))->access((int) $row['id'],null,'',gmdate('Y-m-d H:i:s'));
        return ['id'=>$row['public_id'],'alias'=>$row['alias']] + $avatar;
    }

    public function execute(string $action, array $input, string $id, string $key, string $etag): array
    {
        if ($action === 'design-battle') {
            return ['profiles'=>$this->rows()->select('public_id AS id, alias')->orderBy('id')->get()->getResultArray()];
        }
        if ($action === 'design-list') {
            return ['profiles'=>array_map($this->present(...),$this->rows()->orderBy('id')->get()->getResultArray())];
        }
        $row = $this->rows()->where('public_id',$id)->get()->getRowArray();
        if ($action !== 'design-create' && !$row) {
            throw new DomainException('profile',404);
        }
        if ($action === 'design-view') {
            return $this->present($row);
        }
        $alias = is_string($input['alias'] ?? null) ? trim($input['alias']) : '';
        if (!preg_match("/^\p{L}[\p{L}\p{M} '\x{2019}-]{0,23}$/uD",$alias)) {
            throw new DomainException('alias',422);
        }
        unset($input['alias']);
        $now = gmdate('Y-m-d H:i:s');
        if ($action === 'design-create') {
            if (!preg_match('/^[a-zA-Z0-9_-]{16,100}$/D',$key)) {
                throw new DomainException('key',422);
            }
            $key = hash('sha256','design:'.$key);
            $digest = hash('sha256',json_encode([$alias,$input],JSON_THROW_ON_ERROR));
            $old = $this->rows()->where('create_key',$key)->get()->getRowArray();
            if ($old) {
                if ($old['request_digest'] !== $digest) {
                    throw new DomainException('conflict',409);
                }
                return $this->present($old);
            }
            if ($this->rows()->countAllResults() >= 6) {
                throw new DomainException('full',409);
            }
            $row = ['parent_id'=>$this->parent,'status'=>'preview','alias'=>$alias,'public_id'=>bin2hex(random_bytes(16)),
                'created_at'=>$now,'create_key'=>$key,'request_digest'=>$digest];
            if (!$this->db->table('children')->insert($row)) {
                throw new RuntimeException('profile');
            }
            $row['id'] = $this->db->insertID();
            $etag = '"0"';
        }
        $avatar = (new AvatarRepository($this->db))->access((int) $row['id'],$input,$etag,$now);
        if ($action === 'design-edit' && !$this->rows()->where('id',$row['id'])
            ->update(['alias'=>$alias,'version'=>$avatar['version']])) {
            throw new RuntimeException('profile');
        }
        return ['id'=>$row['public_id'],'alias'=>$alias] + $avatar;
    }
}
