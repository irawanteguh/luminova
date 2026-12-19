<?php

declare(strict_types=1);

namespace App\Identity;

use DomainException;
use InvalidArgumentException;
use Throwable;

final readonly class LocalAccount
{
    public function __construct(
        private IdentityRepository $store,
        private ParentAuthentication $auth,
        private AccountMailer $mailer,
    ) {
    }

    public static function email(string $address): string
    {
        $value = strtolower(trim($address));
        if (strlen($value) > 254 || !filter_var($value, FILTER_VALIDATE_EMAIL)
            || !preg_match('/^[\x21-\x7E]+$/D', $value)) {
            throw new InvalidArgumentException('email');
        }
        return $value;
    }

    private static function algorithm(): string
    {
        return defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    }

    private static function password(array $input): string
    {
        $value = $input['password'] ?? null;
        if (!is_string($value) || mb_strlen($value) < 12 || mb_strlen($value) > 128
            || trim($value) === '' || str_contains($value, "\0")
            || (self::algorithm() === PASSWORD_BCRYPT && strlen($value) > 72)
            || $value !== ($input['confirmation'] ?? null)) {
            throw new InvalidArgumentException('password');
        }
        return password_hash($value, self::algorithm());
    }

    private function mail(string $email, string $type, ?string $token = null): bool
    {
        try {
            return $this->mailer->send($email, $type, $token);
        } catch (Throwable) {
            return false;
        }
    }

    private function sendLink(int $id, string $email, bool $reset): void
    {
        $token = $this->store->makeToken($id, $reset, time());
        if ($token !== null) {
            $this->mail($email, $reset ? 'reset' : 'verify', $token);
        }
    }

    public function execute(string $action, array $input): array
    {
        $fields = match ($action) {
            'register' => ['name', 'email', 'password', 'confirmation', 'accepted'],
            'login' => ['email', 'password'],
            'forgot-password', 'resend-verification' => ['email'],
            'verify-email' => ['token'],
            'reset-password' => ['token', 'password', 'confirmation'],
            'reauthenticate' => ['password'],
            'add-password' => ['password', 'confirmation', 'accepted'],
            default => throw new InvalidArgumentException(),
        };
        if (count($input) !== count($fields) || array_diff($fields, array_keys($input))) {
            throw new InvalidArgumentException();
        }
        foreach ($fields as $key) {
            if ($key === 'accepted' ? $input[$key] !== true : !is_string($input[$key])) {
                throw new InvalidArgumentException();
            }
        }
        $email = isset($input['email']) ? self::email($input['email']) : null;
        $owner = $this->auth->details();
        if ($owner && in_array($action, ['login', 'register'], true)) {
            throw new DomainException('owner');
        }
        $now = time();
        switch ($action) {
            case 'register':
                $name = trim($input['name']);
                if ($name === '' || mb_strlen($name) > 120 || preg_match('/[\p{C}]/u', $name)) {
                    throw new InvalidArgumentException('name');
                }
                // Simpan akun sebelum mencoba mengirim. Respons pendaftaran tidak mengungkap duplikat.
                $id = $this->store->register($name, $email, self::password($input), $now);
                if ($id !== null) {
                    $this->sendLink($id, $email, false);
                }
                break;
            case 'resend-verification':
            case 'forgot-password':
                $account = $this->store->byEmail($email);
                $reset = $action === 'forgot-password';
                if ($account && $account['password_hash'] !== null
                    && ($account['status'] === 'pending_email' || ($reset && $account['status'] === 'active'))) {
                    $this->sendLink((int) $account['id'], $email, $reset);
                }
                break;
            case 'login':
            case 'reauthenticate':
                $reauth = $action === 'reauthenticate';
                if ($reauth && !$owner) {
                    throw new DomainException('credentials');
                }
                $account = $this->store->byEmail($reauth ? $owner['email'] : $email);
                $hash = $account['password_hash'] ?? null;
                // Lakukan operasi hash juga untuk alamat yang tidak dikenal atau akun Google tanpa sandi.
                if ($hash === null) {
                    password_hash(bin2hex(random_bytes(16)), self::algorithm());
                    throw new DomainException('credentials');
                }
                $value = $input['password'];
                if (strlen($value) > 512 || str_contains($value, "\0") || !password_verify($value, $hash)) {
                    throw new DomainException('credentials');
                }
                $upgrade = password_needs_rehash($hash, self::algorithm()) ? password_hash($value, self::algorithm()) : null;
                $this->auth->passwordSession($account, $reauth, $upgrade);
                return ['result' => 'authenticated'];
            case 'verify-email':
            case 'reset-password':
                if (!preg_match('/^[a-f0-9]{64}$/D', $input['token'])) {
                    throw new DomainException('token');
                }
                $hash = $action === 'reset-password' ? self::password($input) : null;
                $address = $this->store->redeem($input['token'], $hash, $now);
                if ($hash !== null) {
                    if ($owner && $owner['email'] === $address) {
                        $this->auth->revokeSession();
                    }
                    $this->mail($address, 'changed');
                }
                return ['result' => $hash ? 'reset' : 'verified'];
            case 'add-password':
                $address = $this->auth->attachPassword(self::password($input));
                $this->mail($address, 'changed');
                return ['result' => 'linked'];
        }

        // Penerimaan permintaan tidak menjamin pengiriman atau keberadaan akun.
        return ['result' => 'accepted', 'mailConfigured' => $this->mailer->configured()];
    }
}
