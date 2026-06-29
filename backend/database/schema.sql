-- ============================================
-- CampusLens UNIKA — Database Schema
-- MySQL 5.7+ / MariaDB 10.3+
-- ============================================

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS chat_messages, chat_conversations, notifikasi_status, notifikasi,
                     otp, ukt, kehadiran, khs, krs, matkul, mahasiswa, orangtua, dosen, admin;
SET FOREIGN_KEY_CHECKS = 1;

-- ============ ADMIN ============
CREATE TABLE admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ DOSEN ============
CREATE TABLE dosen (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nidn VARCHAR(20) NOT NULL UNIQUE,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    no_hp VARCHAR(20) DEFAULT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    jabatan VARCHAR(50) DEFAULT 'Dosen / DPA',
    fakultas VARCHAR(100) DEFAULT NULL,
    prodi VARCHAR(100) DEFAULT NULL,
    status ENUM('aktif','nonaktif') DEFAULT 'aktif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_dosen_nidn (nidn),
    INDEX idx_dosen_email (email),
    INDEX idx_dosen_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ ORANG TUA ============
CREATE TABLE orangtua (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nik VARCHAR(16) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    alamat TEXT DEFAULT NULL,
    no_hp VARCHAR(20) DEFAULT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    pekerjaan VARCHAR(100) DEFAULT NULL,
    status_hubungan VARCHAR(20) DEFAULT NULL,
    nama_anak VARCHAR(100) DEFAULT NULL,
    npm_mahasiswa VARCHAR(20) DEFAULT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    failed_login_attempts INT DEFAULT 0,
    locked_until DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ortu_nik (nik),
    INDEX idx_ortu_email (email),
    INDEX idx_ortu_username (username),
    INDEX idx_ortu_npm (npm_mahasiswa)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ MAHASISWA ============
CREATE TABLE mahasiswa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    npm VARCHAR(20) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    prodi VARCHAR(100) DEFAULT NULL,
    fakultas VARCHAR(100) DEFAULT NULL,
    semester INT DEFAULT 1,
    status_akademik ENUM('Aktif','Cuti','Lulus','Drop Out') DEFAULT 'Aktif',
    tahun_angkatan YEAR DEFAULT NULL,
    tanggal_lahir DATE DEFAULT NULL,
    jenis_kelamin ENUM('Laki-laki','Perempuan') DEFAULT NULL,
    agama VARCHAR(20) DEFAULT NULL,
    asal_slta VARCHAR(100) DEFAULT NULL,
    tanggal_terdaftar DATE DEFAULT NULL,
    foto VARCHAR(255) DEFAULT NULL,
    dosen_pa_id INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_mhs_npm (npm),
    FOREIGN KEY (dosen_pa_id) REFERENCES dosen(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ MATA KULIAH ============
CREATE TABLE matkul (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kode_mk VARCHAR(10) NOT NULL UNIQUE,
    nama_mk VARCHAR(100) NOT NULL,
    sks INT NOT NULL DEFAULT 2,
    semester INT DEFAULT NULL,
    INDEX idx_mk_kode (kode_mk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ KRS ============
CREATE TABLE krs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mahasiswa_id INT NOT NULL,
    matkul_id INT NOT NULL,
    semester INT NOT NULL,
    tahun_ajaran VARCHAR(20) DEFAULT NULL,
    kelas VARCHAR(5) DEFAULT NULL,
    hari VARCHAR(15) DEFAULT NULL,
    jam VARCHAR(20) DEFAULT NULL,
    dosen_pengampu VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (matkul_id) REFERENCES matkul(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_krs (mahasiswa_id, matkul_id, semester, tahun_ajaran)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ KHS / NILAI ============
CREATE TABLE khs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mahasiswa_id INT NOT NULL,
    matkul_id INT NOT NULL,
    semester INT NOT NULL,
    tahun_ajaran VARCHAR(20) DEFAULT NULL,
    nilai_huruf ENUM('A','A-','B+','B','B-','C+','C','D','E') DEFAULT NULL,
    bobot DECIMAL(3,2) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (matkul_id) REFERENCES matkul(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_khs (mahasiswa_id, matkul_id, semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ KEHADIRAN ============
CREATE TABLE kehadiran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mahasiswa_id INT NOT NULL,
    matkul_id INT NOT NULL,
    pertemuan INT NOT NULL,
    tanggal DATE DEFAULT NULL,
    status ENUM('H','S','I','A') NOT NULL DEFAULT 'H',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (matkul_id) REFERENCES matkul(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_kehadiran (mahasiswa_id, matkul_id, pertemuan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ UKT ============
CREATE TABLE ukt (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mahasiswa_id INT NOT NULL,
    jenis_pembayaran VARCHAR(50) NOT NULL,
    tahun_ajaran VARCHAR(20) NOT NULL,
    batas_pembayaran DATE NOT NULL,
    tagihan DECIMAL(12,2) NOT NULL,
    diskon DECIMAL(12,2) DEFAULT 0,
    total_pembayaran DECIMAL(12,2) NOT NULL,
    tanggal_pembayaran DATE DEFAULT NULL,
    is_lunas TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ OTP ============
CREATE TABLE otp (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_type ENUM('orangtua','dosen') NOT NULL,
    user_id INT NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    expired_at DATETIME NOT NULL,
    attempt_count INT DEFAULT 0,
    is_used TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_otp_user (user_type, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ NOTIFIKASI ============
CREATE TABLE notifikasi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(200) NOT NULL,
    deskripsi TEXT DEFAULT NULL,
    kategori ENUM('info_akademik','pembayaran_ukt','jadwal_penting','pengumuman_kampus') DEFAULT 'info_akademik',
    tipe ENUM('personal','broadcast') DEFAULT 'personal',
    target_role ENUM('orangtua','dosen','all') DEFAULT 'orangtua',
    target_user_id INT DEFAULT NULL,
    target_user_type ENUM('orangtua','dosen') DEFAULT NULL,
    icon_color VARCHAR(10) DEFAULT 'amber',
    navigate_to VARCHAR(50) DEFAULT NULL,
    created_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_target (target_role, target_user_type, target_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ NOTIFIKASI STATUS (per-user read/star/pin) ============
CREATE TABLE notifikasi_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    notifikasi_id INT NOT NULL,
    user_type ENUM('orangtua','dosen') NOT NULL,
    user_id INT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    is_starred TINYINT(1) DEFAULT 0,
    is_pinned TINYINT(1) DEFAULT 0,
    is_deleted TINYINT(1) DEFAULT 0,
    read_at DATETIME DEFAULT NULL,
    FOREIGN KEY (notifikasi_id) REFERENCES notifikasi(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_notif_user (notifikasi_id, user_type, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ CHAT CONVERSATIONS ============
CREATE TABLE chat_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    orangtua_id INT NOT NULL,
    dosen_id INT NOT NULL,
    mahasiswa_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (orangtua_id) REFERENCES orangtua(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (dosen_id) REFERENCES dosen(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_conversation (orangtua_id, dosen_id, mahasiswa_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============ CHAT MESSAGES ============
CREATE TABLE chat_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_type ENUM('orangtua','dosen') NOT NULL,
    sender_id INT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_chat_conv (conversation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
