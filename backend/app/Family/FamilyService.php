<?php

declare(strict_types=1);

namespace App\Family;

use App\Identity\IdentityRepository;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\Session\SessionInterface;
use DomainException;
use RuntimeException;
use Throwable;

final class FamilyService
{
    public const POLICY = 'family-preview-1';
    public const PURPOSE = 'child_profiles';
    public const LEASE = 12;
    private int $parent;
    private int $now;
    private array $session;
    private bool $consent;
    private ?string $rotate = null;

    public function __construct(
        private readonly BaseConnection $db,
        private readonly SessionInterface $browser,
        private readonly ?GuardianVerifier $verifier = null,
    ) {
    }

    private function require(bool $allowed, int $status = 403): void
    {
        if (!$allowed) {
            throw new DomainException('family', $status);
        }
    }

    public function execute(string $action, array $input = [], string $id = '', string $key = '', string $etag = '', string $world = ''): array
    {
        $handle = $this->browser->get('family_handle');
        $this->require(is_string($handle), 401);
        $design = in_array($action,['design-list','design-battle','design-view','design-create','design-edit'],true);
        $this->require($design ? in_array(ENVIRONMENT,['development','testing'],true)
            : ($this->verifier !== null && ENVIRONMENT === 'testing'));
        $this->now = time();
        $this->rotate = null;
        $digest = hash('sha256', $handle);
        $owner = $this->db->table('family_sessions')->select('parent_id')->where('session_digest', $digest)->get()->getRow();
        $this->require($owner !== null, 401);
        $this->parent = (int) $owner->parent_id;
        if (!$this->db->transBegin()) {
            throw new RuntimeException();
        }
        try {
            // Urutan tunggal untuk penulisan, pergantian perangkat dan pencabutan tiap keluarga.
            if ($this->db->DBDriver === 'MySQLi') {
                $this->db->query('SELECT id FROM parents WHERE id = ? FOR UPDATE', [$this->parent])->getRow();
            }
            $row = $this->db->table('family_sessions s')->select('s.*, p.verified_at, p.status AS account_status')
                ->join('parents p', 'p.id=s.parent_id')->where('s.parent_id', $this->parent)
                ->where('s.session_digest', $digest)->where('s.revoked_at', null)->where('p.status', 'active')
                ->where('s.expires_at >', $this->date())->where('s.last_seen_at >', $this->date(-IdentityRepository::IDLE))
                ->get()->getRowArray();
            $this->require($row !== null, 401);
            $this->require($row['verified_at'] !== null);
            if ($row['mode'] !== 'child') {
                (new IdentityRepository($this->db))->recordActivity($digest, $row, $this->now);
            }
            $this->session = $row;
            if ($design) {
                $this->require($row['mode'] === 'pending_guardian');
                $result = (new DesignProfiles($this->db,$this->parent))->execute($action,$input,$id,$key,$etag);
            } else {
                $entry = $this->history()->get(1)->getRowArray();
                $this->consent = ($entry['action'] ?? '') === 'grant' && $entry['policy_version'] === self::POLICY;
                $result = $this->dispatch($action, $input, $id, $key, $etag, $world);
            }
            if (!$this->db->transStatus() || !$this->db->transCommit()) {
                throw new RuntimeException();
            }
        } catch (Throwable $error) {
            $this->db->transRollback();
            throw $error;
        }
        if ($this->rotate !== null) {
            $this->browser->removeTempdata('google_flow');
            $this->browser->regenerate(true);
            $this->browser->set('family_handle', $this->rotate);
            service('security')->generateHash();
        }
        return $result;
    }

    private function date(int $offset = 0): string
    {
        return gmdate('Y-m-d H:i:s', $this->now + $offset);
    }

    private function history(): \CodeIgniter\Database\BaseBuilder
    {
        return $this->db->table('consents')->select('purpose,policy_version,action,recorded_at,verification_method')
            ->where('parent_id', $this->parent)->where('purpose', self::PURPOSE)->orderBy('id', 'DESC');
    }

