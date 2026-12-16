<?php

declare(strict_types=1);

namespace Config;

use CodeIgniter\Config\BaseConfig;

final class GoogleIdentity extends BaseConfig
{
    public string $issuer = 'https://accounts.google.com';
    public string $scope = 'openid';
    public string $pkceMethod = 'S256';

    public function configured(): bool
    {
        $uri = (string) env('GOOGLE_REDIRECT_URI', '');
        return trim((string) env('GOOGLE_CLIENT_ID', '')) !== ''
            && trim((string) env('GOOGLE_CLIENT_SECRET', '')) !== ''
            && filter_var($uri, FILTER_VALIDATE_URL) !== false
            && parse_url($uri, PHP_URL_SCHEME) === 'https'
            && parse_url($uri, PHP_URL_PATH) === '/api/v1/auth/google/callback';
    }
}
