<?php

declare(strict_types=1);

namespace App\Http;

use CodeIgniter\HTTP\ResponseInterface;

final class ApiResponse
{
    public static function ok(ResponseInterface $response, array $data): ResponseInterface
    {
        return self::secure($response)->setStatusCode(200)->setJSON([
            'data' => $data,
            'meta' => ['requestId' => bin2hex(random_bytes(12))],
        ]);
    }

    public static function error(ResponseInterface $response, int $status): ResponseInterface
    {
        $code = match ($status) {
            400 => 'INVALID_REQUEST',
            401 => 'UNAUTHORIZED',
            403 => 'FORBIDDEN',
            404 => 'NOT_FOUND',
            405 => 'METHOD_NOT_ALLOWED',
            409 => 'CONFLICT',
            412 => 'VERSION_MISMATCH',
            428 => 'PRECONDITION_REQUIRED',
            410 => 'LINK_EXPIRED',
            422 => 'VALIDATION_FAILED',
            429 => 'RATE_LIMITED',
            503 => 'SERVICE_UNAVAILABLE',
            default => 'REQUEST_FAILED',
        };
        $id = bin2hex(random_bytes(12));
        if ($status >= 500) {
            log_message('critical', "API {$code} requestId={$id}");
        }

        return self::secure($response)->setStatusCode($status)->setJSON([
            'error' => ['code' => $code, 'messageKey' => 'api.' . strtolower($code), 'requestId' => $id],
        ]);
    }

    public static function secure(ResponseInterface $response): ResponseInterface
    {
        return $response->setHeader('Cache-Control', 'no-store')
            ->setHeader('X-Content-Type-Options', 'nosniff')
            ->setHeader('Referrer-Policy', 'no-referrer')
            ->setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
            ->setHeader('X-Frame-Options', 'DENY')
            ->setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
    }
}