    private function changeMode(string $mode, ?int $child = null): void
    {
        if ($this->session['active_child_id'] && $this->db->tableExists($this->db->getPrefix().'learning_sessions',false)) {
            $this->db->table('learning_sessions')->where('child_id',$this->session['active_child_id'])
                ->where('status','active')->set('version','version+1',false)->update(['status'=>'paused']);
        }
        $this->rotate = bin2hex(random_bytes(32));
        $this->db->table('family_sessions')->where('id', $this->session['id'])->where('revoked_at', null)
            ->update(['mode' => $mode, 'active_child_id' => $child, 'last_seen_at' => $this->date(),
                'session_digest' => hash('sha256', $this->rotate), 'guardian_verified_at' => $this->date()]);
        $this->require($this->db->affectedRows() === 1, 401);
        $this->browser->remove('family_privilege');
    }

    private function gate(string $action, array $input): array
    {
        $intent = $input['intent'] ?? '';
        $child = $this->session['mode'] === 'child';
        $this->require(in_array($intent, $child ? ['switch'] :
            ($this->session['mode'] === 'parent' ? ['manage','grant','withdraw','delete'] : ['enter']), true));
        $target = $input['target'] ?? '';
        $this->require(is_string($target) && ($intent === 'delete' ? (bool) preg_match('/^[a-f0-9]{32}$/D', $target) : $target === ''), 422);
        $binding = [$this->session['session_digest'], $this->parent, $intent, $target];
        if ($action === 'challenge') {
            $this->require(!array_diff_key($input, array_flip(['intent','target'])), 422);
            $nonce = bin2hex(random_bytes(24));
            $this->browser->set('family_challenge', [$binding, $nonce, $this->now + 120]);
            return ['challenge' => $nonce, 'method' => $this->verifier->verificationMethod()];
        }
        $stored = $this->browser->get('family_challenge');
        $this->browser->remove('family_challenge');
        $this->require(is_array($stored) && $stored[0] === $binding && $stored[2] > $this->now
            && !array_diff_key($input, array_flip(['intent','target','challenge','proof']))
            && ($input['challenge'] ?? null) === $stored[1] && is_string($input['proof'] ?? null)
            && $this->verifier->verify($this->parent, $intent, $target, $stored[1], $input['proof']));
        $this->changeMode('parent');
        $this->browser->set('family_privilege', [hash('sha256', $this->rotate), $intent, $target, $this->now + 300]);
        return ['mode' => 'parent'];
    }

    private function privileged(string $intent, string $target = ''): void
    {
        $proof = $this->browser->get('family_privilege');
        $this->require(is_array($proof) && $proof[0] === $this->session['session_digest']
            && $proof[1] === $intent && $proof[2] === $target && $proof[3] > $this->now);
        $this->browser->remove('family_privilege');
    }

