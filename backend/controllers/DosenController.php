<?php
namespace Controllers;

use Helpers\Response;
use Middlewares\AuthMiddleware;
use Models\DosenModel;
use Models\MahasiswaModel;

class DosenController
{
    /**
     * GET /api/dosen/dashboard.php  (FR-14)
     */
    public function dashboard(): void
    {
        AuthMiddleware::requireRole(['dosen']);
        $dosenId = $_SESSION['user_id'];
        $dosen = DosenModel::findById($dosenId);

        if (!$dosen) Response::error('Data dosen tidak ditemukan.', 404);

        $jumlahMhs = DosenModel::countMahasiswaBimbingan($dosenId);

        Response::success('OK', [
            'dosen' => [
                'id'          => $dosen['id'],
                'nama'        => $dosen['nama_lengkap'],
                'nidn'        => $dosen['nidn'],
                'email'       => $dosen['email'],
                'no_hp'       => $dosen['no_hp'],
                'jabatan'     => $dosen['jabatan'],
                'fakultas'    => $dosen['fakultas'],
                'prodi'       => $dosen['prodi'],
                'status'      => $dosen['status'],
                'jumlah_mhs'  => $jumlahMhs,
            ],
        ]);
    }

    /**
     * GET /api/dosen/mahasiswa.php?search=...  (FR-15)
     */
    public function listMahasiswa(): void
    {
        AuthMiddleware::requireRole(['dosen']);
        $dosenId = $_SESSION['user_id'];
        $search  = $_GET['search'] ?? '';

        $students = MahasiswaModel::getByDosenId($dosenId, $search);

        Response::success('OK', ['data' => $students]);
    }

    /**
     * GET /api/dosen/detail.php?npm=...  (FR-16)
     * Returns combined KHS, KRS, absensi, UKT for a student (reuses MahasiswaController logic).
     */
    public function detailMahasiswa(): void
    {
        AuthMiddleware::requireRole(['dosen']);
        $npm = $_GET['npm'] ?? '';
        if (!$npm) Response::error('Parameter npm diperlukan.');

        AuthMiddleware::validateNpmAccess($npm);

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);

        $khs      = \Models\KhsModel::getByMahasiswaId($student['id']);
        $krs      = \Models\KrsModel::getByMahasiswaId($student['id']);
        $absensi  = \Models\KehadiranModel::getSummaryByMahasiswaId($student['id']);
        $ukt      = \Models\UktModel::getByMahasiswaId($student['id']);
        $ipkData  = \Models\KhsModel::getIpk($student['id']);

        Response::success('OK', [
            'student'  => $student,
            'khs'      => $khs,
            'krs'      => $krs,
            'absensi'  => $absensi,
            'ukt'      => $ukt,
            'ipk'      => $ipkData['ipk'],
            'total_sks' => $ipkData['total_sks'],
        ]);
    }
}
