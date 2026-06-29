-- ============================================
-- CampusLens UNIKA — Seed Data
-- ============================================
-- ⚠️ PENTING: Hash di bawah adalah bcrypt hash dari kata 'password'
-- Untuk menggunakan password 'password123', buka Laragon Terminal lalu:
--   cd C:\laragon\www\backend
--   php database/generate_hash.php
-- Lalu ganti nilai @pwd di bawah dengan hash yang dihasilkan.
-- ============================================

-- Hash bcrypt untuk string: 'password'
SET @pwd = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

-- ============ ADMIN ============
INSERT INTO admin (username, password, nama, email) VALUES
('admin', @pwd, 'Administrator Sistem', 'admin@campuslens.unika.ac.id');

-- ============ DOSEN ============
INSERT INTO dosen (nidn, nama_lengkap, email, no_hp, username, password, jabatan, fakultas, prodi) VALUES
('123456789', 'Andy Paul Harianja', 'andy.harianja@unika.ac.id', '081234567890', 'andypaul', @pwd, 'Dosen / DPA', 'Teknik & Ilmu Komputer', 'Sistem Informasi'),
('987654321', 'Dr. Sihombing, M.Kom', 'sihombing@unika.ac.id', '081298765432', 'sihombing', @pwd, 'Dosen / DPA', 'Teknik & Ilmu Komputer', 'Teknik Informatika'),
('111222333', 'Prof. Tambunan, S.T., M.T.', 'tambunan@unika.ac.id', '081377788899', 'tambunan', @pwd, 'Dosen / DPA', 'Teknik & Ilmu Komputer', 'Sistem Informasi');

-- ============ ORANG TUA ============
INSERT INTO orangtua (nik, nama, alamat, no_hp, email, pekerjaan, status_hubungan, nama_anak, npm_mahasiswa, username, password) VALUES
('1201010203040001', 'Bpk. Silalahi', 'Jl. Merdeka No. 10, Medan', '081234567891', 'silalahi@gmail.com', 'PNS', 'Ayah', 'Intan C. Silalahi', '240810044', 'silalahi', @pwd),
('1201010203040002', 'Ibu Siringo Ringo', 'Jl. Sudirman No. 22, Pematangsiantar', '081234567890', 'yohana.sr@gmail.com', 'Guru', 'Ibu', 'Yohana Siringo Ringo', '240810076', 'yohanasiringo', @pwd),
('1201010203040003', 'Bpk. Sianipar', 'Jl. Gatot Subroto No. 5, Medan', '081234567892', 'sianipar@gmail.com', 'Wiraswasta', 'Ayah', 'Sunny Sianipar', '240810031', 'sianipar', @pwd),
('1201010203040004', 'Ibu Sinaga', 'Jl. Asia No. 15, Medan', '081344455566', 'sinaga.ibu@gmail.com', 'Dokter', 'Ibu', 'Frendy Sinaga', '240810055', 'sinaga', @pwd),
('1201010203040005', 'Ibu Tampubolon', 'Jl. Diponegoro No. 8, Pematangsiantar', '081355566677', 'tampubolon@gmail.com', 'Pengusaha', 'Ibu', 'Maria Tampubolon', '240810088', 'tampubolon', @pwd);

-- ============ MAHASISWA ============
INSERT INTO mahasiswa (npm, nama, prodi, fakultas, semester, status_akademik, tahun_angkatan, tanggal_lahir, jenis_kelamin, agama, asal_slta, tanggal_terdaftar, dosen_pa_id) VALUES
('240810044', 'Intan C. Silalahi', 'Teknik Informatika', 'Teknik & Ilmu Komputer', 4, 'Aktif', 2024, '2004-03-15', 'Perempuan', 'Kristen', 'SMA Negeri 1 Medan', '2024-08-01', 2),
('240810076', 'Yohana Siringo Ringo', 'Sistem Informasi', 'Teknik & Ilmu Komputer', 4, 'Aktif', 2024, '2004-07-22', 'Perempuan', 'Kristen', 'SMA Negeri 2 Pematangsiantar', '2024-08-01', 2),
('240810031', 'Sunny Sianipar', 'Sistem Informasi', 'Teknik & Ilmu Komputer', 4, 'Aktif', 2024, '2004-01-10', 'Laki-laki', 'Kristen', 'SMA RK Budi Mulia', '2024-08-01', 1),
('240810055', 'Frendy Sinaga', 'Sistem Informasi', 'Teknik & Ilmu Komputer', 2, 'Aktif', 2025, '2005-05-20', 'Laki-laki', 'Kristen', 'SMA Negeri 3 Medan', '2025-08-01', 1),
('240810088', 'Maria Tampubolon', 'Teknik Informatika', 'Teknik & Ilmu Komputer', 4, 'Aktif', 2024, '2004-11-02', 'Perempuan', 'Kristen', 'SMA Negeri 4 Pematangsiantar', '2024-08-01', 3),
('240810100', 'Budi Santoso', 'Teknik Informatika', 'Teknik & Ilmu Komputer', 2, 'Aktif', 2025, '2005-01-01', 'Laki-laki', 'Islam', 'SMA Negeri 1 Jakarta', '2025-08-01', 1);