    private function dispatch(string $action, array $input, string $id, string $key, string $etag, string $world): array
    {
        if (in_array($action, ['challenge','verify'], true)) {
            return $this->gate($action, $input);
        }
        $mode = $this->session['mode'];
        $this->require($this->session['guardian_verified_at'] && in_array($mode, ['parent','child'], true));
        if ($mode === 'child') {
            $this->require($this->consent && $this->session['active_child_id'] !== null);
            $learning = str_starts_with($action, 'learn-');
            $this->require($learning || in_array($action, ['context','pulse','settings','avatar','saveAvatar','worlds','stages'], true));
            $row = $this->profiles()->where('c.id', $this->session['active_child_id'])->get()->getRowArray();
            $this->require($row !== null && (in_array($action, ['context','pulse'], true) || $row['public_id'] === $id), 404);
            $this->require($learning || $action === 'saveAvatar' || $input === [], 422);
            $clock = $this->clock($row, $action === 'pulse');
            if ($learning) {
                $this->require(!$clock['ended']);
                $result = (new \App\Learning\Engine($this->db, (int) $row['id'], $this->now))
                    ->run(substr($action,6), $world, $input, $key, $etag);
                if (($result['status'] ?? '') === 'active' && $action !== 'learn-read') {
                    $clock = $this->clock($row,true);
                    if (!$clock['ended']) $this->renewPlaySession();
                }
                if (($result['status'] ?? '') === 'paused' && empty($result['replayed']) && $action === 'learn-events') {
                    $unused = max(0,(int) $row['lease_until']-$this->now);
                    $this->db->table('children')->where(['parent_id'=>$this->parent,'id'=>$row['id']])
                        ->update(['used_seconds'=>max(0,(int) $row['used_seconds']-$unused),'lease_until'=>null]);
                }
                return $result + ['remaining'=>$clock['remaining']];
            }
            if ($action === 'worlds' || $action === 'stages') {
                $this->require(!$clock['ended']);
                return \App\Adventure\WorldCatalog::read($action, $world);
            }
            if ($action === 'avatar' || $action === 'saveAvatar') {
                $this->require(!$clock['ended']);
                return (new AvatarRepository($this->db))->access((int) $row['id'],
                    $action === 'saveAvatar' ? $input : null, $etag, $this->date());
            }
            if ($action === 'settings') {
                $this->require(!$clock['ended']);
                return $this->settings($row);
            }
            if ($action === 'pulse' && !$clock['ended']) $this->renewPlaySession();
            return ['mode'=>'child','hasConsent'=>true,'clock'=>$clock,
                'active'=>$clock['ended'] ? null : $this->card($row) + $this->settings($row)];
        }
        if ($action === 'context') {
            return ['mode'=>'parent','hasConsent'=>$this->consent];
        }
        if ($action === 'history') {
            return ['granted'=>$this->consent,'policyVersion'=>self::POLICY,'purpose'=>self::PURPOSE,
                'history'=>$this->history()->get()->getResultArray()];
        }
        if ($action === 'consent') {
            $choice = $input['action'] ?? '';
            $this->require(count($input) === 3 && ($input['purpose'] ?? '') === self::PURPOSE
                && ($input['policyVersion'] ?? '') === self::POLICY && in_array($choice, ['grant','withdraw'], true), 422);
            $this->privileged($choice);
            $this->require($this->consent !== ($choice === 'grant'), 409);
            $this->db->table('consents')->insert(['parent_id'=>$this->parent,'purpose'=>self::PURPOSE,
                'policy_version'=>self::POLICY,'action'=>$choice,'recorded_at'=>$this->date(),
                'verification_method'=>$this->verifier->verificationMethod()]);
            if ($choice === 'withdraw') {
                $this->db->table('family_sessions')->where('parent_id',$this->parent)->where('revoked_at',null)
                    ->update(['revoked_at'=>$this->date(),'active_child_id'=>null]);
            }
            return ['granted'=>$choice === 'grant'];
        }
        if ($action === 'job') {
            $job = $this->jobs()->where('public_id',$id)->get()->getRowArray();
            $this->require($job !== null, 404);
            return $job;
        }
        $this->require($this->consent);
        if ($action === 'list') {
            return ['profiles'=>array_map($this->card(...), $this->profiles()->orderBy('c.id')->get()->getResultArray()),
                'jobs'=>$this->jobs()->orderBy('id','DESC')->get()->getResultArray()];
        }
        if ($action === 'create' || $action === 'delete') {
            $this->require((bool) preg_match('/^[a-zA-Z0-9_-]{16,100}$/D', $key), 422);
            $key = hash('sha256', $key);
            if ($action === 'create') {
                return $this->create($key, $input);
            }
            $this->require($input === ['confirm'=>true], 422);
            return $this->remove($key, $id);
        }
        $row = $this->profiles()->where('c.public_id',$id)->get()->getRowArray();
        $this->require($row !== null, 404);
        if ($action === 'avatar' || $action === 'saveAvatar') {
            return (new AvatarRepository($this->db))->access((int) $row['id'],
                $action === 'saveAvatar' ? $input : null, $etag, $this->date());
        }
        if ($action === 'view') {
            return $this->card($row);
        }
        if ($action === 'settings') {
            return $this->settings($row);
        }
        if ($action === 'activate') {
            $this->require($input === [], 422);
            // Satu perangkat memegang profil. Sisa waktu mengikuti profil saat serah terima.
            $this->db->table('family_sessions')->where('parent_id',$this->parent)->where('active_child_id',$row['id'])
                ->where('revoked_at',null)->update(['revoked_at'=>$this->date(),'active_child_id'=>null]);
            if ($this->clock($row, false)['ended']) {
                $this->db->table('children')->where('id',$row['id'])->update(['used_seconds'=>0,'lease_until'=>null]);
            }
            $this->changeMode('child',(int) $row['id']);
            return ['mode'=>'child'];
        }
        $this->require(in_array($action, ['edit','save'], true), 403);
        $this->require($etag !== '', 428);
        $version = (int) ($action === 'edit' ? $row['version'] : $row['settings_version']);
        $this->require($etag === '"'.$version.'"', 412);
        if ($action === 'edit') {
            $values = $this->profileInput($input);
            $this->db->table('children')->where('parent_id',$this->parent)->where('id',$row['id'])
                ->where('version',$version)->update($values + ['version'=>$version+1]);
        } else {
            $values = $this->preferences($input);
            $this->db->table('child_settings')->where('child_id',$row['id'])->where('version',$version)
                ->update($values + ['version'=>$version+1]);
        }
        $this->require($this->db->affectedRows() === 1, 412);
        return ['version'=>$version+1];
    }

