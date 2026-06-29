<?php
namespace Controllers;

use Helpers\Response;
use Helpers\Validator;
use Middlewares\AuthMiddleware;
use Models\ChatModel;

class ChatController
{
    /**
     * GET /api/chat.php                        → list conversations
     * GET /api/chat.php?conversation_id=...    → messages in conversation
     * POST /api/chat.php                       → send message
     */
    public function handle(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen']);
        $method = $_SERVER['REQUEST_METHOD'];

        if ($method === 'GET') {
            $convId = $_GET['conversation_id'] ?? null;
            if ($convId) {
                $this->getMessages((int)$convId);
            } else {
                $this->listConversations();
            }
        } elseif ($method === 'POST') {
            $this->sendMessage();
        } else {
            Response::error('Method not allowed.', 405);
        }
    }

    private function listConversations(): void
    {
        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'orangtua') {
            $conversations = ChatModel::getConversationsForOrangtua($userId);
        } else {
            $conversations = ChatModel::getConversationsForDosen($userId);
        }

        Response::success('OK', ['conversations' => $conversations]);
    }

    private function getMessages(int $conversationId): void
    {
        // Verify user has access to this conversation
        $conv = ChatModel::getConversationById($conversationId);
        if (!$conv) Response::error('Percakapan tidak ditemukan.', 404);

        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'orangtua' && (int)$conv['orangtua_id'] !== $userId) {
            Response::error('Akses ditolak.', 403);
        }
        if ($role === 'dosen' && (int)$conv['dosen_id'] !== $userId) {
            Response::error('Akses ditolak.', 403);
        }

        $messages = ChatModel::getMessages($conversationId);

        Response::success('OK', [
            'conversation' => $conv,
            'messages'     => $messages,
        ]);
    }

    private function sendMessage(): void
    {
        $data = getJsonBody();
        $err = Validator::required($data, ['conversation_id', 'message']);
        if ($err) Response::error($err);

        $convId  = (int)$data['conversation_id'];
        $message = Validator::sanitize($data['message']);

        if (empty($message)) Response::error('Pesan tidak boleh kosong.');

        // Verify access
        $conv = ChatModel::getConversationById($convId);
        if (!$conv) Response::error('Percakapan tidak ditemukan.', 404);

        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'orangtua' && (int)$conv['orangtua_id'] !== $userId) {
            Response::error('Akses ditolak.', 403);
        }
        if ($role === 'dosen' && (int)$conv['dosen_id'] !== $userId) {
            Response::error('Akses ditolak.', 403);
        }

        $senderType = ($role === 'dosen') ? 'dosen' : 'orangtua';
        $msgId = ChatModel::sendMessage($convId, $senderType, $userId, $message);

        Response::success('Pesan terkirim.', ['message_id' => $msgId]);
    }

    /**
     * GET /api/chat.php?action=orangtua-list  (FR-17 — dosen picks orangtua to chat)
     */
    public function getOrangtuaList(): void
    {
        AuthMiddleware::requireRole(['dosen']);
        $search = $_GET['search'] ?? '';
        $list = ChatModel::getOrangtuaForDosen($_SESSION['user_id'], $search);
        Response::success('OK', ['data' => $list]);
    }

    /**
     * POST /api/chat.php?action=start  — start/get conversation
     * Body: { orangtua_id, mahasiswa_id }
     */
    public function startConversation(): void
    {
        AuthMiddleware::requireRole(['orangtua', 'dosen']);
        $data = getJsonBody();

        $role   = $_SESSION['role'];
        $userId = $_SESSION['user_id'];

        if ($role === 'dosen') {
            $err = Validator::required($data, ['orangtua_id', 'mahasiswa_id']);
            if ($err) Response::error($err);
            $orangtuaId  = (int)$data['orangtua_id'];
            $dosenId     = $userId;
            $mahasiswaId = (int)$data['mahasiswa_id'];
        } else {
            // Orangtua — find their student's DPA
            $err = Validator::required($data, ['dosen_id']);
            if ($err) Response::error($err);
            $orangtuaId  = $userId;
            $dosenId     = (int)$data['dosen_id'];
            $npm = $_SESSION['npm_mahasiswa'] ?? '';
            $student = \Models\MahasiswaModel::findByNpm($npm);
            if (!$student) Response::error('Mahasiswa tidak ditemukan.', 404);
            $mahasiswaId = $student['id'];
        }

        $convId = ChatModel::getOrCreateConversation($orangtuaId, $dosenId, $mahasiswaId);
        $conv = ChatModel::getConversationById($convId);

        Response::success('OK', ['conversation' => $conv]);
    }
}
