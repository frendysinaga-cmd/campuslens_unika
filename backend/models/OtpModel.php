<?php
namespace Models;

use Config\Database;

class OtpModel
{
    public static function create(string $userType, int $userId, string $otpCode): int
    {
        $db = Database::getInstance();
        // Invalidate previous OTPs for this user
        $stmt = $db->prepare('UPDATE otp SET is_used = 1 WHERE user_type = ? AND user_id = ? AND is_used = 0');
        $stmt->execute([$userType, $userId]);

        // Create new OTP (expires in 5 minutes)
        $expiredAt = date('Y-m-d H:i:s', strtotime('+5 minutes'));
        $stmt = $db->prepare(
            'INSERT INTO otp (user_type, user_id, otp_code, expired_at) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$userType, $userId, $otpCode, $expiredAt]);
        return (int)$db->lastInsertId();
    }

    /**
     * Find valid (unused, not expired) OTP for a user.
     */
    public static function findValid(string $userType, int $userId): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT * FROM otp
             WHERE user_type = ? AND user_id = ? AND is_used = 0 AND expired_at > NOW()
             ORDER BY created_at DESC LIMIT 1'
        );
        $stmt->execute([$userType, $userId]);
        return $stmt->fetch() ?: null;
    }

    public static function incrementAttempt(int $id): void
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE otp SET attempt_count = attempt_count + 1 WHERE id = ?');
        $stmt->execute([$id]);
    }

    public static function markUsed(int $id): void
    {
        $db = Database::getInstance();
        $stmt = $db->prepare('UPDATE otp SET is_used = 1 WHERE id = ?');
        $stmt->execute([$id]);
    }
}