    private function profiles(): \CodeIgniter\Database\BaseBuilder
    {
        return $this->db->table('children c')->select('c.*, s.preferences, s.limit_seconds, s.version AS settings_version')
            ->join('child_settings s','s.child_id=c.id')->where('c.parent_id',$this->parent)->where('c.status','active');
    }

    private function jobs(): \CodeIgniter\Database\BaseBuilder
    {
        return $this->db->table('deletion_jobs')->select('public_id,status,requested_at,completed_at')
            ->where('parent_id',$this->parent);
    }

    private function card(array $row): array
    {
        return ['id'=>$row['public_id'],'alias'=>$row['alias'],'avatar'=>(int) $row['avatar'],'version'=>(int) $row['version']];
    }

    private function settings(array $row): array
    {
        return ['settings'=>json_decode($row['preferences'],true,4,JSON_THROW_ON_ERROR) +
            ['limitSeconds'=>isset($row['limit_seconds']) ? (int) $row['limit_seconds'] : null],
            'settingsVersion'=>(int) $row['settings_version']];
    }

    private function profileInput(array $input): array
    {
        $alias = is_string($input['alias'] ?? null) ? trim($input['alias']) : '';
        $this->require(count($input) === 2 && preg_match("/^\p{L}[\p{L}\p{M} '\x{2019}-]{0,23}$/uD", $alias)
            && in_array($input['avatar'] ?? null,[0,1,2],true),422);
        return ['alias'=>$alias,'avatar'=>$input['avatar']];
    }

    private function preferences(array $input): array
    {
        $flags = ['sound','music','effects','narration','reducedMotion','contrast','visual','audio','reminder','breaks'];
        $this->require(count($input) === count($flags)+5 && in_array($input['language'] ?? null,['id','en'],true)
            && array_key_exists('limitSeconds',$input),422);
        foreach ($flags as $flag) {
            $this->require(is_bool($input[$flag] ?? null),422);
        }
        foreach (['musicVolume','effectsVolume','narrationVolume'] as $volume) {
            $this->require(is_int($input[$volume] ?? null) && $input[$volume]>=0 && $input[$volume]<=100,422);
        }
        $limit = $input['limitSeconds'];
        $this->require($limit === null || (is_int($limit) && $limit > 0 && $limit <= IdentityRepository::LIFETIME),422);
        unset($input['limitSeconds']);
        return ['preferences'=>json_encode($input,JSON_THROW_ON_ERROR),'limit_seconds'=>$limit];
    }

