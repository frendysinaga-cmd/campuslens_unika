<?php
namespace Models;

use Config\Database;

class KrsModel
{
    public static function getByMahasiswaId(int $mahasiswaId, ?int $semester = null): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT kr.semester, kr.tahun_ajaran, kr.kelas, kr.hari, kr.jam, kr.dosen_pengampu,
                       m.kode_mk, m.nama_mk, m.sks
                FROM krs kr
                JOIN matkul m ON kr.matkul_id = m.id
                WHERE kr.mahasiswa_id = ?';
        $params = [$mahasiswaId];

        if ($semester !== null) {
            $sql .= ' AND kr.semester = ?';
            $params[] = $semester;
        }
        $sql .= ' ORDER BY kr.semester DESC, m.kode_mk ASC';

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }
}
