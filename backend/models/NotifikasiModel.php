<?php
namespace Models;

use Config\Database;

class NotifikasiModel
{
    /**
     * Get notifications for a specific user (with status).
     */
    public static function getForUser(string $userType, int $userId, int $limit = 20): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            "SELECT n.id, n.judul, n.deskripsi, n.kategori, n.icon_color, n.navigate_to, n.created_at,
                    COALESCE(ns.is_read, 0) as is_read,
                    COALESCE(ns.is_starred, 0) as is_starred,
                    COALESCE(ns.is_pinned, 0) as is_pinned
             FROM notifikasi n
             LEFT JOIN notifikasi_status ns ON ns.notifikasi_id = n.id AND ns.user_type = ? AND ns.user_id = ?
             WHERE (
                 (n.tipe = 'broadcast' AND (n.target_role = ? OR n.target_role = 'all'))
                 OR (n.tipe = 'personal' AND n.target_user_type = ? AND n.target_user_id = ?)
             )
             AND COALESCE(ns.is_deleted, 0) = 0
             ORDER BY COALESCE(ns.is_pinned, 0) DESC, n.created_at DESC
             LIMIT ?"
        );
        $stmt->execute([$userType, $userId, $userType, $userType, $userId, $limit]);
        return $stmt->fetchAll();
    }

    /**
     * Count unread notifications for badge.
     */
    public static function countUnread(string $userType, int $userId): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            "SELECT COUNT(*) FROM notifikasi n
             LEFT JOIN notifikasi_status ns ON ns.notifikasi_id = n.id AND ns.user_type = ? AND ns.user_id = ?
             WHERE (
                 (n.tipe = 'broadcast' AND (n.target_role = ? OR n.target_role = 'all'))
                 OR (n.tipe = 'personal' AND n.target_user_type = ? AND n.target_user_id = ?)
             )
             AND COALESCE(ns.is_read, 0) = 0
             AND COALESCE(ns.is_deleted, 0) = 0"
        );
        $stmt->execute([$userType, $userId, $userType, $userType, $userId]);
        return (int)$stmt->fetchColumn();
    }

    /**
     * Update status (read/star/pin/delete) — upsert into notifikasi_status.
     */
    public static function updateStatus(int $notifId, string $userType, int $userId, array $fields): bool
    {
        $db = Database::getInstance();

        // Check if status row exists
        $stmt = $db->prepare('SELECT id FROM notifikasi_status WHERE notifikasi_id = ? AND user_type = ? AND user_id = ?');
        $stmt->execute([$notifId, $userType, $userId]);
        $existing = $stmt->fetch();

        if ($existing) {
            $sets = [];
            $params = [];
            foreach ($fields as $key => $val) {
                $allowed = ['is_read', 'is_starred', 'is_pinned', 'is_deleted'];
                if (in_array($key, $allowed, true)) {
                    $sets[] = "{$key} = ?";
                    $params[] = $val;
                    if ($key === 'is_read' && $val == 1) {
                        $sets[] = "read_at = NOW()";
                    }
                }
            }
            if (empty($sets)) return false;
            $params[] = $existing['id'];
            $stmt = $db->prepare('UPDATE notifikasi_status SET ' . implode(', ', $sets) . ' WHERE id = ?');
            return $stmt->execute($params);
        } else {
            $isRead = $fields['is_read'] ?? 0;
            $isStarred = $fields['is_starred'] ?? 0;
            $isPinned = $fields['is_pinned'] ?? 0;
            $isDeleted = $fields['is_deleted'] ?? 0;
            $readAt = $isRead ? date('Y-m-d H:i:s') : null;

            $stmt = $db->prepare(
                'INSERT INTO notifikasi_status (notifikasi_id, user_type, user_id, is_read, is_starred, is_pinned, is_deleted, read_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );
            return $stmt->execute([$notifId, $userType, $userId, $isRead, $isStarred, $isPinned, $isDeleted, $readAt]);
        }
    }

    // ========== ADMIN CRUD ==========

    public static function create(array $data): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'INSERT INTO notifikasi (judul, deskripsi, kategori, tipe, target_role, target_user_id, target_user_type, icon_color, navigate_to, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $data['judul'], $data['deskripsi'] ?? null,
            $data['kategori'] ?? 'info_akademik', $data['tipe'] ?? 'personal',
            $data['target_role'] ?? 'orangtua', $data['target_user_id'] ?? null,
            $data['target_user_type'] ?? null, $data['icon_color'] ?? 'amber',
            $data['navigate_to'] ?? null, $data['created_by'] ?? null,
        ]);
        return (int)$db->lastInsertId();
    }

    public static function findById(int $id): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM notifikasi WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public static function update(int $id, array $data): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'UPDATE notifikasi SET judul = ?, deskripsi = ?, kategori = ?, tipe = ?, target_role = ?, target_user_id = ?, target_user_type = ?, icon_color = ?, navigate_to = ? WHERE id = ?'
        );
        return $stmt->execute([
            $data['judul'], $data['deskripsi'] ?? null,
            $data['kategori'] ?? 'info_akademik', $data['tipe'] ?? 'personal',
            $data['target_role'] ?? 'orangtua', $data['target_user_id'] ?? null,
            $data['target_user_type'] ?? null, $data['icon_color'] ?? 'amber',
            $data['navigate_to'] ?? null, $id,
        ]);
    }

    public static function delete(int $id): bool
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('DELETE FROM notifikasi WHERE id = ?');
        return $stmt->execute([$id]);
    }

    public static function getAll(int $limit = 50): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT * FROM notifikasi ORDER BY created_at DESC LIMIT ?');
        $stmt->execute([$limit]);
        return $stmt->fetchAll();
    }

    public static function getRecent(int $limit = 5): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('SELECT id, judul, deskripsi, kategori, icon_color, created_at FROM notifikasi ORDER BY created_at DESC LIMIT ?');
        $stmt->execute([$limit]);
        return $stmt->fetchAll();
    }
}
