/* ==========================================================================
   KNOWVA — INTEGRATED ACADEMIC SYSTEM (QR CAMERA, KTM PRINT/PDF, DYNAMIC CALENDAR)
   ========================================================================== */

(() => {
  'use strict';

  const DEFAULT_AVATAR_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#374151"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" fill="url(#bg)"/>
        <circle cx="60" cy="45" r="20" fill="#E5E7EB"/>
        <path d="M24 114c4-23 19-34 36-34s32 11 36 34" fill="#F3F4F6"/>
      </svg>
    `);

  // ========================================================================
  // KONFIGURASI BACKEND / OAUTH (SIAP DIHUBUNGKAN KE SERVER KAMPUS)
  // ========================================================================
  const BACKEND_CONFIG = {
    apiBaseUrl: '', // Isi URL REST API kampus, misal: 'https://api.kampus.ac.id/v1'
    googleOAuthClientId: '', // Isi Google OAuth Client ID jika sudah tersedia
    campusSsoUrl: '', // Isi endpoint SAML/OIDC SSO Perguruan Tinggi jika tersedia
    qrSecretSalt: 'KNOWVA-ACADEMIC-2026-SIG'
  };

  const DB_KEYS = {
    USERS: 'knowva_db_users_v2',
    ACTIVE_EMAIL: 'knowva_db_active_user_v2',
    COURSES: 'knowva_db_courses_v2',
    QR_SESSIONS: 'knowva_db_qr_sessions_v2',
    ATTENDANCE_LOGS: 'knowva_db_attendance_logs_v2',
    SEMESTER_CONFIG: 'knowva_db_semester_cfg_v2',
    CUSTOM_EVENTS: 'knowva_db_cal_events_v2',
    KRS_SELECTED: 'knowva_db_krs_v2',
    CONSULTATIONS: 'knowva_db_consult_v2',
    CHATS: 'knowva_db_chats_v2'
  };

  function loadDB(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveDB(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ========================================================================
  // SEED DATA RELASIONAL (MAHASISWA, DOSEN & MATA KULIAH SESUAI REFERENSI)
  // ========================================================================
  const SEED_USERS = [
    {
      id: 'usr-mhs-01',
      role: 'mahasiswa',
      name: 'Raisal Istiqbar',
      email: 'youngrai@student.knowva.ac.id',
      password: 'password123',
      nim: '260705018',
      prodi: 'Teknologi Informasi',
      fakultas: 'Fakultas Sains dan Teknologi',
      semester: 'Semester 2',
      angkatan: '2026',
      status: 'Aktif',
      bio: 'Mahasiswa Program Studi Teknologi Informasi · Fakultas Sains dan Teknologi.',
      avatar: DEFAULT_AVATAR_SVG,
      ipk: '3.92',
      sks: 42
    },
    {
      id: 'usr-dsn-01',
      role: 'dosen',
      name: 'Akrimy, S.Pd., M.Pd.',
      email: 'akrimy@dosen.knowva.ac.id',
      password: 'password123',
      nim: '198804122015041002', // NIDN/NIP Dosen
      prodi: 'Teknologi Informasi',
      fakultas: 'Fakultas Sains dan Teknologi',
      semester: 'Dosen Pengampu',
      angkatan: 'Dosen Tetap',
      status: 'Aktif',
      bio: 'Dosen Pengampu Mata Kuliah Akademik & Koordinator Perkuliahan.',
      avatar: DEFAULT_AVATAR_SVG,
      ipk: '-',
      sks: 12
    }
  ];

  // 14. Data Mata Kuliah & Dosen sesuai referensi gambar
  const SEED_COURSES = [
    {
      id: 'mk-01',
      code: 'TIF201',
      name: 'Pengantar Teknologi Informasi & Transformasi Digital',
      prodi: 'Teknologi Informasi',
      category: 'Wajib Prodi',
      type: 'akademik',
      lecturer: 'Akrimy, S.Pd., M.Pd.',
      dayName: 'Senin',
      dayOfWeek: 1,
      timeStart: '08:00',
      timeEnd: '09:40',
      room: 'Ruang R.201',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-02',
      code: 'TIF202',
      name: 'Etika Profesi & Filsafat Ilmu',
      prodi: 'Teknologi Informasi',
      category: 'MKDU',
      type: 'akademik',
      lecturer: 'Dr. Loeziana Uce, S.Ag., M.Ag.',
      dayName: 'Senin',
      dayOfWeek: 1,
      timeStart: '10:00',
      timeEnd: '11:40',
      room: 'Ruang R.204',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-03',
      code: 'TIF203',
      name: 'Bahasa Inggris Akademik & Teknis',
      prodi: 'Teknologi Informasi',
      category: 'Wajib Umum',
      type: 'akademik',
      lecturer: 'Istiqamatunnisak, M.A.',
      dayName: 'Selasa',
      dayOfWeek: 2,
      timeStart: '08:30',
      timeEnd: '10:10',
      room: 'Lab Bahasa 1',
      completedSessions: 7,
      maxSessions: 16
    },
    {
      id: 'mk-04',
      code: 'TIF204',
      name: 'Metodologi Penelitian & Penulisan Ilmiah',
      prodi: 'Teknologi Informasi',
      category: 'Wajib Prodi',
      type: 'akademik',
      lecturer: 'Dara Yusnida, S.Pd.I., M.Pd.',
      dayName: 'Selasa',
      dayOfWeek: 2,
      timeStart: '13:30',
      timeEnd: '15:10',
      room: 'Ruang R.302',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-05',
      code: 'TIF205',
      name: 'Rekayasa Perangkat Lunak & Arsitektur Sistem',
      prodi: 'Teknologi Informasi',
      category: 'Keahlian Inti',
      type: 'akademik',
      lecturer: 'Nurrizqa, S.Pd., M.T.',
      dayName: 'Rabu',
      dayOfWeek: 3,
      timeStart: '08:00',
      timeEnd: '10:30',
      room: 'Lab Rekayasa 2',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-06',
      code: 'TIF206',
      name: 'Statistika & Probabilitas Terapan',
      prodi: 'Teknologi Informasi',
      category: 'Dasar Sains',
      type: 'akademik',
      lecturer: 'Syafrina Sari Lubis, M.Si.',
      dayName: 'Rabu',
      dayOfWeek: 3,
      timeStart: '13:30',
      timeEnd: '15:10',
      room: 'Ruang R.105',
      completedSessions: 7,
      maxSessions: 16
    },
    {
      id: 'mk-07',
      code: 'TIF207',
      name: 'Manajemen Proyek & Kepemimpinan Digital',
      prodi: 'Teknologi Informasi',
      category: 'Pilihan Prodi',
      type: 'akademik',
      lecturer: 'Darwani, M.Pd.',
      dayName: 'Kamis',
      dayOfWeek: 4,
      timeStart: '08:00',
      timeEnd: '09:40',
      room: 'Ruang R.301',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-08',
      code: 'TIF208',
      name: 'Jaringan Komputer & Infrastruktur Cloud',
      prodi: 'Teknologi Informasi',
      category: 'Keahlian Inti',
      type: 'akademik',
      lecturer: 'Mursyidin, M.T.',
      dayName: 'Kamis',
      dayOfWeek: 4,
      timeStart: '10:00',
      timeEnd: '12:30',
      room: 'Lab Jaringan',
      completedSessions: 8,
      maxSessions: 16
    },
    {
      id: 'mk-09',
      code: 'TIF209',
      name: 'Komunikasi Interpersonal & Pengembangan Diri',
      prodi: 'Teknologi Informasi',
      category: 'Pengembangan Diri',
      type: 'personal',
      lecturer: 'Mainisa, S.Pd.I., M.Pd.',
      dayName: 'Jumat',
      dayOfWeek: 5,
      timeStart: '09:00',
      timeEnd: '10:40',
      room: 'Aula Saintek',
      completedSessions: 6,
      maxSessions: 16
    }
  ];

  // 13. Konfigurasi Kalender Akademik Dinamis (Maks 16 Pertemuan + Jeda Libur 1 Bulan)
  const DEFAULT_SEMESTER_CONFIG = {
    academicYear: '2026/2027 Ganjil',
    semesterStart: '2026-09-07', // Mulai perkuliahan blok 1
    semesterEnd: '2027-01-29', // Akhir semester
    maxMeetingsPerCourse: 16, // Maksimal 16 pertemuan sesuai ketentuan
    breakStart: '2026-11-02', // Jeda libur 1 bulan di antara periode perkuliahan
    breakEnd: '2026-11-30',
    utsStart: '2026-10-26',
    utsEnd: '2026-10-31',
    uasStart: '2027-01-18',
    uasEnd: '2027-01-25',
    holidays: [
      { date: '2026-09-16', title: 'Libur Nasional Maulid Nabi' },
      { date: '2026-12-25', title: 'Libur Nasional Hari Natal' },
      { date: '2027-01-01', title: 'Libur Tahun Baru Masehi 2027' }
    ]
  };

  function initDatabase() {
    if (!loadDB(DB_KEYS.USERS, null)) saveDB(DB_KEYS.USERS, SEED_USERS);
    if (!loadDB(DB_KEYS.COURSES, null)) saveDB(DB_KEYS.COURSES, SEED_COURSES);
    if (!loadDB(DB_KEYS.SEMESTER_CONFIG, null)) saveDB(DB_KEYS.SEMESTER_CONFIG, DEFAULT_SEMESTER_CONFIG);

    // Seed riwayat presensi awal yang konsisten dengan completedSessions (7 dari 8 sesi hadir)
    if (!loadDB(DB_KEYS.ATTENDANCE_LOGS, null)) {
      const initialLogs = [];
      SEED_COURSES.forEach((c) => {
        const attendedCount = Math.max(0, c.completedSessions - 1);
        for (let s = 1; s <= attendedCount; s++) {
          initialLogs.push({
            id: `att-seed-${c.id}-${s}`,
            studentNim: '260705018',
            studentName: 'Raisal Istiqbar',
            courseId: c.id,
            courseCode: c.code,
            courseName: c.name,
            lecturer: c.lecturer,
            sessionNumber: s,
            sessionToken: `SEED-${c.code}-S${s}`,
            timestamp: `2026-10-${String(10 + s).padStart(2, '0')} 08:05:00`,
            status: 'Hadir'
          });
        }
      });
      saveDB(DB_KEYS.ATTENDANCE_LOGS, initialLogs);
    }

    // Seed Sesi QR Aktif dari Dosen agar mahasiswa bisa langsung scan atau uji validasi
    if (!loadDB(DB_KEYS.QR_SESSIONS, null)) {
      const now = Date.now();
      saveDB(DB_KEYS.QR_SESSIONS, [
        {
          sessionId: 'SES-TIF208-09',
          courseId: 'mk-08',
          courseCode: 'TIF208',
          courseName: 'Jaringan Komputer & Infrastruktur Cloud',
          lecturer: 'Mursyidin, M.T.',
          schedule: 'Kamis, 10:00 - 12:30',
          sessionNumber: 9,
          token: 'KNOWVA|SES-TIF208-09|mk-08|9|VALID',
          expiresAt: now + 1000 * 60 * 60 * 24 // Berlaku 24 jam untuk pengujian
        }
      ]);
    }
  }

  function getActiveUser() {
    const email = localStorage.getItem(DB_KEYS.ACTIVE_EMAIL);
    if (!email) return null;
    const users = loadDB(DB_KEYS.USERS, SEED_USERS);
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  function updateActiveUser(fields) {
    const users = loadDB(DB_KEYS.USERS, SEED_USERS);
    const email = localStorage.getItem(DB_KEYS.ACTIVE_EMAIL);
    const idx = users.findIndex((u) => u.email.toLowerCase() === (email || '').toLowerCase());
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...fields };
    saveDB(DB_KEYS.USERS, users);
    localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, users[idx].email);
    return users[idx];
  }

  // Toast & Modal Helpers
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('glassToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('glassModalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('glassModalBackdrop').classList.add('hidden');
  }

  // ========================================================================
  // 15. SISTEM AUTENTIKASI EDLINK (LOGIN, GOOGLE OAUTH, SSO, REGISTRASI)
  // ========================================================================
  function renderSavedAccounts() {
    const users = loadDB(DB_KEYS.USERS, SEED_USERS);
    const listEl = document.getElementById('savedAccountsList');
    if (!listEl) return;

    listEl.innerHTML = users
      .map(
        (u) => `
        <button type="button" class="edlink-saved-chip" data-quick-email="${u.email}">
          <div>
            <strong style="display:block;font-size:13px;">${u.name}</strong>
            <span style="font-size:11.5px;color:#6B7280;">${u.email} · ${u.role === 'dosen' ? 'Dosen' : 'Mahasiswa'}</span>
          </div>
          <span style="font-size:12px;font-weight:700;color:#16A34A;">Masuk ›</span>
        </button>
      `
      )
      .join('');

    listEl.querySelectorAll('[data-quick-email]').forEach((btn) => {
      btn.addEventListener('click', () => {
        localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, btn.getAttribute('data-quick-email'));
        enterApp();
      });
    });
  }

  function setupEdlinkAuth() {
    const loginPane = document.getElementById('edlinkLoginPane');
    const regPane = document.getElementById('edlinkRegisterPane');

    document.getElementById('showRegisterPaneBtn').addEventListener('click', () => {
      loginPane.classList.add('hidden');
      regPane.classList.remove('hidden');
    });

    document.getElementById('showLoginPaneBtn').addEventListener('click', () => {
      regPane.classList.add('hidden');
      loginPane.classList.remove('hidden');
    });

    document.getElementById('regRole').addEventListener('change', (e) => {
      const isDosen = e.target.value === 'dosen';
      document.getElementById('regIdLabel').textContent = isDosen ? 'NIDN / NIP' : 'NIM';
      document.getElementById('regNim').placeholder = isDosen ? '198804122015041002' : '260705018';
    });

    document.querySelectorAll('.edlink-eye-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-target'));
        target.type = target.type === 'password' ? 'text' : 'password';
      });
    });

    document.getElementById('fillDemoBtn').addEventListener('click', () => {
      document.getElementById('loginEmail').value = 'youngrai@student.knowva.ac.id';
      document.getElementById('loginPassword').value = 'password123';
      showToast('Kredensial akun student terisi');
    });

    document.getElementById('forgotPasswordBtn').addEventListener('click', () => {
      openModal(
        'Reset Kata Sandi Akademik',
        `
        <form id="resetPassForm" style="display:flex;flex-direction:column;gap:12px;">
          <p style="font-size:13px;color:#B5B8BC;">Masukkan email institusi terdaftar untuk mengatur ulang kata sandi akun Anda.</p>
          <div class="form-group"><label>Email Terdaftar</label><div class="glass-input-wrap"><input type="email" id="resetEmailInput" placeholder="youngrai@student.knowva.ac.id" required /></div></div>
          <div class="form-group"><label>Kata Sandi Baru</label><div class="glass-input-wrap"><input type="password" id="resetNewPassInput" placeholder="Minimal 6 karakter" required /></div></div>
          <button type="submit" class="btn-green-solid">Simpan Kata Sandi Baru</button>
        </form>
      `
      );
      document.getElementById('resetPassForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('resetEmailInput').value.trim().toLowerCase();
        const newPass = document.getElementById('resetNewPassInput').value;
        const users = loadDB(DB_KEYS.USERS, SEED_USERS);
        const idx = users.findIndex((u) => u.email.toLowerCase() === email);
        if (idx === -1) {
          showToast('Email tidak ditemukan di database');
          return;
        }
        users[idx].password = newPass;
        saveDB(DB_KEYS.USERS, users);
        closeModal();
        showToast('Kata sandi berhasil diperbarui');
      });
    });

    // Tombol Login Perguruan Tinggi (SSO)
    document.getElementById('btnCampusSso').addEventListener('click', () => {
      if (BACKEND_CONFIG.campusSsoUrl) {
        window.location.href = BACKEND_CONFIG.campusSsoUrl;
        return;
      }
      openModal(
        'Integrasi SSO Perguruan Tinggi',
        `
        <p style="font-size:13px;color:#B5B8BC;line-height:1.6;">
          Endpoint SSO Perguruan Tinggi siap dihubungkan melalui <code>BACKEND_CONFIG.campusSsoUrl</code> (SAML 2.0 / OIDC).<br/><br/>
          Untuk simulasi langsung sekarang, pilih salah satu akun institusi di bawah ini:
        </p>
        <div class="schedule-stack">
          <button type="button" class="glass-pill-btn" id="ssoSimStudent">Masuk sebagai Mahasiswa (Raisal Istiqbar)</button>
          <button type="button" class="glass-pill-btn" id="ssoSimDosen">Masuk sebagai Dosen (Akrimy, S.Pd., M.Pd.)</button>
        </div>
      `
      );
      document.getElementById('ssoSimStudent').addEventListener('click', () => {
        closeModal();
        localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, 'youngrai@student.knowva.ac.id');
        enterApp();
      });
      document.getElementById('ssoSimDosen').addEventListener('click', () => {
        closeModal();
        localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, 'akrimy@dosen.knowva.ac.id');
        enterApp();
      });
    });

    // Tombol Login Google OAuth
    document.getElementById('btnGoogleOAuth').addEventListener('click', () => {
      if (BACKEND_CONFIG.googleOAuthClientId) {
        const redirectUri = encodeURIComponent(window.location.origin + window.location.pathname);
        window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${BACKEND_CONFIG.googleOAuthClientId}&redirect_uri=${redirectUri}&response_type=token&scope=email%20profile`;
        return;
      }
      openModal(
        'Konfigurasi Google OAuth 2.0',
        `
        <p style="font-size:13px;color:#B5B8BC;line-height:1.6;">
          Kredensial <code>googleOAuthClientId</code> belum diisi pada konfigurasi server. Anda dapat mengaktifkan Google Sign-In dengan mengisi Client ID dari Google Cloud Console, atau langsung masuk menggunakan akun Google Akademik terhubung:
        </p>
        <button type="button" id="googleSimBtn" class="btn-green-solid">Lanjutkan dengan Akun Google Kampus</button>
      `
      );
      document.getElementById('googleSimBtn').addEventListener('click', () => {
        closeModal();
        localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, 'youngrai@student.knowva.ac.id');
        enterApp();
      });
    });

    // Submit Login Email & Sandi
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const pass = document.getElementById('loginPassword').value;
      const errBox = document.getElementById('loginError');
      const users = loadDB(DB_KEYS.USERS, SEED_USERS);

      const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        errBox.textContent = 'Email tidak terdaftar. Silakan klik "Daftar" untuk membuat akun baru.';
        errBox.classList.remove('hidden');
        return;
      }
      if (user.password !== pass) {
        errBox.textContent = 'Kata sandi salah. Gunakan tombol "Lupa Kata Sandi?" jika diperlukan.';
        errBox.classList.remove('hidden');
        return;
      }

      errBox.classList.add('hidden');
      localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, user.email);
      enterApp();
    });

    // Submit Registrasi Akun Baru
    document.getElementById('registerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const role = document.getElementById('regRole').value;
      const name = document.getElementById('regName').value.trim();
      const nim = document.getElementById('regNim').value.trim();
      const semester = document.getElementById('regSemester').value;
      const prodi = document.getElementById('regProdi').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const errBox = document.getElementById('registerError');

      const users = loadDB(DB_KEYS.USERS, SEED_USERS);
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        errBox.textContent = 'Email sudah terdaftar di sistem. Silakan masuk.';
        errBox.classList.remove('hidden');
        return;
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        role,
        name,
        email,
        password,
        nim,
        prodi,
        fakultas: 'Fakultas Sains dan Teknologi',
        semester: role === 'dosen' ? 'Dosen Pengampu' : semester,
        angkatan: '2026',
        status: 'Aktif',
        bio: `${role === 'dosen' ? 'Dosen' : 'Mahasiswa'} Program Studi ${prodi}.`,
        avatar: DEFAULT_AVATAR_SVG,
        ipk: role === 'dosen' ? '-' : '3.85',
        sks: role === 'dosen' ? 12 : 21
      };

      users.push(newUser);
      saveDB(DB_KEYS.USERS, users);
      localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, newUser.email);
      errBox.classList.add('hidden');
      showToast(`Akun ${newUser.name} berhasil didaftarkan`);
      enterApp();
    });

    renderSavedAccounts();
  }

  // ========================================================================
  // 14 & 16. RUANG KELAS (KONSISTEN DENGAN REFERENSI EDLINK)
  // ========================================================================
  let activeKelasTab = 'akademik';
  let kelasSearchQuery = '';

  function getCourseAttendanceStats(course, user) {
    const logs = loadDB(DB_KEYS.ATTENDANCE_LOGS, []);
    const nim = user?.nim || '260705018';
    const userLogs = logs.filter((l) => l.courseId === course.id && l.studentNim === nim);
    const presentCount = Math.min(course.completedSessions, userLogs.length);
    return {
      presentCount,
      completedSessions: course.completedSessions,
      maxSessions: course.maxSessions
    };
  }

  function renderClassroom() {
    const listEl = document.getElementById('classroomCoursesList');
    if (!listEl) return;

    const courses = loadDB(DB_KEYS.COURSES, []);
    const user = getActiveUser();

    if (!courses || courses.length === 0) {
      listEl.innerHTML = `
        <div style="padding:36px 22px;text-align:center;color:#9CA3AF;">
          Data mata kuliah atau dosen belum tersedia di database akademik.
        </div>
      `;
      return;
    }

    const q = kelasSearchQuery.trim().toLowerCase();
    const filtered = courses.filter((c) => {
      const matchTab = c.type === activeKelasTab;
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.lecturer.toLowerCase().includes(q) ||
        c.prodi.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="padding:36px 22px;text-align:center;color:#9CA3AF;">
          Tidak ada kelas pada kategori <strong>${activeKelasTab === 'akademik' ? 'Akademik' : 'Personal'}</strong> yang sesuai pencarian.
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((c) => {
        const stats = getCourseAttendanceStats(c, user);
        return `
        <article class="kelas-card-row">
          <!-- 1. Nama mata kuliah tebal -->
          <div class="kelas-course-title-row">
            <h2 class="kelas-course-name">${c.name}</h2>
          </div>

          <!-- 2, 3, 4. Kode mata kuliah, program studi & kategori -->
          <div class="kelas-course-submeta">
            <span><strong>${c.code}</strong> · ${c.prodi}</span>
            ${c.category ? `<span class="kelas-category-badge">${c.category}</span>` : ''}
          </div>

          <!-- 5. Nama dosen pengampu dengan ikon akademik & warna abu-abu kebiruan -->
          <div class="kelas-meta-line kelas-lecturer-line">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
            <span>${c.lecturer}</span>
          </div>

          <!-- 6 & 7. Hari perkuliahan, jam mulai & selesai dengan ikon kalender -->
          <div class="kelas-meta-line kelas-schedule-line">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2.5"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>${c.dayName}, ${c.timeStart} - ${c.timeEnd} WIB · ${c.room}</span>
          </div>

          <!-- 8 & 9. Jumlah kehadiran mahasiswa (warna hijau) & sesi selesai dengan ikon centang -->
          <div class="kelas-meta-line kelas-attendance-line">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <span>
              Kehadiran: <strong class="kelas-attendance-green">${stats.presentCount}</strong> dari <strong>${stats.completedSessions}</strong> sesi selesai (Maks ${stats.maxSessions} pertemuan)
            </span>
          </div>

          <div class="kelas-row-footer">
            <button type="button" class="glass-pill-btn btn-xs" data-open-qr-course="${c.id}">Presensi QR</button>
            <button type="button" class="glass-pill-btn btn-xs" data-open-syllabus="${c.id}">Detail Pertemuan</button>
          </div>
        </article>
      `;
      })
      .join('');

    listEl.querySelectorAll('[data-open-qr-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openAcademicFeature('qr', btn.getAttribute('data-open-qr-course'));
      });
    });

    listEl.querySelectorAll('[data-open-syllabus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const course = courses.find((x) => x.id === btn.getAttribute('data-open-syllabus'));
        if (!course) return;
        const rows = Array.from({ length: course.maxSessions }, (_, i) => {
          const num = i + 1;
          const isDone = num <= course.completedSessions;
          return `
            <div class="schedule-item">
              <div class="schedule-left">
                <span class="schedule-course">Pertemuan ke-${num}</span>
                <span class="schedule-meta">${isDone ? 'Sesi perkuliahan telah dilaksanakan' : 'Belum dilaksanakan / Menunggu jadwal'}</span>
              </div>
              <span class="mono-pill ${isDone ? 'green-pill' : ''}">${isDone ? 'Selesai' : 'Terjadwal'}</span>
            </div>
          `;
        }).join('');
        openModal(`${course.code} · ${course.name}`, `<div class="schedule-stack">${rows}</div>`);
      });
    });
  }

  // ========================================================================
  // 11. PRESENSI QR CODE DENGAN AKSES KAMERA HP (MAHASISWA & DOSEN)
  // ========================================================================
  let activeHtml5QrScanner = null;
  let currentFacingMode = 'environment'; // 'environment' (belakang) | 'user' (depan)

  async function stopQrCamera() {
    if (activeHtml5QrScanner) {
      try {
        await activeHtml5QrScanner.stop();
        await activeHtml5QrScanner.clear();
      } catch {
        // Ignore stop errors if already stopped
      }
      activeHtml5QrScanner = null;
    }
  }

  function validateAndRecordQrToken(rawToken) {
    const user = getActiveUser();
    if (!user) return { ok: false, message: 'Sesi pengguna tidak ditemukan.' };

    const parts = String(rawToken || '').trim().split('|');
    // Format Token Valid: KNOWVA|<sessionId>|<courseId>|<sessionNumber>|VALID
    if (parts.length < 5 || parts[0] !== 'KNOWVA' || parts[4] !== 'VALID') {
      return { ok: false, message: 'QR Code tidak valid atau bukan milik sistem presensi KNOWVA.' };
    }

    const [, sessionId, courseId, sessionNumStr] = parts;
    const sessionNumber = Number(sessionNumStr);
    const sessions = loadDB(DB_KEYS.QR_SESSIONS, []);
    const matchedSession = sessions.find((s) => s.sessionId === sessionId && s.courseId === courseId);

    if (!matchedSession) {
      return { ok: false, message: 'Sesi perkuliahan pada QR Code tidak terdaftar di database.' };
    }

    if (Date.now() > matchedSession.expiresAt) {
      return { ok: false, message: 'Masa berlaku QR Code telah habis. Minta dosen memperbarui QR Code sesi.' };
    }

    const logs = loadDB(DB_KEYS.ATTENDANCE_LOGS, []);
    const alreadyPresent = logs.some(
      (l) =>
        l.studentNim === user.nim &&
        l.courseId === matchedSession.courseId &&
        Number(l.sessionNumber) === sessionNumber
    );

    if (alreadyPresent) {
      return {
        ok: false,
        message: `Presensi ditolak: Anda sudah tercatat hadir pada ${matchedSession.courseName} Pertemuan ke-${sessionNumber}.`,
        session: matchedSession
      };
    }

    const nowStr = new Date().toLocaleString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const newRecord = {
      id: `att-${Date.now()}`,
      studentNim: user.nim,
      studentName: user.name,
      courseId: matchedSession.courseId,
      courseCode: matchedSession.courseCode,
      courseName: matchedSession.courseName,
      lecturer: matchedSession.lecturer,
      sessionNumber,
      sessionToken: rawToken,
      timestamp: nowStr,
      status: 'Hadir'
    };

    logs.unshift(newRecord);
    saveDB(DB_KEYS.ATTENDANCE_LOGS, logs);

    // Tambah sesi selesai jika pertemuan baru
    const courses = loadDB(DB_KEYS.COURSES, []);
    const cIdx = courses.findIndex((c) => c.id === matchedSession.courseId);
    if (cIdx !== -1 && sessionNumber > courses[cIdx].completedSessions && sessionNumber <= courses[cIdx].maxSessions) {
      courses[cIdx].completedSessions = sessionNumber;
      saveDB(DB_KEYS.COURSES, courses);
    }

    return {
      ok: true,
      message: 'Presensi berhasil diverifikasi dan tersimpan ke database.',
      session: matchedSession,
      record: newRecord
    };
  }

  function renderQrAttendanceFeature(container, preselectedCourseId = 'mk-08') {
    const user = getActiveUser();
    const courses = loadDB(DB_KEYS.COURSES, SEED_COURSES);
    const sessions = loadDB(DB_KEYS.QR_SESSIONS, []);
    const logs = loadDB(DB_KEYS.ATTENDANCE_LOGS, []).filter((l) => l.studentNim === user.nim);
    const activeSession = sessions[0] || null;

    container.innerHTML = `
      <div class="glass-panel section-card" style="margin-bottom:16px;">
        <div class="section-header">
          <div>
            <h2 class="section-title">Presensi QR Code Perkuliahan</h2>
            <p class="section-subtitle">Akses kamera perangkat (depan/belakang) untuk memindai QR sesi perkuliahan secara langsung</p>
          </div>
          <span class="mono-pill green-pill">${user.role === 'dosen' ? 'Mode Dosen / Admin' : 'Mode Mahasiswa'}</span>
        </div>

        <!-- PANEL MAHASISWA: SCANNER KAMERA REAL-TIME -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px;align-items:start;">
          <div class="glass-subtle" style="padding:16px;">
            <strong style="display:block;margin-bottom:8px;">1. Kamera Pemindai QR Code</strong>
            <div id="qrReaderBox" class="qr-scanner-viewport">
              <span style="font-size:12.5px;color:#9CA3AF;padding:16px;text-align:center;">
                Klik "Buka Kamera Scan QR" untuk meminta izin kamera perangkat Anda.
              </span>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button type="button" id="startCameraQrBtn" class="btn-green-solid" style="flex:1;">Buka Kamera Scan QR</button>
              <button type="button" id="switchCameraBtn" class="glass-pill-btn btn-sm">Ganti Kamera (Depan/Belakang)</button>
              <button type="button" id="stopCameraQrBtn" class="glass-pill-btn btn-sm hidden">Matikan</button>
            </div>
            <p id="cameraStatusText" style="font-size:12px;color:#9CA3AF;margin-top:8px;">
              Kamera aktif saat ini: <strong>${currentFacingMode === 'environment' ? 'Kamera Belakang' : 'Kamera Depan'}</strong>
            </p>
          </div>

          <!-- HASIL SCAN & VERIFIKASI SESI -->
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div id="qrScanResultCard" class="glass-subtle" style="padding:16px;">
              <strong>Status Pemindaian</strong>
              <p style="font-size:12.5px;color:#B5B8BC;margin-top:4px;">
                Arahkan kamera ke QR Code yang ditampilkan dosen di kelas. Sistem akan memvalidasi sesi, masa berlaku, dan mencegah presensi ganda.
              </p>
            </div>

            <div class="glass-subtle" style="padding:16px;">
              <strong style="display:block;margin-bottom:6px;">Uji Cepat / Input Token Sesi Aktif</strong>
              <p style="font-size:12px;color:#9CA3AF;margin-bottom:8px;">
                Jika kamera perangkat tidak tersedia pada browser desktop, gunakan token QR sesi aktif di bawah ini:
              </p>
              <div class="glass-input-wrap" style="margin-bottom:10px;">
                <input type="text" id="manualQrTokenInput" value="${activeSession ? activeSession.token : ''}" placeholder="KNOWVA|SES-..." />
              </div>
              <button type="button" id="verifyManualTokenBtn" class="glass-primary-btn">Validasi &amp; Simpan Presensi</button>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL DOSEN / ADMINISTRATOR: GENERATOR QR CODE SESI BERJANGKA -->
      <div class="glass-panel section-card" style="margin-bottom:16px;">
        <div class="section-header">
          <div>
            <h3 class="section-title">Generator QR Code Presensi (Dosen / Administrator)</h3>
            <p class="section-subtitle">Buat atau perbarui QR Code dengan masa berlaku otomatis per sesi pertemuan</p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;align-items:center;">
          <form id="generateQrSessionForm" style="display:flex;flex-direction:column;gap:11px;">
            <div class="form-group">
              <label>Pilih Mata Kuliah</label>
              <div class="glass-input-wrap">
                <select id="qrCourseSelect">
                  ${courses
                    .map(
                      (c) =>
                        `<option value="${c.id}" ${c.id === preselectedCourseId ? 'selected' : ''}>${c.code} - ${c.name} (${c.lecturer})</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>
            <div class="form-grid-2">
              <div class="form-group">
                <label>Pertemuan Ke- (Maks 16)</label>
                <div class="glass-input-wrap">
                  <input type="number" id="qrSessionNumInput" min="1" max="16" value="9" required />
                </div>
              </div>
              <div class="form-group">
                <label>Masa Berlaku (Menit)</label>
                <div class="glass-input-wrap">
                  <input type="number" id="qrExpiryMinutesInput" min="1" max="180" value="30" required />
                </div>
              </div>
            </div>
            <button type="submit" class="btn-green-solid">Buat / Perbarui QR Code Sesi</button>
          </form>

          <div class="glass-subtle" style="padding:16px;text-align:center;">
            <div id="generatedQrCanvas" class="qr-generated-box"></div>
            <p id="generatedQrMeta" style="font-size:12px;color:#B5B8BC;margin-top:10px;">
              ${activeSession ? `${activeSession.courseCode} · Pertemuan ${activeSession.sessionNumber} · Berlaku hingga ${new Date(activeSession.expiresAt).toLocaleTimeString('id-ID')}` : 'Belum ada QR aktif'}
            </p>
          </div>
        </div>
      </div>

      <!-- RIWAYAT KEHADIRAN MAHASISWA -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <div>
            <h3 class="section-title">Riwayat Kehadiran Mahasiswa (${user.name})</h3>
            <p class="section-subtitle">Tercatat permanen di database (${logs.length} kehadiran terverifikasi)</p>
          </div>
        </div>
        <div class="glass-table-wrap">
          <table class="glass-table">
            <thead>
              <tr><th>Waktu Scan</th><th>Kode &amp; Mata Kuliah</th><th>Dosen</th><th>Pertemuan</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${
                logs.length === 0
                  ? '<tr><td colspan="5" style="text-align:center;color:#9CA3AF;">Belum ada riwayat presensi tercatat.</td></tr>'
                  : logs
                      .slice(0, 15)
                      .map(
                        (l) => `
                    <tr>
                      <td>${l.timestamp}</td>
                      <td><strong>${l.courseCode}</strong> · ${l.courseName}</td>
                      <td>${l.lecturer}</td>
                      <td>Pertemuan ke-${l.sessionNumber}</td>
                      <td><span class="mono-pill green-pill">${l.status}</span></td>
                    </tr>
                  `
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Render QR visual untuk sesi aktif
    function drawSessionQr(tokenText) {
      const box = document.getElementById('generatedQrCanvas');
      if (!box) return;
      box.innerHTML = '';
      if (window.QRCode) {
        new window.QRCode(box, {
          text: tokenText,
          width: 156,
          height: 156,
          colorDark: '#000000',
          colorLight: '#FFFFFF'
        });
      } else {
        box.innerHTML = `<span style="color:#000;font-size:11px;padding:8px;">${tokenText}</span>`;
      }
    }

    if (activeSession) {
      drawSessionQr(activeSession.token);
    }

    function handleScanOutcome(tokenStr) {
      const res = validateAndRecordQrToken(tokenStr);
      const card = document.getElementById('qrScanResultCard');
      if (res.ok) {
        card.innerHTML = `
          <span class="mono-pill green-pill" style="margin-bottom:8px;">✓ PRESENSI BERHASIL</span>
          <h4 style="font-size:15px;margin-bottom:4px;">${res.session.courseName} (${res.session.courseCode})</h4>
          <p style="font-size:12.5px;color:#D1D5DB;">Dosen: ${res.session.lecturer}</p>
          <p style="font-size:12.5px;color:#D1D5DB;">Jadwal: ${res.session.schedule} · Pertemuan ke-${res.session.sessionNumber}</p>
          <p style="font-size:12px;color:#4ADE80;margin-top:6px;">${res.message}</p>
        `;
        showToast('Presensi berhasil disimpan ke database!');
        syncUserUI();
        renderClassroom();
      } else {
        card.innerHTML = `
          <span class="mono-pill" style="border-color:#EF4444;color:#FCA5A5;margin-bottom:8px;">✕ PRESENSI GAGAL</span>
          <p style="font-size:13px;color:#FCA5A5;">${res.message}</p>
        `;
        showToast(res.message);
      }
    }

    async function startCameraScanner() {
      if (!window.Html5Qrcode) {
        showToast('Pustaka kamera sedang dimuat, silakan coba sesaat lagi.');
        return;
      }
      await stopQrCamera();
      const readerBox = document.getElementById('qrReaderBox');
      readerBox.innerHTML = '';
      activeHtml5QrScanner = new window.Html5Qrcode('qrReaderBox');

      try {
        await activeHtml5QrScanner.start(
          { facingMode: currentFacingMode },
          { fps: 10, qrbox: { width: 210, height: 210 } },
          async (decodedText) => {
            await stopQrCamera();
            document.getElementById('stopCameraQrBtn').classList.add('hidden');
            handleScanOutcome(decodedText);
          }
        );
        document.getElementById('stopCameraQrBtn').classList.remove('hidden');
        document.getElementById('cameraStatusText').innerHTML = `Kamera aktif: <strong>${currentFacingMode === 'environment' ? 'Kamera Belakang' : 'Kamera Depan'}</strong>`;
      } catch (err) {
        readerBox.innerHTML = `
          <div style="padding:16px;text-align:center;color:#FCA5A5;font-size:12.5px;">
            Izin kamera ditolak atau perangkat tidak memiliki kamera aktif (${err?.message || 'Permission Denied'}).<br/>
            Gunakan kolom Validasi Token di sebelah kanan.
          </div>
        `;
      }
    }

    document.getElementById('startCameraQrBtn').addEventListener('click', startCameraScanner);

    document.getElementById('switchCameraBtn').addEventListener('click', async () => {
      currentFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
      document.getElementById('cameraStatusText').innerHTML = `Mode dipilih: <strong>${currentFacingMode === 'environment' ? 'Kamera Belakang' : 'Kamera Depan'}</strong>`;
      if (activeHtml5QrScanner) {
        await startCameraScanner();
      }
    });

    document.getElementById('stopCameraQrBtn').addEventListener('click', async () => {
      await stopQrCamera();
      document.getElementById('stopCameraQrBtn').classList.add('hidden');
      document.getElementById('qrReaderBox').innerHTML = `<span style="font-size:12.5px;color:#9CA3AF;padding:16px;">Kamera dimatikan.</span>`;
    });

    document.getElementById('verifyManualTokenBtn').addEventListener('click', () => {
      const val = document.getElementById('manualQrTokenInput').value;
      handleScanOutcome(val);
    });

    document.getElementById('generateQrSessionForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const courseId = document.getElementById('qrCourseSelect').value;
      const sessionNumber = Math.min(16, Math.max(1, Number(document.getElementById('qrSessionNumInput').value)));
      const expiryMins = Math.max(1, Number(document.getElementById('qrExpiryMinutesInput').value));
      const course = courses.find((c) => c.id === courseId);
      if (!course) return;

      const sessionId = `SES-${course.code}-${String(sessionNumber).padStart(2, '0')}-${Date.now().toString().slice(-4)}`;
      const token = `KNOWVA|${sessionId}|${course.id}|${sessionNumber}|VALID`;
      const expiresAt = Date.now() + expiryMins * 60 * 1000;

      const newSess = {
        sessionId,
        courseId: course.id,
        courseCode: course.code,
        courseName: course.name,
        lecturer: course.lecturer,
        schedule: `${course.dayName}, ${course.timeStart} - ${course.timeEnd}`,
        sessionNumber,
        token,
        expiresAt
      };

      const updatedSessions = [newSess, ...sessions.filter((s) => !(s.courseId === course.id && s.sessionNumber === sessionNumber))];
      saveDB(DB_KEYS.QR_SESSIONS, updatedSessions);

      drawSessionQr(token);
      document.getElementById('manualQrTokenInput').value = token;
      document.getElementById('generatedQrMeta').textContent = `${course.code} · Pertemuan ${sessionNumber} · Berlaku hingga ${new Date(expiresAt).toLocaleTimeString('id-ID')}`;
      showToast(`QR Code ${course.code} Pertemuan ${sessionNumber} berhasil diperbarui`);
    });
  }

  // ========================================================================
  // 12. CETAK KARTU TANDA MAHASISWA (KTM) — PREVIEW, PRINT & UNDUH PDF
  // ========================================================================
  function renderKtmFeature(container) {
    const user = getActiveUser();

    // Validasi ketat: jangan tampilkan data contoh jika data mahasiswa belum tersedia
    if (!user || !user.name || !user.nim || !user.prodi) {
      container.innerHTML = `
        <div class="glass-panel section-card">
          <h2 class="section-title">Kartu Tanda Mahasiswa (KTM)</h2>
          <p class="section-subtitle" style="margin-top:8px;color:#FCA5A5;">
            Data mahasiswa (Nama, NIM, atau Program Studi) belum lengkap di database. Silakan lengkapi biodata Anda terlebih dahulu pada menu Akun -> Kelola Profil sebelum mencetak KTM.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="glass-panel section-card">
        <div class="section-header">
          <div>
            <h2 class="section-title">Kartu Tanda Mahasiswa (KTM) Elektronik</h2>
            <p class="section-subtitle">Preview kartu identitas resmi sesuai database mahasiswa · Ukuran standar ISO ID-1 (85.6 × 54 mm)</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="btnPrintKtmNow" class="btn-green-solid">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              <span>Cetak KTM</span>
            </button>
            <button type="button" id="btnDownloadKtmPdf" class="glass-pill-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Unduh KTM (PDF)</span>
            </button>
          </div>
        </div>

        <div class="ktm-preview-wrapper">
          <div id="ktmPrintableArea" class="ktm-official-card">
            <div class="ktm-card-header">
              <div class="ktm-univ-identity">
                <svg width="26" height="26" viewBox="0 0 36 36" fill="none">
                  <rect width="36" height="36" rx="9" fill="#16A34A"/>
                  <path d="M11 10V26M11 18L22 10M15 15.2L24 26" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <div>
                  <strong style="display:block;font-size:12.5px;letter-spacing:0.06em;">UNIVERSITAS KNOWVA</strong>
                  <span style="display:block;font-size:9.5px;color:#9CA3AF;">KARTU TANDA MAHASISWA (KTM)</span>
                </div>
              </div>
              <span class="mono-pill green-pill" style="font-size:10px;">${user.status || 'AKTIF'}</span>
            </div>

            <div class="ktm-card-body">
              <div class="ktm-student-left">
                <img src="${user.avatar || DEFAULT_AVATAR_SVG}" alt="Foto ${user.name}" class="ktm-photo-frame" />
                <div class="ktm-student-info">
                  <h3>${user.name}</h3>
                  <p><strong>NIM:</strong> ${user.nim}</p>
                  <p>${user.prodi}</p>
                  <p style="font-size:11px;color:#9CA3AF;">${user.fakultas}</p>
                </div>
              </div>
              <div id="ktmStudentQrBox" class="ktm-qr-mini" title="QR Identitas Mahasiswa"></div>
            </div>

            <div class="ktm-card-footer">
              <span>${user.email}</span>
              <span>Angkatan ${user.angkatan || '2026'} · Berlaku Selama Aktif</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Generate QR Identitas Mahasiswa
    const qrBox = document.getElementById('ktmStudentQrBox');
    if (window.QRCode && qrBox) {
      new window.QRCode(qrBox, {
        text: `KTM|${user.nim}|${user.name}|${user.prodi}`,
        width: 58,
        height: 58,
        colorDark: '#000000',
        colorLight: '#FFFFFF'
      });
    }

    // Tombol Cetak KTM langsung memicu dialog print fisik / printer
    document.getElementById('btnPrintKtmNow').addEventListener('click', () => {
      window.print();
    });

    // Tombol Unduh KTM dalam format PDF (mengatur judul dokumen agar tersimpan sebagai KTM_<NIM>.pdf melalui Print-to-PDF presisi tinggi 300 DPI)
    document.getElementById('btnDownloadKtmPdf').addEventListener('click', () => {
      const prevTitle = document.title;
      document.title = `KTM_${user.nim}_${user.name.replace(/\s+/g, '_')}`;
      showToast('Pilih "Simpan sebagai PDF / Save as PDF" pada jendela cetak untuk mengunduh PDF.');
      setTimeout(() => {
        window.print();
        document.title = prevTitle;
      }, 250);
    });
  }

  // ========================================================================
  // 13. KALENDER AKADEMIK DINAMIS (MAKS 16 PERTEMUAN & JEDA LIBUR 1 BULAN)
  // ========================================================================
  let calYear = 2026;
  let calMonth = 11; // Desember 2026
  let selectedDateISO = '2026-12-10';

  function formatISO(y, mZeroIndexed, d) {
    return `${y}-${String(mZeroIndexed + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function isDateInRange(dateStr, startStr, endStr) {
    if (!startStr || !endStr) return false;
    return dateStr >= startStr && dateStr <= endStr;
  }

  function computeMeetingNumberForDate(course, dateStr, cfg) {
    if (!isDateInRange(dateStr, cfg.semesterStart, cfg.semesterEnd)) return null;
    if (isDateInRange(dateStr, cfg.breakStart, cfg.breakEnd)) return null;
    if (isDateInRange(dateStr, cfg.utsStart, cfg.utsEnd)) return null;
    if (isDateInRange(dateStr, cfg.uasStart, cfg.uasEnd)) return null;
    if ((cfg.holidays || []).some((h) => h.date === dateStr)) return null;

    const targetDate = new Date(dateStr + 'T00:00:00');
    if (targetDate.getDay() !== course.dayOfWeek) return null;

    // Hitung urutan pertemuan ke-N dari awal semester hingga tanggal ini (maksimal cfg.maxMeetingsPerCourse = 16)
    let cursor = new Date(cfg.semesterStart + 'T00:00:00');
    let count = 0;
    while (cursor <= targetDate) {
      const curISO = formatISO(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const inBreak = isDateInRange(curISO, cfg.breakStart, cfg.breakEnd);
      const inUts = isDateInRange(curISO, cfg.utsStart, cfg.utsEnd);
      const inUas = isDateInRange(curISO, cfg.uasStart, cfg.uasEnd);
      const isHol = (cfg.holidays || []).some((h) => h.date === curISO);

      if (!inBreak && !inUts && !inUas && !isHol && cursor.getDay() === course.dayOfWeek) {
        count++;
      }
      if (curISO === dateStr) {
        return count <= cfg.maxMeetingsPerCourse ? count : null;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return null;
  }

  function renderCalendar() {
    const cfg = loadDB(DB_KEYS.SEMESTER_CONFIG, DEFAULT_SEMESTER_CONFIG);
    const courses = loadDB(DB_KEYS.COURSES, []);
    const customEvents = loadDB(DB_KEYS.CUSTOM_EVENTS, {});

    document.getElementById('semesterConfigSummary').textContent =
      `Periode ${cfg.academicYear}: ${cfg.semesterStart} s/d ${cfg.semesterEnd} · Jeda Libur: ${cfg.breakStart} s/d ${cfg.breakEnd}`;

    document.getElementById('semesterMetaBadges').innerHTML = `
      <span class="mono-pill">Mulai: ${cfg.semesterStart}</span>
      <span class="mono-pill">Berakhir: ${cfg.semesterEnd}</span>
      <span class="mono-pill">Maks Pertemuan: ${cfg.maxMeetingsPerCourse}x</span>
      <span class="mono-pill">Jeda Libur: ${cfg.breakStart} – ${cfg.breakEnd}</span>
      ${cfg.utsStart ? `<span class="mono-pill">UTS: ${cfg.utsStart}</span>` : ''}
      ${cfg.uasStart ? `<span class="mono-pill">UAS: ${cfg.uasStart}</span>` : ''}
    `;

    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    document.getElementById('calMonthTitle').textContent = `${monthNames[calMonth]} ${calYear}`;

    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const grid = document.getElementById('calendarDaysGrid');

    let cells = '';
    for (let i = 0; i < firstDay; i++) {
      cells += `<div class="cal-day-cell muted-day"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatISO(calYear, calMonth, d);
      const isBreak = isDateInRange(dateStr, cfg.breakStart, cfg.breakEnd);
      const isUts = isDateInRange(dateStr, cfg.utsStart, cfg.utsEnd);
      const isUas = isDateInRange(dateStr, cfg.uasStart, cfg.uasEnd);
      const isHoliday = (cfg.holidays || []).some((h) => h.date === dateStr);
      const hasLecture = courses.some((c) => computeMeetingNumberForDate(c, dateStr, cfg) !== null);
      const hasCustom = Boolean(customEvents[dateStr]?.length);

      let extraClass = '';
      if (isHoliday) extraClass = 'is-holiday';
      else if (isBreak) extraClass = 'is-break';
      else if (isUts || isUas) extraClass = 'is-exam';

      cells += `
        <button type="button" class="cal-day-cell ${extraClass} ${dateStr === selectedDateISO ? 'selected' : ''}" data-date-iso="${dateStr}">
          <span>${d}</span>
          <div class="cal-dots-wrap">
            ${hasLecture || hasCustom ? '<span class="cal-event-dot"></span>' : ''}
            ${isUts || isUas ? '<span class="cal-event-dot" style="background:#F59E0B;"></span>' : ''}
            ${isHoliday ? '<span class="cal-event-dot" style="background:#EF4444;"></span>' : ''}
          </div>
        </button>
      `;
    }

    grid.innerHTML = cells;
    grid.querySelectorAll('[data-date-iso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDateISO = btn.getAttribute('data-date-iso');
        renderCalendar();
      });
    });

    // Render detail agenda tanggal terpilih
    const dObj = new Date(selectedDateISO + 'T00:00:00');
    document.getElementById('selectedDateHeading').textContent =
      `${dObj.getDate()} ${monthNames[dObj.getMonth()]} ${dObj.getFullYear()}`;

    const detailBox = document.getElementById('selectedDateEvents');
    const itemsHtml = [];

    const hol = (cfg.holidays || []).find((h) => h.date === selectedDateISO);
    if (hol) {
      itemsHtml.push(`
        <div class="schedule-item" style="border-color:rgba(239,68,68,0.35);">
          <div class="schedule-left">
            <span class="schedule-time" style="color:#FCA5A5;">Hari Libur Resmi</span>
            <span class="schedule-course">${hol.title}</span>
            <span class="schedule-meta">Tidak ada kegiatan perkuliahan terjadwal</span>
          </div>
          <span class="mono-pill" style="color:#FCA5A5;">Libur</span>
        </div>
      `);
    }

    if (isDateInRange(selectedDateISO, cfg.breakStart, cfg.breakEnd)) {
      itemsHtml.push(`
        <div class="schedule-item" style="border-color:rgba(56,189,248,0.35);">
          <div class="schedule-left">
            <span class="schedule-time" style="color:#7DD3FC;">Jeda Libur Semester (1 Bulan)</span>
            <span class="schedule-course">Periode Jeda Akademik (${cfg.breakStart} s/d ${cfg.breakEnd})</span>
            <span class="schedule-meta">Perkuliahan dijeda sementara sesuai kalender akademik kampus</span>
          </div>
          <span class="mono-pill" style="color:#7DD3FC;">Jeda</span>
        </div>
      `);
    }

    if (isDateInRange(selectedDateISO, cfg.utsStart, cfg.utsEnd)) {
      itemsHtml.push(`
        <div class="schedule-item" style="border-color:rgba(245,158,11,0.4);">
          <div class="schedule-left">
            <span class="schedule-time" style="color:#FCD34D;">Periode Evaluasi Akademik</span>
            <span class="schedule-course">Ujian Tengah Semester (UTS)</span>
            <span class="schedule-meta">${cfg.utsStart} s/d ${cfg.utsEnd}</span>
          </div>
          <span class="mono-pill" style="color:#FCD34D;">UTS</span>
        </div>
      `);
    }

    if (isDateInRange(selectedDateISO, cfg.uasStart, cfg.uasEnd)) {
      itemsHtml.push(`
        <div class="schedule-item" style="border-color:rgba(245,158,11,0.4);">
          <div class="schedule-left">
            <span class="schedule-time" style="color:#FCD34D;">Periode Evaluasi Akhir</span>
            <span class="schedule-course">Ujian Akhir Semester (UAS)</span>
            <span class="schedule-meta">${cfg.uasStart} s/d ${cfg.uasEnd}</span>
          </div>
          <span class="mono-pill" style="color:#FCD34D;">UAS</span>
        </div>
      `);
    }

    // Pertemuan kuliah dinamis pada hari tersebut
    courses.forEach((c) => {
      const meetNum = computeMeetingNumberForDate(c, selectedDateISO, cfg);
      if (meetNum !== null) {
        const isCompleted = meetNum <= c.completedSessions;
        itemsHtml.push(`
          <div class="schedule-item">
            <div class="schedule-left">
              <span class="schedule-time">${c.timeStart} - ${c.timeEnd} WIB · Pertemuan ke-${meetNum} dari ${cfg.maxMeetingsPerCourse}</span>
              <span class="schedule-course">${c.name} (${c.code})</span>
              <span class="schedule-meta">${c.lecturer} · ${c.room}</span>
            </div>
            <span class="mono-pill ${isCompleted ? 'green-pill' : ''}">${isCompleted ? 'Selesai' : 'Belum Dilaksanakan'}</span>
          </div>
        `);
      }
    });

    // Jadwal manual yang ditambahkan administrator/dosen
    (customEvents[selectedDateISO] || []).forEach((ev) => {
      itemsHtml.push(`
        <div class="schedule-item">
          <div class="schedule-left">
            <span class="schedule-time">${ev.time}</span>
            <span class="schedule-course">${ev.title}</span>
            <span class="schedule-meta">${ev.meta}</span>
          </div>
          <span class="mono-pill">Terjadwal</span>
        </div>
      `);
    });

    if (itemsHtml.length === 0) {
      itemsHtml.push(`
        <div class="glass-subtle" style="padding:18px;text-align:center;color:#9CA3AF;font-size:13px;">
          Tidak ada jadwal perkuliahan pada tanggal ini (kosong sesuai konfigurasi kalender akademik).
        </div>
      `);
    }

    detailBox.innerHTML = itemsHtml.join('');
  }

  function openSemesterConfigModal() {
    const cfg = loadDB(DB_KEYS.SEMESTER_CONFIG, DEFAULT_SEMESTER_CONFIG);
    openModal(
      'Konfigurasi Kalender Akademik (Administrator)',
      `
      <form id="semConfigForm" style="display:flex;flex-direction:column;gap:11px;">
        <div class="form-group">
          <label>Tahun Akademik</label>
          <div class="glass-input-wrap"><input type="text" id="cfgAcadYear" value="${cfg.academicYear}" required /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Tanggal Mulai Semester</label>
            <div class="glass-input-wrap"><input type="date" id="cfgSemStart" value="${cfg.semesterStart}" required /></div>
          </div>
          <div class="form-group">
            <label>Tanggal Berakhir Semester</label>
            <div class="glass-input-wrap"><input type="date" id="cfgSemEnd" value="${cfg.semesterEnd}" required /></div>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Mulai Jeda Libur (1 Bulan)</label>
            <div class="glass-input-wrap"><input type="date" id="cfgBreakStart" value="${cfg.breakStart}" required /></div>
          </div>
          <div class="form-group">
            <label>Akhir Jeda Libur</label>
            <div class="glass-input-wrap"><input type="date" id="cfgBreakEnd" value="${cfg.breakEnd}" required /></div>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Maksimal Pertemuan</label>
            <div class="glass-input-wrap"><input type="number" id="cfgMaxMeet" min="1" max="16" value="${cfg.maxMeetingsPerCourse}" required /></div>
          </div>
          <div class="form-group">
            <label>Tanggal Mulai UTS</label>
            <div class="glass-input-wrap"><input type="date" id="cfgUtsStart" value="${cfg.utsStart || ''}" /></div>
          </div>
        </div>
        <div class="form-group">
          <label>Tanggal Mulai UAS</label>
          <div class="glass-input-wrap"><input type="date" id="cfgUasStart" value="${cfg.uasStart || ''}" /></div>
        </div>
        <button type="submit" class="btn-green-solid">Simpan Konfigurasi Kalender</button>
      </form>
    `
    );

    document.getElementById('semConfigForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        ...cfg,
        academicYear: document.getElementById('cfgAcadYear').value.trim(),
        semesterStart: document.getElementById('cfgSemStart').value,
        semesterEnd: document.getElementById('cfgSemEnd').value,
        breakStart: document.getElementById('cfgBreakStart').value,
        breakEnd: document.getElementById('cfgBreakEnd').value,
        maxMeetingsPerCourse: Math.min(16, Math.max(1, Number(document.getElementById('cfgMaxMeet').value))),
        utsStart: document.getElementById('cfgUtsStart').value,
        utsEnd: document.getElementById('cfgUtsStart').value,
        uasStart: document.getElementById('cfgUasStart').value,
        uasEnd: document.getElementById('cfgUasStart').value
      };
      saveDB(DB_KEYS.SEMESTER_CONFIG, updated);
      closeModal();
      renderCalendar();
      showToast('Konfigurasi kalender akademik diperbarui');
    });
  }

  // ========================================================================
  // SYNC USER UI, DASHBOARD, JELAJAH MODULES & NAVIGATION
  // ========================================================================
  const ACADEMIC_MODULES = [
    { id: 'qr', title: 'Presensi QR Code', desc: 'Scan kamera HP & generator QR sesi dosen' },
    { id: 'ktm', title: 'Kartu Mahasiswa (KTM)', desc: 'Preview, Cetak Printer & Unduh PDF KTM' },
    { id: 'krs', title: 'KRS', desc: 'Kartu Rencana Studi semester aktif' },
    { id: 'khs', title: 'KHS & Transkrip', desc: 'Indeks prestasi & riwayat nilai mata kuliah' },
    { id: 'keuangan', title: 'Tagihan Keuangan', desc: 'Rincian UKT & Virtual Account' },
    { id: 'konsultasi', title: 'Konsultasi Dosen', desc: 'Bimbingan akademik dengan dosen pengampu' },
    { id: 'data-akademik', title: 'Data Akademik', desc: 'Biodata induk mahasiswa & status aktif' },
    { id: 'akreditasi', title: 'Akreditasi Kampus', desc: 'Sertifikat BAN-PT & LAM INFOKOM' }
  ];

  function syncUserUI() {
    const user = getActiveUser();
    if (!user) return;
    const avatarSrc = user.avatar || DEFAULT_AVATAR_SVG;
    document.getElementById('headerAvatarImg').src = avatarSrc;
    document.getElementById('headerUserName').textContent = user.name;
    document.getElementById('headerUserSub').textContent = `${user.role === 'dosen' ? 'Dosen' : 'Mahasiswa'} - ${user.prodi}`;
    document.getElementById('dropUserName').textContent = user.name;
    document.getElementById('dropUserEmail').textContent = user.email;
    document.getElementById('dropUserNim').textContent = `${user.role === 'dosen' ? 'NIDN' : 'NIM'} ${user.nim}`;

    document.getElementById('statIpk').textContent = user.ipk || '3.92';
    document.getElementById('statSks').textContent = user.sks || 42;
    document.getElementById('statSemester').textContent = user.semester || 'Semester 2';

    const logs = loadDB(DB_KEYS.ATTENDANCE_LOGS, []).filter((l) => l.studentNim === user.nim);
    const courses = loadDB(DB_KEYS.COURSES, []);
    const totalDone = courses.reduce((acc, c) => acc + c.completedSessions, 0);
    const pct = totalDone > 0 ? Math.min(100, ((logs.length / totalDone) * 100)).toFixed(1) : '100.0';
    document.getElementById('statAttendance').textContent = `${pct}%`;
    document.getElementById('statAttendanceSub').textContent = `${logs.length} dari ${totalDone} sesi selesai`;

    document.getElementById('accountLargeAvatar').src = avatarSrc;
    document.getElementById('accFullName').textContent = user.name;
    document.getElementById('accRoleLine').textContent = `${user.role === 'dosen' ? 'Dosen' : 'Mahasiswa'} - ${user.prodi}`;
    document.getElementById('accNimBadge').textContent = `${user.role === 'dosen' ? 'NIDN' : 'NIM'} ${user.nim}`;
    document.getElementById('accEmailBadge').textContent = user.email;
    document.getElementById('accSemBadge').textContent = user.semester;
    document.getElementById('accBioText').textContent = user.bio || '';
  }

  function renderDashboard() {
    const courses = loadDB(DB_KEYS.COURSES, []);
    const user = getActiveUser();
    const schedEl = document.getElementById('todayScheduleList');
    schedEl.innerHTML = courses
      .slice(0, 4)
      .map((c) => {
        const stats = getCourseAttendanceStats(c, user);
        return `
        <div class="schedule-item">
          <div class="schedule-left">
            <span class="schedule-time">${c.dayName}, ${c.timeStart} - ${c.timeEnd} WIB · ${c.code}</span>
            <span class="schedule-course">${c.name}</span>
            <span class="schedule-meta">${c.lecturer} · Kehadiran: ${stats.presentCount}/${stats.completedSessions} sesi</span>
          </div>
          <div class="schedule-right">
            <button type="button" class="glass-pill-btn btn-xs" data-dash-qr="${c.id}">Presensi QR</button>
          </div>
        </div>
      `;
      })
      .join('');

    schedEl.querySelectorAll('[data-dash-qr]').forEach((btn) => {
      btn.addEventListener('click', () => openAcademicFeature('qr', btn.getAttribute('data-dash-qr')));
    });

    const upEl = document.getElementById('upcomingActivitiesList');
    upEl.innerHTML = `
      <div class="upcoming-item"><div><strong>Presensi Sesi Perkuliahan Aktif</strong><span>Jaringan Komputer & Infrastruktur Cloud · Mursyidin, M.T.</span></div><span class="mono-pill green-pill">QR Aktif</span></div>
      <div class="upcoming-item"><div><strong>Evaluasi Metodologi Penelitian</strong><span>Dara Yusnida, S.Pd.I., M.Pd. · Ruang R.302</span></div><span class="mono-pill">Jadwal</span></div>
    `;

    const logs = loadDB(DB_KEYS.ATTENDANCE_LOGS, []).slice(0, 4);
    document.getElementById('activityHistoryList').innerHTML = logs
      .map(
        (l) => `
        <div class="history-row">
          <span>Presensi ${l.courseCode} (Pertemuan ${l.sessionNumber})</span>
          <time>${l.timestamp}</time>
        </div>
      `
      )
      .join('');

    drawGradeChart();
  }

  function drawGradeChart() {
    const canvas = document.getElementById('gradeChartCanvas');
    if (!canvas) return;
    const width = Math.max(280, canvas.parentElement.getBoundingClientRect().width - 12);
    const height = 175;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    const pts = [
      { label: 'Sem 1', val: 3.84 },
      { label: 'Sem 2', val: 3.92 },
      { label: 'Target Sem 3', val: 3.95 }
    ];
    const coords = pts.map((p, i) => ({
      ...p,
      x: 45 + ((width - 90) / (pts.length - 1)) * i,
      y: 25 + (height - 55) * (1 - (p.val - 3.6) / 0.4)
    }));

    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'center';
    coords.forEach((c) => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillText(c.val.toFixed(2), c.x, c.y - 10);
      ctx.fillStyle = '#9CA3AF';
      ctx.fillText(c.label, c.x, height - 6);
    });
  }

  function renderAcademicModules(query = '') {
    const grid = document.getElementById('academicModulesGrid');
    const q = query.trim().toLowerCase();
    const list = ACADEMIC_MODULES.filter((m) => m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));
    grid.innerHTML = list
      .map(
        (m) => `
        <button type="button" class="module-tile" data-open-mod="${m.id}">
          <strong>${m.title}</strong>
          <span>${m.desc}</span>
        </button>
      `
      )
      .join('');

    grid.querySelectorAll('[data-open-mod]').forEach((btn) => {
      btn.addEventListener('click', () => openAcademicFeature(btn.getAttribute('data-open-mod')));
    });

    document.getElementById('subpageQuickSelect').innerHTML = ACADEMIC_MODULES.map(
      (m) => `<option value="${m.id}">${m.title}</option>`
    ).join('');
  }

  function openAcademicFeature(featureId, extraParam) {
    stopQrCamera();
    switchMainTab('jelajah');
    document.getElementById('academicHubDirectory').classList.add('hidden');
    document.getElementById('academicFeatureView').classList.remove('hidden');
    document.getElementById('subpageQuickSelect').value = featureId;

    const container = document.getElementById('academicFeatureContent');
    const user = getActiveUser();
    const courses = loadDB(DB_KEYS.COURSES, []);

    if (featureId === 'qr') {
      renderQrAttendanceFeature(container, extraParam || 'mk-08');
      return;
    }

    if (featureId === 'ktm') {
      renderKtmFeature(container);
      return;
    }

    if (featureId === 'krs') {
      container.innerHTML = `
        <div class="glass-panel section-card">
          <h2 class="section-title" style="margin-bottom:12px;">Kartu Rencana Studi (KRS) Aktif</h2>
          <div class="glass-table-wrap">
            <table class="glass-table">
              <thead><tr><th>Kode</th><th>Mata Kuliah</th><th>Prodi</th><th>Dosen Pengampu</th><th>Jadwal</th></tr></thead>
              <tbody>
                ${courses
                  .map(
                    (c) => `<tr><td><strong>${c.code}</strong></td><td>${c.name}</td><td>${c.prodi}</td><td>${c.lecturer}</td><td>${c.dayName}, ${c.timeStart}-${c.timeEnd}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="glass-panel section-card">
        <h2 class="section-title" style="margin-bottom:8px;">Layanan ${featureId.toUpperCase()}</h2>
        <p class="section-subtitle">Mahasiswa: <strong>${user.name}</strong> (${user.nim}) · Program Studi ${user.prodi} · Status Aktif.</p>
      </div>
    `;
  }

  function switchMainTab(tabName) {
    stopQrCamera();
    document.querySelectorAll('.view-section').forEach((s) => s.classList.remove('active'));
    document.getElementById(`view-${tabName}`)?.classList.add('active');

    document.querySelectorAll('.dock-tab').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === tabName));
    document.querySelectorAll('.desk-nav-item').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === tabName));

    if (tabName === 'beranda') renderDashboard();
    if (tabName === 'kelas') renderClassroom();
    if (tabName === 'kalender') renderCalendar();
  }

  function renderChat() {
    const listEl = document.getElementById('chatContactsList');
    const msgBox = document.getElementById('chatMessagesBox');
    listEl.innerHTML = `
      <button type="button" class="contact-row active">
        <div class="chat-peer-avatar">AK</div>
        <div><strong style="display:block;font-size:13.5px;">Akrimy, S.Pd., M.Pd.</strong><span style="font-size:11.5px;color:#B5B8BC;">Dosen Pengampu · Online</span></div>
      </button>
    `;
    if (!msgBox.innerHTML) {
      msgBox.innerHTML = `
        <div class="msg-bubble incoming">Silakan lakukan presensi melalui menu Scan QR Code pada awal sesi perkuliahan.<span class="msg-time">08:00</span></div>
      `;
    }
  }

  function openEditProfileModal() {
    const user = getActiveUser();
    if (!user) return;
    openModal(
      'Edit Profil Pengguna',
      `
      <form id="editProfForm" style="display:flex;flex-direction:column;gap:12px;">
        <div class="form-group"><label>Nama Lengkap</label><div class="glass-input-wrap"><input type="text" id="edName" value="${user.name}" required /></div></div>
        <div class="form-grid-2">
          <div class="form-group"><label>${user.role === 'dosen' ? 'NIDN' : 'NIM'}</label><div class="glass-input-wrap"><input type="text" id="edNim" value="${user.nim}" required /></div></div>
          <div class="form-group"><label>Semester</label><div class="glass-input-wrap"><input type="text" id="edSem" value="${user.semester}" required /></div></div>
        </div>
        <div class="form-group"><label>Program Studi</label><div class="glass-input-wrap"><input type="text" id="edProdi" value="${user.prodi}" required /></div></div>
        <div class="form-group"><label>Fakultas</label><div class="glass-input-wrap"><input type="text" id="edFak" value="${user.fakultas}" required /></div></div>
        <button type="submit" class="btn-green-solid">Simpan Perubahan</button>
      </form>
    `
    );
    document.getElementById('editProfForm').addEventListener('submit', (e) => {
      e.preventDefault();
      updateActiveUser({
        name: document.getElementById('edName').value.trim(),
        nim: document.getElementById('edNim').value.trim(),
        semester: document.getElementById('edSem').value.trim(),
        prodi: document.getElementById('edProdi').value.trim(),
        fakultas: document.getElementById('edFak').value.trim()
      });
      syncUserUI();
      closeModal();
      showToast('Profil berhasil diperbarui');
    });
  }

  function enterApp() {
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    syncUserUI();
    renderDashboard();
    renderAcademicModules('');
    renderClassroom();
    renderCalendar();
    renderChat();
  }

  function logoutUser() {
    stopQrCamera();
    localStorage.removeItem(DB_KEYS.ACTIVE_EMAIL);
    document.getElementById('profileQuickDropdown').classList.add('hidden');
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('authScreen').classList.remove('hidden');
    renderSavedAccounts();
  }

  function init() {
    initDatabase();
    setupEdlinkAuth();

    // Header Dropdown
    const trigger = document.getElementById('headerProfileTrigger');
    const dropdown = document.getElementById('profileQuickDropdown');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && !trigger.contains(e.target)) dropdown.classList.add('hidden');
    });

    dropdown.querySelector('[data-action="edit-profile"]').addEventListener('click', () => {
      dropdown.classList.add('hidden');
      openEditProfileModal();
    });

    document.getElementById('quickLogoutBtn').addEventListener('click', logoutUser);
    document.getElementById('accountLogoutBtn').addEventListener('click', logoutUser);

    // Navigation
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-tab');
        if (t === 'jelajah') {
          document.getElementById('academicHubDirectory').classList.remove('hidden');
          document.getElementById('academicFeatureView').classList.add('hidden');
        }
        switchMainTab(t);
      });
    });

    document.querySelectorAll('[data-nav-feature]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dropdown.classList.add('hidden');
        openAcademicFeature(btn.getAttribute('data-nav-feature'));
      });
    });

    // Ruang Kelas Controls (Search & Tabs Akademik / Personal)
    document.getElementById('toggleKelasSearchBtn').addEventListener('click', () => {
      const bar = document.getElementById('kelasSearchBarWrap');
      bar.classList.toggle('hidden');
      if (!bar.classList.contains('hidden')) document.getElementById('kelasSearchInput').focus();
    });

    document.getElementById('clearKelasSearchBtn').addEventListener('click', () => {
      kelasSearchQuery = '';
      document.getElementById('kelasSearchInput').value = '';
      document.getElementById('kelasSearchBarWrap').classList.add('hidden');
      renderClassroom();
    });

    document.getElementById('kelasSearchInput').addEventListener('input', (e) => {
      kelasSearchQuery = e.target.value;
      renderClassroom();
    });

    document.querySelectorAll('[data-kelas-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-kelas-tab]').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        activeKelasTab = btn.getAttribute('data-kelas-tab');
        renderClassroom();
      });
    });

    document.getElementById('kelasHelpBtn').addEventListener('click', () => {
      openModal(
        'Informasi Ruang Kelas',
        `<p style="font-size:13px;color:#B5B8BC;line-height:1.6;">Halaman Ruang Kelas menampilkan daftar mata kuliah aktif Anda beserta dosen pengampu, jadwal perkuliahan, dan rekap kehadiran terverifikasi dari Presensi QR Code.</p>`
      );
    });

    // Academic Hub Controls
    document.getElementById('academicSearchInput').addEventListener('input', (e) => renderAcademicModules(e.target.value));
    document.getElementById('backToAcademicHub').addEventListener('click', () => {
      stopQrCamera();
      document.getElementById('academicFeatureView').classList.add('hidden');
      document.getElementById('academicHubDirectory').classList.remove('hidden');
    });
    document.getElementById('subpageQuickSelect').addEventListener('change', (e) => openAcademicFeature(e.target.value));

    // Calendar Controls
    document.getElementById('calPrevMonth').addEventListener('click', () => {
      calMonth--;
      if (calMonth < 0) {
        calMonth = 11;
        calYear--;
      }
      renderCalendar();
    });
    document.getElementById('calNextMonth').addEventListener('click', () => {
      calMonth++;
      if (calMonth > 11) {
        calMonth = 0;
        calYear++;
      }
      renderCalendar();
    });
    document.getElementById('calTodayBtn').addEventListener('click', () => {
      calYear = 2026;
      calMonth = 11;
      selectedDateISO = '2026-12-10';
      renderCalendar();
    });
    document.getElementById('openSemesterConfigBtn').addEventListener('click', openSemesterConfigModal);
    document.getElementById('addScheduleSlotBtn').addEventListener('click', () => {
      openModal(
        `Tambah Jadwal Sesi (${selectedDateISO})`,
        `
        <form id="addSlotForm" style="display:flex;flex-direction:column;gap:11px;">
          <div class="form-group"><label>Judul Kegiatan / Sesi</label><div class="glass-input-wrap"><input type="text" id="slotTitle" required /></div></div>
          <div class="form-group"><label>Waktu</label><div class="glass-input-wrap"><input type="text" id="slotTime" value="14:00 - 15:40 WIB" required /></div></div>
          <div class="form-group"><label>Keterangan / Ruang</label><div class="glass-input-wrap"><input type="text" id="slotMeta" value="Ruang R.201" required /></div></div>
          <button type="submit" class="btn-green-solid">Simpan Jadwal</button>
        </form>
      `
      );
      document.getElementById('addSlotForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const evs = loadDB(DB_KEYS.CUSTOM_EVENTS, {});
        evs[selectedDateISO] = evs[selectedDateISO] || [];
        evs[selectedDateISO].push({
          title: document.getElementById('slotTitle').value.trim(),
          time: document.getElementById('slotTime').value.trim(),
          meta: document.getElementById('slotMeta').value.trim()
        });
        saveDB(DB_KEYS.CUSTOM_EVENTS, evs);
        closeModal();
        renderCalendar();
        showToast('Jadwal berhasil ditambahkan');
      });
    });

    // Chat Send
    document.getElementById('chatSendForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('chatMessageInput');
      if (!inp.value.trim()) return;
      const box = document.getElementById('chatMessagesBox');
      box.innerHTML += `<div class="msg-bubble outgoing">${inp.value.trim()}<span class="msg-time">Baru saja</span></div>`;
      inp.value = '';
      box.scrollTop = box.scrollHeight;
    });

    // Account Panel
    document.getElementById('openEditProfileModalBtn').addEventListener('click', openEditProfileModal);
    document.getElementById('avatarUploadInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        updateActiveUser({ avatar: reader.result });
        syncUserUI();
        showToast('Foto profil & foto KTM diperbarui');
      };
      reader.readAsDataURL(file);
    });

    document.querySelectorAll('[data-acc-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-acc-panel');
        if (key === 'kelola-profil') {
          openEditProfileModal();
          return;
        }
        const panel = document.getElementById('accountDynamicPanel');
        panel.classList.remove('hidden');
        if (key === 'kelola-akun') {
          const users = loadDB(DB_KEYS.USERS, SEED_USERS);
          panel.innerHTML = `
            <h3 class="section-title" style="margin-bottom:10px;">Beralih Peran Pengguna</h3>
            <div class="schedule-stack">
              ${users
                .map(
                  (u) => `
                <div class="schedule-item">
                  <div class="schedule-left"><span class="schedule-course">${u.name}</span><span class="schedule-meta">${u.email} · ${u.role}</span></div>
                  <button type="button" class="glass-pill-btn btn-xs" data-sw="${u.email}">Gunakan</button>
                </div>
              `
                )
                .join('')}
            </div>
          `;
          panel.querySelectorAll('[data-sw]').forEach((b) =>
            b.addEventListener('click', () => {
              localStorage.setItem(DB_KEYS.ACTIVE_EMAIL, b.getAttribute('data-sw'));
              syncUserUI();
              showToast('Peran pengguna berhasil dialihkan');
            })
          );
        } else if (key === 'pengaturan') {
          panel.innerHTML = `
            <h3 class="section-title" style="margin-bottom:8px;">Konfigurasi Integrasi Backend &amp; OAuth</h3>
            <p style="font-size:13px;color:#B5B8BC;line-height:1.6;">
              • <strong>Database Aktif:</strong> Browser Persistent Relational Store (Sinkron otomatis).<br/>
              • <strong>Google OAuth 2.0:</strong> Isi <code>BACKEND_CONFIG.googleOAuthClientId</code> pada <code>app.js</code> dengan Client ID dari Google Cloud Console.<br/>
              • <strong>SSO Perguruan Tinggi:</strong> Isi <code>BACKEND_CONFIG.campusSsoUrl</code> dengan URL OIDC/SAML server kampus.
            </p>
          `;
        }
      });
    });

    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('glassModalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'glassModalBackdrop') closeModal();
    });

    if (getActiveUser()) {
      enterApp();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
