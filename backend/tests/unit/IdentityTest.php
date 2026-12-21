<?php

declare(strict_types=1);

use App\Database\Migrations\CreateParentIdentity;
use App\Identity\GoogleOpenId;
use App\Identity\GoogleProvider;
use App\Identity\IdentityRepository;
use App\Identity\ParentAuthentication;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\HTTP\CURLRequest;
use CodeIgniter\HTTP\Response;
use CodeIgniter\Test\CIUnitTestCase;
use Config\App;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Throttle\Throttler;
use Config\Database;
use Config\GoogleIdentity;
use Config\Services;
use Firebase\JWT\JWT;

require_once APPPATH . 'Database/Migrations/2026-12-19-000001_CreateParentIdentity.php';

final class IdentityTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    private GoogleIdentity $google;
    private BaseConnection $identityDb;
    private IdentityRepository $store;
    private ParentAuthentication $auth;
    private string $subject = 'synthetic-owner';
    private array $exchanges = [];

    protected function setUp(): void
    {
        // CI4 mempertahankan service bersama antartes, termasuk CSRF dan throttler.
        Services::reset();
        parent::setUp();
        $this->google = config(GoogleIdentity::class);
        $this->google->origin = 'https://example.test';
        $this->google->clientId = 'test-client';
        $this->google->clientSecret = 'synthetic';
        $this->google->redirectUri = $this->google->origin . GoogleIdentity::CALLBACK;
        $this->identityDb = Database::connect('tests', false);
        self::assertSame(':memory:', $this->identityDb->getDatabase());
        (new CreateParentIdentity(Database::forge($this->identityDb)))->up();
        $this->store = new IdentityRepository($this->identityDb);
        $provider = $this->createStub(GoogleProvider::class);
        $provider->method('subject')->willReturnCallback(function (...$args): string {
            $this->exchanges[] = $args;
            return $this->subject;
        });
        $provider->method('verifiedEmail')->willReturn('owner@example.test');
        $this->auth = new ParentAuthentication($this->google, session(), $this->store, $provider);
        Services::injectMock('identityRepository', $this->store);
        Services::injectMock('parentAuthentication', $this->auth);
    }

    protected function tearDown(): void
    {
        service('superglobals')->unsetServer('HTTPS');
        $this->identityDb->close();
        $_SESSION = [];
        parent::tearDown();
        Services::reset();
    }

    private function local(array &$outbox, bool $offline = false): \App\Identity\LocalAccount
    {
        $mail = $this->createStub(\App\Identity\AccountMailer::class);
        $mail->method('configured')->willReturn(!$offline);
        $mail->method('send')->willReturnCallback(static function ($email, $type, $token) use (&$outbox, $offline) {
            if ($offline) {
                throw new RuntimeException('Synthetic outage');
            }
            $outbox[] = [$email, $type, $token];
            return true;
        });
        return new \App\Identity\LocalAccount($this->store, $this->auth, $mail);
    }

    private function registration(string $email = ' Owner@Example.Test '): array
    {
        return ['name' => 'Orang Tua Uji', 'email' => $email, 'password' => 'Lentera tiga warna!',
            'confirmation' => 'Lentera tiga warna!', 'accepted' => true];
    }

    public function testLocalIndependentOfGoogleAndSmtp(): void
    {
        $this->google->clientId = '';
        $out = [];
        $local = $this->local($out, true);
        $user = $this->registration();
        foreach (['password' => 'short', 'confirmation' => 'beda', 'accepted' => false, 'name' => '', 'email' => 'invalid'] as $key => $value) {
            try {
                $local->execute('register', [$key => $value] + $user);
                self::fail('Validation missing');
            } catch (InvalidArgumentException) {
                self::assertSame(0, $this->identityDb->table('parents')->countAll());
            }
        }
        $result = $local->execute('register', $user);
        self::assertFalse($result['mailConfigured']);
        self::assertSame($result, $local->execute('register', $this->registration('owner@example.test')));
        self::assertSame(1, $this->identityDb->table('parents')->countAll());
        self::assertSame('parent_terms_privacy', $this->identityDb->table('consents')->get()->getRow()->purpose);
        $account = $this->store->byEmail('owner@example.test');
        self::assertSame('pending_email', $account['status']);
        self::assertTrue(password_verify($user['password'], $account['password_hash']));
        self::assertNotSame($user['password'], $account['password_hash']);
        $login = ['email' => $user['email'], 'password' => $user['password']];
        $this->denied(fn () => $local->execute('login', ['password' => 'wrong'] + $login));
        $this->denied(fn () => $local->execute('login', ['email' => 'other@example.test'] + $login));
        $local->execute('login', $login);
        $old = session('family_handle');
        self::assertFalse($this->auth->currentSession()->permitsChild('1', 'child'));
        $local->execute('reauthenticate', ['password' => $user['password']]);
        self::assertNotSame($old, session('family_handle'));
        $this->auth->revokeSession();
        $local->execute('login', $login);
        self::assertNotNull($this->auth->currentSession());
    }

    public function testLinksExpirySingleUseAndAccountIsolation(): void
    {
        $out = [];
        $local = $this->local($out);
        $user = $this->registration();
        $email = ['email' => $user['email']];
        $local->execute('register', $user);
        $local->execute('resend-verification', $email);
        self::assertCount(1, $out);
        $first = ['token' => $out[0][2]];
        self::assertSame(hash('sha256', $first['token']), $this->identityDb->table('email_verifications')
            ->get()->getRow()->token_digest);
        $this->identityDb->table('email_verifications')->update(['created_at' => '2000-01-01', 'expires_at' => '2000-01-02']);
        $this->denied(fn () => $local->execute('verify-email', $first));
        $local->execute('resend-verification', $email);
        $verify = ['token' => $out[1][2]];
        $local->execute('verify-email', $verify);
        $this->denied(fn () => $local->execute('verify-email', $verify));
        self::assertSame('active', $this->store->byEmail('owner@example.test')['status']);
        $local->execute('register', $this->registration('other@example.test'));
        $other = $this->store->byEmail('other@example.test');
        $this->store->issuePassword($other, null, hash('sha256', 'another'), time(), null);
        $login = $email + ['password' => $user['password']];
        $local->execute('login', $login);
        $account = $this->store->byEmail('owner@example.test');
        $this->store->issuePassword($account, null, hash('sha256', 'second'), time(), null);
        $local->execute('forgot-password', $email);
        $replace = ['password' => 'A new phrase 2026!', 'confirmation' => 'A new phrase 2026!'];
        $expired = ['token' => end($out)[2]] + $replace;
        $this->identityDb->table('password_resets')->update(['created_at' => '2000-01-01', 'expires_at' => '2000-01-02']);
        $this->denied(fn () => $local->execute('reset-password', $expired));
        $local->execute('forgot-password', $email);
        $reset = ['token' => end($out)[2]] + $replace;
        $local->execute('reset-password', $reset);
        self::assertSame('changed', end($out)[1]);
        $this->denied(fn () => $local->execute('reset-password', $reset));
        self::assertNull($this->auth->currentSession());
        self::assertNull($this->store->active(hash('sha256', 'second'), time()));
        self::assertNotNull($this->store->active(hash('sha256', 'another'), time()));
        $this->denied(fn () => $local->execute('login', $login));
        $local->execute('login', $email + ['password' => $replace['password']]);
        $this->store->issuePassword($this->store->byEmail('owner@example.test'), null, hash('sha256', 'third'), time(), null);
        $this->auth->revokeSession(true);
        self::assertNull($this->store->active(hash('sha256', 'third'), time()));
        self::assertNotNull($this->store->active(hash('sha256', 'another'), time()));
    }

    public function testEmailAloneNeverLinksGoogle(): void
    {
        $out = [];
        $local = $this->local($out);
        $user = $this->registration();
        $local->execute('register', $user);
        $this->denied(fn () => $this->auth->exchangeCode('a', $this->start()['state']));
        self::assertSame(1, $this->identityDb->table('parents')->countAll());
        $local->execute('login', ['email' => $user['email'], 'password' => $user['password']]);
        $this->denied(fn () => $this->auth->exchangeCode('a', $this->start('link')['state']));
        $local->execute('verify-email', ['token' => $out[0][2]]);
        $this->denied(fn () => $this->store->issue('bad', hash('sha256', session('family_handle')),
            hash('sha256', 'reject'), time(), 'another@example.test', true));
        $owner = $this->auth->details()['parent_id'];
        $this->auth->exchangeCode('a', $this->start('link')['state']);
        $this->auth->revokeSession();
        $this->auth->exchangeCode('b', $this->start()['state']);
        self::assertSame($owner, $this->auth->details()['parent_id']);
        self::assertSame(2, $this->identityDb->table('parent_identities')->countAll());
    }

    public function testGoogleOwnerCanAddPassword(): void
    {
        $this->auth->exchangeCode('a', $this->start()['state']);
        $out = [];
        $local = $this->local($out);
        $owner = $this->auth->details()['parent_id'];
        $user = $this->registration();
        unset($user['name'], $user['email']);
        $local->execute('add-password', $user);
        $this->denied(fn () => $local->execute('add-password', $user));
        $this->auth->revokeSession();
        $local->execute('login', ['email' => 'owner@example.test', 'password' => $user['password']]);
        self::assertSame($owner, $this->auth->details()['parent_id']);
    }

    private function start(string $intent = 'login'): array
    {
        $url = $this->auth->startAuthorization($intent);
        self::assertSame('accounts.google.com', parse_url($url, PHP_URL_HOST));
        parse_str(parse_url($url, PHP_URL_QUERY), $arguments);
        return $arguments;
    }

    private function denied(callable $action): void
    {
        try {
            $action();
            self::fail('Tindakan seharusnya ditolak.');
        } catch (DomainException|UnexpectedValueException) {
            self::addToAssertionCount(1);
        }
    }

    public function testSettingsRequireExactSameOriginHttpsCallback(): void
    {
        self::assertTrue($this->google->configured());
        foreach (['http://example.test', 'https://example.test.invalid', 'https://user@example.test'] as $origin) {
            $this->google->redirectUri = $origin . GoogleIdentity::CALLBACK;
            self::assertFalse($this->google->configured());
        }
        $this->google->redirectUri = $this->google->origin . GoogleIdentity::CALLBACK . '?next=/';
        self::assertFalse($this->google->configured());
        $this->google->redirectUri = $this->google->origin . GoogleIdentity::CALLBACK;
        $this->google->clientSecret = '';
        self::assertFalse($this->google->configured());
    }

    public function testBoundOneTimeFlowPkceAndRestrictedIdentity(): void
    {
        self::assertTrue($this->store->ready());
        $this->denied(fn () => $this->start('reauth'));
        $params = $this->start();
        self::assertSame('openid email', $params['scope']);
        self::assertSame('S256', $params['code_challenge_method']);
        self::assertArrayNotHasKey('client_secret', $params);
        self::assertArrayNotHasKey('code_verifier', $params);
        self::assertNotSame($params['nonce'], $params['state']);
        $this->denied(fn () => $this->auth->exchangeCode('one', 'wrong-state'));
        $this->auth->exchangeCode('one', $params['state']);
        [$code, $verifier, $nonce] = $this->exchanges[0];
        self::assertSame('one', $code);
        self::assertSame($params['nonce'], $nonce);
        self::assertSame($params['code_challenge'], JWT::urlsafeB64Encode(hash('sha256', $verifier, true)));
        self::assertTrue(session()->didRegenerate);
        $this->denied(fn () => $this->auth->exchangeCode('one', $params['state']));
        self::assertCount(1, $this->exchanges);
        self::assertFalse($this->auth->currentSession()->permitsChild('1', 'synthetic-child', true));
        self::assertSame(0, $this->identityDb->table('consents')->countAll());
        $row = $this->identityDb->table('family_sessions')->get()->getRowArray();
        self::assertSame('pending_guardian', $row['mode']);
        self::assertNull($row['guardian_verified_at']);
        self::assertSame(hash('sha256', session('family_handle')), $row['session_digest']);
    }

    public function testDenialExpirySupersessionAndSessionBinding(): void
    {
        $old = $this->start();
        $params = $this->start();
        $this->denied(fn () => $this->auth->exchangeCode('one', $old['state']));
        $data = $_SESSION;
        $_SESSION = [];
        $this->denied(fn () => $this->auth->exchangeCode('one', $params['state']));
        $_SESSION = $data;
        $this->auth->cancel($params['state']);
        $this->denied(fn () => $this->auth->exchangeCode('one', $params['state']));
        $params = $this->start();
        $_SESSION['google_flow']['expires'] = time();
        $this->denied(fn () => $this->auth->exchangeCode('one', $params['state']));
        self::assertSame([], $this->exchanges);
        self::assertNull($this->auth->currentSession());
    }

    public function testReauthMustMatchOwnerAndLogoutRevokesPendingFlow(): void
    {
        $this->auth->exchangeCode('one', $this->start()['state']);
        $original = session('family_handle');
        $this->denied(fn () => $this->start());
        $this->subject = 'synthetic-other';
        $this->denied(fn () => $this->auth->exchangeCode('two', $this->start('reauth')['state']));
        self::assertSame($original, session('family_handle'));
        self::assertSame(1, $this->identityDb->table('parents')->countAll());
        $this->subject = 'synthetic-owner';
        $this->auth->exchangeCode('three', $this->start('reauth')['state']);
        self::assertNotSame($original, session('family_handle'));
        self::assertNull($this->store->active(hash('sha256', $original), time()));
        self::assertNotNull($this->auth->currentSession());
        $pending = $this->start('reauth');
        $this->auth->revokeSession();
        $this->denied(fn () => $this->auth->exchangeCode('four', $pending['state']));
        self::assertNull($this->auth->currentSession());
        self::assertSame(0, $this->identityDb->table('family_sessions')->where('revoked_at', null)->countAllResults());
        self::assertSame(0, $this->identityDb->table('consents')->countAll());
    }

    public function testActiveSessionRenewsButIdleRevokedAndDisabledSessionsDoNot(): void
    {
        $now = time();
        $key = hash('sha256', 'synthetic-session');
        $this->store->issue('synthetic-owner', null, $key, $now, 'owner@example.test');
        self::assertNull($this->store->active($key, $now + IdentityRepository::IDLE));
        $another = hash('sha256', 'another-session');
        $this->store->issue('synthetic-owner', null, $another, $now);
        for ($delta = 0; $delta < IdentityRepository::LIFETIME; $delta += 1200) {
            self::assertNotNull($this->store->active($another, $now + $delta));
        }
        $renewed = $this->store->active($another, $now + IdentityRepository::LIFETIME);
        self::assertNotNull($renewed);
        self::assertSame($now + 2 * IdentityRepository::LIFETIME, strtotime($renewed['expires_at'] . ' UTC'));
        $this->store->revoke($another, $now + IdentityRepository::LIFETIME);
        self::assertNull($this->store->active($another, $now + IdentityRepository::LIFETIME + 1));
        $child = hash('sha256', 'child-session');
        $this->store->issue('synthetic-owner', null, $child, $now);
        $this->identityDb->table('family_sessions')->where('session_digest', $child)->update([
            'mode' => 'child', 'last_seen_at' => gmdate('Y-m-d H:i:s', $now + IdentityRepository::LIFETIME - 120),
        ]);
        $childSession = $this->store->active($child, $now + IdentityRepository::LIFETIME - 60);
        self::assertNotNull($childSession);
        self::assertSame($now + IdentityRepository::LIFETIME, strtotime($childSession['expires_at'] . ' UTC'));
        self::assertNull($this->store->active($child, $now + IdentityRepository::LIFETIME));
        $this->identityDb->table('parents')->update(['status' => 'disabled']);
        self::assertNull($this->store->active($key, $now));
        $this->denied(fn () => $this->store->issue('synthetic-owner', null, hash('sha256', 'new'), $now));
        self::assertSame(1, $this->identityDb->table('parents')->countAll());
    }

    public function testUnavailableDatabaseDoesNotExposeDetails(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        $db = $this->createStub(BaseConnection::class);
        $db->method('tableExists')->willThrowException(new RuntimeException('unreachable-synthetic-daemon'));
        Services::injectMock('identityRepository', new IdentityRepository($db));
        $response = $this->get('/api/v1/session');
        $response->assertStatus(503);
        self::assertSame('SERVICE_UNAVAILABLE', json_decode($response->getJSON(), true)['error']['code']);
        self::assertStringNotContainsString('unreachable-synthetic-daemon', $response->getJSON());
    }

    public function testGoogleRegistrationRequiresVerifiedEmailAndRecentSessionForLinking(): void
    {
        $now = time();
        $this->denied(fn () => $this->store->issue('test', null, hash('sha256', 'empty'), $now));
        self::assertSame(0, $this->identityDb->table('parents')->countAll());
        $this->store->issue('test', null, hash('sha256', 'aged'), $now - 301, 'owner@example.test');
        $this->denied(fn () => $this->store->attachPassword(hash('sha256', 'aged'), 'synthetic', $now));
        self::assertSame(0, $this->identityDb->table('parent_credentials')->countAll());
    }

    public function testSignedProviderClaimsAndKeySelection(): void
    {
        $key = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        $rsa = openssl_pkey_get_details($key)['rsa'];
        $jwks = ['keys' => [[
            'kid' => 'local', 'kty' => 'RSA', 'alg' => 'RS256', 'use' => 'sig',
            'n' => JWT::urlsafeB64Encode($rsa['n']), 'e' => JWT::urlsafeB64Encode($rsa['e']),
        ]]];
        $claims = [
            'iss' => GoogleIdentity::ISSUER, 'sub' => 'synthetic-owner', 'aud' => 'test-client',
            'nonce' => 'one-time', 'exp' => time() + 600, 'iat' => time(),
        ];
        $http = $this->createStub(CURLRequest::class);
        $tokens = new Response(config(App::class));
        $http->method('post')->willReturnCallback(function ($url, $options) use ($tokens) {
            self::assertSame('https://oauth2.googleapis.com/token', $url);
            self::assertFalse($options['allow_redirects']);
            self::assertTrue($options['verify']);
            self::assertSame([
                'grant_type' => 'authorization_code', 'code' => 'one', 'code_verifier' => 'verifier',
                'client_id' => 'test-client', 'client_secret' => 'synthetic',
                'redirect_uri' => $this->google->redirectUri,
            ], $options['form_params']);
            return $tokens;
        });
        $http->method('get')->willReturnCallback(static function ($url, $options) use ($jwks) {
            self::assertSame('https://www.googleapis.com/oauth2/v3/certs', $url);
            self::assertFalse($options['allow_redirects']);
            self::assertArrayNotHasKey('form_params', $options);
            return (new Response(config(App::class)))->setJSON($jwks);
        });
        $provider = new GoogleOpenId($this->google, $http);
        $verify = static function (array $overrides, string $kid = 'local') use ($tokens, $provider, $claims, $key) {
            $tokens->setJSON(['id_token' => JWT::encode($overrides + $claims, $key, 'RS256', $kid)]);
            return $provider->subject('one', 'verifier', 'one-time');
        };
        $other = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        $tokens->setJSON(['id_token' => JWT::encode($claims, $other, 'RS256', 'local')]);
        $this->denied(fn () => $provider->subject('one', 'verifier', 'one-time'));
        self::assertSame('synthetic-owner', $verify([]));
        self::assertNull($provider->verifiedEmail());
        $verify(['email' => 'Owner@EXAMPLE.TEST', 'email_verified' => true]);
        self::assertSame('owner@example.test', $provider->verifiedEmail());
        $verify(['email' => 'owner@example.test', 'email_verified' => false]);
        self::assertNull($provider->verifiedEmail());
        self::assertSame('synthetic-owner', $verify(['iss' => 'accounts.google.com']));
        $this->denied(fn () => $verify([], 'other'));
        foreach ([
            ['iss' => 'https://example.test'], ['nonce' => 'another'], ['sub' => ''], ['aud' => 'other'],
            ['azp' => 'other'], ['aud' => ['test-client', 'other']], ['exp' => time() - 1],
            ['iat' => time() - 700], ['iat' => time() + 300],
        ] as $override) {
            $this->denied(fn () => $verify($override));
        }
    }

    public function testProviderFailureConsumesStateWithoutCreatingParent(): void
    {
        $http = $this->createStub(CURLRequest::class);
        $http->method('post')->willReturn((new Response(config(App::class)))->setStatusCode(503));
        $auth = new ParentAuthentication($this->google, session(), $this->store, new GoogleOpenId($this->google, $http));
        $flow = $this->start();
        try {
            $auth->exchangeCode('one', $flow['state']);
            self::fail('Kegagalan provider harus menghentikan login.');
        } catch (RuntimeException) {
            self::assertNull($auth->currentSession());
        }
        $this->denied(fn () => $auth->exchangeCode('one', $flow['state']));
        self::assertSame(0, $this->identityDb->table('parents')->countAll());
    }

    public function testHttpUnavailableAndCleanCallback(): void
    {
        service('superglobals')->unsetServer('HTTPS');
        $this->google->clientId = '';
        $this->get('/api/v1/session')->assertJSONFragment(['data' => ['mode' => 'unavailable']]);
        $response = $this->get(GoogleIdentity::CALLBACK . '?error=access_denied');
        $response->assertStatus(303);
        $response->assertHeader('Location', '/masuk');
        self::assertStringContainsString('no-store', $response->response()->getHeaderLine('Cache-Control'));
        $response->assertHeader('Referrer-Policy', 'no-referrer');
    }

    public function testHttpsBootstrapAndCsrfProtectedStart(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        $result = $this->get('/api/v1/session');
        $result->assertStatus(200);
        $data = json_decode($result->getJSON(), true)['data'];
        self::assertSame('guest', $data['mode']);
        self::assertFalse($data['hasConsent']);
        $response = $this->withSession()->withHeaders([
            'X-CSRF-Token' => $data['csrf'], 'Origin' => $this->google->origin, 'Content-Type' => 'application/json',
        ])->withBody('{"intent":"login"}')->post('/api/v1/auth/google/start');
        $response->assertStatus(200);
        self::assertStringStartsWith(GoogleIdentity::ISSUER . '/', json_decode($response->getJSON(), true)['data']['authorizationUrl']);
        self::assertNotSame($data['csrf'], csrf_hash());
    }

    public function testCallbackSessionAndLogoutOverHttpContract(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        $params = $this->start();
        $callback = $this->withSession()->get(GoogleIdentity::CALLBACK . '?state=' . $params['state'] . '&code=one');
        $callback->assertStatus(303);
        $callback->assertHeader('Location', '/masuk');
        self::assertStringContainsString('no-store', $callback->response()->getHeaderLine('Cache-Control'));
        self::assertCount(1, $this->exchanges);
        Services::resetSingle('response');
        $bootstrap = $this->withSession()->get('/api/v1/session');
        $bootstrap->assertStatus(200);
        $data = json_decode($bootstrap->getJSON(), true)['data'];
        self::assertSame('pending_guardian', $data['mode']);
        self::assertSame('verified', $data['notice']);
        self::assertFalse($data['guardianVerified']);
        self::assertFalse($data['hasConsent']);
        self::assertArrayNotHasKey('subject', $data);
        self::assertArrayNotHasKey('parentId', $data);
        Services::resetSingle('response');
        $logout = $this->withSession()->withHeaders([
            'X-CSRF-Token' => $data['csrf'], 'Origin' => $this->google->origin, 'Content-Type' => 'application/json',
        ])->withBody('{}')->post('/api/v1/auth/logout');
        $logout->assertStatus(204);
        self::assertNull(session('family_handle'));
        self::assertSame(0, $this->identityDb->table('family_sessions')->where('revoked_at', null)->countAllResults());
    }

    public function testConfiguredServicesAndMissingSchema(): void
    {
        $fresh = Services::identityRepository(false);
        self::assertFalse($fresh->ready());
        $auth = Services::parentAuthentication(false);
        self::assertNull($auth->currentSession());
        self::assertStringStartsWith(GoogleIdentity::ISSUER . '/', $auth->startAuthorization());
    }

    public function testExpiredIdentityReturnsGuestWithNewCsrf(): void
    {
        $previous = csrf_hash();
        $this->store->issue('synthetic-owner', null, hash('sha256', 'expired'), time() - IdentityRepository::IDLE, 'owner@example.test');
        session()->set('family_handle', 'expired');
        service('superglobals')->setServer('HTTPS', 'on');
        $response = $this->withSession()->get('/api/v1/session');
        $data = json_decode($response->getJSON(), true)['data'];
        self::assertSame('guest', $data['mode']);
        self::assertSame('expired', $data['notice']);
        self::assertNotSame($previous, $data['csrf']);
        self::assertNull(session('family_handle'));
    }

    public function testRateLimitedBeforeAuthorization(): void
    {
        $limit = $this->createStub(Throttler::class);
        $limit->method('check')->willReturn(false);
        $limit->method('getTokenTime')->willReturn(8);
        Services::injectMock('throttler', $limit);
        service('superglobals')->setServer('HTTPS', 'on');
        $csrf = csrf_hash();
        $response = $this->withSession()->withHeaders([
            'X-CSRF-Token' => $csrf, 'Origin' => $this->google->origin, 'Content-Type' => 'application/json',
        ])->withBody('{"intent":"login"}')->post('/api/v1/auth/google/start');
        $response->assertStatus(429);
        $response->assertHeader('Retry-After', '8');
        self::assertNull(session()->getTempdata('google_flow'));
    }

    public function testStartRejectsClientSelectedRedirect(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        $csrf = csrf_hash();
        $response = $this->withSession()->withHeaders([
            'X-CSRF-Token' => $csrf, 'Origin' => $this->google->origin, 'Content-Type' => 'application/json',
        ])->withBody('{"intent":"login","returnTo":"/other"}')->post('/api/v1/auth/google/start');
        $response->assertStatus(400);
        self::assertNull(session()->getTempdata('google_flow'));
    }

    public function testRejectsInvalidCsrf(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        try {
            $response = $this->withHeaders([
                'X-CSRF-Token' => 'invalid', 'Origin' => $this->google->origin, 'Content-Type' => 'application/json',
            ])->withBody('{"intent":"login"}')->post('/api/v1/auth/google/start');
            $response->assertStatus(403);
        } catch (CodeIgniter\Security\Exceptions\SecurityException $error) {
            self::assertSame(403, $error->getCode());
        }
        self::assertNull(session()->getTempdata('google_flow'));
    }

    public function testRejectsDifferentOriginEvenWithCsrf(): void
    {
        service('superglobals')->setServer('HTTPS', 'on');
        $csrf = csrf_hash();
        $response = $this->withSession()->withHeaders([
            'X-CSRF-Token' => $csrf, 'Origin' => 'https://other.test', 'Content-Type' => 'application/json',
        ])->withBody('{"intent":"login"}')->post('/api/v1/auth/google/start');
        $response->assertStatus(403);
        self::assertNull(session()->getTempdata('google_flow'));
    }
}
