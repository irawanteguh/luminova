<?php

declare(strict_types=1);

namespace App\Identity;

use CodeIgniter\HTTP\CURLRequest;
use Config\GoogleIdentity;
use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use RuntimeException;
use UnexpectedValueException;

final class GoogleOpenId implements GoogleProvider
{
    private ?string $email = null;

    public function verifiedEmail(): ?string
    {
        return $this->email;
    }

    public function __construct(private GoogleIdentity $config, private CURLRequest $client)
    {
    }

    public function subject(string $code, string $verifier, string $nonce): string
    {
        $tokens = $this->request('https://oauth2.googleapis.com/token', [
            'grant_type' => 'authorization_code',
            'code' => $code,
            'code_verifier' => $verifier,
            'client_id' => $this->config->clientId,
            'client_secret' => $this->config->clientSecret,
            'redirect_uri' => $this->config->redirectUri,
        ]);
        $token = $tokens['id_token'] ?? null;
        if (!is_string($token) || strlen($token) > 16384) {
            throw new UnexpectedValueException();
        }
        // Ambil kunci langsung dari Google setiap pertukaran agar rotasi segera berlaku.
        return $this->verify($token, $nonce, $this->request('https://www.googleapis.com/oauth2/v3/certs'));
    }

    private function request(string $url, array $form = []): array
    {
        $options = [
            'allow_redirects' => false, 'verify' => true, 'http_errors' => false,
            'connect_timeout' => 3, 'timeout' => 8, 'headers' => ['Accept' => 'application/json'],
        ];
        $response = $form === [] ? $this->client->get($url, $options)
            : $this->client->post($url, $options + ['form_params' => $form]);
        if ($response->getStatusCode() !== 200 || strlen((string) $response->getBody()) > 65536) {
            throw new RuntimeException('Provider tidak tersedia.');
        }

        return json_decode((string) $response->getBody(), true, 12, JSON_THROW_ON_ERROR);
    }

    private function verify(string $token, string $nonce, array $jwks): string
    {
        $keys = array_filter($jwks['keys'] ?? [], static fn ($key) =>
            ($key['kty'] ?? null) === 'RSA' && ($key['alg'] ?? null) === 'RS256'
            && ($key['use'] ?? null) === 'sig');
        $claims = JWT::decode($token, JWK::parseKeySet(['keys' => $keys]));
        $client = $this->config->clientId;
        $aud = $claims->aud ?? null;
        $audiences = is_string($aud) ? [$aud] : $aud;
        $now = time();
        if (!in_array($claims->iss ?? null, [GoogleIdentity::ISSUER, 'accounts.google.com'], true)
            || !is_array($audiences) || !in_array($client, $audiences, true)
            || ((count($audiences) > 1 || property_exists($claims, 'azp')) && ($claims->azp ?? null) !== $client)
            || !is_int($claims->exp ?? null) || $claims->exp <= $now
            || !is_int($claims->iat ?? null) || $claims->iat > $now || $claims->iat < $now - GoogleIdentity::FLOW_TTL
            || !is_string($claims->nonce ?? null) || $nonce === '' || !hash_equals($nonce, $claims->nonce)
            || !is_string($claims->sub ?? null) || !preg_match('/^[!-~]{1,255}$/D', $claims->sub)) {
            throw new UnexpectedValueException('Identitas Google tidak valid.');
        }

        $this->email = ($claims->email_verified ?? false) === true && is_string($claims->email ?? null)
            ? LocalAccount::email($claims->email) : null;
        return $claims->sub;
    }
}
