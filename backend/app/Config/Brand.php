<?php

declare(strict_types=1);

namespace Config;

/** Konfigurasi identitas publik bersama. Tidak menerima parameter dari request. */
final class Brand
{
    public static function metadata(): array
    {
        static $identity;
        return $identity ??= json_decode(
            file_get_contents(dirname(__DIR__, 3) . '/config/brand.json'),
            true,
            32,
            JSON_THROW_ON_ERROR,
        );
    }

    public static function identifier(): string
    {
        return self::metadata()['id'];
    }
}
