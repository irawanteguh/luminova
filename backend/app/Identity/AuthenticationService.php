<?php

declare(strict_types=1);

namespace App\Identity;

/** Sesi teridentifikasi tetap memerlukan izin terpisah untuk data keluarga. */
interface AuthenticationService
{
    public function currentSession(): ?FamilySession;

    public function startAuthorization(string $intent = 'login'): string;

    public function cancel(string $state): void;

    public function exchangeCode(string $code, string $state): void;

    public function revokeSession(bool $all = false): void;
}
