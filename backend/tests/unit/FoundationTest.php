<?php

declare(strict_types=1);

use App\Identity\FamilySession;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\FeatureTestTrait;
use Config\Brand;
use Config\Cache;
use Config\Cookie;
use Config\Database;
use Config\Session;

final class FoundationTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    public function testApplicationIdentityAndCookiePolicy(): void
    {
        self::assertSame('luminova', Brand::identifier());
        self::assertSame(Brand::identifier(), config(Cache::class)->prefix);
        self::assertSame('luminova_session', config(Session::class)->cookieName);
        $cookie = config(Cookie::class);
        self::assertTrue($cookie->secure);
        self::assertTrue($cookie->httponly);
        self::assertSame('Lax', $cookie->samesite);
        self::assertSame('/', $cookie->path);
        self::assertSame('', $cookie->domain);
    }

    public function testTestGroupNeverSelectsDevelopment(): void
    {
        self::assertSame('testing', ENVIRONMENT);
        self::assertSame('tests', config(Database::class)->defaultGroup);
        self::assertSame(':memory:', config(Database::class)->tests['database']);
    }

    public function testHealthIsIndependentOfDatabase(): void
    {
        $result = $this->get('/api/v1/health');
        $result->assertStatus(200);
        $result->assertJSONFragment(['data' => ['status' => 'ok']]);
        $result->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function testDiagnosticsNotRegisteredOutsideDevelopment(): void
    {
        $this->get('/api/v1/status')->assertStatus(404);
    }

    public function testParentOwnershipAndConsent(): void
    {
        $parent = new FamilySession('p1', null, true);
        $child = new FamilySession('p1', 'c1', true);
        self::assertTrue($parent->permitsChild('p1', 'c2', true));
        self::assertFalse($parent->permitsChild('p2', 'c2'));
        self::assertTrue($child->permitsChild('p1', 'c1'));
        self::assertFalse($child->permitsChild('p1', 'c2'));
        self::assertFalse($child->permitsChild('p1', 'c1', true));
        self::assertFalse((new FamilySession('p1', null, false))->permitsChild('p1', 'c1'));
    }
}
