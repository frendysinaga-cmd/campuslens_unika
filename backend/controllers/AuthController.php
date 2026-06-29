<?php
namespace Controllers;

use Helpers\Response;
use Helpers\Validator;
use Helpers\OtpHelper;
use Models\OrangtuaModel;
use Models\DosenModel;
use Models\AdminModel;
use Models\MahasiswaModel;
use Models\OtpModel;

class AuthController
{
    /**
     * POST /api/login.php
     * Body: { username, password, role }
     */
    public function login(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['username', 'password']);
        if ($err) Response::error($err);

        $username = trim($data['username']);
        $password = $data['password'];

        // 1. Coba login sebagai Admin
        $admin = AdminModel::findByUsername($username);
        if ($admin && password_verify($password, $admin['password'])) {
            $_SESSION['user_id']  = $admin['id'];
            $_SESSION['role']     = 'admin';
            $_SESSION['username'] = $admin['username'];
            Response::success('Login admin berhasil!', [
                'user_id'  => $admin['id'],
                'username' => $admin['username'],
                'role'     => 'admin',
            ]);
            return;
        }

        // 2. Coba login sebagai Dosen
        $dosen = DosenModel::findByUsername($username);
        if ($dosen && password_verify($password, $dosen['password'])) {
            $_SESSION['user_id']  = $dosen['id'];
            $_SESSION['role']     = 'dosen';
            $_SESSION['username'] = $dosen['username'];
            $_SESSION['nidn']     = $dosen['nidn'];
            Response::success('Login dosen berhasil!', [
                'user_id'    => $dosen['id'],
                'username'   => $dosen['username'],
                'nidn'       => $dosen['nidn'],
                'nama_dosen' => $dosen['nama_lengkap'],
                'role'       => 'dosen',
            ]);
            return;
        }

        // 3. Coba login sebagai Orang Tua
        $user = OrangtuaModel::findByUsername($username);
        if ($user) {
            // Coba verifikasi password Orang Tua
            if ($user['locked_until'] && strtotime($user['locked_until']) > time()) {
                Response::error('Akun terkunci. Silakan reset password atau coba lagi nanti.', 403, ['locked' => true]);
            }

            if (password_verify($password, $user['password'])) {
                OrangtuaModel::resetFailedLogin($user['id']);
                $_SESSION['user_id']        = $user['id'];
                $_SESSION['role']           = 'orangtua';
                $_SESSION['username']       = $user['username'];
                $_SESSION['npm_mahasiswa']  = $user['npm_mahasiswa'];
                
                Response::success('Login berhasil!', [
                    'user_id'       => $user['id'],
                    'username'      => $user['username'],
                    'npm_mahasiswa' => $user['npm_mahasiswa'],
                    'role'          => 'orangtua',
                ]);
                return;
            } else {
                OrangtuaModel::incrementFailedLogin($user['id']);
                $attempts = $user['failed_login_attempts'] + 1;
                if ($attempts >= 5) {
                    OrangtuaModel::lockAccount($user['id'], 15);
                    Response::error('Akun terkunci karena 5x percobaan gagal. Silakan reset password.', 403, ['locked' => true]);
                }
                Response::error("Username atau password salah. Percobaan ke-{$attempts}/5.");
                return;
            }
        }

