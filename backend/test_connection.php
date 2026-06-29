<?php
/**
 * test_connection.php — Script untuk mengetes koneksi database.
 */

header('Content-Type: text/plain; charset=UTF-8');

echo "========================================\n";
echo "  CampusLens — Database Connection Test\n";
echo "========================================\n\n";

// 1. Check PHP version
echo "[1] PHP Version: " . PHP_VERSION . "\n";
if (version_compare(PHP_VERSION, '8.1.0', '<')) {
    echo "    ❌ PHP 8.1+ diperlukan!\n\n";
} else {
    echo "    ✅ OK\n\n";
}

// 2. Check PDO extension
echo "[2] PDO MySQL Extension: ";
if (extension_loaded('pdo_mysql')) {
    echo "✅ Tersedia\n\n";
} else {
    echo "❌ Tidak tersedia! Aktifkan di php.ini\n\n";
}

// 3. Check .env file
echo "[3] File .env: ";
$envPath = __DIR__ . '/.env';
if (file_exists($envPath)) {
    echo "✅ Ditemukan\n";
    $envContent = file_get_contents($envPath);
    preg_match('/DB_HOST=(.*)/', $envContent, $host);
    preg_match('/DB_PORT=(.*)/', $envContent, $port);
    preg_match('/DB_NAME=(.*)/', $envContent, $name);
    preg_match('/DB_USER=(.*)/', $envContent, $user);
    preg_match('/DB_PASS=(.*)/', $envContent, $pass);

    $dbHost = trim($host[1] ?? 'localhost');
    $dbPort = trim($port[1] ?? '3306');
    $dbName = trim($name[1] ?? 'campuslens');
    $dbUser = trim($user[1] ?? 'root');
    $dbPass = trim($pass[1] ?? '');
} else {
    echo "❌ Tidak ditemukan! Copy .env.example → .env\n\n";
    $dbHost = 'localhost';
    $dbPort = '3306';
    $dbName = 'campuslens';
    $dbUser = 'root';
    $dbPass = '';
}

// 4. Test MySQL connection (tanpa database)
echo "[4] Koneksi MySQL Server: ";
try {
    $dsn = "mysql:host={$dbHost};port={$dbPort};charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    echo "✅ Berhasil terhubung ke MySQL\n";
} catch (PDOException $e) {
    echo "❌ GAGAL: " . $e->getMessage() . "\n";
    exit;
}

// 5. Connect to actual database
echo "[5] Koneksi ke database '{$dbName}': ";
try {
    $dsn2 = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
    $db = new PDO($dsn2, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    echo "✅ Berhasil\n\n";
} catch (PDOException $e) {
    echo "❌ GAGAL: " . $e->getMessage() . "\n\n";
    exit;
}

echo "========================================\n";
echo "  Test selesai! Jika semua ✅, silakan coba login.\n";
echo "========================================\n";
