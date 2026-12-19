<?php

declare(strict_types=1);

namespace App\Identity;

interface GoogleProvider
{
    public function verifiedEmail(): ?string;

    /** Hanya mengembalikan sub setelah token dan nonce terverifikasi. */
    public function subject(string $code, string $verifier, string $nonce): string;
}