    private function create(string $key, array $input): array
    {
        $this->require(is_array($input['settings'] ?? null),422);
        $settings = $this->preferences($input['settings']);
        unset($input['settings']);
        $values = $this->profileInput($input);
        $digest = hash('sha256',json_encode([$values,$settings],JSON_THROW_ON_ERROR));
        $old = $this->db->table('children')->where('parent_id',$this->parent)->where('create_key',$key)->get()->getRowArray();
        if ($old) {
            $this->require($old['status'] === 'active' && $old['request_digest'] === $digest,409);
            return $this->card($old);
        }
        $profile = $values + ['parent_id'=>$this->parent,'public_id'=>bin2hex(random_bytes(16)),
            'created_at'=>$this->date(),'status'=>'active','create_key'=>$key,'request_digest'=>$digest,'version'=>1];
        $this->db->table('children')->insert($profile);
        $this->db->table('child_settings')->insert(['child_id'=>$this->db->insertID()] + $settings);
        return $this->card($profile);
    }

    private function remove(string $key, string $id): array
    {
        $row = $this->db->table('children')->where('parent_id',$this->parent)->where('public_id',$id)->get()->getRowArray();
        $this->require($row !== null,404);
        $existing = $this->db->table('deletion_jobs')->where('parent_id',$this->parent)->where('request_key',$key)->get()->getRowArray();
        if ($existing) {
            $this->require($existing['child_id'] === $row['id'],409);
            return ['public_id'=>$existing['public_id'],'status'=>$existing['status']];
        }
        $this->privileged('delete',$id);
        $this->require($row['status'] === 'active',409);
        $job = ['public_id'=>bin2hex(random_bytes(16)),'status'=>'pending'];
        $this->db->table('deletion_jobs')->insert($job + ['parent_id'=>$this->parent,'child_id'=>$row['id'],
            'request_key'=>$key,'requested_at'=>$this->date()]);
        $this->db->table('children')->where('id',$row['id'])->update(['status'=>'pending']);
        $this->db->table('family_sessions')->where('parent_id',$this->parent)->where('active_child_id',$row['id'])
            ->update(['revoked_at'=>$this->date(),'active_child_id'=>null]);
        return $job;
    }

    // Setiap tab memakai jendela waktu server yang sama. Hanya perpanjangan baru dihitung.
    private function renewPlaySession(): void
    {
        (new IdentityRepository($this->db))->recordActivity(
            $this->session['session_digest'], $this->session, $this->now, playing: true
        );
    }

    private function clock(array $row, bool $pulse): array
    {
        $until = (int) $row['lease_until'];
        $used = (int) $row['used_seconds'];
        $limit = isset($row['limit_seconds']) ? (int) $row['limit_seconds'] : null;
        $spent = max(0, $used - max(0,$until-$this->now));
        $remaining = $limit === null ? null : max(0,$limit-$spent);
        $window = min(self::LEASE, $remaining ?? self::LEASE);
        if ($pulse && $window > 0) {
            $until = $this->now + $window;
            $this->db->table('children')->where('parent_id',$this->parent)->where('id',$row['id'])
                ->update(['lease_until'=>$until,'used_seconds'=>$spent+$window]);
            $this->db->table('family_sessions')->where('id',$this->session['id'])->update(['last_seen_at'=>$this->date()]);
        }
        return ['remaining'=>$remaining,'ended'=>$remaining === 0,'leaseSeconds'=>min($window,max(0,$until-$this->now))];
    }
}