-- ============ MATA KULIAH ============
INSERT INTO matkul (kode_mk, nama_mk, sks, semester) VALUES
('IF201', 'Basis Data', 3, 4),
('IF202', 'Rekayasa Perangkat Lunak', 3, 4),
('IF203', 'Jaringan Komputer', 3, 4),
('IF204', 'Statistika', 3, 4),
('IF205', 'Pemrograman Web', 3, 4),
('IF206', 'Sistem Operasi', 3, 4),
('IF207', 'Bahasa Inggris III', 2, 4),
('IF208', 'Kewirausahaan', 2, 4),
('SI501', 'Data Mining', 3, 5),
('SI502', 'Manajemen Proyek TI', 3, 5),
('SI503', 'Keamanan Sistem', 3, 5),
('SI504', 'Pemrograman Mobile', 3, 5),
('SI505', 'AI & Machine Learning', 3, 5),
('SI506', 'Etika Profesi TI', 2, 5),
('UM501', 'Pancasila', 2, 5);

-- ============ KHS (Semua Mahasiswa) ============
INSERT INTO khs (mahasiswa_id, matkul_id, semester, tahun_ajaran, nilai_huruf, bobot) VALUES
(1, 1, 4, '2024/2025', 'A', 4.00), (1, 2, 4, '2024/2025', 'A-', 3.75), (1, 3, 4, '2024/2025', 'B+', 3.50), (1, 4, 4, '2024/2025', 'A', 4.00),
(2, 1, 4, '2024/2025', 'A', 4.00), (2, 2, 4, '2024/2025', 'B+', 3.50), (2, 3, 4, '2024/2025', 'B+', 3.50), (2, 4, 4, '2024/2025', 'A-', 3.75),
(3, 1, 4, '2024/2025', 'B+', 3.50), (3, 2, 4, '2024/2025', 'B', 3.00), (3, 3, 4, '2024/2025', 'A', 4.00), (3, 4, 4, '2024/2025', 'B+', 3.50),
(4, 1, 2, '2025/2026', 'A-', 3.75), (4, 2, 2, '2025/2026', 'A', 4.00), (4, 3, 2, '2025/2026', 'A-', 3.75), (4, 4, 2, '2025/2026', 'A', 4.00),
(5, 1, 4, '2024/2025', 'A', 4.00), (5, 2, 4, '2024/2025', 'A', 4.00), (5, 3, 4, '2024/2025', 'A', 4.00), (5, 4, 4, '2024/2025', 'A', 4.00);

-- ============ KRS (Semua Mahasiswa) ============
INSERT INTO krs (mahasiswa_id, matkul_id, semester, tahun_ajaran, kelas, hari, jam, dosen_pengampu) VALUES
(1, 9, 5, '2025/2026', 'A', 'Senin', '08:00-10:30', 'Dr. Sihombing, M.Kom'), (1, 10, 5, '2025/2026', 'A', 'Senin', '13:00-15:30', 'Andy Paul Harianja'),
(2, 9, 5, '2025/2026', 'B', 'Senin', '08:00-10:30', 'Dr. Sihombing, M.Kom'), (2, 10, 5, '2025/2026', 'B', 'Senin', '13:00-15:30', 'Andy Paul Harianja'),
(3, 9, 5, '2025/2026', 'A', 'Senin', '08:00-10:30', 'Dr. Sihombing, M.Kom'), (3, 10, 5, '2025/2026', 'A', 'Senin', '13:00-15:30', 'Andy Paul Harianja'),
(4, 9, 3, '2026/2027', 'A', 'Senin', '08:00-10:30', 'Dr. Sihombing, M.Kom'), (4, 10, 3, '2026/2027', 'A', 'Senin', '13:00-15:30', 'Andy Paul Harianja'),
(5, 9, 5, '2025/2026', 'C', 'Senin', '08:00-10:30', 'Dr. Sihombing, M.Kom'), (5, 10, 5, '2025/2026', 'C', 'Senin', '13:00-15:30', 'Andy Paul Harianja');

