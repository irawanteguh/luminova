<?php

declare(strict_types=1);

namespace Config;

use App\Identity\GoogleOpenId;
use App\Identity\IdentityRepository;
use App\Identity\ParentAuthentication;
use CodeIgniter\Config\BaseService;

/**
 * Services Configuration file.
 *
 * Services are simply other classes/libraries that the system uses
 * to do its job. This is used by CodeIgniter to allow the core of the
 * framework to be swapped out easily without affecting the usage within
 * the rest of your application.
 */
class Services extends BaseService
{
    public static function familyService(bool $getShared = true): \App\Family\FamilyService
    {
        // Tidak ada verifier nyata yang disetujui. Jangan menerima pilihan adapter dari klien.
        return $getShared ? static::getSharedInstance('familyService')
            : new \App\Family\FamilyService(db_connect(), session());
    }

    public static function localAccount(bool $getShared = true): \App\Identity\LocalAccount
    {
        return $getShared ? static::getSharedInstance('localAccount') : new \App\Identity\LocalAccount(
            static::identityRepository(), static::parentAuthentication(), new \App\Identity\AccountMailer()
        );
    }

    public static function identityRepository(bool $getShared = true): IdentityRepository
    {
        return $getShared ? static::getSharedInstance('identityRepository') : new IdentityRepository(db_connect());
    }

    public static function parentAuthentication(bool $getShared = true): ParentAuthentication
    {
        if ($getShared) {
            return static::getSharedInstance('parentAuthentication');
        }

        $config = config(GoogleIdentity::class);
        $provider = new GoogleOpenId($config, single_service('curlrequest'));
        return new ParentAuthentication($config, session(), static::identityRepository(), $provider);
    }
}
