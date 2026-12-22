<?php

declare(strict_types=1);

use App\Database\Migrations\CreateFamilyProfiles;
use App\Database\Migrations\CreateAvatars;
use App\Database\Migrations\CreateParentIdentity;
use App\Family\DeletionProcessor;
use App\Family\FamilyService;
use App\Learning\MathBattle;
use App\Family\GuardianVerifier;
use App\Identity\IdentityRepository;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\FeatureTestTrait;
use Config\Database;
use Config\GoogleIdentity;
use Config\Services;

require_once APPPATH . 'Database/Migrations/2026-12-19-000001_CreateParentIdentity.php';
require_once APPPATH . 'Database/Migrations/2026-12-19-000002_CreateFamilyProfiles.php';
require_once APPPATH . 'Database/Migrations/2026-12-19-000003_CreateAvatars.php';

require_once APPPATH . 'Database/Migrations/2026-12-19-000004_CreateLearning.php';

final class FamilyTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    private BaseConnection $familyDb;
    private FamilyService $family;
    private array $parents = [];
    private array $profiles = [];

    protected function setUp(): void
    {
        Services::reset();
        parent::setUp();
        $this->familyDb = Database::connect('tests', false);
        self::assertSame(':memory:', $this->familyDb->getDatabase());
        $forge = Database::forge($this->familyDb);
        (new CreateParentIdentity($forge))->up();
        (new CreateFamilyProfiles($forge))->up();
        (new CreateAvatars($forge))->up();
        (new \App\Database\Migrations\CreateLearning($forge))->up();
        require_once APPPATH.'Database/Migrations/2026-12-22-000005_AddMathSingleAttemptState.php';
        (new \App\Database\Migrations\AddMathSingleAttemptState($forge))->up();
        $identity = new IdentityRepository($this->familyDb);
        Services::injectMock('identityRepository', $identity);
        $verifier = $this->createStub(GuardianVerifier::class);
        $verifier->method('verificationMethod')->willReturn('synthetic');
        $verifier->method('verify')->willReturnCallback(
            static fn ($parent, $intent, $target, $challenge, $proof) => $proof === "test:$parent:$challenge"
        );
        $this->family = new FamilyService($this->familyDb, session(), $verifier);
        foreach (['a', 'b'] as $family) {
            $address = "$family@example.test";
            $handle = "fixture-$family";
            $identity->issue($family, null, hash('sha256', $handle), time(), $address);
            $this->parents[$family] = $handle;
            $this->useFamily($family);
            $this->gate('enter');
            $this->gate('grant');
            $this->familyAction('consent', $this->consent('grant'));
            foreach (['Luna', 'Sora'] as $alias) {
                $this->profiles[$family][] = $this->familyAction('create', [
                    'alias'=>$alias, 'avatar'=>0, 'settings'=>$this->settings(),
                ], key: "$family-$alias-abcdefghijkl");
            }
            $this->parents[$family] = session()->get('family_handle');
        }
        $this->useFamily('a');
    }

    protected function tearDown(): void
    {
        service('superglobals')->unsetServer('HTTPS');
        $this->familyDb->close();
        $_SESSION = [];
        parent::tearDown();
        Services::reset();
    }

    private function useFamily(string $family): void
    {
        session()->set('family_handle', $this->parents[$family]);
    }

    private function familyAction(string $action, array $input = [], string $id = '', string $key = '', string $tag = ''): array
    {
        return $this->family->execute($action, $input, $id, $key, $tag);
    }

    private function blocked(int $status, callable $call): void
    {
        try {
            $call();
            self::fail('Operasi seharusnya ditolak.');
        } catch (DomainException $error) {
            self::assertSame($status, $error->getCode());
        }
    }

    private function gate(string $intent, string $target = ''): void
    {
        $handle = session()->get('family_handle');
        $owner = $this->familyDb->table('family_sessions')->where('session_digest', hash('sha256', $handle))->get()->getRow();
        $binding = ['intent'=>$intent,'target'=>$target];
        $challenge = $this->familyAction('challenge', $binding)['challenge'];
        $this->familyAction('verify', $binding + ['challenge'=>$challenge,'proof'=>"test:$owner->parent_id:$challenge"]);
        self::assertNotSame($handle, session()->get('family_handle'));
    }

    private function consent(string $action): array
    {
        return ['action'=>$action,'purpose'=>FamilyService::PURPOSE,'policyVersion'=>FamilyService::POLICY];
    }

    private function settings(?int $seconds = null): array
    {
        return ['language'=>'id','sound'=>false,'music'=>false,'effects'=>false,'narration'=>true,
            'reducedMotion'=>false,'contrast'=>false,'visual'=>true,'audio'=>false,'reminder'=>true,'breaks'=>true,
            'musicVolume'=>50,'effectsVolume'=>50,'narrationVolume'=>70,'limitSeconds'=>$seconds];
    }

    public function testE02FamilyAndSiblingIsolationAndSwitch(): void
    {
        [$first, $second] = $this->profiles['a'];
        $foreign = $this->profiles['b'][0]['id'];
        self::assertCount(2, $this->familyAction('list')['profiles']);
        $this->blocked(404, fn () => $this->familyAction('view', id:$foreign));
        $this->blocked(404, fn () => $this->familyAction('activate', id:$foreign));
        $this->familyAction('activate', id:$first['id']);
        $this->blocked(403, fn () => $this->familyAction('list'));
        $this->blocked(404, fn () => $this->familyAction('settings', id:$second['id']));
        $this->blocked(404, fn () => $this->familyAction('settings', id:$foreign));
        self::assertSame($first['id'], $this->familyAction('context')['active']['id']);
        $old = session()->get('family_handle');
        $this->gate('switch');
        self::assertSame('parent', $this->familyAction('context')['mode']);
        $this->familyAction('activate', id:$second['id']);
        self::assertSame($second['id'], $this->familyAction('context')['active']['id']);
        session()->set('family_handle', $old);
        $this->blocked(401, fn () => $this->familyAction('context'));
        $this->useFamily('b');
        $this->blocked(404, fn () => $this->familyAction('view', id:$first['id']));
    }

    public function testE03WithdrawalRevokesAndDisallowsReplay(): void
    {
        $otherDevice = 'device-a';
        $repository = new IdentityRepository($this->familyDb);
        $repository->issue('a', null, hash('sha256',$otherDevice), time(), 'a@example.test');
        session()->set('family_handle', $otherDevice);
        $this->gate('enter');
        $this->familyAction('activate', id:$this->profiles['a'][0]['id']);
        $this->familyAction('learn-start',['stageVersionId'=>'pattern-1'],$this->profiles['a'][0]['id'],'before-withdrawal');
        $childSession = session()->get('family_handle');
        $this->useFamily('a');
        $this->blocked(403, fn () => $this->familyAction('consent', $this->consent('withdraw')));
        $this->gate('withdraw');
        self::assertFalse($this->familyAction('consent', $this->consent('withdraw'))['granted']);
        $this->blocked(401, fn () => $this->familyAction('consent', $this->consent('withdraw')));
        session()->set('family_handle', $childSession);
        $this->blocked(401,fn ()=>$this->family->execute('learn-read',id:$this->profiles['a'][0]['id'],world:'current'));
        $this->blocked(401, fn () => $this->familyAction('pulse'));
        $repository->issue('a', null, hash('sha256',$otherDevice), time(), 'a@example.test');
        session()->set('family_handle', $otherDevice);
        $this->gate('enter');
        self::assertFalse($this->familyAction('history')['granted']);
        $this->blocked(403, fn () => $this->familyAction('list'));
        $this->useFamily('b');
        self::assertCount(2, $this->familyAction('list')['profiles']);
    }

    public function testE07RetryAndRestoreOnlyRemovesRequestedChild(): void
    {
        [$first, $sibling] = $this->profiles['a'];
        $id = $first['id'];
        $this->familyAction('activate',id:$id);
        $this->familyAction('learn-start',['stageVersionId'=>'pattern-1'],$id,'before-delete-key');
        $this->gate('switch');
        $key = 'delete-fixture-123';
        $this->blocked(403, fn () => $this->familyAction('delete', ['confirm'=>true], $id, $key));
        $this->gate('delete', $id);
        $job = $this->familyAction('delete', ['confirm'=>true], $id, $key);
        self::assertSame($job, $this->familyAction('delete', ['confirm'=>true], $id, $key));
        $this->blocked(404, fn () => $this->familyAction('view', id:$id));
        $worker = new DeletionProcessor($this->familyDb);
        $p = $this->familyDb->getPrefix();
        $this->familyDb->query("CREATE TRIGGER block_purge BEFORE DELETE ON {$p}child_settings BEGIN SELECT RAISE(ABORT,'synthetic retry'); END");
        try {
            $worker->process($job['public_id']);
            self::fail('Kegagalan fixture tidak dideteksi.');
        } catch (RuntimeException) {
            self::assertSame('failed', $this->familyAction('job', id:$job['public_id'])['status']);
        }
        $this->familyDb->query('DROP TRIGGER block_purge');
        $worker->process($job['public_id']);
        $worker->process($job['public_id']);
        self::assertSame('completed', $this->familyAction('job', id:$job['public_id'])['status']);
        $this->familyDb->table('children')->where('public_id',$id)->update(['status'=>'active','alias'=>'Restored','avatar'=>0]);
        $restored = $this->familyDb->table('children')->where('public_id',$id)->get()->getRow();
        $this->familyDb->table('child_settings')->insert(['child_id'=>$restored->id,'preferences'=>json_encode($this->settings())]);
        $worker->replay([hash('sha256',$id)]);
        foreach (['learning_sessions','learning_requests','challenges'] as $table) {
            self::assertSame(0,$this->familyDb->table($table)->countAllResults());
        }
        $this->blocked(404, fn () => $this->familyAction('view', id:$id));
        self::assertSame($sibling['id'], $this->familyAction('list')['profiles'][0]['id']);
        $this->useFamily('b');
        $this->blocked(404, fn () => $this->familyAction('job', id:$job['public_id']));
        self::assertCount(2, $this->familyAction('list')['profiles']);
    }

    public function testCrudVersionIdempotencyAndServerLimit(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $replay = ['alias'=>'Luna','avatar'=>0,'settings'=>$this->settings()];
        self::assertSame($id, $this->familyAction('create', $replay, key:'a-Luna-abcdefghijkl')['id']);
        $this->blocked(409, fn () => $this->familyAction('create', ['alias'=>'Éli'] + $replay, key:'a-Luna-abcdefghijkl'));
        $this->blocked(428, fn () => $this->familyAction('edit', id:$id));
        $this->familyAction('edit', ['alias'=>'Éli','avatar'=>2], $id, tag:'"1"');
        $this->blocked(412, fn () => $this->familyAction('edit', ['alias'=>'Éla','avatar'=>1], $id, tag:'"1"'));
        self::assertSame('Éli', $this->familyAction('view', id:$id)['alias']);
        $this->familyAction('save', $this->settings(4), $id, tag:'"1"');
        self::assertNull($this->familyAction('settings', id:$this->profiles['a'][1]['id'])['settings']['limitSeconds']);
        $this->familyAction('activate', id:$id);
        self::assertSame(4, $this->familyAction('pulse')['clock']['leaseSeconds']);
        $this->familyAction('pulse');
        $row = $this->familyDb->table('children')->where('public_id',$id)->get()->getRow();
        self::assertSame(4, (int) $row->used_seconds);
        $this->familyDb->table('children')->where('id',$row->id)->update(['lease_until'=>time()-1]);
        self::assertTrue($this->familyAction('pulse')['clock']['ended']);
        self::assertNull($this->familyAction('context')['active']);
        $this->familyDb->table('family_sessions')->where('session_digest', hash('sha256',session()->get('family_handle')))
            ->update(['expires_at'=>gmdate('Y-m-d H:i:s',time()-1)]);
        $this->blocked(401, fn () => $this->familyAction('context'));
    }

    public function testAvatarPersistenceIsolationVersionAndPurge(): void
    {
        [$first, $second] = $this->profiles['a'];
        [$other] = $this->profiles['b'];
        $id = $first['id'];
        $avatar = ['schema'=>1,'base'=>'base-0','body'=>1,'skin'=>3,'face'=>1,'eye'=>0,'eyeColor'=>1,
            'brow'=>1,'hair'=>2,'hairColor'=>0,'outfit'=>0,'fabric'=>1,'shoes'=>0,'shoeColor'=>2,
            'trim'=>[3],'trimColor'=>1,'cheeks'=>0.3,'chin'=>0,'spacing'=>0,'nose'=>0,'lips'=>0,'freckles'=>true];
        $input = ['manifestVersion'=>'lumi-public-1','rigVersion'=>'hero-v1','selections'=>$avatar];
        self::assertSame(0, $this->familyAction('avatar', id:$id)['version']);
        $this->blocked(422, fn () => $this->familyAction('saveAvatar',
            ['selections'=>['hair'=>1]+$avatar]+$input, $id, tag:'"0"'));
        $this->blocked(422, fn () => $this->familyAction('saveAvatar',
            ['selections'=>['hair'=>4,'trim'=>[2]]+$avatar]+$input, $id, tag:'"0"'));
        $this->blocked(422, fn () => $this->familyAction('saveAvatar',
            ['rigVersion'=>'other']+$input, $id, tag:'"0"'));
        $this->blocked(428, fn () => $this->familyAction('saveAvatar', $input, $id));
        $this->blocked(404, fn () => $this->familyAction('saveAvatar', $input, $other['id'], tag:'"0"'));
        self::assertSame(1, $this->familyAction('saveAvatar', $input, $id, tag:'"0"')['version']);
        $this->blocked(412, fn () => $this->familyAction('saveAvatar', $input, $id, tag:'"0"'));
        self::assertNull($this->familyAction('avatar', id:$second['id'])['selections']);
        $this->familyAction('activate', id:$id);
        self::assertSame($avatar, $this->familyAction('avatar', id:$id)['selections']);
        $this->blocked(404, fn () => $this->familyAction('avatar', id:$second['id']));
        $this->blocked(404, fn () => $this->familyAction('saveAvatar', $input, $second['id'], tag:'"0"'));
        $this->gate('switch');
        $this->familyDb->table('avatars')->update(['manifest_version'=>'retired']);
        $legacy = $this->familyAction('avatar', id:$id);
        self::assertTrue($legacy['requiresReview']);
        self::assertNull($legacy['selections']);
        self::assertSame(1, $legacy['version']);
        self::assertSame(1, $this->familyDb->table('avatars')->where('manifest_version','retired')->countAllResults());
        $this->gate('delete', $id);
        $job = $this->familyAction('delete', ['confirm'=>true], $id, 'deletion-avatar-fixture');
        (new DeletionProcessor($this->familyDb))->process($job['public_id']);
        self::assertSame(0, $this->familyDb->table('avatars')->countAllResults());
        $this->blocked(404, fn () => $this->familyAction('avatar', id:$id));
        $this->useFamily('b');
        self::assertNull($this->familyAction('avatar', id:$other['id'])['selections']);
    }

    public function testAvatarConfigurationSurvivesOpeningTheFileAgain(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'luminova-avatar-');
        self::assertIsString($file);
        $config = config(Database::class)->tests;
        $config['database'] = $file;
        $connection = Database::connect($config, false);
        try {
            $forge = Database::forge($connection);
            (new CreateParentIdentity($forge))->up();
            (new CreateFamilyProfiles($forge))->up();
            (new CreateAvatars($forge))->up();
            (new IdentityRepository($connection))->issue('avatar-persist', null, hash('sha256','persist'),
                time(), 'avatar-persist@example.test');
            $parent = $connection->table('parents')->select('id')->get()->getRow();
            $connection->table('children')->insert(['parent_id'=>$parent->id, 'public_id'=>str_repeat('a',32),
                'alias'=>'Luna', 'avatar'=>0, 'status'=>'active', 'created_at'=>gmdate('Y-m-d H:i:s'),
                'create_key'=>str_repeat('b',64)]);
            $id = (int) $connection->insertID();
            $data = [
                'schema'=>1,'base'=>'base-0','body'=>0,'skin'=>0,'face'=>0,'eye'=>0,'eyeColor'=>0,
                'brow'=>0,'hair'=>0,'hairColor'=>0,'outfit'=>0,'fabric'=>0,'shoes'=>0,'shoeColor'=>0,
                'trim'=>[],'trimColor'=>0,'cheeks'=>0,'chin'=>0,'spacing'=>0,'nose'=>0,'lips'=>0,'freckles'=>false,
            ];
            $connection->transBegin();
            (new \App\Family\AvatarRepository($connection))->access($id,
                ['manifestVersion'=>'lumi-public-1','rigVersion'=>'hero-v1','selections'=>$data],
                '"0"', gmdate('Y-m-d H:i:s'));
            self::assertTrue($connection->transCommit());
            $connection->close();
            $connection = Database::connect($config, false);
            $reopened = (new \App\Family\AvatarRepository($connection))->access($id, null, '', gmdate('Y-m-d H:i:s'));
            self::assertSame(1, $reopened['version']);
            self::assertSame($data, $reopened['selections']);
        } finally {
            $connection->close();
            unlink($file);
        }
    }

    public function testPlayPulseRenewsAnActiveChildSession(): void
    {
        $this->familyAction('activate', id: $this->profiles['a'][0]['id']);
        $digest = hash('sha256', session()->get('family_handle'));
        $sessions = $this->familyDb->table('family_sessions');
        $now = time();
        $sessions->where('session_digest', $digest)->update(['expires_at'=>gmdate('Y-m-d H:i:s', $now + 60)]);
        $this->familyAction('context');
        $read = fn () => $sessions->where('session_digest', $digest)->get()->getRowArray();
        self::assertSame($now + 60, strtotime($read()['expires_at'].' UTC'));
        $this->familyAction('pulse');
        self::assertGreaterThanOrEqual($now + IdentityRepository::LIFETIME, strtotime($read()['expires_at'].' UTC'));
        $sessions->where('session_digest', $digest)->update(['expires_at'=>gmdate('Y-m-d H:i:s', $now - 1)]);
        $this->blocked(401, fn () => $this->familyAction('pulse'));
    }

    public function testAdventureCatalogRequiresActiveProfileAndAvailablePortal(): void
    {
        [$first, $sibling] = $this->profiles['a'];
        [$outside] = $this->profiles['b'];
        $this->blocked(403, fn () => $this->familyAction('worlds', id: $first['id']));
        $this->familyAction('activate', id: $first['id']);
        $atlas = $this->familyAction('worlds', id: $first['id']);
        $worlds = array_column($atlas['worlds'], 'status', 'id');
        $group = $atlas['groups'][0];
        self::assertSame('preschool', $group['id']);
        self::assertSame(['color-kingdom','number-island','alphabet-forest','animals'], $group['members']);
        self::assertSame(['locked','locked','locked','available','available','available','available'],array_values($worlds));
        foreach (array_slice($group['members'],0,3) as $island) {
            $this->blocked(403,fn()=>$this->family->execute('stages',id:$first['id'],world:$island));
        }
        $this->blocked(404,fn()=>$this->family->execute('stages',id:$first['id'],world:'preschool'));
        foreach ([$outside, $sibling] as $other) {
            $this->blocked(404, fn () => $this->familyAction('worlds', id: $other['id']));
        }
        $stage = $this->family->execute('stages', id: $first['id'], world: 'logic-land')['stages'][0];
        self::assertSame('preview', $stage['status']);
        self::assertArrayNotHasKey('answer', $stage);
        config(GoogleIdentity::class)->origin = 'https://example.test';
        service('superglobals')->setServer('HTTPS','on');
        Services::injectMock('familyService', $this->family);
        $response = $this->withSession()->get('/api/v1/children/' . $first['id'] . '/worlds/logic-land/stages');
        $response->assertStatus(200);
        self::assertSame('jalan-ubin', json_decode($response->getJSON(),true)['data']['stages'][0]['id']);
        $this->blocked(404, fn () => $this->family->execute('stages', id: $first['id'], world: 'unknown'));
        $this->familyDb->table('child_settings')->update(['limit_seconds'=>1]);
        $this->familyDb->table('children')->where('public_id',$first['id'])->update(['used_seconds'=>1]);
        $this->blocked(403, fn () => $this->familyAction('worlds', id: $first['id']));
    }

    public function testE07AllProfilesOfOneFamilyAndRestoredLearningData(): void
    {
        $worker = new DeletionProcessor($this->familyDb);
        $digests = [];
        $backup = [];
        foreach ($this->profiles['a'] as $profile) {
            $id = $profile['id'];
            $this->familyAction('activate',id:$id);
            $this->familyAction('learn-start',['stageVersionId'=>'pattern-1'],$id,bin2hex(random_bytes(16)));
            $this->gate('switch');
            $backup[] = $this->familyDb->table('learning_sessions')->get()->getRowArray();
            $this->gate('delete',$id);
            $job = $this->familyAction('delete',['confirm'=>true],$id,bin2hex(random_bytes(16)));
            $worker->process($job['public_id']);
            $digests[] = hash('sha256',$id);
        }
        self::assertSame([],$this->familyAction('list')['profiles']);
        $this->familyDb->table('learning_sessions')->insertBatch($backup);
        $worker->replay($digests);
        self::assertSame(0,$this->familyDb->table('learning_sessions')->countAllResults());
        $this->useFamily('b');
        self::assertCount(2,$this->familyAction('list')['profiles']);
    }

    public function testE09InvalidStagesAndPrograms(): void
    {
        $stage = ['id'=>'one','version'=>'1','prerequisites'=>['two']];
        $this->blocked(409,fn()=>\App\Adventure\WorldCatalog::validate([$stage]));
        $this->blocked(409,fn()=>\App\Adventure\WorldCatalog::validate([$stage,
            ['id'=>'two','version'=>'2','prerequisites'=>['one']]]));
        $view = \App\Learning\Puzzle::generate(['robot'],3,2,1);
        $this->blocked(409,fn()=>\App\Learning\Puzzle::validate(['cue'=>[6,0,4,5]]+$view));
        foreach ([array_fill(0,4,'piece-1'),[['piece-0'],'piece-2','piece-1'],['unknown','piece-1','piece-2']] as $bad) {
            $this->blocked(422,fn()=>\App\Learning\Puzzle::evaluate($view,['pieces'=>$bad]));
        }
        $this->blocked(409,fn()=>\App\Learning\Puzzle::generate(['pattern'],'XYZ',0,1));
        $tiles = \App\Learning\Puzzle::generate(['pattern'],'AB',0,1);
        $tiles['cue'][2] = $tiles['cue'][1];
        $this->blocked(409,fn()=>\App\Learning\Puzzle::validate($tiles));
    }

    public function testPracticeProgressUsesProfileInsteadOfBrowserSession(): void
    {
        $config = config(Database::class)->tests;
        $config['DBPrefix'] = '';
        $db = Database::connect($config,false);
        try {
            $db->query('CREATE TABLE children(id INTEGER PRIMARY KEY)');
            $controller = new \App\Controllers\Api\V1\PracticeController();
            $resolve = new ReflectionMethod($controller, 'practiceChild');
            $profile = str_repeat('a',32);
            $other = str_repeat('b',32);
            $legacy = 101;
            session()->set('synthetic_lantern_'.$profile,$legacy);
            self::assertSame($legacy,$resolve->invoke($controller,$db,$profile,true));
            session()->remove('synthetic_lantern_'.$profile);
            self::assertSame($legacy,$resolve->invoke($controller,$db,$profile,true));
            $newChild = $resolve->invoke($controller,$db,$other,true);
            self::assertNotSame($legacy,$newChild);
            self::assertSame($newChild,$resolve->invoke($controller,$db,$other,true));
        } finally {
            $db->close();
        }
    }

    public function testDesignSyncAcrossSessions(): void
    {
        $identity = new IdentityRepository($this->familyDb);
        $login = static function(string $subject) use ($identity) {
            $handle = bin2hex(random_bytes(32));
            $identity->issue($subject,null,hash('sha256',$handle),time(),$subject.'@example.test');
            session()->set('family_handle',$handle);
            return $handle;
        };
        $first = $login('preview-one');
        $avatar = ['schema'=>1,'base'=>'base-0','body'=>1,'skin'=>3,'face'=>1,'eye'=>0,'eyeColor'=>1,
            'brow'=>1,'hair'=>2,'hairColor'=>0,'outfit'=>0,'fabric'=>1,'shoes'=>0,'shoeColor'=>2,
            'trim'=>[3],'trimColor'=>1,'cheeks'=>0.3,'chin'=>0,'spacing'=>0,'nose'=>0,'lips'=>0,'freckles'=>true];
        $input = ['alias'=>'Nova','manifestVersion'=>'lumi-public-1','rigVersion'=>'hero-v1','selections'=>$avatar];
        $key = bin2hex(random_bytes(16));
        $this->blocked(422,fn()=>$this->familyAction('design-create',$input+['age'=>6],key:$key));
        self::assertSame([],$this->familyAction('design-list')['profiles']);
        $p = $this->familyAction('design-create',$input,key:$key);
        self::assertSame($p,$this->familyAction('design-create',$input,key:$key));
        $second = $login('preview-one');
        self::assertNotSame($first,$second);
        self::assertSame($p,$this->familyAction('design-view',id:$p['id']));
        $input['alias'] = 'Awan';
        $input['selections']['hair'] = 0;
        $edited = $this->familyAction('design-edit',$input,$p['id'],tag:'"1"');
        self::assertSame(2,$edited['version']);
        $this->blocked(412,fn()=>$this->familyAction('design-edit',$input,$p['id'],tag:'"1"'));
        self::assertSame([['id'=>$p['id'],'alias'=>'Awan']],$this->familyAction('design-battle')['profiles']);
        $login('preview-two');
        self::assertSame([],$this->familyAction('design-battle')['profiles']);
        self::assertSame([],$this->familyAction('design-list')['profiles']);
        $this->blocked(404,fn()=>$this->familyAction('design-view',id:$p['id']));
        $this->blocked(404,fn()=>$this->familyAction('design-edit',$input,$p['id'],tag:'"2"'));
        session()->set('family_handle',$first);
        self::assertSame($edited,$this->familyAction('design-list')['profiles'][0]);
        $this->blocked(403,fn()=>$this->familyAction('list'));
    }

    public function testRoboAccessAndLegacySession(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        $start = fn(array $input)=>$this->familyAction('learn-start',$input,$id,bin2hex(random_bytes(16)));
        foreach (['robot-1','eco-pipeline-soon','laser-bounce-soon','scale-balance-soon'] as $version) {
            $this->blocked(410,fn()=>$start(['stageVersionId'=>$version]));
        }
        $input = ['stageVersionId'=>'robo-rules-1'];
        foreach ([0,1,20,'1',null] as $level) {
            $this->blocked(422,fn()=>$start($input+['practiceLevel'=>$level]));
        }
        $row = $start($input);
        foreach ([null,[],[1],['M',[]],['eval'],array_fill(0,65,'M'),['x1','M','end']] as $program) {
            $this->blocked(422,fn()=>$this->family->execute('learn-attempts',[
                'challengeId'=>$row['challenge']['id'],'sequence'=>1,'answer'=>['program'=>$program]],
                $id,bin2hex(random_bytes(16)),'"1"',$row['id']));
        }
        $this->familyDb->table('learning_sessions')->where('id',$row['id'])->update([
            'release_id'=>'robot-1','stage_id'=>'paket-untuk-robot']);
        $read = fn(string $sid)=>$this->family->execute('learn-read',id:$id,world:$sid);
        self::assertTrue($read('current')['retired']);
        self::assertSame('expired',$read($row['id'])['status']);
        self::assertSame(0,$start($input)['checkpoint']);
    }

    public function testMathBattleRulesAndOwnership(): void
    {
        $players = [['id'=>'a'],['id'=>'b']];
        $start = ['action'=>'start','level'=>1,'rounds'=>3,'questions'=>5,'timed'=>true,'opponent'=>'b'];
        $play = fn($g,$input,$now=100)=>MathBattle::play($g,$players,'a',$input,$now);
        foreach (['opponent'=>'a','level'=>21,'rounds'=>4,'questions'=>20,'timed'=>1,'wins'=>[9,0]] as $key=>$value) {
            $this->blocked($key==='opponent'?403:422,fn()=>$play(null,array_replace($start,[$key=>$value])));
        }
        $this->blocked(403,fn()=>MathBattle::play(null,[['id'=>'a']],'a',$start,100));
        $this->blocked(404,fn()=>MathBattle::visible(null,$players,'outsider'));
        $game = $play(null,$start);
        self::assertNull(MathBattle::visible($game,[['id'=>'a']],'a'));
        self::assertArrayNotHasKey('seed',MathBattle::view($game));
        $finish = ['id'=>$game['id'],'round'=>1,'action'=>'finish','answers'=>[[],[]]];
        $this->blocked(409,fn()=>$play($game,$finish,159));
        $bad = $finish;
        $bad['answers'][0] = [['q0'=>'a0','q1'=>'a0']];
        $this->blocked(422,fn()=>$play($game,$bad,160));
        $game = $play($game,$finish,160);
        self::assertSame([0,0],$game['wins']);
        $this->blocked(409,fn()=>$play($game,$finish,160));
        $game = $play($game,['id'=>$game['id'],'round'=>1,'action'=>'next'],161);
        self::assertSame(221,$game['deadline']);
        $this->blocked(409,fn()=>$play($game,$finish,230));
        $bank = json_decode(file_get_contents(APPPATH.'Learning/math-cards.json'), true);
        $extra = json_decode(file_get_contents(APPPATH.'Learning/math-battle-extra.json'), true);
        foreach (range(1,20) as $level) {
            $game = $play(null,array_replace($start,['level'=>$level,'rounds'=>[3,5,7][$level%3],'questions'=>15,'timed'=>false]));
            self::assertNull($game['deadline']);
            $solutions = array_column(array_merge($bank[$level-1],$extra[$level-1]),1,0);
            for ($n=1;$n<=$game['rounds'];$n++) {
                $sets = [];
                foreach (MathBattle::view($game)['decks'] as $deck) {
                    $answers = [];
                    foreach ($deck['answers'] as $card) {
                        $answers[$card['text']['id']] = $card['id'];
                    }
                    $pairs = [];
                    foreach ($deck['questions'] as $card) {
                        $pairs[$card['id']] = $answers[$solutions[$card['text']['id']]];
                    }
                    $sets[] = $pairs;
                }
                $body = ['id'=>$game['id'],'round'=>$n];
                $game = $play($game,$body+['action'=>'finish','answers'=>[$sets,[]]]);
                self::assertSame([$n,0],$game['wins']);
                if ($n<$game['rounds']) {
                    $game = $play($game,$body+['action'=>'next']);
                }
            }
            self::assertSame('done',$game['status']);
        }
    }

    public function testMathSingleRoundsAndPractice(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        $bank = json_decode(file_get_contents(APPPATH.'Learning/math-cards.json'),true,flags:JSON_THROW_ON_ERROR);
        self::assertCount(20,$bank);
        $start = fn(array $input)=>$this->familyAction('learn-start',$input,$id,bin2hex(random_bytes(16)));
        $input = ['stageVersionId'=>'math-single-1'];
        $this->blocked(410,fn()=>$start(['stageVersionId'=>'math-battle-soon']));
        $this->blocked(422,fn()=>$start($input+['practiceLevel'=>1]));
        $row = $start($input);
        $attempt = function(array $pairs) use (&$row,$id) {
            $q = $row['challenge'];
            return $this->family->execute('learn-attempts',[
                'challengeId'=>$q['id'],'sequence'=>$q['sequence'],'answer'=>['pairs'=>$pairs]],
                $id, bin2hex(random_bytes(16)), '"'.$row['version'].'"',$row['id']);
        };
        $this->blocked(422,fn()=>$attempt(['q0'=>'a0','q1'=>'a0']));
        $this->blocked(422,fn()=>$attempt(['q9'=>'a0']));
        $seen = [];
        for ($i=0;$i<42;$i++) {
            if ($i===40) {
                self::assertFalse($row['newStar']);
                self::assertSame('completed',$row['status']);
                self::assertSame(range(2,20),$row['mathStars']);
                $row = $start($input+['practiceLevel'=>1]);
            }
            $index = $i%40;
            $q = $row['challenge'];
            self::assertSame(intdiv($index,2)+1,$q['levelId']);
            self::assertSame($index%2+1,$q['round']);
            self::assertCount(5,$q['questions']);
            self::assertCount(5,$q['answers']);
            $answers = [];
            foreach ($q['answers'] as $card) {
                $answers[$card['text']['id']] = $card['id'];
            }
            self::assertCount(5,$answers);
            $keys = array_column($bank[$q['levelId']-1],1,0);
            self::assertCount(10,$keys);
            $pairs = [];
            foreach ($q['questions'] as $card) {
                $question = $card['text']['id'];
                if ($i<40) {
                    self::assertArrayNotHasKey($question,$seen);
                    $seen[$question] = true;
                }
                $pairs[$card['id']] = $answers[$keys[$question]];
            }
            if ($i===0) {
                $row = $attempt(['q0'=>$pairs['q1']]);
                self::assertSame('retry',$row['outcome']);
                $row = $attempt(['q0'=>$pairs['q0']]);
                self::assertSame('matched',$row['outcome']);
                self::assertSame(0,$row['best']);
                self::assertSame($q['questions'],$row['challenge']['questions']);
            }
            $row = $attempt($pairs);
            self::assertSame('correct',$row['outcome']);
            self::assertSame(min(40,$i+1),$row['best']);
            if ($i===0) {
                $current=$this->family->execute('learn-read', [], $id, '', '', 'current');
                self::assertSame(1,$current['mathRounds']);
                self::assertSame(2,$current['challenge']['round']);
                self::assertSame(0,$current['roboBest']);
            }
        }
        self::assertCount(200,$seen);
        self::assertContains(1,$row['mathStars']);
        self::assertSame('completed',$row['status']);
        self::assertFalse($row['newStar']);
    }

    public function testWithdrawnPreschoolSessionsKeepHistoryAndReleaseSlot(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate', id:$id);
        $start = fn($version)=>$this->familyAction('learn-start',['stageVersionId'=>$version],$id,bin2hex(random_bytes(16)));
        foreach (['lantern-1'=>'kebun-lentera','count-1'=>'dermaga-buah','letter-1'=>'pohon-berbisik'] as $release=>$stage) {
            $this->blocked(410,fn()=>$start($release));
            $row = $start('pattern-1');
            $q = $row['challenge'];
            $piece = array_search($q['cue'][1],array_column($q['options'],'ref','id'),true);
            $this->family->execute('learn-attempts',['challengeId'=>$q['id'],'sequence'=>1,'answer'=>['pieces'=>[$piece]]],
                $id,bin2hex(random_bytes(16)),'"1"',$row['id']);
            $this->familyDb->table('learning_sessions')->where('id',$row['id'])->update(['release_id'=>$release,'stage_id'=>$stage]);
            $this->familyDb->table('stage_progress')->where('release_id','pattern-1')->update(['release_id'=>$release]);
            $current = $this->family->execute('learn-read',id:$id,world:'current');
            self::assertNull($current['session']);
            $history = $this->family->execute('learn-read',id:$id,world:$row['id']);
            self::assertSame('expired',$history['status']);
            self::assertSame(1,$history['best']);
            self::assertNull($history['challenge']);
            $this->blocked(410,fn()=>$this->family->execute('learn-events',['kind'=>'resume'],$id,bin2hex(random_bytes(16)),'"3"',$row['id']));
        }
        self::assertSame(0,$start('robo-rules-1')['checkpoint']);
    }

    public function testAnimalsPicnicStagesAndProgress(): void
    {
        $favorites = ['rabbit'=>'carrot','monkey'=>'banana','squirrel'=>'nut','cat'=>'fish','dog'=>'biscuit'];
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        $start = fn(array $input)=>$this->familyAction('learn-start',$input,$id,bin2hex(random_bytes(16)));
        $release = ['stageVersionId'=>'animals-1'];
        $this->blocked(422,fn()=>$start($release+['practiceLevel'=>2]));
        $row = $start($release);
        for ($index=0;$index<100;$index++) {
            $q = $row['challenge'];
            $level = intdiv($index,5)+1;
            $count = $level>=18 ? 3 : ($level>=15 ? 2 : 1);
            self::assertSame($level,$q['levelId']);
            self::assertSame($index%5+1,$q['round']);
            self::assertCount($count,$q['animals']);
            self::assertCount($count+3,array_unique(array_column($q['options'],'id')));
            $servings = array_intersect_key($favorites,array_flip($q['animals']));
            foreach ($servings as $food) self::assertContains($food,array_column($q['options'],'id'));
            $submit = fn(array $answers)=>$this->family->execute('learn-attempts',[
                'challengeId'=>$q['id'],'sequence'=>$q['sequence'],'answer'=>['servings'=>$answers]],
                $id,bin2hex(random_bytes(16)),'"'.$row['version'].'"',$row['id']);
            if ($index === 0) {
                $wrong = $submit(['rabbit'=>'banana']);
                self::assertSame('retry',$wrong['outcome']);
                self::assertSame(0,$wrong['best']);
                $row = $wrong;
                $q = $row['challenge'];
                $submit = fn(array $answers)=>$this->family->execute('learn-attempts',[
                    'challengeId'=>$q['id'],'sequence'=>$q['sequence'],'answer'=>['servings'=>$answers]],
                    $id,bin2hex(random_bytes(16)),'"'.$row['version'].'"',$row['id']);
            }
            $row = $submit($servings);
            self::assertSame($index+1,$row['best']);
        }
        self::assertTrue($row['newStar']);
        self::assertSame('completed',$row['status']);
        self::assertSame(100,$this->family->execute('learn-read',id:$id,world:'current')['animalRounds']);
        self::assertSame(20,$start($release+['practiceLevel'=>20])['challenge']['levelId']);
    }

    public function testWorldJourneys(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        $worlds = $this->familyAction('worlds',id:$id)['worlds'];
        foreach (array_values(array_filter($worlds, static fn($w)=>$w['status']==='available' && $w['id']!=='animals')) as $i=>$world) {
            $stage = $this->family->execute('stages',id:$id,world:$world['id'])['stages'][0];
            $version = $stage['version'];
            $spec = \App\Learning\Stage::load($version);
            foreach ([1,5,23,87,109] as $seed) {
                foreach ([0,1,2] as $level) {
                    $fixture = ['checkpoint'=>$level,'seed'=>$seed,'release_id'=>$version,'task_mode'=>'visual'];
                    $q = \App\Learning\Stage::challenge($spec,$fixture);
                    self::assertSame($q,\App\Learning\Stage::challenge($spec,$fixture));
                }
            }
            if ($version === 'robo-rules-1') {
                $programs = json_decode(file_get_contents(APPPATH.'Learning/robo-solutions.json'),true);
                $row = $this->familyAction('learn-start',['stageVersionId'=>$version],$id,bin2hex(random_bytes(16)));
                foreach ($programs as $n=>$program) {
                    $key = bin2hex(random_bytes(16));
                    $body = ['challengeId'=>$row['challenge']['id'],'sequence'=>1,'answer'=>['program'=>$program]];
                    $tag = '"'.$row['version'].'"';
                    $row = $this->family->execute('learn-attempts',$body,$id,$key,$tag,$row['id']);
                    self::assertSame($n+1,$row['best']);
                    self::assertSame($n===19,$row['newStar']);
                    self::assertTrue($this->family->execute('learn-attempts',$body,$id,$key,$tag,$row['id'])['replayed']);
                }
                $row = $this->familyAction('learn-start',['stageVersionId'=>$version,'practiceLevel'=>1],$id,bin2hex(random_bytes(16)));
                $row = $this->family->execute('learn-attempts',['challengeId'=>$row['challenge']['id'],'sequence'=>1,
                    'answer'=>['program'=>$programs[0]]],$id,bin2hex(random_bytes(16)),'"1"',$row['id']);
                self::assertSame(20,$row['best']);
                self::assertFalse($row['newStar']);
                continue;
            }
            for ($round=0;$round<2;$round++) {
                $row = $this->familyAction('learn-start',['stageVersionId'=>$version],$id,bin2hex(random_bytes(16)));
                $act = function(string $op,array $body) use (&$row,$id) {
                    $row = $this->family->execute('learn-'.$op,$body,$id,bin2hex(random_bytes(16)),
                        '"'.$row['version'].'"',$row['id']);
                };
                foreach ([1,2,3] as $level) {
                    $q = $row['challenge'];
                    $choices = array_column($q['options'],'id','ref');
                    $cue = $q['cue'] ?? [];
                    $refs = match ($world['id']) {
                        'logic-land'=>[$cue[[1,2,2][$level-1]]],
                        default=>$cue,
                    };
                    $ids = array_map(static fn($ref)=>$choices[$ref],$refs);
                    $act('hints',['challengeId'=>$q['id']]);
                    $wrong = $ids;
                    $wrong[0] = array_values(array_diff($choices,[$ids[0]]))[0];
                    foreach ([$wrong,$ids] as $n=>$pieces) {
                        $act('attempts',['challengeId'=>$q['id'],'sequence'=>$n+1,
                            'answer'=>['pieces'=>$pieces]]);
                        self::assertSame($n?'correct':'retry',$row['outcome']);
                        self::assertSame($level-1+$n,$row['checkpoint']);
                    }
                    self::assertSame($row['checkpoint'],$this->family->execute('learn-read',id:$id,world:$row['id'])['checkpoint']);
                }
                self::assertSame('completed',$row['status']);
                self::assertSame(!$round,$row['newStar']);
                self::assertSame($i+1,$this->familyDb->table('reward_ledger')->countAllResults());
            }
        }
        $this->gate('switch');
        $other=$this->profiles['a'][1]['id'];
        $this->familyAction('activate',id:$other);
        $this->blocked(404,fn()=>$this->family->execute('learn-read',id:$other,world:$row['id']));
        $fresh=$this->familyAction('learn-start',['stageVersionId'=>$version],$other,'new-sibling-phase11');
        self::assertFalse($fresh['star']);
        self::assertSame(0,$fresh['best']);
    }

    public function testLearningRoutesAndSeed(): void
    {
        $positions = [];
        foreach (range(1,20) as $seed) {
            $args = [['pattern'],'ABC',2,$seed];
            $challenge = \App\Learning\Puzzle::generate(...$args);
            self::assertSame($challenge,\App\Learning\Puzzle::generate(...$args));
            $positions[] = array_search($challenge['cue'][2],array_column($challenge['options'],'ref'),true);
        }
        self::assertCount(3,array_unique($positions));
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        config(GoogleIdentity::class)->origin = 'https://example.test';
        service('superglobals')->setServer('HTTPS','on');
        Services::injectMock('familyService', $this->family);
        $base = '/api/v1/children/'.$id.'/learning-sessions';
        $request = function() {
            Services::resetSingle('response');
            return $this->withSession()->withHeaders(['Origin'=>'https://example.test',
                'Content-Type'=>'application/json','X-CSRF-Token'=>csrf_hash(),
                'Idempotency-Key'=>bin2hex(random_bytes(16)),'If-Match'=>'"1"']);
        };
        $start = $request()->withBody('{"stageVersionId":"pattern-1"}')->post($base);
        $start->assertStatus(200);
        $start->assertHeader('ETag','"1"');
        $data = json_decode($start->getJSON(),true)['data'];
        $request()->withBody(json_encode(['challengeId'=>$data['challenge']['id']]))
            ->post($base.'/'.$data['id'].'/hints')->assertStatus(200);
        Services::resetSingle('response');
        $this->withSession()->get($base.'/current')->assertHeader('ETag','"2"');
    }

    public function testLearningExpiryLimitAndCheckpoint(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $this->familyAction('activate',id:$id);
        $input = ['stageVersionId'=>'pattern-1'];
        $row = $this->familyAction('learn-start',$input,$id,'checkpoint-key-1');
        $q = $row['challenge'];
        $answer = array_search($q['cue'][1],array_column($q['options'],'ref','id'),true);
        $this->family->execute('learn-attempts',['challengeId'=>$q['id'],'sequence'=>1,
            'answer'=>['pieces'=>[$answer]]],$id,'checkpoint-key-2','"1"',$row['id']);
        $this->familyDb->table('learning_sessions')->update(['touched'=>time()-1900]);
        self::assertSame('expired',$this->family->execute('learn-read',id:$id,world:$row['id'])['status']);
        $next = $this->familyAction('learn-start',$input,$id,'checkpoint-key-3');
        self::assertSame(1,$next['checkpoint']);
        $this->familyDb->table('child_settings')->update(['limit_seconds'=>1]);
        $this->familyDb->table('children')->where('public_id',$id)->update(['used_seconds'=>1,'lease_until'=>null]);
        $this->blocked(403,fn ()=>$this->family->execute('learn-read',id:$id,world:'current'));
        $this->blocked(403,fn ()=>$this->family->execute('learn-events',['kind'=>'resume'],$id,'checkpoint-key-4','"1"',$next['id']));
    }

    public function testLearningCheckpointRetryIsolationAndFirstStar(): void
    {
        $id = $this->profiles['a'][0]['id'];
        $avatar = ['schema'=>1,'base'=>'base-0','body'=>1,'skin'=>3,'face'=>1,'eye'=>0,'eyeColor'=>1,
            'brow'=>1,'hair'=>2,'hairColor'=>0,'outfit'=>0,'fabric'=>1,'shoes'=>0,'shoeColor'=>2,
            'trim'=>[3],'trimColor'=>1,'cheeks'=>0.3,'chin'=>0,'spacing'=>0,'nose'=>0,'lips'=>0,'freckles'=>true];
        $input = ['manifestVersion'=>'lumi-public-1','rigVersion'=>'hero-v1','selections'=>$avatar];
        $this->familyAction('saveAvatar',$input,$id,tag:'"0"');
        $this->familyAction('activate', id:$id);
        $call = fn ($action,$session,$input=[],$tag='',$key=null,$child=null) =>
            $this->family->execute('learn-'.$action,$input,$child ?? $id,$key ?? bin2hex(random_bytes(16)),$tag,$session);
        $input = ['stageVersionId'=>'pattern-1','taskMode'=>'visual'];
        $row = $call('start','',$input);
        $sid = $row['id'];
        $this->blocked(409,fn ()=>$call('start','',$input));
        $this->blocked(404,fn ()=>$call('read',$sid,[], '',null,$this->profiles['a'][1]['id']));
        $this->blocked(410,fn ()=>$call('start','',['stageVersionId'=>'retired']));
        $this->blocked(428,fn ()=>$call('events',$sid,['kind'=>'pause']));
        $row = $call('events',$sid,['kind'=>'pause'],'"1"');
        self::assertSame('paused',$call('read','current')['status']);
        $this->blocked(412,fn ()=>$call('events',$sid,['kind'=>'resume'],'"1"'));
        $row = $call('events',$sid,['kind'=>'resume'],'"2"');
        for ($round=0;$round<2;$round++) {
            if ($round) {
                $row = $call('start','',$input);
                $sid = $row['id'];
                self::assertSame(3,$row['best']);
            }
            foreach ([1,2,2] as $i=>$answerIndex) {
                $q = $row['challenge'];
                self::assertArrayNotHasKey('seed',$q);
                $refs = array_column($q['options'],'ref','id');
                self::assertCount(3,array_unique($refs));
                $answer = array_search($q['cue'][$answerIndex],$refs,true);
                $payload = ['challengeId'=>$q['id'],'sequence'=>1,'answer'=>['pieces'=>[$answer]]];
                if (!$i) {
                    $row = $call('hints',$sid,['challengeId'=>$q['id']],'"'.$row['version'].'"');
                    $wrong = $payload;
                    $wrong['answer']['pieces'][0] = 'invalid';
                    $this->blocked(422,fn ()=>$call('attempts',$sid,$wrong,'"'.$row['version'].'"'));
                    $wrong['answer']['pieces'][0] = array_values(array_diff(array_keys($refs),[$answer]))[0];
                    $row = $call('attempts',$sid,$wrong,'"'.$row['version'].'"');
                    self::assertSame('retry',$row['outcome']);
                    self::assertSame($q['id'],$row['challenge']['id']);
                    $payload['sequence']++;
                }
                $tag = '"'.$row['version'].'"';
                $key = bin2hex(random_bytes(16));
                $row = $call('attempts',$sid,$payload,$tag,$key);
                self::assertSame($i+1,$row['checkpoint']);
                self::assertTrue($call('attempts',$sid,$payload,$tag,$key)['replayed']);
                $this->blocked(409,fn ()=>$call('attempts',$sid,[],$tag,$key));
                $this->blocked(412,fn ()=>$call('attempts',$sid,$payload,$tag));
            }
            self::assertSame('completed',$row['status']);
            self::assertSame(!$round,$row['newStar']);
            self::assertTrue($row['star']);
            self::assertSame(4,$row['attempts']);
            self::assertSame(1,$row['hints']);
            self::assertSame(1,$this->familyDb->table('reward_ledger')->countAllResults());
        }
        (new IdentityRepository($this->familyDb))->issue('a',null,hash('sha256','relogin'),time(),'a@example.test');
        session()->set('family_handle','relogin');
        $this->gate('enter');
        $this->familyAction('activate',id:$id);
        self::assertSame($avatar,$this->familyAction('avatar',id:$id)['selections']);
        self::assertTrue($call('read',$sid)['star']);
        $this->gate('switch');
        $sibling=$this->profiles['a'][1]['id'];
        $this->familyAction('activate',id:$sibling);
        $fresh=$call('start','',$input,'',null,$sibling);
        self::assertFalse($fresh['star']);
        self::assertSame(0,$fresh['checkpoint']);
        $this->useFamily('b');
        $other = $this->profiles['b'][0]['id'];
        $this->familyAction('activate',id:$other);
        $this->blocked(404,fn ()=>$call('read',$sid,[],'',null,$other));
    }

    public function testRouteRequiresRealGuardianAndCsrf(): void
    {
        $config = config(GoogleIdentity::class);
        $config->origin = 'https://example.test';
        service('superglobals')->setServer('HTTPS','on');
        $this->withSession()->get('/api/v1/children')->assertStatus(403);
        Services::resetSingle('response');
        try {
            $this->withSession()->post('/api/v1/auth/guardian/challenge');
            self::fail('Mutasi tanpa CSRF seharusnya ditolak.');
        } catch (\CodeIgniter\Security\Exceptions\SecurityException $error) {
            self::assertSame(403, $error->getCode());
        }
        Services::resetSingle('response');
        Services::injectMock('familyService', $this->family);
        $response = $this->withSession()->get('/api/v1/children/' . $this->profiles['a'][0]['id']);
        $response->assertStatus(200);
        $response->assertHeader('ETag','"1"');
        self::assertStringContainsString('no-store', $response->response()->getHeaderLine('Cache-Control'));
        Services::resetSingle('response');
        $response = $this->withSession()->withHeaders([
            'Origin'=>$config->origin, 'Content-Type'=>'application/json', 'X-CSRF-Token'=>csrf_hash(),
            'If-Match'=>'"1"',
        ])->withBody('{"alias":"Éli","avatar":1}')->patch('/api/v1/children/' . $this->profiles['a'][0]['id']);
        $response->assertStatus(200);
        $response->assertHeader('ETag','"2"');
        Services::resetSingle('response');
        $avatar = $this->withSession()->get('/api/v1/children/' . $this->profiles['a'][0]['id'] . '/avatar');
        $avatar->assertStatus(200);
        $avatar->assertHeader('ETag', '"0"');
        Services::resetSingle('response');
        $avatar = $this->withSession()->withHeaders([
            'Origin'=>$config->origin, 'Content-Type'=>'application/json', 'X-CSRF-Token'=>csrf_hash(),
            'If-Match'=>'"0"',
        ])->withBody('{"manifestVersion":"lumi-public-1","rigVersion":"hero-v1","selections":{}}')
            ->put('/api/v1/children/' . $this->profiles['a'][0]['id'] . '/avatar');
        $avatar->assertStatus(422);
    }
}
