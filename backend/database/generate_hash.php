<?php
/**
 * generate_hash.php — Utility to generate proper bcrypt hashes for seed.sql
 * Run: php backend/database/generate_hash.php
 */
$password = 'password123';
$hash = password_hash($password, PASSWORD_BCRYPT);
echo "Bcrypt hash for '{$password}':\n";
echo $hash . "\n\n";
echo "Copy this hash into seed.sql, replacing the @pwd variable value.\n";
echo "SQL:\n";
echo "SET @pwd = '{$hash}';\n";
