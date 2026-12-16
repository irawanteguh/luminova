<?php

declare(strict_types=1);

namespace App\Identity;

final readonly class FamilySession
{
    public function __construct(
        private string $parentId,
        private ?string $activeChildId,
        private bool $hasConsent,
    ) {
    }

    /** Nilai owner dan child harus berasal dari resource yang dibaca server. */
    public function permitsChild(string $ownerId, string $childId, bool $parentOnly = false): bool
    {
        return $this->hasConsent && $this->parentId !== '' && $childId !== ''
            && $this->parentId === $ownerId
            && ($this->activeChildId === null || (!$parentOnly && $this->activeChildId === $childId));
    }
}
