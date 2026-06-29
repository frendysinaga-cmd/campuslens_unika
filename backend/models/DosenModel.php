<?php
namespace Models;

use Config\Database;

class DosenModel
{
    public static function findByNidn(string $nidn): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM dosen WHERE nidn = ?');
        $stmt->execute([$nidn]);
        return $stmt->fetch() ?: null;
    }

    public static function findByUsername(string $username): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM dosen WHERE username = ? OR nidn = ? OR email = ?');
        $stmt->execute([$username, $username, $username]);
        return $stmt->fetch() ?: null;
    }

    public static function findById(int $id): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM dosen WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public static function findByEmail(string $email): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM dosen WHERE email = ?');
        $stmt->execute([$email]);
        return $stmt->fetch() ?: null;
    }

    public static function usernameExists(string $username): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT 1 FROM dosen WHERE username = ?');
        $stmt->execute([$username]);
        return (bool)$stmt->fetch();
    }

    public static function nidnExists(string $nidn): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT 1 FROM dosen WHERE nidn = ?');
        $stmt->execute([$nidn]);
        return (bool)$stmt->fetch();
    }

    public static function create(array $data): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'INSERT INTO dosen (nidn, nama_lengkap, email, no_hp, username, password, fakultas, prodi)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $data['nidn'],
            $data['nama_lengkap'],
            $data['email'],
            $data['no_hp'] ?? '',
            $data['username'],
            $data['password'],
            $data['fakultas'] ?? '',
            $data['prodi'] ?? '',
        ]);
        return (int)$db->lastInsertId();
    }

    public static function updatePassword(int $id, string $hashedPassword): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE dosen SET password = ? WHERE id = ?');
        return $stmt->execute([$hashedPassword, $id]);
    }

    public static function countMahasiswaBimbingan(int $dosenId): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT COUNT(*) FROM mahasiswa WHERE dosen_pa_id = ?');
        $stmt->execute([$dosenId]);
        return (int)$stmt->fetchColumn();
    }

    public static function getAll(string $search = ''): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT d.id, d.nidn, d.nama_lengkap, d.email, d.no_hp, d.jabatan, d.fakultas, d.prodi, d.status,
                       (SELECT COUNT(*) FROM mahasiswa m WHERE m.dosen_pa_id = d.id) as jumlah_mhs
                FROM dosen d';
        if ($search) {
            $sql .= ' WHERE d.nama_lengkap LIKE ? OR d.nidn LIKE ?';
            $stmt = $db->prepare($sql . ' ORDER BY d.nama_lengkap');
            $stmt->execute(["%{$search}%", "%{$search}%"]);
        } else {
            $stmt = $db->query($sql . ' ORDER BY d.nama_lengkap');
        }
        return $stmt->fetchAll();
    }

    public static function count(): int
    {
        $db = Database::getInstance();
        return (int)$db->query("SELECT COUNT(*) FROM dosen WHERE status = 'aktif'")->fetchColumn();
    }
}