        // Jika tidak ada di ketiga tabel
        Response::error('Username atau password salah.');
    }

    /**
     * POST /api/register.php  (FR-01)
     */
    public function register(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['nama_orang_tua', 'npm_mahasiswa', 'username', 'password']);
        if ($err) Response::error($err);

        $username = trim($data['username']);
        $password = $data['password'];
        $npm      = trim($data['npm_mahasiswa']);

        // Validations
        if (!Validator::minLength($password, 8)) {
            Response::error('Password minimal 8 karakter.');
        }
        if (OrangtuaModel::usernameExists($username)) {
            Response::error('Username sudah terdaftar.');
        }
        if (!MahasiswaModel::npmExists($npm)) {
            Response::error('NPM mahasiswa tidak ditemukan dalam sistem.');
        }
        // Check if another parent already linked to this NPM
        $existingParent = OrangtuaModel::findByNpm($npm);
        if ($existingParent) {
            Response::error('NPM mahasiswa ini sudah terdaftar oleh orang tua lain.');
        }

        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        OrangtuaModel::create([
            'nik'             => $data['nik'] ?? '',
            'nama'            => Validator::sanitize($data['nama_orang_tua']),
            'alamat'          => Validator::sanitize($data['alamat'] ?? ''),
            'no_hp'           => $data['no_telp'] ?? '',
            'email'           => $data['email'] ?? $username . '@placeholder.com',
            'pekerjaan'       => Validator::sanitize($data['pekerjaan'] ?? ''),
            'status_hubungan' => $data['status_hubungan'] ?? '',
            'nama_anak'       => $data['nama_anak'] ?? '',
            'npm_mahasiswa'   => $npm,
            'username'        => $username,
            'password'        => $hashedPassword,
        ]);

        Response::success('Pendaftaran berhasil! Silakan login.', [], 201);
    }

    /**
     * POST /api/register-dosen.php  (FR-03)
     */
    public function registerDosen(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['nidn', 'nama_lengkap', 'email', 'username', 'password']);
        if ($err) Response::error($err);

        if (!Validator::minLength($data['password'], 8)) {
            Response::error('Password minimal 8 karakter.');
        }
        if (!Validator::email($data['email'])) {
            Response::error('Format email tidak valid.');
        }
        if (DosenModel::nidnExists($data['nidn'])) {
            Response::error('NIDN sudah terdaftar.');
        }
        if (DosenModel::usernameExists($data['username'])) {
            Response::error('Username sudah terdaftar.');
        }

        DosenModel::create([
            'nidn'         => $data['nidn'],
            'nama_lengkap' => Validator::sanitize($data['nama_lengkap']),
            'email'        => $data['email'],
            'no_hp'        => $data['no_hp'] ?? '',
            'username'     => $data['username'],
            'password'     => password_hash($data['password'], PASSWORD_BCRYPT),
            'fakultas'     => $data['fakultas'] ?? '',
            'prodi'        => $data['prodi'] ?? '',
        ]);

        Response::success('Registrasi dosen berhasil!', [], 201);
    }

    /**
     * POST /api/otp.php?action=generate  (FR-05)
     */
    public function generateOtp(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['username', 'email']);
        if ($err) Response::error($err);

        $username = trim($data['username']);
        $email    = trim($data['email']);

        // Try orangtua first, then dosen
        $user = OrangtuaModel::findByUsername($username);
        $userType = 'orangtua';

        if (!$user || strtolower($user['email']) !== strtolower($email)) {
            $user = DosenModel::findByUsername($username);
            $userType = 'dosen';
        }

        if (!$user || strtolower($user['email'] ?? '') !== strtolower($email)) {
            Response::error('Username dan email tidak cocok atau tidak ditemukan.');
        }

        $otpCode = OtpHelper::generate();
        OtpModel::create($userType, $user['id'], $otpCode);

        $nama = $user['nama'] ?? $user['nama_lengkap'] ?? 'User';
        OtpHelper::send($email, $otpCode, $nama);

        // Store in session for verification
        $_SESSION['otp_user_id']   = $user['id'];
        $_SESSION['otp_user_type'] = $userType;

        $maskedEmail = OtpHelper::maskEmail($email);
        Response::success('Kode OTP telah dikirim ke email Anda.', [
            'masked_email' => $maskedEmail,
        ]);
    }

    /**
     * POST /api/otp.php?action=verify  (FR-05)
     */
    public function verifyOtp(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['otp_code']);
        if ($err) Response::error($err);

        $userId   = $_SESSION['otp_user_id'] ?? null;
        $userType = $_SESSION['otp_user_type'] ?? null;

        if (!$userId || !$userType) {
            Response::error('Sesi OTP tidak ditemukan. Silakan minta OTP ulang.');
        }

        $otp = OtpModel::findValid($userType, $userId);
        if (!$otp) {
            Response::error('Kode OTP tidak ditemukan atau sudah kedaluwarsa.');
        }

        // Check max attempts (3)
        if ($otp['attempt_count'] >= 3) {
            OtpModel::markUsed($otp['id']);
            Response::error('OTP terkunci setelah 3 percobaan salah. Silakan minta OTP baru.');
        }

        if ($otp['otp_code'] !== trim($data['otp_code'])) {
            OtpModel::incrementAttempt($otp['id']);
            $remaining = 2 - $otp['attempt_count'];
            Response::error("Kode OTP salah. Sisa percobaan: {$remaining}.");
        }

        // OTP valid
        OtpModel::markUsed($otp['id']);

        // Generate new temporary password
        $newPassword = bin2hex(random_bytes(4)); // 8 chars random
        $hashed = password_hash($newPassword, PASSWORD_BCRYPT);

        if ($userType === 'orangtua') {
            OrangtuaModel::updatePassword($userId, $hashed);
        } else {
            DosenModel::updatePassword($userId, $hashed);
        }

        // Log new password (for testing)
        $logDir = __DIR__ . '/../logs';
        if (!is_dir($logDir)) mkdir($logDir, 0755, true);
        file_put_contents($logDir . '/otp_log.txt',
            '[' . date('Y-m-d H:i:s') . "] Password reset for {$userType} ID {$userId}: {$newPassword}\n",
            FILE_APPEND | LOCK_EX
        );

        // Clear OTP session
        unset($_SESSION['otp_user_id'], $_SESSION['otp_user_type']);

        Response::success("Verifikasi berhasil! Password baru Anda: {$newPassword} (catat sebelum login).");
    }

    /**
     * POST /api/logout.php
     */
    public function logout(): void
    {
        session_destroy();
        Response::success('Logout berhasil.');
    }
}
