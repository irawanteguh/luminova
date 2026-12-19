<?php

declare(strict_types=1);

namespace App\Family;

// Implementasi hanya di lingkungan pengujian sampai D10 disetujui.
interface GuardianVerifier
{
    public function verificationMethod(): string;
    public function verify(int $parent, string $intent, string $target, string $challenge, string $proof): bool;
}
