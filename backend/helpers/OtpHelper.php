<?php
namespace Helpers;

use PHPMailer\PHPMailer\PHPMailer;

class OtpHelper
{
    /**
     * Generate a 6-digit OTP code.
     */
    public static function generate(): string
    {
        return str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /**
     * Send OTP via email or log to file if SMTP not configured.
     */
    public static function send(string $email, string $otpCode, string $nama): bool
    {
        $smtpHost = $_ENV['SMTP_HOST'] ?? '';

        // If SMTP not configured, log to file
        if (empty($smtpHost)) {
            return self::logToFile($email, $otpCode, $nama);
        }

        try {
            $mail = new PHPMailer(true);
            $mail->isSMTP();
            $mail->Host       = $smtpHost;
            $mail->SMTPAuth   = true;
            $mail->Username   = $_ENV['SMTP_USER'] ?? '';
            $mail->Password   = $_ENV['SMTP_PASS'] ?? '';
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port       = (int)($_ENV['SMTP_PORT'] ?? 587);

            $mail->setFrom(
                $_ENV['SMTP_FROM'] ?? 'noreply@campuslens.unika.ac.id',
                $_ENV['SMTP_FROM_NAME'] ?? 'CampusLens UNIKA'
            );
            $mail->addAddress($email, $nama);
            $mail->isHTML(true);
            $mail->Subject = 'Kode OTP Reset Password — CampusLens';
            $mail->Body    = "
                <h2>Reset Password CampusLens</h2>
                <p>Halo <strong>{$nama}</strong>,</p>
                <p>Kode OTP Anda: <strong style='font-size:24px;letter-spacing:4px;'>{$otpCode}</strong></p>
                <p>Kode berlaku selama <strong>5 menit</strong>. Jangan bagikan kode ini kepada siapapun.</p>
                <br><p>— Tim CampusLens UNIKA</p>
            ";

            $mail->send();
            return true;
        } catch (\Exception $e) {
            // Fallback to log
            self::logToFile($email, $otpCode, $nama);
            return false;
        }
    }

    /**
     * Log OTP to file (simulasi jika SMTP belum tersedia).
     */
    private static function logToFile(string $email, string $otpCode, string $nama): bool
    {
        $logDir = __DIR__ . '/../logs';
        if (!is_dir($logDir)) {
            mkdir($logDir, 0755, true);
        }

        $timestamp = date('Y-m-d H:i:s');
        $logEntry = "[{$timestamp}] OTP for {$nama} ({$email}): {$otpCode}\n";

        file_put_contents($logDir . '/otp_log.txt', $logEntry, FILE_APPEND | LOCK_EX);
        return true;
    }

    /**
     * Mask email for display: ab***@gmail.com
     */
    public static function maskEmail(string $email): string
    {
        $parts = explode('@', $email);
        if (count($parts) !== 2) return '***@***.com';

        $local = $parts[0];
        $domain = $parts[1];
        $masked = substr($local, 0, 2) . str_repeat('*', max(mb_strlen($local) - 2, 3));
        return $masked . '@' . $domain;
    }
}
