<?php
namespace Controllers;

use Helpers\Response;
use Middlewares\AuthMiddleware;
use Models\NotifikasiModel;

class NotifikasiController
{
    /**
     * GET /api/notifications.php?npm=...  (FR-12)
     * Returns notifications + badge count for the logged-in user.
     */
    public function getByUser(): void
    {
        AuthMiddleware::requireLogin();
        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'admin') {
            // Admin sees all notifications
            $notifications = NotifikasiModel::getRecent(20);
            Response::success('OK', [
                'badge_count'   => count($notifications),
                'notifications' => array_map(fn($n) => [
                    'id'    => (int)$n['id'],
                    'title' => $n['judul'],
                    'desc'  => $n['deskripsi'],
                    'icon'  => $n['icon_color'],
                    'time'  => self::timeAgo($n['created_at']),
                ], $notifications),
            ]);
            return;
        }

        $userType = ($role === 'dosen') ? 'dosen' : 'orangtua';
        $badgeCount = NotifikasiModel::countUnread($userType, $userId);
        $notifications = NotifikasiModel::getForUser($userType, $userId);

        $result = array_map(fn($n) => [
            'id'         => (int)$n['id'],
            'title'      => $n['judul'],
            'desc'       => $n['deskripsi'],
            'icon'       => $n['icon_color'],
            'navigate'   => $n['navigate_to'] ?? '',
            'time'       => self::timeAgo($n['created_at']),
            'is_read'    => (bool)$n['is_read'],
            'is_starred' => (bool)$n['is_starred'],
            'is_pinned'  => (bool)$n['is_pinned'],
        ], $notifications);

        Response::success('OK', [
            'badge_count'   => $badgeCount,
            'notifications' => $result,
        ]);
    }

    /**
     * POST /api/notifications.php  — update status (mark read/star/pin/delete)
     * Body: { notifikasi_id, action: "read"|"star"|"pin"|"delete" }
     */
    public function updateStatus(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen']);
        $data = getJsonBody();

        $notifId = (int)($data['notifikasi_id'] ?? 0);
        $action  = $data['action'] ?? '';

        if (!$notifId || !$action) {
            Response::error('notifikasi_id dan action diperlukan.');
        }

        $userType = $_SESSION['role'] === 'dosen' ? 'dosen' : 'orangtua';
        $userId   = $_SESSION['user_id'];

        $fields = match ($action) {
            'read'   => ['is_read' => 1],
            'star'   => ['is_starred' => (int)($data['value'] ?? 1)],
            'pin'    => ['is_pinned' => (int)($data['value'] ?? 1)],
            'delete' => ['is_deleted' => 1],
            default  => null,
        };

        if (!$fields) Response::error('Action tidak valid. Gunakan: read, star, pin, delete.');

        NotifikasiModel::updateStatus($notifId, $userType, $userId, $fields);
        Response::success('Notifikasi diperbarui.');
    }

    private static function timeAgo(string $datetime): string
    {
        $diff = time() - strtotime($datetime);
        if ($diff < 60)    return 'Baru saja';
        if ($diff < 3600)  return floor($diff / 60) . ' menit lalu';
        if ($diff < 86400) return floor($diff / 3600) . ' jam lalu';
        if ($diff < 604800) return floor($diff / 86400) . ' hari lalu';
        return date('d/m/Y', strtotime($datetime));
    }
}
