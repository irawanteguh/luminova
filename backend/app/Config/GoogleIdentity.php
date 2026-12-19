<?php

declare(strict_types=1);

namespace Config;

use CodeIgniter\Config\BaseConfig;

final class GoogleIdentity extends BaseConfig
{
    public const ISSUER = 'https://accounts.google.com';
    public const FLOW_TTL = 600;
    public const CALLBACK = '/api/v1/auth/google/callback';

    public string $clientId;
    public string $clientSecret;
    public string $redirectUri;
    public string $origin;

    public function __construct()
    {
        parent::__construct();
        $this->clientId = trim((string) env('GOOGLE_CLIENT_ID', ''));
        $this->clientSecret = trim((string) env('GOOGLE_CLIENT_SECRET', ''));
        $this->redirectUri = trim((string) env('GOOGLE_REDIRECT_URI', ''));
        $this->origin = rtrim(config(App::class)->baseURL, '/');
    }

    public function webOrigin(): string
    {
        if (ENVIRONMENT === 'development' && preg_match('~^http://(?:127\.0\.0\.1|localhost)(:\d+)?$~D', $this->origin)) {
            $url = (string) env('AUTH_WEB_ORIGIN', 'http://127.0.0.1:5173');
            return preg_match('~^http://(?:127\.0\.0\.1|localhost)(:\d+)?$~D', $url) ? $url : '';
        }
        return preg_match('~^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?$~D', $this->origin) ? $this->origin : '';
    }

    public function permitted(\CodeIgniter\HTTP\RequestInterface $request): bool
    {
        $origin = $this->webOrigin();
        if (str_starts_with($origin, 'https://')) {
            return $request->isSecure();
        }
        return $origin !== '' && ENVIRONMENT === 'development'
            && in_array($request->getServer('REMOTE_ADDR'), ['127.0.0.1', '::1'], true)
            && preg_match('/^(127\.0\.0\.1|localhost)(:\d+)?$/D', $request->getHeaderLine('Host'));
    }

    public function configured(): bool
    {
        return filter_var(env('GOOGLE_ENABLED', true), FILTER_VALIDATE_BOOLEAN) && $this->clientId !== '' && $this->clientSecret !== ''
            && preg_match('~^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?$~D', $this->origin)
            && filter_var($this->redirectUri, FILTER_VALIDATE_URL) !== false
            && $this->redirectUri === $this->origin . self::CALLBACK;
    }
}
