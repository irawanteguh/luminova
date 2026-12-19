<?php

declare(strict_types=1);

namespace App\Family;

use CodeIgniter\Database\BaseConnection;
use DomainException;
use RuntimeException;

final readonly class AvatarRepository
{
    public function __construct(private BaseConnection $db)
    {
    }

    /** Hanya dipanggil dalam transaksi FamilyService setelah pemeriksaan owner dan konteks. */
    public function access(int $child, ?array $input, string $etag, string $now): array
    {
        $catalog = json_decode(file_get_contents(ROOTPATH . '../config/avatar.json'), true, flags: JSON_THROW_ON_ERROR);
        $row = $this->db->table('avatars')->where('child_id', $child)->get()->getRowArray();
        $version = (int) ($row['version'] ?? 0);
        $contract = ['manifestVersion' => $catalog['manifestVersion'], 'rigVersion' => $catalog['rigVersion']];
        if ($input === null) {
            $selection = $row ? json_decode($row['selections_json'], true, flags: JSON_THROW_ON_ERROR) : null;
            $compatible = $row === null || ($row['manifest_version'] === $contract['manifestVersion']
                && $row['rig_version'] === $contract['rigVersion'] && is_array($selection)
                && $this->valid($selection, $catalog));
            return $contract + ['version' => $version, 'selections' => $compatible ? $selection : null,
                'requiresReview' => !$compatible];
        }

        if ($etag === '') {
            throw new DomainException('avatar', 428);
        }
        if ($etag !== '"' . $version . '"') {
            throw new DomainException('avatar', 412);
        }
        $selection = $input['selections'] ?? null;
        if (count($input) !== 3 || ($input['manifestVersion'] ?? null) !== $contract['manifestVersion']
            || ($input['rigVersion'] ?? null) !== $contract['rigVersion']
            || !is_array($selection) || !$this->valid($selection, $catalog)) {
            throw new DomainException('avatar', 422);
        }

        $values = [
            'manifest_version' => $contract['manifestVersion'], 'rig_version' => $contract['rigVersion'],
            'selections_json' => json_encode($selection, JSON_THROW_ON_ERROR),
            'version' => $version + 1, 'updated_at' => $now,
        ];
        $table = $this->db->table('avatars');
        $saved = $row === null
            ? $table->insert($values + ['child_id' => $child, 'created_at' => $now])
            : $table->where('child_id', $child)->where('version', $version)->update($values);
        if (!$saved || $this->db->affectedRows() !== 1) {
            throw new RuntimeException('Konfigurasi avatar tidak tersimpan.');
        }
        return $contract + ['version' => $version + 1, 'selections' => $selection, 'requiresReview' => false];
    }

    private function valid(array $input, array $catalog): bool
    {
        if (count($input) !== 3 + count($catalog['models']) + count($catalog['ranges']) + count($catalog['morphs'])
            || ($input['schema'] ?? null) !== 1 || ($input['base'] ?? null) !== 'base-0'
            || !is_bool($input['freckles'] ?? null)) {
            return false;
        }
        foreach ($catalog['ranges'] as $field => $size) {
            $value = $input[$field] ?? null;
            if (!is_int($value) || $value < 0 || $value >= $size) {
                return false;
            }
        }
        foreach ($catalog['morphs'] as $field) {
            $weight = $input[$field] ?? null;
            if ((!is_int($weight) && !is_float($weight)) || $weight < 0 || $weight > 1) {
                return false;
            }
        }
        $parts = [];
        foreach ($catalog['models'] as $category => $allowed) {
            $value = $input[$category] ?? null;
            if ($category === 'trim') {
                if (!is_array($value) || !array_is_list($value) || count($value) > 1) {
                    return false;
                }
                if ($value === []) {
                    continue;
                }
                $value = $value[0];
            }
            if (!in_array($value, $allowed, true)) {
                return false;
            }
            $parts[] = $category . '-' . $value;
        }
        foreach ($catalog['excluded'] as $pair) {
            if (array_diff($pair, $parts) === []) {
                return false;
            }
        }
        return true;
    }
}
