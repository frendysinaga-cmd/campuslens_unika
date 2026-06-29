<?php
namespace Controllers;

use Helpers\Response;
use Middlewares\AuthMiddleware;
use Models\MahasiswaModel;
use Models\OrangtuaModel;
use Models\KhsModel;

class OrangtuaController
{
    /**
     * GET /api/dashboard.php?npm=...&role=orangtua  (FR-06)
     */
    public function dashboard(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen', 'admin']);
        $npm = AuthMiddleware::resolveNpm();

        $student = MahasiswaModel::findByNpm($npm);
        if (!$student) {
            Response::error('Data mahasiswa tidak ditemukan.', 404);
        }

        // Compute IPK
        $ipkData = KhsModel::getIpk($student['id']);

        // Get initials
        $nameParts = explode(' ', $student['nama']);
        $initials = '';
        foreach (array_slice($nameParts, 0, 2) as $part) {
            $initials .= mb_strtoupper(mb_substr($part, 0, 1));
        }

        $studentData = [
            'id'        => $student['id'],
            'npm'       => $student['npm'],
            'nama'      => $student['nama'],
            'prodi'     => $student['prodi'],
            'fakultas'  => $student['fakultas'],
            'semester'  => $student['semester'],
            'status'    => $student['status_akademik'],
            'dosen_pa'  => $student['dosen_pa_nama'] ?? '-',
            'initials'  => $initials,
            'ipk'       => $ipkData['ipk'],
            'total_sks' => $ipkData['total_sks'],
        ];

        $response = ['student' => $studentData];

        // If orangtua, include parent data
        if ($_SESSION['role'] === 'orangtua') {
            $parent = OrangtuaModel::findById($_SESSION['user_id']);
            if ($parent) {
                $response['parent'] = [
                    'nama_orang_tua' => $parent['nama'],
                    'status'         => $parent['status_hubungan'],
                ];
            }
        }

        Response::success('OK', $response);
    }
}
