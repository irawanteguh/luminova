<?php

declare(strict_types=1);

use App\Controllers\Api\V1\IdentityController;
use App\Controllers\Api\V1\SystemController;
use App\Http\ApiResponse;
use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->setAutoRoute(false);
$routes->set404Override(static fn () => ApiResponse::error(service('response'), 404)->getBody());
$routes->group('api/v1', static function (RouteCollection $routes): void {
    $routes->get('health', [SystemController::class, 'health']);
    $routes->get('session', [IdentityController::class, 'current']);
    $routes->get('auth/google/callback', [IdentityController::class, 'callback']);
    $routes->post('auth/google/start', [IdentityController::class, 'start'], ['filter' => 'identityRequest']);
    $routes->post('auth/logout', [IdentityController::class, 'logout'], ['filter' => 'identityRequest']);
    $routes->post('auth/logout-all', [IdentityController::class, 'logoutAll'], ['filter' => 'identityRequest']);
    foreach (['register', 'login', 'forgot-password', 'reset-password', 'verify-email',
        'resend-verification', 'reauthenticate', 'add-password'] as $action) {
        $routes->post('auth/' . $action, [IdentityController::class, 'local'], ['filter' => 'identityRequest']);
    }
    $profile = 'children/([a-f0-9]{32})';
    foreach ([
        ['get', 'children', 'list'], ['post', 'children', 'create'],
        ['get', $profile, 'view'], ['patch', $profile, 'edit'], ['delete', $profile, 'delete'],
        ['post', $profile . '/activate', 'activate'], ['get', $profile . '/settings', 'settings'],
        ['get', $profile . '/worlds', 'worlds'],
        ['get', $profile . '/worlds/([a-z0-9-]{1,32})/stages', 'stages'],
        ['get', $profile . '/avatar', 'avatar'], ['put', $profile . '/avatar', 'saveAvatar'],
        ['put', $profile . '/settings', 'save'], ['get', 'consents', 'history'], ['post', 'consents', 'consent'],
        ['post', 'auth/guardian/challenge', 'challenge'], ['post', 'auth/guardian/verify', 'verify'],
        ['get', 'deletions/([a-f0-9]{32})', 'job'], ['post', 'family/pulse', 'pulse'],
    ] as [$verb, $path, $action]) {
        $routes->{$verb}($path, 'Api\V1\FamilyController::handle/' . $action . (str_contains($path, '(') ? '/$1' : '')
            . ($action === 'stages' ? '/$2' : ''),
            $verb === 'get' ? [] : ['filter' => 'identityRequest']);
    }
    if (ENVIRONMENT === 'development') {
        $routes->get('status', [SystemController::class, 'status']);
    }
});
