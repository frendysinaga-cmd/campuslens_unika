/* ============================================
   CAMPUSLENS — APP.JS
   SPA Router, Transitions, Forms, OTP Timer
   ============================================ */

(function () {
  'use strict';

  /* ---------- API CONFIG ---------- */
  // Adjust this URL to match your Laragon virtual host or document root.
  // Example: If Laragon serves from C:\laragon\www and you symlink/copy
  // the 'backend' folder there, use 'http://localhost/backend/api'.
  const API_BASE = 'http://localhost/backend/api';

  async function apiCall(endpoint, method = 'GET', body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include' // send session cookies
    };
    if (body && method !== 'GET') opts.body = JSON.stringify(body);
    try {
      const res = await fetch(`${API_BASE}/${endpoint}`, opts);
      return await res.json();
    } catch (err) {
      console.warn('[CampusLens API] Offline or unreachable, using fallback.', err);
      return { success: false, offline: true, message: 'Backend tidak tersedia.' };
    }
  }

  /* ---------- STATE ---------- */
  const state = {
    currentView: 'view-splash',
    previousView: null,
    selectedRole: null,
    activeRole: null, // 'orangtua' | 'dosen' | 'admin'
    otpTimer: null,
    otpSeconds: 300, // 5 minutes per SRS FR-05
    isTransitioning: false,
    // Session data populated after login
    userId: null,
    username: null,
    npmMahasiswa: null,
    nidn: null,
    namaDosen: null,
  };

  /* ---------- ROLE-BASED SIDEBAR CONFIG ---------- */
  let dosenProfile = {
    initials: 'AH',
    name: 'Andy Paul H.',
    role: 'Dosen / DPA'
  };

  let orangtuaProfile = {
    initials: 'YS',
    name: 'Yohana Siringo Ringo',
    role: 'Orang Tua'
  };

  const dosenNavItems = [
    { id: 'view-dashboard-dosen', label: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>' },
    { id: 'view-notifikasi', label: 'Notifikasi', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
    { id: 'view-profil-dosen', label: 'Profil Dosen', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { id: 'view-chat-dpa', label: 'Chat Orang Tua', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' }
  ];

  const orangtuaNavItems = [
    { id: 'view-dashboard', label: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>' },
    { id: 'view-notifikasi', label: 'Notifikasi', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
    { id: 'view-profil', label: 'Profil', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { id: 'view-absensi', label: 'Absensi', icon: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>' },
    { id: 'view-khs', label: 'KHS', icon: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>' },
    { id: 'view-krs', label: 'KRS', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>' },
    { id: 'view-ukt', label: 'UKT', icon: '<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>' }
  ];

  const adminProfile = {
    initials: '🛡️',
    name: 'Administrator',
    role: 'System Administrator'
  };

  const adminNavItems = [
    { id: 'view-dashboard-admin', label: 'Dashboard Admin', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>' },
    { id: 'view-tambah-mahasiswa', label: 'Tambah Mahasiswa', icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>' },
    { id: 'view-data-orangtua', label: 'Data Orang Tua', icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
    { id: 'view-data-dosen', label: 'Data Dosen', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { id: 'view-admin-mahasiswa-list', label: 'Update Data Akademik', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' },
    { id: 'view-notifikasi-admin', label: 'Notifikasi Admin', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' }
  ];

  /* ---------- GRADE MAPPING ---------- */
  const gradePoints = { 'A': 4.00, 'A-': 3.75, 'B+': 3.50, 'B': 3.00, 'B-': 2.75, 'C+': 2.50, 'C': 2.00, 'D': 1.00, 'E': 0.00 };

  /* ---------- UNIFIED DATA STORE ---------- */
  const appData = {
    students: [
      { id: 's1', npm: '240810044', nama: 'Intan C. Silalahi', tglLahir: '2004-03-15', jenisKelamin: 'Perempuan', agama: 'Kristen', asalSlta: 'SMA Negeri 1 Medan', tglTerdaftar: '2024-08-01', dosenPA: 'Dr. Sihombing, M.Kom', prodi: 'Teknik Informatika', fakultas: 'Teknik & Ilmu Komputer', semester: 4, status: 'Aktif', color: '#3B82F6' },
      { id: 's2', npm: '240810076', nama: 'Yohana Siringo Ringo', tglLahir: '2004-07-22', jenisKelamin: 'Perempuan', agama: 'Kristen', asalSlta: 'SMA Negeri 2 Pematangsiantar', tglTerdaftar: '2024-08-01', dosenPA: 'Dr. Sihombing, M.Kom', prodi: 'Sistem Informasi', fakultas: 'Teknik & Ilmu Komputer', semester: 4, status: 'Aktif', color: '#F59E0B' },
      { id: 's3', npm: '240810031', nama: 'Sunny Sianipar', tglLahir: '2004-01-10', jenisKelamin: 'Laki-laki', agama: 'Kristen', asalSlta: 'SMA RK Budi Mulia', tglTerdaftar: '2024-08-01', dosenPA: 'Andy Paul Harianja', prodi: 'Sistem Informasi', fakultas: 'Teknik & Ilmu Komputer', semester: 4, status: 'Aktif', color: '#E8625C' },
      { id: 's4', npm: '240810055', nama: 'Frendy Sinaga', tglLahir: '2005-05-20', jenisKelamin: 'Laki-laki', agama: 'Kristen', asalSlta: 'SMA Negeri 3 Medan', tglTerdaftar: '2025-08-01', dosenPA: 'Andy Paul Harianja', prodi: 'Sistem Informasi', fakultas: 'Teknik & Ilmu Komputer', semester: 2, status: 'Aktif', color: '#10B981' }
    ],
    parents: [
      { id: 'p1', nama: 'Bpk. Silalahi', nik: '1201010203040001', studentId: 's1', email: 'silalahi@gmail.com', hp: '081234567891', status: 'Ayah' },
      { id: 'p2', nama: 'Yohana Siringo Ringo', nik: '1201010203040002', studentId: 's2', email: 'yohana.sr@gmail.com', hp: '081234567890', status: 'Ibu' },
      { id: 'p3', nama: 'Bpk. Sianipar', nik: '1201010203040003', studentId: 's3', email: 'sianipar@gmail.com', hp: '081234567892', status: 'Ayah' }
    ],
    lecturers: [
      { id: 'l1', nama: 'Andy Paul Harianja', nidn: '123456789', jabatan: 'Dosen / DPA', fakultas: 'Teknik & Ilmu Komputer', prodi: 'Sistem Informasi', email: 'andy.harianja@unika.ac.id', hp: '081234567890', jumlahMhs: 15 },
      { id: 'l2', nama: 'Dr. Sihombing, M.Kom', nidn: '987654321', jabatan: 'Dosen / DPA', fakultas: 'Teknik & Ilmu Komputer', prodi: 'Teknik Informatika', email: 'sihombing@unika.ac.id', hp: '081298765432', jumlahMhs: 12 }
    ],
    khsRecords: {
      's1': [
        { semester: 4, courses: [
          { kode: 'IF201', nama: 'Basis Data', sks: 3, nilai: 'A', bobot: 4.00 },
          { kode: 'IF202', nama: 'RPL', sks: 3, nilai: 'A-', bobot: 3.75 },
          { kode: 'IF203', nama: 'Jaringan Komputer', sks: 3, nilai: 'B+', bobot: 3.50 },
          { kode: 'IF204', nama: 'Statistika', sks: 3, nilai: 'A', bobot: 4.00 },
          { kode: 'IF205', nama: 'Pemrograman Web', sks: 3, nilai: 'A', bobot: 4.00 },
          { kode: 'IF206', nama: 'Sistem Operasi', sks: 3, nilai: 'A-', bobot: 3.75 },
          { kode: 'IF207', nama: 'Bahasa Inggris III', sks: 2, nilai: 'B+', bobot: 3.50 },
          { kode: 'IF208', nama: 'Kewirausahaan', sks: 2, nilai: 'A', bobot: 4.00 }
        ]}
      ]
    },
    krsRecords: {
      's1': [
        { semester: 5, courses: [
          { kode: 'SI501', nama: 'Data Mining', sks: 3, kelas: 'A' },
          { kode: 'SI502', nama: 'Manajemen Proyek TI', sks: 3, kelas: 'A' },
          { kode: 'SI503', nama: 'Keamanan Sistem', sks: 3, kelas: 'B' },
          { kode: 'SI504', nama: 'Pemrograman Mobile', sks: 3, kelas: 'A' },
          { kode: 'SI505', nama: 'AI & Machine Learning', sks: 3, kelas: 'A' },
          { kode: 'SI506', nama: 'Etika Profesi TI', sks: 2, kelas: 'B' },
          { kode: 'UM501', nama: 'Pancasila', sks: 2, kelas: 'C' }
        ]}
      ]
    },
    uktRecords: {
      's1': [
        { jenis: 'Cicilan 1', tahunAjaran: '2024/2025', batas: '15 Agustus 2024', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: true },
        { jenis: 'Cicilan 2', tahunAjaran: '2024/2025', batas: '15 November 2024', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: true },
        { jenis: 'Cicilan 3', tahunAjaran: '2024/2025', batas: '15 Februari 2025', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: true },
        { jenis: 'Cicilan 1', tahunAjaran: '2025/2026', batas: '15 Agustus 2025', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: false },
        { jenis: 'Cicilan 2', tahunAjaran: '2025/2026', batas: '15 November 2025', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: false },
        { jenis: 'Cicilan 3', tahunAjaran: '2025/2026', batas: '15 Februari 2026', tagihan: 'Rp 1.500.000', total: 'Rp 1.500.000', lunas: false }
      ]
    },
    adminNotifications: [
      { id: 'n1', type: 'ukt', title: 'Tunggakan UKT', desc: 'Intan C. Silalahi — Cicilan 1 TA 2025/2026 belum dibayar', time: '2 jam lalu' },
      { id: 'n2', type: 'register', title: 'Registrasi Orang Tua', desc: 'Akun orang tua Bpk. Sianipar berhasil terdaftar', time: '5 jam lalu' },
      { id: 'n3', type: 'student', title: 'Mahasiswa Baru', desc: 'Frendy Sinaga berhasil ditambahkan ke sistem', time: '1 hari lalu' },
      { id: 'n4', type: 'ukt', title: 'Tunggakan UKT', desc: 'Sunny Sianipar — Cicilan 2 TA 2025/2026 belum dibayar', time: '2 hari lalu' }
    ]
  };

  /* ---------- COMPUTATION HELPERS ---------- */
  function computeIPS(courses) {
    let totalBobot = 0, totalSks = 0;
    courses.forEach(c => { totalBobot += c.bobot * c.sks; totalSks += c.sks; });
    return totalSks > 0 ? (totalBobot / totalSks).toFixed(2) : '0.00';
  }

  function computeIPK(studentId) {
    const records = appData.khsRecords[studentId] || [];
    let totalBobot = 0, totalSks = 0;
    records.forEach(sem => {
      sem.courses.forEach(c => { totalBobot += c.bobot * c.sks; totalSks += c.sks; });
    });
    return totalSks > 0 ? (totalBobot / totalSks).toFixed(2) : '0.00';
  }

  function getTotalSKS(studentId) {
    const records = appData.khsRecords[studentId] || [];
    let total = 0;
    records.forEach(sem => { sem.courses.forEach(c => { total += c.sks; }); });
    return total;
  }

  /* ---------- HELPERS ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dashboardViews = [
    'view-dashboard',
    'view-notifikasi',
    'view-profil',
    'view-profil-dosen',
    'view-absensi',
    'view-khs',
    'view-krs',
    'view-ukt',
    'view-chat',
    'view-dashboard-dosen',
    'view-data-mahasiswa',
    'view-chat-dpa',
    'view-dashboard-admin',
    'view-tambah-mahasiswa',
    'view-data-orangtua',
    'view-data-dosen',
    'view-admin-mahasiswa-list',
    'view-admin-student-hub',
    'view-notifikasi-admin'
  ];

  /* ---------- SIDEBAR ROLE SYNC ---------- */
  function syncSidebarForRole(role) {
    if (state.activeRole === role) return;
    state.activeRole = role;

    const appEl = $('#app');
    if (appEl) appEl.setAttribute('data-user-role', role);

    const profile = role === 'admin' ? adminProfile : (role === 'dosen' ? dosenProfile : orangtuaProfile);
    const navItems = role === 'admin' ? adminNavItems : (role === 'dosen' ? dosenNavItems : orangtuaNavItems);

    // Update sidebar profile
    const avatarInit = $('.sidebar-avatar .avatar-initials');
    const nameEl = $('.sidebar-name');
    const roleEl = $('.sidebar-role');
    if (avatarInit) avatarInit.textContent = profile.initials;
    if (nameEl) nameEl.textContent = profile.name;
    if (roleEl) roleEl.textContent = profile.role;

    // Rebuild sidebar nav
    const sidebarNav = $('.sidebar-nav');
    if (sidebarNav) {
      sidebarNav.innerHTML = navItems.map(item => `
        <button class="sidebar-link" data-sidebar="${item.id}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${item.icon}
          </svg>
          <span>${item.label}</span>
        </button>
      `).join('');

      // Rebind sidebar click events
      sidebarNav.querySelectorAll('[data-sidebar]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          navigateTo(btn.dataset.sidebar);
        });
      });
    }
  }

  /* ---------- VIEW ROUTER ---------- */
  function navigateTo(viewId) {
    if (state.isTransitioning || viewId === state.currentView) return;
    state.isTransitioning = true;

    const currentEl = $(`#${state.currentView}`);
    const nextEl = $(`#${viewId}`);
    if (!currentEl || !nextEl) { state.isTransitioning = false; return; }

    // Detect and apply role-based sidebar
    const adminViews = ['view-dashboard-admin', 'view-tambah-mahasiswa', 'view-data-orangtua', 'view-data-dosen', 'view-admin-mahasiswa-list', 'view-admin-student-hub', 'view-notifikasi-admin'];
    const dosenViews = ['view-dashboard-dosen', 'view-data-mahasiswa', 'view-chat-dpa', 'view-profil-dosen'];
    const parentViews = ['view-dashboard', 'view-profil', 'view-absensi', 'view-khs', 'view-krs', 'view-ukt', 'view-chat', 'view-notifikasi'];

    if (adminViews.includes(viewId)) {
      syncSidebarForRole('admin');
    } else if (dosenViews.includes(viewId)) {
      syncSidebarForRole('dosen');
    } else if (parentViews.includes(viewId) && state.activeRole !== 'dosen') {
      syncSidebarForRole('orangtua');
    }

    // Toggle grid dashboard layout on #app
    const appEl = $('#app');
    if (appEl) {
      if (dashboardViews.includes(viewId)) {
        appEl.classList.add('layout-dashboard');
      } else {
        appEl.classList.remove('layout-dashboard');
      }
    }

    // Sync active state in Desktop Sidebar
    $$('[data-sidebar]').forEach((link) => {
      if (link.dataset.sidebar === viewId) {
        link.classList.add('sidebar-link--active');
      } else {
        link.classList.remove('sidebar-link--active');
      }
    });

    // Sync active state in Mobile Bottom Nav
    let bnavTarget = viewId;
    if (['view-absensi', 'view-khs', 'view-krs', 'view-ukt', 'view-chat'].includes(viewId)) {
      bnavTarget = 'view-khs';
    }
    $$('[data-bnav]').forEach((item) => {
      if (item.dataset.bnav === bnavTarget) {
        item.classList.add('bnav-item--active');
      } else {
        item.classList.remove('bnav-item--active');
      }
    });

    // Keep current view visible during exit animation
    currentEl.style.display = 'flex';
    currentEl.style.opacity = '1';
    currentEl.classList.remove('active');
    currentEl.classList.add('exiting');

    // Reset next view's inline styles to let active CSS class take effect
    nextEl.style.display = '';
    nextEl.style.opacity = '';

    function doSwitch() {
      currentEl.classList.remove('exiting');
      currentEl.style.display = '';
      currentEl.style.opacity = '';

      state.previousView = state.currentView;
      state.currentView = viewId;
      nextEl.classList.add('active');
      state.isTransitioning = false;

      nextEl.scrollTop = 0;
      window.scrollTo(0, 0);
    }

    currentEl.addEventListener('animationend', function handler() {
      currentEl.removeEventListener('animationend', handler);
      doSwitch();
    }, { once: true });

    // Fallback timeout
    setTimeout(() => {
      if (state.isTransitioning) doSwitch();
    }, 500);
  }

  /* ---------- SPLASH SCREEN & SESSION ---------- */
  function checkSession() {
    const role = sessionStorage.getItem('cl_role');
    if (role) {
      state.activeRole = role;
      state.userId = sessionStorage.getItem('cl_user_id');
      state.username = sessionStorage.getItem('cl_username');
      state.npmMahasiswa = sessionStorage.getItem('cl_npm');
      state.nidn = sessionStorage.getItem('cl_nidn');
    }
  }

  function initSplash() {
    checkSession(); // Hydrate session state

    setTimeout(() => {
      const splash = $('#view-splash');
      const landing = $('#view-landing');

      splash.style.display = 'flex';
      splash.style.opacity = '1';
      splash.classList.remove('active');
      splash.classList.add('splash-exit');

      function showNext() {
        splash.classList.remove('splash-exit');
        splash.style.display = '';
        splash.style.opacity = '';
        
        if (state.activeRole) {
           // Skip to dashboard
           const target = state.activeRole === 'admin' ? 'view-dashboard-admin' :
                          state.activeRole === 'dosen' ? 'view-dashboard-dosen' : 'view-dashboard';
           navigateTo(target);

           // Fetch initial data based on role
           if (state.activeRole === 'orangtua') {
             loadDashboardData();
             loadKHSFromDB();
             loadKRSFromDB();
             loadNotificationBadge();
           }
        } else {
          state.currentView = 'view-landing';
          landing.classList.add('active');
          const appEl = $('#app');
          if (appEl) appEl.classList.remove('layout-dashboard');
        }
      }

      splash.addEventListener('animationend', function handler() {
        splash.removeEventListener('animationend', handler);
        showNext();
      }, { once: true });

      setTimeout(() => {
        if (state.currentView === 'view-splash') {
          showNext();
        }
      }, 1000);
    }, 3000); // Or make it 1000ms to be faster
  }

  /* ---------- NAVIGATION BINDINGS ---------- */
  function bindNavigation() {
    // New unified back button listener
    document.body.addEventListener('click', (e) => {
      const backBtn = e.target.closest('.back-btn-container');
      if (backBtn) {
        e.preventDefault();
        
        // Deeply nested view logic
        if (state.currentView === 'view-absensi') {
          const absensiDetail = document.getElementById('absensi-detail-container');
          if (absensiDetail && absensiDetail.classList.contains('active')) {
            // Fade out detail container smoothly
            absensiDetail.style.transition = 'opacity 0.3s ease';
            absensiDetail.style.opacity = '0';
            setTimeout(() => {
              absensiDetail.style.display = 'none';
              absensiDetail.classList.remove('active');
              const summaryContainer = document.getElementById('absensi-summary-container');
              if (summaryContainer) {
                summaryContainer.style.transition = 'opacity 0.3s ease';
                summaryContainer.style.opacity = '0';
                summaryContainer.style.display = 'block';
                void summaryContainer.offsetWidth; // trigger reflow
                summaryContainer.style.opacity = '1';
                summaryContainer.classList.add('active');
              }
            }, 300);
            return;
          }
        }
        
        // Target resolving based on role
        let target = 'view-dashboard';
        const isDosen = state.activeRole === 'dosen';
        const isAdmin = state.activeRole === 'admin';
        const academicViews = ['view-absensi', 'view-khs', 'view-krs', 'view-ukt'];
        
        if (isAdmin) {
          if (state.currentView === 'view-admin-student-hub') {
            target = 'view-admin-mahasiswa-list';
          } else {
            target = 'view-dashboard-admin';
          }
        } else if (isDosen) {
          if (academicViews.includes(state.currentView)) {
            target = 'view-data-mahasiswa';
          } else if (state.currentView === 'view-data-mahasiswa' || state.currentView === 'view-notifikasi' || state.currentView === 'view-profil') {
            target = 'view-dashboard-dosen';
          }
        }
        
        navigateTo(target);
      }
    });

    // All [data-navigate] buttons — use event delegation on body for dynamic elements
    document.body.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-navigate]');
      if (!btn) return;
      e.preventDefault();

      // Intercept back button for inner view hierarchies (e.g. Absensi detail)
      if (btn.classList.contains('btn-back')) {
        const absensiDetail = document.getElementById('absensi-detail-container');
        if (state.currentView === 'view-absensi' && absensiDetail && absensiDetail.classList.contains('active')) {
          absensiDetail.style.display = 'none';
          absensiDetail.classList.remove('active');
          const summaryContainer = document.getElementById('absensi-summary-container');
          if (summaryContainer) {
            summaryContainer.style.display = 'block';
            void summaryContainer.offsetWidth; // trigger reflow
            summaryContainer.classList.add('active');
          }
          return; // Stop navigation, we just stepped back in the hierarchy
        }
      }

      // Track role if selecting from menu
      if (btn.dataset.role) {
        state.selectedRole = btn.dataset.role;
      }

      let target = btn.dataset.navigate;

      // Role-aware back navigation for shared academic subviews
      if (btn.classList.contains('btn-back') && btn.hasAttribute('data-back-role-aware')) {
        target = resolveBackTarget(btn.dataset.navigate);
      }

      navigateTo(target);
    });

    // Desktop sidebar buttons
    $$('[data-sidebar]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.dataset.sidebar;
        navigateTo(target);
      });
    });

    // Mobile bottom nav buttons
    $$('[data-bnav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.dataset.bnav;
        navigateTo(target);
      });
    });
  }

  /**
   * Resolves the correct back target based on active user role.
   * When Dosen is viewing shared academic pages (Absensi, KHS, KRS, UKT),
   * 'Back' should return to view-data-mahasiswa rather than view-dashboard.
   * When Dosen views Notifikasi, 'Back' returns to view-dashboard-dosen.
   */
  function resolveBackTarget(defaultTarget) {
    if (state.activeRole === 'dosen') {
      // Academic subviews go back to student data page, not parent dashboard
      if (defaultTarget === 'view-dashboard') {
        return 'view-data-mahasiswa';
      }
    }
    return defaultTarget;
  }

  /* ---------- UNIFIED LOGIN FORM (FR-02, NFR-04) ---------- */
  function initLoginForm() {
    const form = $('#loginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $('#login-username').value.trim();
      const password = $('#login-password').value.trim();
      if (!username || !password) return;

      const btnMasuk = $('#btn-masuk');
      if (btnMasuk) { btnMasuk.disabled = true; btnMasuk.textContent = 'Memproses...'; }

      // Payload no longer needs 'role'. The backend will automatically detect it.
      const res = await apiCall('login.php', 'POST', { username, password });

      if (btnMasuk) { btnMasuk.disabled = false; btnMasuk.textContent = 'Masuk'; }

      if (res.offline) {
        showFeedback('Mode Offline: Fitur login otomatis tidak tersedia.', 'error');
        return;
      }

      if (res.locked) {
        showFeedback(res.message, 'error');
        setTimeout(() => navigateTo('view-forgot'), 1200);
        return;
      }

      if (!res.success) {
        showFeedback(res.message, 'error');
        return;
      }

      // Store session data locally
      sessionStorage.setItem('cl_role', res.role);
      sessionStorage.setItem('cl_user_id', res.user_id);
      sessionStorage.setItem('cl_username', res.username);
      if (res.npm_mahasiswa) sessionStorage.setItem('cl_npm', res.npm_mahasiswa);
      if (res.nidn) sessionStorage.setItem('cl_nidn', res.nidn);

      // Hydrate app state
      state.activeRole = res.role;
      state.userId = res.user_id;
      state.username = res.username;
      state.npmMahasiswa = res.npm_mahasiswa;
      state.nidn = res.nidn;

      showFeedback(`Berhasil masuk sebagai ${res.role.toUpperCase()}`, 'success');

      setTimeout(async () => {
        // Sync and navigate based on auto-detected role
        if (res.role === 'admin') {
          syncSidebarForRole('admin');
          await initAdminDashboard();
          navigateTo('view-dashboard-admin');
        } else if (res.role === 'dosen') {
          syncSidebarForRole('dosen');
          navigateTo('view-dashboard-dosen');
        } else {
          // Orang tua
          orangtuaProfile.name = res.username;
          orangtuaProfile.initials = res.username.charAt(0).toUpperCase();
          syncSidebarForRole('orangtua');
          await loadDashboardData();
          await loadKHSFromDB();
          await loadKRSFromDB();
          await loadNotificationBadge();
          navigateTo('view-dashboard');
        }
      }, 600);
    });
  }

  /* ---------- PASSWORD TOGGLE ---------- */
  function initPasswordToggles() {
    $$('.btn-toggle-pw').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wrap = btn.closest('.input-password-wrap');
        const input = wrap.querySelector('.input-field');
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';

        // Swap icon
        const icon = btn.querySelector('.eye-icon');
        if (isPassword) {
          icon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
            <line x1="1" y1="1" x2="23" y2="23"/>`;
        } else {
          icon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>`;
        }
      });
    });
  }

  /* ---------- REGISTRATION (2-STEP) ---------- */
  function initRegistration() {
    const btnNext = $('#btn-reg-next');
    const btnPrev = $('#btn-reg-prev');
    const form = $('#registerForm');
    if (!btnNext || !btnPrev || !form) return;

    btnNext.addEventListener('click', () => {
      // Validate step 1 inputs
      const step1 = $('#reg-step-1');
      const inputs = step1.querySelectorAll('input, textarea');
      let valid = true;

      inputs.forEach((inp) => {
        if (!inp.checkValidity()) {
          inp.reportValidity();
          valid = false;
        }
      });

      if (!valid) return;

      // Move to step 2
      step1.classList.remove('reg-step--active');
      $('#reg-step-2').classList.add('reg-step--active');

      // Update step dots
      $$('.step-dot').forEach((dot) => dot.classList.add('step-dot--active'));
      $('#step-connector-fill').classList.add('filled');
    });

    btnPrev.addEventListener('click', () => {
      $('#reg-step-2').classList.remove('reg-step--active');
      $('#reg-step-1').classList.add('reg-step--active');

      // Reset step dots
      $$('.step-dot')[1].classList.remove('step-dot--active');
      $('#step-connector-fill').classList.remove('filled');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btnSubmit = $('#btn-reg-submit');
      if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = 'Memproses...'; }

      // Collect form data from both steps (FR-01)
      const regData = {
        nama_orang_tua: ($('#reg-nama') || {}).value || '',
        pekerjaan:      ($('#reg-pekerjaan') || {}).value || '',
        no_telp:        ($('#reg-hp') || {}).value || '',
        npm_mahasiswa:  ($('#reg-nik-anak') || {}).value || '', // NIK field repurposed as NPM
        username:       ($('#reg-username') || {}).value || '',
        password:       ($('#reg-password') || {}).value || ''
      };

      const res = await apiCall('register.php', 'POST', regData);

      if (btnSubmit) { btnSubmit.disabled = false; btnSubmit.textContent = 'Daftar'; }

      if (res.offline) {
        showFeedback('Pendaftaran berhasil! (mode offline)', 'success');
      } else if (!res.success) {
        showFeedback(res.message, 'error');
        return;
      } else {
        showFeedback(res.message || 'Pendaftaran berhasil!', 'success');
      }

      setTimeout(() => {
        form.reset();
        // Reset to step 1
        $('#reg-step-2').classList.remove('reg-step--active');
        $('#reg-step-1').classList.add('reg-step--active');
        $$('.step-dot')[1].classList.remove('step-dot--active');
        $('#step-connector-fill').classList.remove('filled');
        navigateTo('view-login');
      }, 1500);
    });
  }

  /* ---------- FORGOT PASSWORD (FR-05) ---------- */
  function initForgotPassword() {
    const form = $('#forgotForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = ($('#forgot-username') || {}).value?.trim() || '';
      const email    = ($('#forgot-email') || {}).value?.trim() || '';

      if (!username || !email) {
        showFeedback('Isi username dan email terlebih dahulu.', 'error');
        return;
      }

      const btnSubmit = $('#btn-forgot-submit');
      if (btnSubmit) { btnSubmit.disabled = true; btnSubmit.textContent = 'Mengirim...'; }

      const res = await apiCall('otp.php?action=generate', 'POST', { username, email });

      if (btnSubmit) { btnSubmit.disabled = false; btnSubmit.textContent = 'Lanjutkan'; }

      if (res.offline) {
        // Fallback: mask email client-side and proceed
        if (email) {
          const masked = email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) =>
            a + '*'.repeat(Math.max(b.length, 5)) + c
          );
          $('#otp-email-masked').textContent = masked;
        }
        navigateTo('view-otp');
        startOtpTimer();
        return;
      }

      if (!res.success) {
        showFeedback(res.message, 'error');
        return;
      }

      // Use masked email from backend
      $('#otp-email-masked').textContent = res.masked_email || '***@***.com';
      showFeedback('Kode OTP telah dikirim ke email Anda (cek backend/logs/otp_log.txt).', 'success');
      navigateTo('view-otp');
      startOtpTimer();
    });
  }

  /* ---------- OTP ---------- */
  function initOtp() {
    const boxes = $$('.otp-box');

    // Auto-focus and advance
    boxes.forEach((box, i) => {
      box.addEventListener('input', (e) => {
        const val = e.target.value.replace(/\D/g, '');
        e.target.value = val;
        if (val && i < boxes.length - 1) {
          boxes[i + 1].focus();
        }
      });

      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !box.value && i > 0) {
          boxes[i - 1].focus();
        }
      });

      // Paste support
      box.addEventListener('paste', (e) => {
        e.preventDefault();
        const data = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
        for (let j = 0; j < Math.min(data.length, boxes.length - i); j++) {
          boxes[i + j].value = data[j];
        }
        const lastIdx = Math.min(i + data.length, boxes.length) - 1;
        boxes[lastIdx].focus();
      });
    });

    // Verify button (FR-05)
    const verifyBtn = $('#btn-verify-otp');
    if (verifyBtn) {
      verifyBtn.addEventListener('click', async () => {
        const code = Array.from(boxes).map((b) => b.value).join('');
        if (code.length < 6) {
          showFeedback('Masukkan 6 digit kode verifikasi.', 'error');
          return;
        }

        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Memverifikasi...';

        const res = await apiCall('otp.php?action=verify', 'POST', { otp_code: code });

        verifyBtn.disabled = false;
        verifyBtn.textContent = 'Verifikasi';

        if (res.offline) {
          showFeedback('Verifikasi berhasil! (mode offline)', 'success');
          return;
        }

        if (!res.success) {
          showFeedback(res.message, 'error');
          // Clear OTP boxes on failure
          boxes.forEach(b => { b.value = ''; });
          boxes[0].focus();
          return;
        }

        showFeedback(res.message || 'Verifikasi berhasil!', 'success');
        // Stop timer
        if (state.otpTimer) clearInterval(state.otpTimer);
        // Navigate to login after success
        setTimeout(() => navigateTo('view-login'), 1500);
      });
    }
  }

  function startOtpTimer() {
    // Clear existing timer
    if (state.otpTimer) clearInterval(state.otpTimer);
    state.otpSeconds = 300; // 5 minutes per SRS FR-05

    updateTimerDisplay();

    state.otpTimer = setInterval(() => {
      state.otpSeconds--;
      updateTimerDisplay();

      if (state.otpSeconds <= 0) {
        clearInterval(state.otpTimer);
        $('#otp-timer').innerHTML =
          '<button class="link-accent link-bold" id="btn-resend-otp">Kirim ulang kode</button>';
        const resendBtn = $('#btn-resend-otp');
        if (resendBtn) {
          resendBtn.addEventListener('click', () => startOtpTimer());
        }
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const mins = String(Math.floor(state.otpSeconds / 60)).padStart(2, '0');
    const secs = String(state.otpSeconds % 60).padStart(2, '0');
    const timerEl = $('#timer-count');
    if (timerEl) timerEl.textContent = `${mins}:${secs}`;
  }

  /* ---------- TOAST / FEEDBACK ---------- */
  function showFeedback(message, type = 'info') {
    // Remove existing toast
    const existing = $('.toast-feedback');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast-feedback toast-${type}`;
    toast.textContent = message;

    // Style the toast
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      padding: '12px 24px',
      borderRadius: '12px',
      fontFamily: 'var(--font-body)',
      fontSize: '0.85rem',
      fontWeight: '600',
      color: '#fff',
      zIndex: '999',
      opacity: '0',
      transition: 'all 0.3s ease',
      maxWidth: '340px',
      textAlign: 'center',
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    });

    const colors = {
      info: '#671717',
      success: '#1a8a4a',
      error: '#c0392b',
    };
    toast.style.background = colors[type] || colors.info;

    document.body.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    // Remove after 3s
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  /* ---------- DOSEN: ROSTER CLICK ---------- */
  function initDosenRoster() {
    const rosterList = $('#dosen-roster-list');
    if (!rosterList) return;

    rosterList.addEventListener('click', (e) => {
      const row = e.target.closest('.roster-row');
      if (!row) return;
      e.preventDefault();
      // Update student data view with selected student info
      const name = row.querySelector('.roster-name')?.textContent || '';
      const detail = row.querySelector('.roster-detail')?.textContent || '';
      const initials = row.querySelector('.roster-avatar span')?.textContent || '';
      const avatarEl = $('#mhs-avatar-init');
      const nameEl = $('#mhs-profile-name');
      const subEl = $('#mhs-profile-sub');
      if (avatarEl) avatarEl.textContent = initials;
      if (nameEl) nameEl.textContent = name;
      if (subEl) subEl.textContent = detail;
      navigateTo('view-data-mahasiswa');
    });
  }

  /* ---------- DOSEN: SEARCH FILTER ---------- */
  function initDosenSearch() {
    const searchInput = $('#dosen-search');
    const rosterList = $('#dosen-roster-list');
    if (!searchInput || !rosterList) return;

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase().trim();
      const rows = rosterList.querySelectorAll('.roster-row');
      rows.forEach((row) => {
        const name = row.querySelector('.roster-name')?.textContent.toLowerCase() || '';
        row.style.display = name.includes(query) ? '' : 'none';
      });
    });
  }

  /* ---------- CHAT DPA: INTERACTIVE BOT ---------- */
  function initChatDPA() {
    const sendBtn = $('#chatdpa-send-btn');
    const inputField = $('#chatdpa-input');
    const messagesArea = $('#chatdpa-messages');
    if (!sendBtn || !inputField || !messagesArea) return;

    let messagesToday = 0;
    const MAX_MESSAGES = 5;

    const botResponses = [
      'Terima kasih atas pesan Anda. Kami akan meneruskan ke DPA.',
      'Pesan Anda telah dicatat. DPA akan merespons segera.',
      'Mohon menunggu, DPA sedang menangani konsultasi lain.',
      'Informasi telah diterima. Terima kasih atas kesabaran Anda.',
      'Pesan terkirim. Harap tunggu balasan dari DPA.'
    ];

    function getTimeString() {
      const now = new Date();
      return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    }

    function addBubble(text, type) {
      const bubble = document.createElement('div');
      bubble.className = `chatdpa-bubble chatdpa-bubble--${type}`;
      bubble.innerHTML = `<p>${text}</p><span class="chatdpa-time">${getTimeString()}</span>`;
      messagesArea.appendChild(bubble);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    function sendMessage() {
      const text = inputField.value.trim();
      if (!text) return;

      if (messagesToday >= MAX_MESSAGES) {
        showFeedback('Batas 5 pesan per hari telah tercapai.', 'error');
        return;
      }

      // Add user bubble
      addBubble(text, 'user');
      inputField.value = '';
      messagesToday++;

      // Auto-bot response after delay
      setTimeout(() => {
        const idx = Math.min(messagesToday - 1, botResponses.length - 1);
        addBubble(botResponses[idx], 'bot');
      }, 1000 + Math.random() * 500);

      // Update counter in banner
      const banner = $('#chatdpa-constraint-banner');
      if (banner && messagesToday >= MAX_MESSAGES) {
        banner.querySelector('span').textContent = 'Anda telah mencapai batas 5 bubble chat hari ini.';
        inputField.disabled = true;
        inputField.placeholder = 'Batas pesan tercapai';
        sendBtn.style.opacity = '0.4';
        sendBtn.style.pointerEvents = 'none';
      }
    }

    sendBtn.addEventListener('click', sendMessage);
    inputField.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sendMessage(); }
    });
  }

  /* ---------- ABSENSI LOGIC ---------- */
  const absensiData = [
    {
      id: 'bd01',
      kode: 'IF201',
      nama: 'Basis Data',
      hadir: 14,
      sakit: 0,
      izin: 1,
      alpa: 1,
      sessions: [
        { pertemuan: 1, tanggal: '10/02', status: 'H' },
        { pertemuan: 2, tanggal: '12/02', status: 'H' },
        { pertemuan: 3, tanggal: '17/02', status: 'H' },
        { pertemuan: 4, tanggal: '19/02', status: 'A' },
        { pertemuan: 5, tanggal: '24/02', status: 'H' },
        { pertemuan: 6, tanggal: '26/02', status: 'I' },
        { pertemuan: 7, tanggal: '03/03', status: 'H' },
        { pertemuan: 8, tanggal: '05/03', status: 'H' },
        { pertemuan: 9, tanggal: '10/03', status: 'H' },
        { pertemuan: 10, tanggal: '12/03', status: 'H' },
        { pertemuan: 11, tanggal: '17/03', status: 'H' },
        { pertemuan: 12, tanggal: '19/03', status: 'H' },
        { pertemuan: 13, tanggal: '24/03', status: 'H' },
        { pertemuan: 14, tanggal: '26/03', status: 'H' },
        { pertemuan: 15, tanggal: '31/03', status: 'H' },
        { pertemuan: 16, tanggal: '02/04', status: 'H' }
      ]
    },
    {
      id: 'rpl01',
      kode: 'IF202',
      nama: 'Rekayasa Perangkat Lunak',
      hadir: 13,
      sakit: 1,
      izin: 0,
      alpa: 2,
      sessions: [
        { pertemuan: 1, tanggal: '11/02', status: 'H' },
        { pertemuan: 2, tanggal: '13/02', status: 'H' },
        { pertemuan: 3, tanggal: '18/02', status: 'H' },
        { pertemuan: 4, tanggal: '20/02', status: 'H' },
        { pertemuan: 5, tanggal: '25/02', status: 'H' },
        { pertemuan: 6, tanggal: '27/02', status: 'H' },
        { pertemuan: 7, tanggal: '04/03', status: 'A' },
        { pertemuan: 8, tanggal: '06/03', status: 'H' },
        { pertemuan: 9, tanggal: '11/03', status: 'H' },
        { pertemuan: 10, tanggal: '13/03', status: 'H' },
        { pertemuan: 11, tanggal: '18/03', status: 'S' },
        { pertemuan: 12, tanggal: '20/03', status: 'H' },
        { pertemuan: 13, tanggal: '25/03', status: 'H' },
        { pertemuan: 14, tanggal: '27/03', status: 'H' },
        { pertemuan: 15, tanggal: '01/04', status: 'H' },
        { pertemuan: 16, tanggal: '03/04', status: 'A' }
      ]
    }
  ];

  function initAbsensi(dataOverride) {
    const summaryContainer = $('#absensi-summary-container');
    const detailContainer = $('#absensi-detail-container');
    const summaryTbody = $('#absensi-summary-tbody');
    const detailTbody = $('#absensi-detail-tbody');
    const btnBack = $('#btn-absensi-back');
    const titleEl = $('#absensi-detail-title');
    const kodeEl = $('#absensi-detail-kode');

    if (!summaryTbody || !detailTbody) return;

    // Use override data (from API) or fall back to static absensiData
    const data = dataOverride || absensiData;

    // Render Summary Table
    summaryTbody.innerHTML = data.map((course, idx) => {
      const totalSesi = course.total_sesi || 16;
      const hadir = course.hadir;
      const persentase = course.persentase || ((hadir / totalSesi) * 100).toFixed(0);
      const isGood = persentase >= 80;
      const courseId = course.id || course.kode_mk || course.kode;
      const courseKode = course.kode_mk || course.kode;
      const courseNama = course.nama_mk || course.nama;
      return `
        <tr class="absensi-row" data-id="${courseId}" data-kode="${courseKode}" style="cursor: pointer;">
          <td>${idx + 1}</td>
          <td>${courseKode}</td>
          <td><strong>${courseNama}</strong></td>
          <td>${hadir}</td>
          <td>${course.sakit}</td>
          <td>${course.izin}</td>
          <td>${course.alpa}</td>
          <td>
            <div class="progress-pill ${isGood ? 'progress-pill--good' : 'progress-pill--bad'}">
              ${persentase}%
            </div>
          </td>
          <td>
            <button class="btn-rincian" data-id="${courseId}" data-kode="${courseKode}">
              Lihat Detail
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Attach click events for drill-down
    $$('.btn-rincian, .absensi-row').forEach(el => {
      el.addEventListener('click', async (e) => {
        if (el.classList.contains('absensi-row') && e.target.closest('.btn-rincian')) return;
        
        const id = el.dataset.id;
        const kode = el.dataset.kode || id;
        
        // Try fetching detail from backend first
        if (state.npmMahasiswa) {
          const res = await apiCall(`absensi.php?npm=${state.npmMahasiswa}&kode_mk=${kode}`);
          if (res.success && res.sessions) {
            titleEl.textContent = (res.nama_mk || kode).toUpperCase();
            kodeEl.textContent = `KODE: ${res.kode_mk || kode}`;
            detailTbody.innerHTML = res.sessions.map(s => {
              let badgeClass = '';
              switch(s.status) {
                case 'H': badgeClass = 'badge--hadir'; break;
                case 'S': badgeClass = 'badge--sakit'; break;
                case 'I': badgeClass = 'badge--izin'; break;
                case 'A': badgeClass = 'badge--alpha'; break;
              }
              return `<tr><td>${s.pertemuan}</td><td>${s.tanggal}</td><td><span class="badge ${badgeClass}">${s.status}</span></td></tr>`;
            }).join('');

            summaryContainer.style.display = 'none';
            summaryContainer.classList.remove('active');
            detailContainer.style.display = 'block';
            void detailContainer.offsetWidth;
            detailContainer.classList.add('active');
            return;
          }
        }

        // Fallback to static data
        const course = absensiData.find(c => c.id === id || c.kode === id);
        if (!course) return;

        titleEl.textContent = course.nama.toUpperCase();
        kodeEl.textContent = `KODE: ${course.kode}`;
        
        detailTbody.innerHTML = course.sessions.map(s => {
          let badgeClass = '';
          switch(s.status) {
            case 'H': badgeClass = 'badge--hadir'; break;
            case 'S': badgeClass = 'badge--sakit'; break;
            case 'I': badgeClass = 'badge--izin'; break;
            case 'A': badgeClass = 'badge--alpha'; break;
          }
          return `
            <tr>
              <td>${s.pertemuan}</td>
              <td>${s.tanggal}</td>
              <td><span class="badge ${badgeClass}">${s.status}</span></td>
            </tr>
          `;
        }).join('');

        // Transition
        summaryContainer.style.display = 'none';
        summaryContainer.classList.remove('active');
        
        detailContainer.style.display = 'block';
        void detailContainer.offsetWidth;
        detailContainer.classList.add('active');
      });
    });
  }

  /* ---------- UKT LOGIC ---------- */
  const uktData = [
    {
      jenis: 'Cicilan 1',
      tahunAjaran: '2024/2025',
      batasPembayaran: '15 Agustus 2024',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Lunas'
    },
    {
      jenis: 'Cicilan 2',
      tahunAjaran: '2024/2025',
      batasPembayaran: '15 November 2024',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Lunas'
    },
    {
      jenis: 'Cicilan 3',
      tahunAjaran: '2024/2025',
      batasPembayaran: '15 Februari 2025',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Lunas'
    },
    {
      jenis: 'Cicilan 1',
      tahunAjaran: '2025/2026',
      batasPembayaran: '15 Agustus 2025',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Pending'
    },
    {
      jenis: 'Cicilan 2',
      tahunAjaran: '2025/2026',
      batasPembayaran: '15 November 2025',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Pending'
    },
    {
      jenis: 'Cicilan 3',
      tahunAjaran: '2025/2026',
      batasPembayaran: '15 Februari 2026',
      diskon: '-',
      tagihan: 'Rp 1.500.000',
      total: 'Rp 1.500.000',
      status: 'Pending'
    }
  ];

  function initUKT() {
    const tbody = $('#ukt-tbody');
    const banner = $('#ukt-banner');
    const btnCloseBanner = $('#btn-close-ukt-banner');

    if (btnCloseBanner && banner) {
      btnCloseBanner.addEventListener('click', () => {
        banner.style.display = 'none';
      });
    }

    if (!tbody) return;

    tbody.innerHTML = uktData.map((item, idx) => {
      const isLunas = item.status === 'Lunas';
      const badgeClass = isLunas ? 'badge--lunas' : 'badge--pending';
      const actionHtml = isLunas 
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a8a4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`
        : `<button class="btn-bayar" data-id="${idx}">Bayar</button>`;

      return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${item.jenis}</strong></td>
          <td>${item.tahunAjaran}</td>
          <td>${item.batasPembayaran}</td>
          <td>${item.diskon}</td>
          <td>${item.tagihan}</td>
          <td><strong>${item.total}</strong></td>
          <td><span class="badge ${badgeClass}">${item.status}</span></td>
          <td>${actionHtml}</td>
        </tr>
      `;
    }).join('');

    // Attach click events for Bayar buttons
    $$('.btn-bayar').forEach(btn => {
      btn.addEventListener('click', () => {
        showFeedback('Mengarahkan ke halaman pembayaran...', 'info');
      });
    });
  }

  /* ---------- ADMIN INIT ---------- */
  function initAdminDashboard() {
    const statMhs = $('#admin-stat-mhs');
    const statOrtu = $('#admin-stat-ortu');
    const statDosen = $('#admin-stat-dosen');
    const prevOrtu = $('#admin-preview-ortu');
    const prevDosen = $('#admin-preview-dosen');

    if (statMhs) statMhs.textContent = appData.students.length;
    if (statOrtu) statOrtu.textContent = appData.parents.length;
    if (statDosen) statDosen.textContent = appData.lecturers.length;

    if (prevOrtu) {
      prevOrtu.innerHTML = appData.parents.slice(0, 3).map(p => `
        <div class="roster-row">
          <div class="roster-avatar">${p.nama.charAt(0)}</div>
          <div class="roster-info">
            <h4 class="roster-name">${p.nama}</h4>
            <p class="roster-detail">${p.status} - ${p.hp}</p>
          </div>
        </div>
      `).join('');
    }

    if (prevDosen) {
      prevDosen.innerHTML = appData.lecturers.slice(0, 3).map(l => `
        <div class="roster-row">
          <div class="roster-avatar">${l.nama.charAt(0)}</div>
          <div class="roster-info">
            <h4 class="roster-name">${l.nama}</h4>
            <p class="roster-detail">${l.jabatan} - ${l.prodi}</p>
          </div>
        </div>
      `).join('');
    }
  }

  function initAdminTambahMahasiswa() {
    const form = $('#form-tambah-mhs');
    if (!form) return;

    // Populate DPA options
    const dpaSelect = $('#tm-dpa');
    if (dpaSelect && dpaSelect.options.length <= 1) {
      appData.lecturers.forEach(l => {
        dpaSelect.innerHTML += `<option value="${l.nama}">${l.nama}</option>`;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showFeedback('Data mahasiswa berhasil ditambahkan!', 'success');
      setTimeout(() => navigateTo('view-admin-mahasiswa-list'), 1000);
    });
  }

  function initAdminDataOrangTua() {
    const list = $('#list-data-ortu');
    const search = $('#search-ortu');
    if (!list || !search) return;

    function render(data) {
      list.innerHTML = data.map(p => `
        <div class="admin-directory-card">
          <div class="admin-dir-avatar" style="background: var(--clr-maroon);">${p.nama.charAt(0)}</div>
          <div class="admin-dir-info">
            <h4 class="admin-dir-name">${p.nama}</h4>
            <p class="admin-dir-sub">${p.status} | NIK: ${p.nik}</p>
          </div>
        </div>
      `).join('');
    }

    render(appData.parents);
    search.addEventListener('input', (e) => {
      const v = e.target.value.toLowerCase();
      render(appData.parents.filter(p => p.nama.toLowerCase().includes(v)));
    });
  }

  function initAdminDataDosen() {
    const list = $('#list-data-dosen');
    const search = $('#search-dosen');
    if (!list || !search) return;

    function render(data) {
      list.innerHTML = data.map(l => `
        <div class="admin-directory-card">
          <div class="admin-dir-avatar" style="background: var(--clr-amber);">${l.nama.charAt(0)}</div>
          <div class="admin-dir-info">
            <h4 class="admin-dir-name">${l.nama}</h4>
            <p class="admin-dir-sub">${l.jabatan} | NIDN: ${l.nidn}</p>
          </div>
        </div>
      `).join('');
    }

    render(appData.lecturers);
    search.addEventListener('input', (e) => {
      const v = e.target.value.toLowerCase();
      render(appData.lecturers.filter(l => l.nama.toLowerCase().includes(v)));
    });
  }

  function initAdminMahasiswaList() {
    const list = $('#list-admin-mhs');
    const search = $('#search-admin-mhs');
    if (!list || !search) return;

    function render(data) {
      list.innerHTML = data.map(s => `
        <div class="admin-directory-card" data-studentid="${s.id}">
          <div class="admin-dir-avatar" style="background: ${s.color};">${s.nama.charAt(0)}</div>
          <div class="admin-dir-info">
            <h4 class="admin-dir-name">${s.nama}</h4>
            <p class="admin-dir-sub">${s.npm} | ${s.prodi}</p>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--clr-text-muted);"><path d="M9 18l6-6-6-6"/></svg>
        </div>
      `).join('');

      list.querySelectorAll('.admin-directory-card').forEach(card => {
        card.addEventListener('click', () => {
          const sid = card.dataset.studentid;
          openAdminStudentHub(sid);
        });
      });
    }

    render(appData.students);
    search.addEventListener('input', (e) => {
      const v = e.target.value.toLowerCase();
      render(appData.students.filter(s => s.nama.toLowerCase().includes(v) || s.npm.includes(v)));
    });
  }

  function openAdminStudentHub(studentId) {
    const student = appData.students.find(s => s.id === studentId);
    if (!student) return;

    // Header
    const initEl = $('#hub-mhs-init');
    const nameEl = $('#hub-mhs-name');
    const npmEl = $('#hub-mhs-npm');
    if(initEl) initEl.textContent = student.nama.charAt(0);
    if(nameEl) nameEl.textContent = student.nama;
    if(npmEl) npmEl.textContent = `NPM: ${student.npm} | ${student.prodi}`;

    // Reset panels & buttons
    $$('.hub-action-btn').forEach(b => b.classList.remove('active'));
    $$('.admin-hub-panel').forEach(p => p.classList.remove('active'));
    const btnAbsensi = $('.hub-action-btn[data-panel="panel-absensi"]');
    const pnlAbsensi = $('#panel-absensi');
    if(btnAbsensi && pnlAbsensi) {
      btnAbsensi.classList.add('active');
      pnlAbsensi.classList.add('active');
    }

    // Load data for panels
    renderAdminAbsensiPanel(student);
    renderAdminUKTPanel(student);
    renderAdminKRSPanel(student);
    renderAdminKHSPanel(student);

    navigateTo('view-admin-student-hub');
  }

  function initAdminStudentHub() {
    // Panel switching logic
    $$('.hub-action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.hub-action-btn').forEach(b => b.classList.remove('active'));
        $$('.admin-hub-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const target = $(`#${btn.dataset.panel}`);
        if(target) target.classList.add('active');
      });
    });

    // Absensi Chips
    $$('#panel-absensi .status-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        $$('#panel-absensi .status-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
      });
    });

    // Save Buttons
    const btnSaveAbsensi = $('#btn-save-absensi');
    const btnSaveKrs = $('#btn-save-krs');
    const btnSaveKhs = $('#btn-save-khs');
    
    if(btnSaveAbsensi) {
      btnSaveAbsensi.addEventListener('click', () => {
        showFeedback('Data absensi berhasil diperbarui!', 'success');
        initAbsensi(); // Sync to parent view
      });
    }

    if(btnSaveKrs) {
      btnSaveKrs.addEventListener('click', () => {
        showFeedback('KRS berhasil disimpan!', 'success');
      });
    }

    if(btnSaveKhs) {
      btnSaveKhs.addEventListener('click', () => {
        // Auto-calculate IP logic simulation
        showFeedback('KHS disimpan dan IPK dihitung ulang!', 'success');
      });
    }
  }

  function renderAdminAbsensiPanel(student) {
    const mkSelect = $('#hub-absensi-mk');
    if(mkSelect) {
      mkSelect.innerHTML = absensiData.map(c => `<option value="${c.kode}">${c.nama}</option>`).join('');
    }
  }

  function renderAdminUKTPanel(student) {
    const list = $('#hub-ukt-list');
    if(!list) return;

    // Use global uktData for demonstration sync. Strictly omits Denda.
    list.innerHTML = uktData.map((u, i) => {
      const isLunas = u.status === 'Lunas';
      return `
        <div class="ukt-admin-item ${isLunas ? 'lunas' : ''}">
          <div class="ukt-admin-info">
            <p><strong>${u.jenis}</strong></p>
            <p><span>${u.tahunAjaran} | Batas: ${u.batasPembayaran}</span></p>
            <p style="margin-top:4px;"><strong>Tagihan: ${u.tagihan}</strong></p>
          </div>
          <label class="admin-toggle">
            <input type="checkbox" ${isLunas ? 'checked' : ''} data-index="${i}" class="toggle-ukt-lunas">
            <span class="toggle-slider"></span>
          </label>
        </div>
      `;
    }).join('');

    // Toggle event
    list.querySelectorAll('.toggle-ukt-lunas').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const i = e.target.dataset.index;
        uktData[i].status = e.target.checked ? 'Lunas' : 'Pending';
        showFeedback('Status pembayaran UKT diperbarui.', 'info');
        initUKT(); // Sync to parent view
        renderAdminUKTPanel(student); // Re-render self to update green border
      });
    });
  }

  function renderAdminKRSPanel(student) {
    const list = $('#hub-krs-list');
    if(!list) return;
    const courses = appData.krsRecords['s1'] ? appData.krsRecords['s1'][0].courses : [];
    list.innerHTML = courses.map(c => `
      <label style="display:flex; align-items:center; gap:10px; padding:10px; background:#fafafa; border:1px solid var(--clr-border); margin-bottom:8px; border-radius:8px; cursor:pointer;">
        <input type="checkbox" checked style="accent-color: var(--clr-maroon); transform: scale(1.2);">
        <span style="flex:1;"><strong>${c.nama}</strong> (${c.sks} SKS)</span>
        <span style="color:#888; font-size: 0.85rem;">Kelas ${c.kelas}</span>
      </label>
    `).join('');
  }

  function renderAdminKHSPanel(student) {
    const semSelect = $('#hub-khs-semester');
    const tbody = $('#hub-khs-tbody');
    if(!semSelect || !tbody) return;

    semSelect.innerHTML = `<option value="4">Semester 4</option>`;
    
    const records = appData.khsRecords['s1'] ? appData.khsRecords['s1'][0].courses : [];
    tbody.innerHTML = records.map(c => `
      <tr>
        <td><strong>${c.nama}</strong><br><span style="font-size:0.7rem;color:#888;">${c.kode}</span></td>
        <td>${c.sks}</td>
        <td>
          <select class="grade-select" data-sks="${c.sks}">
            ${Object.keys(gradePoints).map(g => `<option value="${g}" ${g === c.nilai ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </td>
        <td class="grade-bobot">${c.bobot.toFixed(2)}</td>
      </tr>
    `).join('');

    // Bind grade change recalculation
    tbody.querySelectorAll('.grade-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const val = e.target.value;
        const pts = gradePoints[val];
        const tdBobot = e.target.closest('tr').querySelector('.grade-bobot');
        tdBobot.textContent = pts.toFixed(2);
      });
    });
  }

  function initAdminNotifikasi() {
    const list = $('#admin-notif-list');
    if (!list) return;

    list.innerHTML = appData.adminNotifications.map(n => {
      const color = n.type === 'ukt' ? 'var(--clr-amber)' : (n.type === 'register' ? 'var(--clr-green)' : 'var(--clr-blue)');
      return `
        <div class="notif-item" style="display:flex; gap:14px; padding:16px; border-bottom:1px solid var(--clr-border);">
          <div class="notif-icon" style="background: ${color}; color:#fff; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </div>
          <div class="notif-content" style="flex:1;">
            <h4 class="notif-title" style="margin:0 0 4px; font-size:0.95rem; font-weight:700;">${n.title}</h4>
            <p class="notif-desc" style="margin:0 0 6px; font-size:0.85rem; color:var(--clr-text-muted);">${n.desc}</p>
            <span class="notif-time" style="font-size:0.75rem; color:#aaa; font-weight:600;">${n.time}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ========== DYNAMIC DATA LOADERS (FR-06, FR-07, FR-08, FR-09, FR-12) ========== */

  /**
   * Loads dashboard data from the backend after login (FR-06).
   * Updates the greeting, profile banner, KPI cards, and profile view.
   */
  async function loadDashboardData() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`dashboard.php?npm=${state.npmMahasiswa}&role=${state.activeRole || 'orangtua'}`);
    if (!res.success || !res.student) return;

    const s = res.student;

    // Update sidebar profile with real name from DB
    if (state.activeRole === 'orangtua' && res.parent) {
      orangtuaProfile.name = res.parent.nama_orang_tua;
      const parentParts = res.parent.nama_orang_tua.split(' ');
      orangtuaProfile.initials = parentParts.filter(p => p.length > 0).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('');
      syncSidebarForRole('orangtua');
    }

    // Update greeting
    const greetingEl = $('.dash-greeting strong');
    if (greetingEl && res.parent) greetingEl.textContent = res.parent.nama_orang_tua;

    // Update sub text
    const subEl = $('.dash-sub');
    if (subEl) subEl.textContent = `(Orang tua dari ${s.nama})`;

    // Update profile banner
    const avatarInitials = $('.dash-avatar .avatar-initials');
    if (avatarInitials) avatarInitials.textContent = s.initials;
    const studentName = $('.dash-student-name');
    if (studentName) studentName.textContent = s.nama;
    const studentDetail = $('.dash-student-detail');
    if (studentDetail) studentDetail.textContent = `${s.prodi}`;
    const metaChips = $$('.meta-chip');
    if (metaChips[0]) metaChips[0].textContent = `Semester ${s.semester}`;
    if (metaChips[1]) metaChips[1].textContent = `NPM: ${s.npm}`;

    // Update KPI cards
    const kpiValues = $$('.kpi-value');
    if (kpiValues[0]) kpiValues[0].textContent = s.ipk;
    if (kpiValues[1]) kpiValues[1].textContent = s.status || 'Aktif';
    if (kpiValues[2]) kpiValues[2].textContent = s.total_sks;

    // Update sidebar profile
    const sidebarInit = $('.sidebar-avatar .avatar-initials');
    if (sidebarInit && state.activeRole === 'orangtua') sidebarInit.textContent = orangtuaProfile.initials;

    // Update profil view
    const profilName = $('.profil-name');
    const profilMajor = $('.profil-major');
    const profilAvatarInit = $('#profil-avatar-init');
    if (profilName) profilName.textContent = s.nama;
    if (profilMajor) profilMajor.textContent = `${s.prodi} — Semester ${s.semester}`;
    if (profilAvatarInit) profilAvatarInit.textContent = s.initials;

    // Update profil bio fields
    const profilNpm = $('#profil-npm');
    const profilFakultas = $('#profil-fakultas');
    const profilStatus = $('#profil-status');
    const profilAngkatan = $('#profil-angkatan');
    const profilDpa = $('#profil-dpa');
    if (profilNpm) profilNpm.textContent = s.npm;
    if (profilFakultas) profilFakultas.textContent = s.fakultas || '-';
    if (profilStatus) profilStatus.textContent = s.status || 'Aktif';
    if (profilAngkatan) profilAngkatan.textContent = s.npm ? '20' + s.npm.substring(0, 2) : '-';
    if (profilDpa) profilDpa.textContent = s.dosen_pa || '-';

    // Update student name cards in all sub-views
    const studentNameUpper = s.nama.toUpperCase();
    const studentMeta = `<span>NPM: ${s.npm}</span><span>Semester ${s.semester}</span>`;

    const absensiName = $('#absensi-student-name');
    const absensiMeta = $('#absensi-student-meta');
    if (absensiName) absensiName.textContent = studentNameUpper;
    if (absensiMeta) absensiMeta.innerHTML = `<span>NPM: ${s.npm}</span><span>Semester ${s.semester}</span><span>TA ${new Date().getFullYear()}/${new Date().getFullYear()+1}</span>`;

    const khsName = $('#khs-student-name');
    const khsMeta = $('#khs-student-meta');
    if (khsName) khsName.textContent = studentNameUpper;
    if (khsMeta) khsMeta.innerHTML = studentMeta;

    const krsName = $('#krs-student-name');
    const krsMeta = $('#krs-student-meta');
    if (krsName) krsName.textContent = studentNameUpper;
    if (krsMeta) krsMeta.innerHTML = studentMeta;

    const uktName = $('#ukt-student-name');
    const uktMeta = $('#ukt-student-meta');
    if (uktName) uktName.textContent = studentNameUpper;
    if (uktMeta) uktMeta.innerHTML = studentMeta;

    // Load ALL dynamic data views from DB
    loadAbsensiFromDB();
    loadUKTFromDB();
    loadKHSFromDB();
    loadKRSFromDB();
    loadNotificationBadge();
  }

  /**
   * Loads attendance data from /api/absensi.php (FR-07).
   */
  async function loadAbsensiFromDB() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`absensi.php?npm=${state.npmMahasiswa}`);
    if (!res.success || !res.data) return;
    // Re-render absensi summary with DB data
    initAbsensi(res.data);
  }

  /**
   * Loads UKT data from /api/ukt.php (FR-11).
   */
  async function loadUKTFromDB() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`ukt.php?npm=${state.npmMahasiswa}`);
    if (!res.success || !res.data) return;

    // Transform API data to match the format expected by initUKT
    const apiUktData = res.data.map(item => ({
      jenis: item.jenis_pembayaran,
      tahunAjaran: item.tahun_ajaran,
      batasPembayaran: item.batas_pembayaran,
      diskon: item.diskon,
      tagihan: item.tagihan,
      total: item.total_pembayaran,
      status: item.is_lunas ? 'Lunas' : 'Pending'
    }));

    // Update the global uktData and re-render
    uktData.length = 0;
    apiUktData.forEach(d => uktData.push(d));
    initUKT();
  }

  /**
   * Loads KHS data from /api/khs.php (FR-09).
   */
  async function loadKHSFromDB() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`khs.php?npm=${state.npmMahasiswa}`);
    if (!res.success || !res.data) return;

    // Update the profile view KPI with real IPK
    const kpiValues = $$('.kpi-value');
    if (kpiValues[0]) kpiValues[0].textContent = res.ipk || '0.00';
    if (kpiValues[2]) kpiValues[2].textContent = res.total_sks || 0;

    // Build KHS table in #khs-content-body (the KHS view)
    const khsBody = $('#khs-content-body');
    if (khsBody && res.data.length > 0) {
      let html = '';
      res.data.forEach(sem => {
        html += `<div class="khs-semester-block" style="margin-bottom:20px;">`;
        html += `<h4 style="margin-bottom:10px; color:var(--clr-maroon);">Semester ${sem.semester} — ${sem.tahun_ajaran || ''} (IPS: ${sem.ips})</h4>`;
        html += `<table class="data-table"><thead><tr><th>No</th><th>Kode</th><th>Mata Kuliah</th><th>SKS</th><th>Nilai</th><th>Bobot</th></tr></thead><tbody>`;
        sem.courses.forEach((c, i) => {
          html += `<tr><td>${i+1}</td><td>${c.kode}</td><td><strong>${c.nama}</strong></td><td>${c.sks}</td><td>${c.nilai}</td><td>${c.bobot.toFixed(2)}</td></tr>`;
        });
        html += `</tbody></table></div>`;
      });
      html += `<div style="text-align:center; padding:12px; background:var(--clr-surface); border-radius:12px; margin-top:12px;"><strong>IPK Kumulatif: ${res.ipk}</strong> | Total SKS: ${res.total_sks}</div>`;
      khsBody.innerHTML = html;
    }
  }

  /**
   * Loads KRS data from /api/krs.php (FR-08).
   */
  async function loadKRSFromDB() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`krs.php?npm=${state.npmMahasiswa}`);
    if (!res.success || !res.data) return;

    // Build KRS table in #krs-content-body
    const krsBody = $('#krs-content-body');
    if (krsBody && res.data.length > 0) {
      let html = '';
      res.data.forEach(sem => {
        const totalSks = sem.courses.reduce((sum, c) => sum + c.sks, 0);
        html += `<div class="krs-semester-block" style="margin-bottom:20px;">`;
        html += `<h4 style="margin-bottom:10px; color:var(--clr-maroon);">Semester ${sem.semester} — ${sem.tahun_ajaran || ''} (${totalSks} SKS)</h4>`;
        html += `<table class="data-table"><thead><tr><th>No</th><th>Kode</th><th>Mata Kuliah</th><th>SKS</th><th>Kelas</th><th>Hari</th><th>Jam</th><th>Dosen</th></tr></thead><tbody>`;
        sem.courses.forEach((c, i) => {
          html += `<tr><td>${i+1}</td><td>${c.kode}</td><td><strong>${c.nama}</strong></td><td>${c.sks}</td><td>${c.kelas}</td><td>${c.hari || '-'}</td><td>${c.jam || '-'}</td><td>${c.dosen_pengampu || '-'}</td></tr>`;
        });
        html += `</tbody></table></div>`;
      });
      krsBody.innerHTML = html;
    }
  }

  /**
   * Loads notification badge count from /api/notifications.php (FR-09, FR-12).
   * Updates the badge number on the dashboard bell icon.
   */
  async function loadNotificationBadge() {
    if (!state.npmMahasiswa) return;
    const res = await apiCall(`notifications.php?npm=${state.npmMahasiswa}`);
    if (!res.success) return;

    // Update the notification badge count
    const badge = $('.notif-badge');
    if (badge) {
      badge.textContent = res.badge_count || 0;
      badge.style.display = res.badge_count > 0 ? '' : 'none';
    }

    // Update the notification list view
    const notifList = $('.notif-list');
    if (notifList && res.notifications && res.notifications.length > 0) {
      notifList.innerHTML = res.notifications.map(n => {
        const iconColorClass = n.icon === 'red' ? 'notif-icon--red' :
                               n.icon === 'amber' ? 'notif-icon--amber' : 'notif-icon--green';
        return `
          <button class="notif-card" data-navigate="${n.navigate}">
            <div class="notif-icon-wrap ${iconColorClass}">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <div class="notif-body">
              <p class="notif-title">${n.title}</p>
              <p class="notif-desc">${n.desc}</p>
            </div>
            <span class="notif-time">${n.time}</span>
          </button>
        `;
      }).join('');
    }
  }

  async function initAdminDashboard() {
    if (state.activeRole !== 'admin') return;
    const res = await apiCall('admin/dashboard.php');
    if (!res.success) return;

    const mhsCount = $('#admin-stat-mhs');
    const ortuCount = $('#admin-stat-ortu');
    const dosenCount = $('#admin-stat-dosen');
    
    if (mhsCount) mhsCount.textContent = res.data.total_mahasiswa || 0;
    if (ortuCount) ortuCount.textContent = res.data.total_orangtua || 0;
    if (dosenCount) dosenCount.textContent = res.data.total_dosen || 0;
  }

  async function initAdminDataOrangTua() {
    const res = await apiCall('admin/orangtua.php');
    if (!res.success) return;
    const container = $('#list-data-ortu');
    const preview = $('#admin-preview-ortu');
    
    let html = '';
    res.data.forEach(ot => {
      html += `
        <div class="admin-roster-item">
            <div class="admin-roster-avatar"><span class="avatar-initials">${ot.nama.charAt(0).toUpperCase()}</span></div>
            <div class="admin-roster-info">
                <p class="admin-roster-name">${ot.nama}</p>
                <p class="admin-roster-sub">Anak: ${ot.nama_anak || '-'} | NPM: ${ot.npm_mahasiswa || '-'}</p>
            </div>
        </div>`;
    });
    
    if (container) container.innerHTML = html || '<p style="padding: 16px; text-align: center; color: #888;">Belum ada data orang tua</p>';
    if (preview) preview.innerHTML = html || '<p style="padding: 16px; text-align: center; color: #888;">Belum ada data orang tua</p>';
  }

  async function initAdminDataDosen() {
    const res = await apiCall('admin/dosen.php');
    if (!res.success) return;
    const container = $('#list-data-dosen');
    const preview = $('#admin-preview-dosen');
    
    let html = '';
    res.data.forEach(d => {
      html += `
        <div class="admin-roster-item">
            <div class="admin-roster-avatar"><span class="avatar-initials">${d.nama_lengkap.charAt(0).toUpperCase()}</span></div>
            <div class="admin-roster-info">
                <p class="admin-roster-name">${d.nama_lengkap}</p>
                <p class="admin-roster-sub">NIDN: ${d.nidn} | ${d.jabatan}</p>
            </div>
        </div>`;
    });

    if (container) container.innerHTML = html || '<p style="padding: 16px; text-align: center; color: #888;">Belum ada data dosen</p>';
    if (preview) preview.innerHTML = html || '<p style="padding: 16px; text-align: center; color: #888;">Belum ada data dosen</p>';
  }

  async function initAdminMahasiswaList() {
    const res = await apiCall('admin/mahasiswa.php');
    if (!res.success) return;
    const container = $('#list-admin-mhs');
    
    let html = '';
    res.data.forEach(m => {
      html += `
        <div class="admin-roster-item" style="cursor: pointer;" onclick="alert('Fitur kelola data detail mahasiswa sedang dalam pengembangan.')">
            <div class="admin-roster-avatar"><span class="avatar-initials">${m.nama.charAt(0).toUpperCase()}</span></div>
            <div class="admin-roster-info">
                <p class="admin-roster-name">${m.nama}</p>
                <p class="admin-roster-sub">NPM: ${m.npm} | ${m.prodi || '-'}</p>
            </div>
            <button class="btn-primary-custom" style="padding: 6px 12px; font-size: 0.8rem; border-radius: 8px; border: none; background: var(--clr-maroon); color: white;">Kelola</button>
        </div>`;
    });

    if (container) container.innerHTML = html || '<p style="padding: 16px; text-align: center; color: #888;">Belum ada data mahasiswa</p>';
  }

  function initAdminStudentHub() {}
  function initAdminNotifikasi() {}

  function initAdminTambahMahasiswa() {
    const form = $('#form-tambah-mhs');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Menyimpan...';

      const formData = {
        npm: $('#tm-npm').value.trim(),
        nama: $('#tm-nama').value.trim(),
        tanggal_lahir: $('#tm-tgl-lahir').value,
        jenis_kelamin: $('#tm-jk').value,
        agama: $('#tm-agama').value,
        asal_slta: $('#tm-slta').value.trim(),
        tanggal_terdaftar: $('#tm-tgl-terdaftar').value,
        dosen_pa_id: $('#tm-dpa').value,
        prodi: $('#tm-prodi').value,
        fakultas: $('#tm-fakultas').value
      };

      try {
        const res = await apiCall('admin/mahasiswa.php', 'POST', formData);
        if (res.success) {
          alert('Mahasiswa berhasil ditambahkan!');
          form.reset();
        } else {
          alert(res.message || 'Gagal menambahkan mahasiswa.');
        }
      } catch (err) {
        console.error(err);
        alert('Terjadi kesalahan pada server.');
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }

  /* ---------- INIT ---------- */
  function init() {
    initSplash();
    bindNavigation();
    initLoginForm();
    initPasswordToggles();
    initRegistration();
    initForgotPassword();
    initOtp();
    initDosenRoster();
    initDosenSearch();
    initChatDPA();
    initAbsensi();
    initUKT();
    
    // Admin inits
    initAdminDashboard();
    initAdminTambahMahasiswa();
    initAdminDataOrangTua();
    initAdminDataDosen();
    initAdminMahasiswaList();
    initAdminStudentHub();
    initAdminNotifikasi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