-- ============ KEHADIRAN (Semua Mahasiswa) ============
INSERT INTO kehadiran (mahasiswa_id, matkul_id, pertemuan, tanggal, status) VALUES
(1, 1, 1, '2025-02-10', 'H'), (1, 1, 2, '2025-02-12', 'H'), (1, 1, 3, '2025-02-17', 'A'),
(2, 1, 1, '2025-02-10', 'H'), (2, 1, 2, '2025-02-12', 'I'), (2, 1, 3, '2025-02-17', 'H'),
(3, 1, 1, '2025-02-10', 'S'), (3, 1, 2, '2025-02-12', 'H'), (3, 1, 3, '2025-02-17', 'H'),
(4, 1, 1, '2025-02-10', 'H'), (4, 1, 2, '2025-02-12', 'H'), (4, 1, 3, '2025-02-17', 'H'),
(5, 1, 1, '2025-02-10', 'H'), (5, 1, 2, '2025-02-12', 'A'), (5, 1, 3, '2025-02-17', 'I');

-- ============ UKT (Semua Mahasiswa) ============
INSERT INTO ukt (mahasiswa_id, jenis_pembayaran, tahun_ajaran, batas_pembayaran, tagihan, diskon, total_pembayaran, tanggal_pembayaran, is_lunas) VALUES
(1, 'Cicilan 1', '2025/2026', '2025-08-15', 1500000, 0, 1500000, NULL, 0),
(2, 'Cicilan 1', '2025/2026', '2025-08-15', 1500000, 0, 1500000, '2025-08-10', 1),
(3, 'Cicilan 1', '2025/2026', '2025-08-15', 1500000, 0, 1500000, NULL, 0),
(4, 'Cicilan 1', '2025/2026', '2025-08-15', 1500000, 0, 1500000, '2025-08-12', 1),
(5, 'Cicilan 1', '2025/2026', '2025-08-15', 1500000, 0, 1500000, NULL, 0);

-- ============ NOTIFIKASI ============
INSERT INTO notifikasi (judul, deskripsi, kategori, tipe, target_role, target_user_id, target_user_type, icon_color, navigate_to, created_by) VALUES
('Tunggakan UKT', 'Intan C. Silalahi — Cicilan 1 TA 2025/2026 belum dibayar', 'pembayaran_ukt', 'personal', 'orangtua', 1, 'orangtua', 'red', 'view-ukt', 1),
('Registrasi Berhasil', 'Akun orang tua Bpk. Sianipar berhasil terdaftar', 'info_akademik', 'personal', 'orangtua', 3, 'orangtua', 'green', 'view-profil', 1),
('Jadwal UTS', 'Jadwal Ujian Tengah Semester telah dirilis. Silakan cek KRS Anda.', 'jadwal_penting', 'broadcast', 'all', NULL, NULL, 'amber', 'view-krs', 1),
('KRS Semester 5 Dibuka', 'Pengisian KRS untuk semester 5 telah dibuka.', 'info_akademik', 'broadcast', 'orangtua', NULL, NULL, 'amber', 'view-krs', 1);

-- ============ NOTIFIKASI STATUS ============
INSERT INTO notifikasi_status (notifikasi_id, user_type, user_id, is_read, is_starred, is_pinned, is_deleted) VALUES
(1, 'orangtua', 1, 0, 0, 0, 0),
(2, 'orangtua', 3, 1, 0, 0, 0),
(3, 'orangtua', 1, 0, 1, 0, 0),
(4, 'orangtua', 1, 0, 0, 1, 0);

-- ============ CHAT (Bpk. Silalahi <-> Dr. Sihombing, konteks Intan) ============
INSERT INTO chat_conversations (orangtua_id, dosen_id, mahasiswa_id) VALUES (1, 2, 1);

INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message) VALUES
(1, 'orangtua', 1, 'Selamat siang Pak, saya ingin bertanya tentang perkembangan akademik anak saya.'),
(1, 'dosen', 2, 'Selamat siang Bapak Silalahi. Intan menunjukkan perkembangan yang baik semester ini.'),
(1, 'orangtua', 1, 'Terima kasih Pak. Apakah ada yang perlu diperhatikan?'),
(1, 'dosen', 2, 'Secara keseluruhan baik. Hanya perlu ditingkatkan kehadiran di beberapa mata kuliah.');
