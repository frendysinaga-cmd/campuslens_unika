<?php
require_once __DIR__ . '/../bootstrap.php';

$action = $_GET['action'] ?? '';
$controller = new Controllers\ChatController();

switch ($action) {
    case 'orangtua-list':
        $controller->getOrangtuaList();
        break;
    case 'start':
        $controller->startConversation();
        break;
    default:
        $controller->handle();
        break;
}
