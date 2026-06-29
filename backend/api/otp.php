<?php
require_once __DIR__ . '/../bootstrap.php';

$action = $_GET['action'] ?? '';
$controller = new Controllers\AuthController();

switch ($action) {
    case 'generate':
        $controller->generateOtp();
        break;
    case 'verify':
        $controller->verifyOtp();
        break;
    default:
        Helpers\Response::error('Parameter action diperlukan (generate|verify).');
}
