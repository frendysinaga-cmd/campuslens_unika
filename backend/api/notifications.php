<?php
require_once __DIR__ . '/../bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];
$controller = new Controllers\NotifikasiController();

if ($method === 'GET') {
    $controller->getByUser();
} elseif ($method === 'POST') {
    $controller->updateStatus();
} else {
    Helpers\Response::error('Method not allowed.', 405);
}
