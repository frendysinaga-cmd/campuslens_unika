<?php
namespace Models;

use Config\Database;

class KhsModel
{
    /**
     * Get KHS records for a student, grouped by semester.
     */
    public static function getByMahasiswaId(int $mahasiswaId, ?int $semester = null): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT k.semester, k.tahun_ajaran, k.nilai_huruf, k.bobot,
                       m.kode_mk, m.nama_mk, m.sks
                FROM khs k
                JOIN matkul m ON k.matkul_id = m.id
                WHERE k.mahasiswa_id = ?';
        $params = [$mahasiswaId];

        if ($semester !== null) {
            $sql .= ' AND k.semester = ?';
            $params[] = $semester;
        }
        $sql .= ' ORDER BY k.semester DESC, m.kode_mk ASC';

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Calculate IP per semester for a student (for grafik).
     */
    public static function getIpPerSemester(int $mahasiswaId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT k.semester,
                    ROUND(SUM(k.bobot * m.sks) / SUM(m.sks), 2) as ip,
                    SUM(m.sks) as total_sks
             FROM khs k
             JOIN matkul m ON k.matkul_id = m.id
             WHERE k.mahasiswa_id = ? AND k.nilai_huruf IS NOT NULL
             GROUP BY k.semester
             ORDER BY k.semester ASC'
        );
        $stmt->execute([$mahasiswaId]);
        return $stmt->fetchAll();
    }

    /**
     * Calculate cumulative IPK and total SKS.
     */
    public static function getIpk(int $mahasiswaId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT ROUND(SUM(k.bobot * m.sks) / SUM(m.sks), 2) as ipk,
                    SUM(m.sks) as total_sks
             FROM khs k
             JOIN matkul m ON k.matkul_id = m.id
             WHERE k.mahasiswa_id = ? AND k.nilai_huruf IS NOT NULL'
        );
        $stmt->execute([$mahasiswaId]);
        $result = $stmt->fetch();
        return [
            'ipk'       => $result['ipk'] ?? '0.00',
            'total_sks' => (int)($result['total_sks'] ?? 0),
        ];
    }
}
