<?php
namespace Models;

use Config\Database;

class OrangtuaModel
{
    public static function findByUsername(string $username): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT * FROM orangtua WHERE username = ? OR email = ?'
        );
        $stmt->execute([$username, $username]);
        return $stmt->fetch() ?: null;
    }

    public static function findById(int $id): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM orangtua WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public static function findByNpm(string $npm): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM orangtua WHERE npm_mahasiswa = ?');
        $stmt->execute([$npm]);
        return $stmt->fetch() ?: null;
    }

    public static function findByEmail(string $email): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM orangtua WHERE email = ?');
        $stmt->execute([$email]);
        return $stmt->fetch() ?: null;
    }

    public static function emailExists(string $email): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT 1 FROM orangtua WHERE email = ?');
        $stmt->execute([$email]);
        return (bool)$stmt->fetch();
    }

    public static function usernameExists(string $username): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT 1 FROM orangtua WHERE username = ?');
        $stmt->execute([$username]);
        return (bool)$stmt->fetch();
    }

    public static function create(array $data): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'INSERT INTO orangtua (nik, nama, alamat, no_hp, email, pekerjaan, status_hubungan, nama_anak, npm_mahasiswa, username, password)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $data['nik'] ?? '',
            $data['nama'],
            $data['alamat'] ?? '',
            $data['no_hp'] ?? '',
            $data['email'] ?? '',
            $data['pekerjaan'] ?? '',
            $data['status_hubungan'] ?? '',
            $data['nama_anak'] ?? '',
            $data['npm_mahasiswa'],
            $data['username'],
            $data['password'],
        ]);
        return (int)$db->lastInsertId();
    }

    public static function updatePassword(int $id, string $hashedPassword): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE orangtua SET password = ?, failed_login_attempts = 0, locked_until = NULL WHERE id = ?');
        return $stmt->execute([$hashedPassword, $id]);
    }

    public static function incrementFailedLogin(int $id): void
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE orangtua SET failed_login_attempts = failed_login_attempts + 1 WHERE id = ?');
        $stmt->execute([$id]);
    }

    public static function lockAccount(int $id, int $minutes = 15): void
    {
        $db = Database::getInstance();
        $lockUntil = date('Y-m-d H:i:s', strtotime("+{$minutes} minutes"));
        $stmt = $db->prepare('UPDATE orangtua SET locked_until = ? WHERE id = ?');
        $stmt->execute([$lockUntil, $id]);
    }

    public static function resetFailedLogin(int $id): void
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE orangtua SET failed_login_attempts = 0, locked_until = NULL WHERE id = ?');
        $stmt->execute([$id]);
    }

    public static function getAll(string $search = ''): array
    {
        $db = Database::getInstance();
        if ($search) {
            $stmt = $db->prepare('SELECT id, nik, nama, email, no_hp, pekerjaan, status_hubungan, nama_anak, npm_mahasiswa FROM orangtua WHERE nama LIKE ? OR nik LIKE ? ORDER BY nama');
            $stmt->execute(["%{$search}%", "%{$search}%"]);
        } else {
            $stmt = $db->query('SELECT id, nik, nama, email, no_hp, pekerjaan, status_hubungan, nama_anak, npm_mahasiswa FROM orangtua ORDER BY nama');
        }
        return $stmt->fetchAll();
    }

    public static function count(): int
    {
        $db = Database::getInstance();
        return (int)$db->query('SELECT COUNT(*) FROM orangtua')->fetchColumn();
    }
}
