<?php
namespace Models;

use Config\Database;

class UktModel
{
    public static function getByMahasiswaId(int $mahasiswaId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT id, jenis_pembayaran, tahun_ajaran,
                    DATE_FORMAT(batas_pembayaran, "%d %M %Y") as batas_pembayaran,
                    tagihan, diskon, total_pembayaran, tanggal_pembayaran, is_lunas
             FROM ukt
             WHERE mahasiswa_id = ?
             ORDER BY tahun_ajaran ASC, batas_pembayaran ASC'
        );
        $stmt->execute([$mahasiswaId]);
        return $stmt->fetchAll();
    }
}
