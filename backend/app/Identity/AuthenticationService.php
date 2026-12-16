<?php

declare(strict_types=1);

namespace App\Identity;

/** Implementasi OIDC dan storage sesi menunggu Phase 06. */
interface AuthenticationService
{
    public function currentSession(): ?FamilySession;

    public function startAuthorization(): string;

    public function exchangeCode(string $code, string $state): void;

    public function revokeSession(): void;
}
