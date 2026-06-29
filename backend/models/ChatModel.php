<?php
namespace Models;

use Config\Database;

class ChatModel
{
    /**
     * Get or create a conversation between orangtua, dosen, about a mahasiswa.
     */
    public static function getOrCreateConversation(int $orangtuaId, int $dosenId, int $mahasiswaId): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT id FROM chat_conversations WHERE orangtua_id = ? AND dosen_id = ? AND mahasiswa_id = ?'
        );
        $stmt->execute([$orangtuaId, $dosenId, $mahasiswaId]);
        $row = $stmt->fetch();

        if ($row) return (int)$row['id'];

        $stmt = $db->prepare(
            'INSERT INTO chat_conversations (orangtua_id, dosen_id, mahasiswa_id) VALUES (?, ?, ?)'
        );
        $stmt->execute([$orangtuaId, $dosenId, $mahasiswaId]);
        return (int)$db->lastInsertId();
    }

    /**
     * Get conversations for an orangtua.
     */
    public static function getConversationsForOrangtua(int $orangtuaId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT c.id, c.updated_at,
                    d.nama_lengkap as dosen_nama, d.nidn,
                    m.nama as mahasiswa_nama, m.npm,
                    (SELECT cm.message FROM chat_messages cm WHERE cm.conversation_id = c.id ORDER BY cm.created_at DESC LIMIT 1) as last_message
             FROM chat_conversations c
             JOIN dosen d ON c.dosen_id = d.id
             JOIN mahasiswa m ON c.mahasiswa_id = m.id
             WHERE c.orangtua_id = ?
             ORDER BY c.updated_at DESC'
        );
        $stmt->execute([$orangtuaId]);
        return $stmt->fetchAll();
    }

    /**
     * Get conversations for a dosen.
     */
    public static function getConversationsForDosen(int $dosenId): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT c.id, c.updated_at,
                    o.nama as orangtua_nama, o.npm_mahasiswa,
                    m.nama as mahasiswa_nama, m.npm,
                    (SELECT cm.message FROM chat_messages cm WHERE cm.conversation_id = c.id ORDER BY cm.created_at DESC LIMIT 1) as last_message
             FROM chat_conversations c
             JOIN orangtua o ON c.orangtua_id = o.id
             JOIN mahasiswa m ON c.mahasiswa_id = m.id
             WHERE c.dosen_id = ?
             ORDER BY c.updated_at DESC'
        );
        $stmt->execute([$dosenId]);
        return $stmt->fetchAll();
    }

    /**
     * Get messages for a conversation.
     */
    public static function getMessages(int $conversationId, int $limit = 50): array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT cm.id, cm.sender_type, cm.sender_id, cm.message,
                    DATE_FORMAT(cm.created_at, "%H:%i") as time,
                    cm.created_at
             FROM chat_messages cm
             WHERE cm.conversation_id = ?
             ORDER BY cm.created_at ASC
             LIMIT ?'
        );
        $stmt->execute([$conversationId, $limit]);
        return $stmt->fetchAll();
    }

    /**
     * Send a message.
     */
    public static function sendMessage(int $conversationId, string $senderType, int $senderId, string $message): int
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$conversationId, $senderType, $senderId, $message]);

        // Update conversation timestamp
        $stmt = $db->prepare('UPDATE chat_conversations SET updated_at = NOW() WHERE id = ?');
        $stmt->execute([$conversationId]);

        return (int)$db->lastInsertId();
    }

    /**
     * Get conversation by ID with participant info.
     */
    public static function getConversationById(int $id): ?array
    {
        $db = Database::getInstance();
        $stmt = $db->prepare(
            'SELECT c.id, c.orangtua_id, c.dosen_id, c.mahasiswa_id,
                    o.nama as orangtua_nama,
                    d.nama_lengkap as dosen_nama,
                    m.nama as mahasiswa_nama, m.npm
             FROM chat_conversations c
             JOIN orangtua o ON c.orangtua_id = o.id
             JOIN dosen d ON c.dosen_id = d.id
             JOIN mahasiswa m ON c.mahasiswa_id = m.id
             WHERE c.id = ?'
        );
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    /**
     * Get orangtua list for dosen's bimbingan students (for chat initiation).
     */
    public static function getOrangtuaForDosen(int $dosenId, string $search = ''): array
    {
        $db = Database::getInstance();
        $sql = 'SELECT o.id as orangtua_id, o.nama as orangtua_nama, o.npm_mahasiswa,
                       m.id as mahasiswa_id, m.nama as mahasiswa_nama, m.npm, m.prodi
                FROM mahasiswa m
                JOIN orangtua o ON o.npm_mahasiswa = m.npm
                WHERE m.dosen_pa_id = ?';
        $params = [$dosenId];

        if ($search) {
            $sql .= ' AND (m.nama LIKE ? OR o.nama LIKE ?)';
            $params[] = "%{$search}%";
            $params[] = "%{$search}%";
        }
        $sql .= ' ORDER BY m.nama';
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }
}
