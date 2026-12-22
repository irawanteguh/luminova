<?php

declare(strict_types=1);

namespace App\Identity;

use CodeIgniter\Database\BaseConnection;
use Config\GoogleIdentity;
use DomainException;
use RuntimeException;
use Throwable;

final readonly class IdentityRepository
{
    public const IDLE = 1800;
    public const LIFETIME = 28800;
    public const POLICY = 'parent-2026-12-19';

    public function __construct(private BaseConnection $db)
    {
    }

    public function ready(): bool
    {
        if ($this->db->DBDriver === 'MySQLi') {
            if ($this->db->getDatabase() !== 'luminova') {
                return false;
            }
            $this->db->query('SET SESSION foreign_key_checks = 1');
            if ((int) $this->db->query('SELECT @@SESSION.foreign_key_checks AS enabled')->getRow()->enabled !== 1) {
                return false;
            }
        }
        foreach (['parents', 'family_sessions', 'consents', 'parent_credentials', 'parent_identities',
            'email_verifications', 'password_resets', 'authentication_logs'] as $table) {
            if (!$this->db->tableExists($table)) {
                return false;
            }
        }
        return true;
    }

    private static function utc(int $time): string
    {
        return gmdate('Y-m-d H:i:s.000', $time);
    }

    private function transaction(callable $work): mixed
    {
        $this->write($this->db->transBegin());
        try {
            $result = $work();
            $this->write($this->db->transStatus() && $this->db->transCommit());
            return $result;
        } catch (Throwable $error) {
            $this->db->transRollback();
            throw $error;
        }
    }

    private function lock(int $id): void
    {
        if ($this->db->DBDriver === 'MySQLi') {
            $this->db->query('SELECT id FROM parents WHERE id = ? FOR UPDATE', [$id])->getRow();
        }
    }

    private function insert(string $table, array $values): void
    {
        $this->write($this->db->table($table)->insert($values));
    }

    private function log(int $id, string $event, int $now): void
    {
        $this->insert('authentication_logs', [
            'parent_id' => $id, 'event_type' => $event, 'recorded_at' => self::utc($now),
        ]);
    }

    public function byEmail(string $email): ?array
    {
        return $this->db->table('parents p')->select('p.id, p.status, p.email, p.verified_at, c.password_hash')
            ->join('parent_credentials c', 'c.parent_id = p.id', 'left')
            ->where('p.email', $email)->get(1)->getRowArray();
    }

    private function create(string $email, ?string $name, int $now, bool $verified): int
    {
        $date = self::utc($now);
        $this->insert('parents', [
            'email' => $email, 'full_name' => $name, 'status' => $verified ? 'active' : 'pending_email',
            'verified_at' => $verified ? $date : null, 'created_at' => $date, 'updated_at' => $date,
        ]);
        return (int) $this->db->insertID();
    }

    private function link(int $id, string $issuer, string $subject, int $now): void
    {
        $this->insert('parent_identities', [
            'parent_id' => $id, 'issuer' => $issuer, 'subject' => $subject, 'linked_at' => self::utc($now),
        ]);
        $this->log($id, $issuer === 'local' ? 'local_added' : 'google_added', $now);
    }

    private function addCredential(int $id, string $email, string $hash, int $now): void
    {
        $this->link($id, 'local', $email, $now);
        $this->insert('parent_credentials', [
            'parent_id' => $id, 'password_hash' => $hash, 'changed_at' => self::utc($now),
        ]);
        $this->insert('consents', [
            'parent_id' => $id, 'purpose' => 'parent_terms_privacy', 'policy_version' => self::POLICY,
            'action' => 'accept', 'recorded_at' => self::utc($now), 'verification_method' => 'checkbox',
        ]);
    }

    public function register(string $name, string $email, string $hash, int $now): ?int
    {
        if ($this->byEmail($email) !== null) {
            return null;
        }
        return $this->transaction(function () use ($name, $email, $hash, $now) {
            $id = $this->create($email, $name, $now, false);
            $this->addCredential($id, $email, $hash, $now);
            return $id;
        });
    }

    public function active(string $digest, int $now): ?array
    {
        $row = $this->db->table('family_sessions s')
            ->select('s.parent_id, s.mode, s.expires_at, s.auth_at, p.status AS account_status, p.email, p.verified_at, g.subject, c.id AS credential_id')
            ->join('parents p', 'p.id = s.parent_id')
            ->join('parent_credentials c', 'c.parent_id = p.id', 'left')
            ->join('parent_identities g', 'g.parent_id = p.id AND g.issuer = ' . $this->db->escape(GoogleIdentity::ISSUER), 'left')
            ->where('s.session_digest', $digest)->whereIn('s.mode', ['pending_guardian', 'parent', 'child'])
            ->where('s.revoked_at', null)->whereIn('p.status', ['active', 'pending_email'])
            ->where('s.last_seen_at >', self::utc($now - self::IDLE))
            ->where('s.expires_at >', self::utc($now))->get(1)->getRowArray();
        if ($row !== null) {
            $row['expires_at'] = $this->recordActivity($digest, $row, $now);
        }
        return $row;
    }

    public function recordActivity(string $digest, array $session, int $now, bool $playing = false): string
    {
        $date = self::utc($now);
        $expiry = $session['expires_at'];
        if ($session['account_status'] === 'active' && ($session['mode'] !== 'child' || $playing)) {
            $expiry = max($expiry, self::utc($now + self::LIFETIME));
        }
        $this->write($this->db->table('family_sessions')
            ->where('session_digest', $digest)->where('revoked_at', null)
            ->where('last_seen_at >', self::utc($now - self::IDLE))
            ->where('last_seen_at <=', $date)->where('expires_at >', $date)
            ->update(['last_seen_at' => $date, 'expires_at' => $expiry]));
        return $expiry;
    }

    public function revoke(string $digest, int $now): void
    {
        $this->write($this->db->table('family_sessions')->where('session_digest', $digest)
            ->where('revoked_at', null)->update(['revoked_at' => self::utc($now)]));
    }

    public function revokeAll(int $id, int $now): void
    {
        $this->write($this->db->table('family_sessions')->where('parent_id', $id)
            ->where('revoked_at', null)->update(['revoked_at' => self::utc($now)]));
    }

    private function open(int $id, ?string $previous, string $digest, int $now, string $method): void
    {
        $expiry = self::utc($now + self::LIFETIME);
        if ($previous !== null) {
            $old = $this->active($previous, $now);
            if ($old === null || (int) $old['parent_id'] !== $id) {
                throw new DomainException('owner');
            }
            $this->revoke($previous, $now);
            if ($this->db->affectedRows() !== 1) {
                throw new DomainException('owner');
            }
            $expiry = $old['expires_at'];
        }
        $date = self::utc($now);
        $this->write($this->db->table('parents')->where('id', $id)
            ->update(['last_login_at' => $date, 'updated_at' => $date]));
        $this->insert('family_sessions', [
            'session_digest' => $digest, 'parent_id' => $id, 'mode' => 'pending_guardian',
            'auth_at' => $date, 'last_seen_at' => $date, 'expires_at' => $expiry,
        ]);
        $this->log($id, ($previous ? 'reauth_' : 'login_') . $method, $now);
    }

    public function issue(string $subject, ?string $previous, string $digest, int $now,
        ?string $email = null, bool $link = false): void
    {
        $this->transaction(function () use ($subject, $previous, $digest, $now, $email, $link) {
            $google = $this->db->table('parent_identities i')->select('p.id, p.status')
                ->join('parents p', 'p.id = i.parent_id')->where('i.issuer', GoogleIdentity::ISSUER)
                ->where('i.subject', $subject)->get(1)->getRowArray();
            if ($link) {
                $owner = $previous === null ? null : $this->active($previous, $now);
                if ($google !== null || !$owner || !$owner['verified_at'] || $owner['subject'] !== null
                    || $owner['email'] !== $email || $owner['auth_at'] < self::utc($now - 300)) {
                    throw new DomainException('link');
                }
                $id = (int) $owner['parent_id'];
                $this->link($id, GoogleIdentity::ISSUER, $subject, $now);
            } elseif ($google === null && $previous === null) {
                if (!$email || $this->byEmail($email) !== null) {
                    throw new DomainException('link');
                }
                $id = $this->create($email, null, $now, true);
                $this->link($id, GoogleIdentity::ISSUER, $subject, $now);
            } elseif (($google['status'] ?? null) === 'active') {
                $id = (int) $google['id'];
            } else {
                throw new DomainException('owner');
            }
            $this->open($id, $previous, $digest, $now, 'google');
        });
    }

    public function issuePassword(array $account, ?string $previous, string $digest, int $now, ?string $rehash): void
    {
        $this->transaction(function () use ($account, $previous, $digest, $now, $rehash) {
            $id = (int) $account['id'];
            $this->lock($id);
            $fresh = $this->byEmail($account['email']);
            if (!in_array($fresh['status'] ?? null, ['pending_email', 'active'], true)
                || $account['password_hash'] !== $fresh['password_hash']) {
                throw new DomainException('credentials');
            }
            if ($rehash !== null) {
                $this->write($this->db->table('parent_credentials')->where('parent_id', $id)
                    ->update(['password_hash' => $rehash, 'changed_at' => self::utc($now)]));
            }
            $this->open($id, $previous, $digest, $now, 'password');
        });
    }

    public function attachPassword(string $session, string $hash, int $now): string
    {
        return $this->transaction(function () use ($session, $hash, $now) {
            $row = $this->active($session, $now);
            if (!$row || !$row['verified_at'] || !$row['subject'] || $row['credential_id'] !== null
                || $row['auth_at'] < self::utc($now - 300)) {
                throw new DomainException('owner');
            }
            $this->addCredential((int) $row['parent_id'], $row['email'], $hash, $now);
            return $row['email'];
        });
    }

    public function makeToken(int $id, bool $reset, int $now): ?string
    {
        $table = $reset ? 'password_resets' : 'email_verifications';
        return $this->transaction(function () use ($id, $table, $now, $reset) {
            $this->lock($id);
            $last = $this->db->table($table)->where('parent_id', $id)->orderBy('id', 'DESC')->get(1)->getRowArray();
            if ($last && $last['created_at'] > self::utc($now - 60)) {
                return null;
            }
            $this->invalidate($table, $id, $now);
            $token = bin2hex(random_bytes(32));
            $this->insert($table, [
                'parent_id' => $id, 'token_digest' => hash('sha256', $token),
                'created_at' => self::utc($now), 'expires_at' => self::utc($now + ($reset ? 1800 : 86400)),
            ]);
            return $token;
        });
    }

    private function invalidate(string $table, int $id, int $now): void
    {
        $this->write($this->db->table($table)->where('parent_id', $id)->where('used_at', null)
            ->update(['used_at' => self::utc($now)]));
    }

    public function redeem(string $token, ?string $hash, int $now): string
    {
        $table = $hash !== null ? 'password_resets' : 'email_verifications';
        return $this->transaction(function () use ($token, $hash, $now, $table) {
            $row = $this->db->table($table . ' t')->select('t.id, t.parent_id, p.email')
                ->join('parents p', 'p.id = t.parent_id')->where('t.token_digest', hash('sha256', $token))
                ->whereIn('p.status', ['active', 'pending_email'])->where('t.used_at', null)
                ->where('t.expires_at >', self::utc($now))->get(1)->getRowArray();
            if (!$row) {
                throw new DomainException('token');
            }
            $id = (int) $row['parent_id'];
            $this->lock($id);
            $this->write($this->db->table($table)->where('id', $row['id'])->where('used_at', null)
                ->where('expires_at >', self::utc($now))->update(['used_at' => self::utc($now)]));
            if ($this->db->affectedRows() !== 1) {
                throw new DomainException('token');
            }
            $date = self::utc($now);
            if ($hash !== null) {
                $this->write($this->db->table('parent_credentials')->where('parent_id', $id)
                    ->update(['password_hash' => $hash, 'changed_at' => $date]));
                $this->invalidate('email_verifications', $id, $now);
                $this->revokeAll($id, $now);
            }
            $this->write($this->db->table('parents')->where('id', $id)
                ->update(['status' => 'active', 'verified_at' => $date, 'updated_at' => $date]));
            $this->log($id, $hash === null ? 'email_verified' : 'password_reset', $now);
            return $row['email'];
        });
    }

    private function write(bool $success): void
    {
        if (!$success) {
            throw new RuntimeException('Penyimpanan identitas gagal.');
        }
    }
}
