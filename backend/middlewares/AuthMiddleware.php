<?php
namespace Middlewares;

use Config\Database;
use Helpers\Response;

class AuthMiddleware
{
    /**
     * Require user to be logged in.
     */
    public static function requireLogin(): void
    {
        if (empty($_SESSION['user_id']) || empty($_SESSION['role'])) {
            Response::error('Unauthorized — silakan login terlebih dahulu.', 401);
        }
    }

    /**
     * Require specific role(s).
     */
    public static function requireRole(array $allowedRoles): void
    {
        self::requireLogin();
        if (!in_array($_SESSION['role'], $allowedRoles, true)) {
            Response::error('Forbidden — role Anda tidak diizinkan mengakses resource ini.', 403);
        }
    }

    /**
     * Validate that logged-in user has access to the given NPM.
     * - orangtua: NPM must belong to their linked mahasiswa
     * - dosen: NPM must be their bimbingan student
     * - admin: bypass (access all)
     */
    public static function validateNpmAccess(string $npm): void
    {
        self::requireLogin();
        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'admin') return;

        $db = Database::getInstance();

        if ($role === 'orangtua') {
            $stmt = $db->prepare(
                'SELECT 1 FROM mahasiswa m
                 JOIN orangtua o ON m.npm = o.npm_mahasiswa
                 WHERE m.npm = ? AND o.id = ?'
            );
            $stmt->execute([$npm, $userId]);
        } elseif ($role === 'dosen') {
            $stmt = $db->prepare(
                'SELECT 1 FROM mahasiswa WHERE npm = ? AND dosen_pa_id = ?'
            );
            $stmt->execute([$npm, $userId]);
        } else {
            Response::error('Forbidden.', 403);
            return;
        }

        if (!$stmt->fetch()) {
            Response::error('Forbidden — Anda tidak berhak mengakses data mahasiswa ini.', 403);
        }
    }

    /**
     * Get the NPM for the current session.
     * For orangtua: from session. For dosen/admin: from query param (validated).
     */
    public static function resolveNpm(): string
    {
        $npm = $_GET['npm'] ?? $_SESSION['npm_mahasiswa'] ?? '';
        if (empty($npm)) {
            Response::error('Parameter npm diperlukan.', 400);
        }
        self::validateNpmAccess($npm);
        return $npm;
    }
}
