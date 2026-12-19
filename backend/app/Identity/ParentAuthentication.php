<?php

declare(strict_types=1);

namespace App\Identity;

use CodeIgniter\Session\SessionInterface;
use Config\GoogleIdentity;
use DomainException;

final readonly class ParentAuthentication implements AuthenticationService
{
    private const FLOW = 'google_flow';
    private const HANDLE = 'family_handle';

    public function __construct(
        private GoogleIdentity $config,
        private SessionInterface $session,
        private IdentityRepository $repository,
        private GoogleProvider $google,
    ) {
    }

    public function currentSession(): ?FamilySession
    {
        $digest = $this->digest();
        if ($digest === null) {
            return null;
        }
        $row = $this->repository->active($digest, time());
        if ($row === null) {
            $this->revokeSession();
            $this->session->setFlashdata('authNotice', 'expired');
            return null;
        }

        // D10 belum diputuskan. Identitas saja tidak memberi hak mengelola keluarga.
        return new FamilySession((string) $row['parent_id'], null, false);
    }

    public function startAuthorization(string $intent = 'login'): string
    {
        $session = $this->currentSession();
        if (!$this->config->configured() || !in_array($intent, $session === null ? ['login'] : ['reauth', 'link'], true)) {
            throw new DomainException('Intent tidak sesuai sesi.');
        }
        $state = self::random();
        $nonce = self::random();
        $verifier = self::random();
        $this->session->setTempdata(self::FLOW, [
            'state' => $state, 'nonce' => $nonce, 'verifier' => $verifier,
            'owner' => $this->digest(), 'intent' => $intent, 'expires' => time() + GoogleIdentity::FLOW_TTL,
        ], GoogleIdentity::FLOW_TTL);

        return GoogleIdentity::ISSUER . '/o/oauth2/v2/auth?' . http_build_query([
            'client_id' => $this->config->clientId, 'redirect_uri' => $this->config->redirectUri,
            'response_type' => 'code', 'scope' => 'openid email', 'state' => $state, 'nonce' => $nonce,
            'code_challenge' => self::base64Url(hash('sha256', $verifier, true)),
            'code_challenge_method' => 'S256', 'prompt' => 'select_account',
        ], '', '&', PHP_QUERY_RFC3986);
    }

    public function exchangeCode(string $code, string $state): void
    {
        $flow = $this->consume($state);
        if ($code === '' || strlen($code) > 2048) {
            throw new DomainException('Kode tidak valid.');
        }
        $subject = $this->google->subject($code, $flow['verifier'], $flow['nonce']);
        $handle = self::random();
        $this->repository->issue($subject, $flow['owner'], hash('sha256', $handle), time(),
            $this->google->verifiedEmail(), $flow['intent'] === 'link');
        $this->bind($handle);
        if ($flow['intent'] === 'link') {
            $email = $this->google->verifiedEmail();
            if ($email !== null) {
                try {
                    (new AccountMailer())->send($email, 'changed', null);
                } catch (\Throwable) {
                    // Keberhasilan penautan tidak bergantung pada ketersediaan SMTP.
                }
            }
        }
    }

    public function details(): ?array
    {
        $digest = $this->digest();
        return $digest === null ? null : $this->repository->active($digest, time());
    }

    public function passwordSession(array $account, bool $reauth, ?string $upgrade): void
    {
        $previous = $this->digest();
        if ($reauth !== ($previous !== null)) {
            throw new DomainException('owner');
        }
        $handle = self::random();
        $this->repository->issuePassword($account, $previous, hash('sha256', $handle), time(), $upgrade);
        $this->bind($handle);
    }

    public function attachPassword(string $hash): string
    {
        $digest = $this->digest();
        if (!$digest) {
            throw new DomainException('owner');
        }
        $email = $this->repository->attachPassword($digest, $hash, time());
        $this->rotate();
        return $email;
    }

    private function bind(string $handle): void
    {
        $this->session->removeTempdata(self::FLOW);
        $this->rotate();
        $this->session->set(self::HANDLE, $handle);
    }

    public function cancel(string $state): void
    {
        $this->consume($state);
    }

    public function revokeSession(bool $all = false): void
    {
        $digest = $this->digest();
        if ($digest !== null) {
            $owner = $all ? $this->details() : null;
            if ($owner !== null) {
                $this->repository->revokeAll((int) $owner['parent_id'], time());
            } else {
                $this->repository->revoke($digest, time());
            }
        }
        $this->session->remove(self::HANDLE);
        $this->session->removeTempdata(self::FLOW);
        $this->rotate();
    }

    private function consume(string $state): array
    {
        $flow = $this->session->getTempdata(self::FLOW);
        if (!$this->config->configured() || !is_array($flow) || !hash_equals($flow['state'], $state)) {
            throw new DomainException('Permintaan tidak dikenali.');
        }
        // Kunci sesi CI4 menserialisasi callback. Hapus sebelum permintaan ke provider.
        $this->session->removeTempdata(self::FLOW);
        if ($flow['expires'] <= time() || $flow['owner'] !== $this->digest()) {
            throw new DomainException('Permintaan kedaluwarsa.');
        }

        return $flow;
    }

    private function digest(): ?string
    {
        $handle = $this->session->get(self::HANDLE);
        return is_string($handle) ? hash('sha256', $handle) : null;
    }

    private function rotate(): void
    {
        $this->session->regenerate(true);
        service('security')->generateHash();
    }

    private static function random(): string
    {
        return self::base64Url(random_bytes(32));
    }

    private static function base64Url(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
