<?php
namespace Helpers;

class Validator
{
    public static function required(array $data, array $fields): ?string
    {
        foreach ($fields as $field) {
            if (!isset($data[$field]) || trim((string)$data[$field]) === '') {
                return "Field '{$field}' wajib diisi.";
            }
        }
        return null;
    }

    public static function email(string $email): bool
    {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function nik(string $nik): bool
    {
        return preg_match('/^\d{16}$/', $nik) === 1;
    }

    public static function minLength(string $value, int $min): bool
    {
        return mb_strlen($value) >= $min;
    }

    public static function npm(string $npm): bool
    {
        return preg_match('/^\d{6,20}$/', $npm) === 1;
    }

    public static function nidn(string $nidn): bool
    {
        return preg_match('/^\d{6,20}$/', $nidn) === 1;
    }

    public static function sanitize(string $value): string
    {
        return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
    }
}
