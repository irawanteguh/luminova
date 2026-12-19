<?php

declare(strict_types=1);

namespace App\Identity;

use Config\GoogleIdentity;

class AccountMailer
{
    public function configured(): bool
    {
        if (ENVIRONMENT === 'testing') {
            return false;
        }
        $from = (string) env('AUTH_SMTP_FROM', '');
        $host = (string) env('AUTH_SMTP_HOST', '');
        $crypto = (string) env('AUTH_SMTP_CRYPTO', 'tls');
        $local = ENVIRONMENT === 'development' && in_array($host, ['127.0.0.1', 'localhost'], true);
        return $host !== '' && filter_var($from, FILTER_VALIDATE_EMAIL) !== false
            && (in_array($crypto, ['tls', 'ssl'], true) || ($local && $crypto === 'none'));
    }

    public function send(string $to, string $type, ?string $token): bool
    {
        if (!$this->configured()) {
            return false;
        }
        $crypto = (string) env('AUTH_SMTP_CRYPTO', 'tls');
        $mail = single_service('email');
        $mail->initialize([
            'protocol' => 'smtp', 'SMTPHost' => (string) env('AUTH_SMTP_HOST'),
            'SMTPPort' => (int) env('AUTH_SMTP_PORT', 587), 'SMTPTimeout' => 4,
            'SMTPUser' => (string) env('AUTH_SMTP_USER', ''), 'SMTPPass' => (string) env('AUTH_SMTP_PASS', ''),
            'SMTPCrypto' => $crypto === 'none' ? '' : $crypto, 'wordWrap' => false, 'mailType' => 'text',
        ]);
        $subject = match ($type) {
            'verify' => 'Verifikasi email orang tua / Verify your email',
            'reset' => 'Atur ulang kata sandi / Reset your password',
            default => 'Keamanan akun diperbarui / Account security changed',
        };
        $body = $token === null
            ? "Metode masuk akun Anda berubah. Jika bukan Anda, pulihkan akun Anda.\nYour sign-in details changed. Recover your account if this was unexpected."
            : ($type === 'verify' ? 'Berlaku 24 jam / Valid for 24 hours' : 'Berlaku 30 menit / Valid for 30 minutes')
                . "\n" . config(GoogleIdentity::class)->webOrigin() . '/masuk#' . $type . '=' . $token
                . "\n\nAbaikan jika Anda tidak meminta tautan ini.\nIgnore this link if you did not request it.";
        return $mail->setFrom((string) env('AUTH_SMTP_FROM'), 'Luminova')->setTo($to)
            ->setSubject('Luminova · ' . $subject)->setMessage($body)->send();
    }
}
