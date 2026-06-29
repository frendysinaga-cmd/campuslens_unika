<?php
namespace Controllers;

use Helpers\Response;
use Helpers\Validator;
use Middlewares\AuthMiddleware;
use Models\AdminModel;
use Models\MahasiswaModel;
use Models\DosenModel;
use Models\OrangtuaModel;
use Models\NotifikasiModel;

class AdminController
{
    /**
     * GET /api/admin/dashboard.php  (FR-19)
     */
    public function dashboard(): void
    {
        AuthMiddleware::requireRole(['admin']);

        Response::success('OK', [
            'total_mahasiswa' => MahasiswaModel::count(),
            'total_orangtua'  => OrangtuaModel::count(),
            'total_dosen'     => DosenModel::count(),
            'notifikasi'      => NotifikasiModel::getRecent(5),
        ]);
    }

    /**
     * GET  /api/admin/mahasiswa.php?search=...  (FR-20 — list)
     * POST /api/admin/mahasiswa.php             (FR-20 — create / sync)
     */
    public function mahasiswa(): void
    {
        AuthMiddleware::requireRole(['admin']);
        $method = $_SERVER['REQUEST_METHOD'];

        if ($method === 'GET') {
            $action = $_GET['action'] ?? 'list';
            if ($action === 'sync') {
                $this->syncMahasiswa();
            } else {
                $search = $_GET['search'] ?? '';
                $data = MahasiswaModel::getAll($search);
                Response::success('OK', ['data' => $data]);
            }
        } elseif ($method === 'POST') {
            $data = getJsonBody();
            $action = $data['action'] ?? 'create';
            if ($action === 'sync') {
                $this->syncMahasiswa();
            } else {
                $this->createMahasiswa($data);
            }
        }
    }

    private function createMahasiswa(array $data): void
    {
        $err = Validator::required($data, ['npm', 'nama']);
        if ($err) Response::error($err);

        if (MahasiswaModel::npmExists($data['npm'])) {
            Response::error('NPM sudah terdaftar.');
        }

        $id = MahasiswaModel::create($data);
        Response::success('Mahasiswa berhasil ditambahkan.', ['id' => $id], 201);
    }

    /**
     * Dummy sync endpoint — simulates import from external system.
     */
    private function syncMahasiswa(): void
    {
        $dummyImport = [
            ['npm' => '240810099', 'nama' => 'Daniel Hutabarat', 'prodi' => 'Teknik Informatika', 'fakultas' => 'Teknik & Ilmu Komputer', 'semester' => 2],
        ];

        $imported = 0;
        foreach ($dummyImport as $row) {
            if (!MahasiswaModel::npmExists($row['npm'])) {
                MahasiswaModel::create($row);
                $imported++;
            }
        }

        Response::success("Sinkronisasi selesai. {$imported} data baru diimpor.", ['imported' => $imported]);
    }

    /**
     * GET  /api/admin/dosen.php?search=...  (FR-21)
     * POST /api/admin/dosen.php?action=sync
     */
    public function dosen(): void
    {
        AuthMiddleware::requireRole(['admin']);
        $method = $_SERVER['REQUEST_METHOD'];

        if ($method === 'GET') {
            $action = $_GET['action'] ?? 'list';
            if ($action === 'sync') {
                $this->syncDosen();
            } else {
                $search = $_GET['search'] ?? '';
                $data = DosenModel::getAll($search);
                Response::success('OK', ['data' => $data]);
            }
        } elseif ($method === 'POST') {
            $data = getJsonBody();
            if (($data['action'] ?? '') === 'sync') {
                $this->syncDosen();
            }
        }
    }

    private function syncDosen(): void
    {
        Response::success('Sinkronisasi dosen selesai. 0 data baru (simulasi).', ['imported' => 0]);
    }

    /**
     * GET /api/admin/orangtua.php?search=...
     */
    public function orangtua(): void
    {
        AuthMiddleware::requireRole(['admin']);
        $search = $_GET['search'] ?? '';
        $data = OrangtuaModel::getAll($search);
        Response::success('OK', ['data' => $data]);
    }

    /**
     * POST /api/admin/reset-password.php  (FR-22)
     * Body: { user_type: "orangtua"|"dosen", user_id: int, new_password?: string }
     */
    public function resetPassword(): void
    {
        AuthMiddleware::requireRole(['admin']);
        $data = getJsonBody();

        $err = Validator::required($data, ['user_type', 'user_id']);
        if ($err) Response::error($err);

        $userType = $data['user_type'];
        $userId   = (int)$data['user_id'];
        $newPass  = $data['new_password'] ?? bin2hex(random_bytes(4));

        $hashed = password_hash($newPass, PASSWORD_BCRYPT);

        if ($userType === 'orangtua') {
            OrangtuaModel::updatePassword($userId, $hashed);
        } elseif ($userType === 'dosen') {
            DosenModel::updatePassword($userId, $hashed);
        } else {
            Response::error('user_type harus orangtua atau dosen.');
        }

        Response::success("Password berhasil direset. Password baru: {$newPass}");
    }

    /**
     * CRUD /api/admin/notifikasi.php  (FR-23)
     */
    public function notifikasi(): void
    {
        AuthMiddleware::requireRole(['admin']);
        $method = $_SERVER['REQUEST_METHOD'];

        switch ($method) {
            case 'GET':
                $id = $_GET['id'] ?? null;
                if ($id) {
                    $notif = NotifikasiModel::findById((int)$id);
                    if (!$notif) Response::error('Notifikasi tidak ditemukan.', 404);
                    Response::success('OK', ['data' => $notif]);
                } else {
                    $data = NotifikasiModel::getAll();
                    Response::success('OK', ['data' => $data]);
                }
                break;

            case 'POST':
                $data = getJsonBody();
                $err = Validator::required($data, ['judul']);
                if ($err) Response::error($err);
                $data['created_by'] = $_SESSION['user_id'];
                $id = NotifikasiModel::create($data);
                Response::success('Notifikasi berhasil dibuat.', ['id' => $id], 201);
                break;

            case 'PUT':
                $data = getJsonBody();
                $id = (int)($data['id'] ?? $_GET['id'] ?? 0);
                if (!$id) Response::error('ID notifikasi diperlukan.');
                $err = Validator::required($data, ['judul']);
                if ($err) Response::error($err);
                NotifikasiModel::update($id, $data);
                Response::success('Notifikasi berhasil diperbarui.');
                break;

            case 'DELETE':
                $id = (int)($_GET['id'] ?? 0);
                if (!$id) Response::error('ID notifikasi diperlukan.');
                NotifikasiModel::delete($id);
                Response::success('Notifikasi berhasil dihapus.');
                break;

            default:
                Response::error('Method not allowed.', 405);
        }
    }
}
