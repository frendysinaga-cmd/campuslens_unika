<?php
namespace Models;

use Config\Database;

class MahasiswaModel
{
    public static function findByNpm(string $npm): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT m.*, d.nama_lengkap as dosen_pa_nama
             FROM mahasiswa m
             LEFT JOIN dosen d ON m.dosen_pa_id = d.id
             WHERE m.npm = ?'
        );
        $stmt->execute([$npm]);
        return $stmt->fetch() ?: null;
    }

    public static function findById(int $id): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM mahasiswa WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public static function getByDosenId(int $dosenId, string $search = ''): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT m.id, m.npm, m.nama, m.prodi, m.fakultas, m.semester, m.status_akademik
                FROM mahasiswa m WHERE m.dosen_pa_id = ?';
        $params = [$dosenId];
        if ($search) {
            $sql .= ' AND (m.nama LIKE ? OR m.npm LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }
        $sql .= ' ORDER BY m.nama';
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function npmExists(string $npm): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT 1 FROM mahasiswa WHERE npm = ?');
        $stmt->execute([$npm]);
        return (bool)$stmt->fetch();
    }

    public static function create(array $data): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'INSERT INTO mahasiswa (npm, nama, prodi, fakultas, semester, status_akademik, tahun_angkatan, tanggal_lahir, jenis_kelamin, agama, asal_slta, tanggal_terdaftar, dosen_pa_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $data['npm'], $data['nama'], $data['prodi'] ?? null, $data['fakultas'] ?? null,
            $data['semester'] ?? 1, $data['status_akademik'] ?? 'Aktif',
            $data['tahun_angkatan'] ?? date('Y'), $data['tanggal_lahir'] ?? null,
            $data['jenis_kelamin'] ?? null, $data['agama'] ?? null,
            $data['asal_slta'] ?? null, $data['tanggal_terdaftar'] ?? date('Y-m-d'),
            $data['dosen_pa_id'] ?? null,
        ]);
        return (int)$db->lastInsertId();
    }

    public static function getAll(string $search = ''): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT m.id, m.npm, m.nama, m.prodi, m.fakultas, m.semester, m.status_akademik,
                       d.nama_lengkap as dosen_pa_nama
                FROM mahasiswa m LEFT JOIN dosen d ON m.dosen_pa_id = d.id';
        if ($search) {
            $sql .= ' WHERE m.nama LIKE ? OR m.npm LIKE ?';
            $stmt = $db->prepare($sql . ' ORDER BY m.nama');
            $stmt->execute(["%{$search}%", "%{$search}%"]);
        } else {
            $stmt = $db->query($sql . ' ORDER BY m.nama');
        }
        return $stmt->fetchAll();
    }

    public static function count(): int
    {
        $db = Database::getInstance();
        return (int)$db->query('SELECT COUNT(*) FROM mahasiswa')->fetchColumn();
    }
}
