<?php
namespace Models;

use Config\Database;

class KehadiranModel
{
    /**
     * Get attendance summary per matkul for a student.
     */
    public static function getSummaryByMahasiswaId(int $mahasiswaId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            "SELECT m.kode_mk, m.nama_mk, m.id as matkul_id,
                    COUNT(*) as total_sesi,
                    SUM(CASE WHEN kh.status = 'H' THEN 1 ELSE 0 END) as hadir,
                    SUM(CASE WHEN kh.status = 'S' THEN 1 ELSE 0 END) as sakit,
                    SUM(CASE WHEN kh.status = 'I' THEN 1 ELSE 0 END) as izin,
                    SUM(CASE WHEN kh.status = 'A' THEN 1 ELSE 0 END) as alpa
             FROM kehadiran kh
             JOIN matkul m ON kh.matkul_id = m.id
             WHERE kh.mahasiswa_id = ?
             GROUP BY m.id, m.kode_mk, m.nama_mk
             ORDER BY m.kode_mk"
        );
        $stmt->execute([$mahasiswaId]);
        return $stmt->fetchAll();
    }

    /**
     * Get per-session detail for a specific matkul.
     */
    public static function getDetailByMatkul(int $mahasiswaId, string $kodeMk): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT kh.pertemuan, DATE_FORMAT(kh.tanggal, "%d/%m") as tanggal, kh.status,
                    m.kode_mk, m.nama_mk
             FROM kehadiran kh
             JOIN matkul m ON kh.matkul_id = m.id
             WHERE kh.mahasiswa_id = ? AND m.kode_mk = ?
             ORDER BY kh.pertemuan ASC'
        );
        $stmt->execute([$mahasiswaId, $kodeMk]);
        return $stmt->fetchAll();
    }
}
