<?php
namespace Controllers;

use Helpers\Response;
use Middlewares\AuthMiddleware;
use Models\MahasiswaModel;
use Models\KehadiranModel;
use Models\KrsModel;
use Models\KhsModel;
use Models\UktModel;

class MahasiswaController
{
    /**
     * GET /api/absensi.php?npm=...          → summary  (FR-07)
     * GET /api/absensi.php?npm=...&kode_mk=... → detail
     */
    public function getAbsensi(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $kodeMk = $_GET['kode_mk'] ?? null;

        if ($kodeMk) {
            // Detail per matkul
            $sessions = KehadiranModel::getDetailByMatkul($student['id'], $kodeMk);
            if (empty($sessions)) {
                Response::error('Data kehadiran tidak ditemukan.', 404);
            }
            Response::success('OK', [
                'kode_mk'  => $sessions[0]['kode_mk'],
                'nama_mk'  => $sessions[0]['nama_mk'],
                'sessions' => array_map(fn($s) => [
                    'pertemuan' => (int)$s['pertemuan'],
                    'tanggal'   => $s['tanggal'],
                    'status'    => $s['status'],
                ], $sessions),
            ]);
        } else {
            // Summary
            $summary = KehadiranModel::getSummaryByMahasiswaId($student['id']);
            $data = array_map(function ($row) {
                $total = (int)$row['total_sesi'];
                $hadir = (int)$row['hadir'];
                return [
                    'id'         => $row['kode_mk'],
                    'kode_mk'   => $row['kode_mk'],
                    'nama_mk'   => $row['nama_mk'],
                    'total_sesi' => $total,
                    'hadir'      => $hadir,
                    'sakit'      => (int)$row['sakit'],
                    'izin'       => (int)$row['izin'],
                    'alpa'       => (int)$row['alpa'],
                    'persentase' => $total > 0 ? round(($hadir / $total) * 100) : 0,
                ];
            }, $summary);

            Response::success('OK', ['data' => $data]);
        }
    }

    /**
     * GET /api/krs.php?npm=...&semester=... (FR-08)
     */
    public function getKrs(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $semester = isset($_GET['semester']) ? (int)$_GET['semester'] : null;
        $records = KrsModel::getByMahasiswaId($student['id'], $semester);

        // Group by semester
        $grouped = [];
        foreach ($records as $r) {
            $sem = $r['semester'];
            if (!isset($grouped[$sem])) {
                $grouped[$sem] = ['semester' => $sem, 'tahun_ajaran' => $r['tahun_ajaran'], 'courses' => []];
            }
            $grouped[$sem]['courses'][] = [
                'kode'           => $r['kode_mk'],
                'nama'           => $r['nama_mk'],
                'sks'            => (int)$r['sks'],
                'kelas'          => $r['kelas'],
                'hari'           => $r['hari'],
                'jam'            => $r['jam'],
                'dosen_pengampu' => $r['dosen_pengampu'],
            ];
        }

        Response::success('OK', ['data' => array_values($grouped)]);
    }

    /**
     * GET /api/khs.php?npm=...&semester=... (FR-09)
     */
    public function getKhs(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $semester = isset($_GET['semester']) ? (int)$_GET['semester'] : null;
        $records = KhsModel::getByMahasiswaId($student['id'], $semester);

        // Group by semester and compute IPS
        $grouped = [];
        foreach ($records as $r) {
            $sem = $r['semester'];
            if (!isset($grouped[$sem])) {
                $grouped[$sem] = ['semester' => $sem, 'tahun_ajaran' => $r['tahun_ajaran'], 'courses' => [], 'total_bobot' => 0, 'total_sks' => 0];
            }
            $sks   = (int)$r['sks'];
            $bobot = (float)$r['bobot'];
            $grouped[$sem]['courses'][] = [
                'kode'  => $r['kode_mk'],
                'nama'  => $r['nama_mk'],
                'sks'   => $sks,
                'nilai' => $r['nilai_huruf'],
                'bobot' => $bobot,
            ];
            $grouped[$sem]['total_bobot'] += $bobot * $sks;
            $grouped[$sem]['total_sks']   += $sks;
        }

        $result = [];
        foreach ($grouped as $sem => $g) {
            $ips = $g['total_sks'] > 0 ? round($g['total_bobot'] / $g['total_sks'], 2) : 0;
            $result[] = [
                'semester'     => $sem,
                'tahun_ajaran' => $g['tahun_ajaran'],
                'courses'      => $g['courses'],
                'ips'          => $ips,
                'total_sks'    => $g['total_sks'],
            ];
        }

        // Cumulative IPK
        $ipkData = KhsModel::getIpk($student['id']);

        Response::success('OK', [
            'data'      => $result,
            'ipk'       => $ipkData['ipk'],
            'total_sks' => $ipkData['total_sks'],
        ]);
    }

    /**
     * GET /api/ukt.php?npm=... (FR-11)
     */
    public function getUkt(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $records = UktModel::getByMahasiswaId($student['id']);

        $data = array_map(fn($r) => [
            'id'               => (int)$r['id'],
            'jenis_pembayaran' => $r['jenis_pembayaran'],
            'tahun_ajaran'     => $r['tahun_ajaran'],
            'batas_pembayaran' => $r['batas_pembayaran'],
            'tagihan'          => 'Rp ' . number_format((float)$r['tagihan'], 0, ',', '.'),
            'diskon'           => (float)$r['diskon'] > 0 ? 'Rp ' . number_format((float)$r['diskon'], 0, ',', '.') : '-',
            'total_pembayaran' => 'Rp ' . number_format((float)$r['total_pembayaran'], 0, ',', '.'),
            'is_lunas'         => (bool)$r['is_lunas'],
        ], $records);

        Response::success('OK', ['data' => $data]);
    }

    /**
     * GET /api/grafik-ip.php?npm=... (FR-10)
     */
    public function getGrafikIp(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $ipData = KhsModel::getIpPerSemester($student['id']);

        $result = array_map(fn($r) => [
            'semester'  => (int)$r['semester'],
            'ip'        => (float)$r['ip'],
            'total_sks' => (int)$r['total_sks'],
        ], $ipData);

        Response::success('OK', ['data' => $result]);
    }
}
