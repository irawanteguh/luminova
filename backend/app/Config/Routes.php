<?php

declare(strict_types=1);

use App\Controllers\Api\V1\SystemController;
use App\Http\ApiResponse;
use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->setAutoRoute(false);
$routes->set404Override(static fn () => ApiResponse::error(service('response'), 404)->getBody());
$routes->group('api/v1', static function (RouteCollection $routes): void {
    $routes->get('health', [SystemController::class, 'health']);
    if (ENVIRONMENT === 'development') {
        $routes->get('status', [SystemController::class, 'status']);
    }
});
