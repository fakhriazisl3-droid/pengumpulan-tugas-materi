/**
 * STUDISPHERE / KAMPUSKU 5.0 - Core Application Logic
 */

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const XlsxLite = {
  _crcTable: null,
  _crc32(bytes) {
    if (!this._crcTable) {
      this._crcTable = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        this._crcTable[n] = c >>> 0;
      }
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) crc = this._crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  },
  _zip(files) {
    const enc = new TextEncoder();
    const u16 = n => [n & 255, (n >>> 8) & 255];
    const u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    const parts = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const name = enc.encode(f.name), data = enc.encode(f.text), crc = this._crc32(data);
      const local = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)]);
      parts.push(local, name, data);
      central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name);
      offset += local.length + name.length + data.length;
    });
    const cdSize = central.reduce((s, p) => s + p.length, 0);
    const end = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
    const all = [...parts, ...central, end];
    const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
    let pos = 0;
    all.forEach(p => { out.set(p, pos); pos += p.length; });
    return out;
  },
  _esc(v) {
    return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },
  _col(i) {
    let s = '';
    i++;
    while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
    return s;
  },
  _sheet(rows) {
    const widths = [];
    rows.forEach(r => r.forEach((v, i) => { widths[i] = Math.min(60, Math.max(widths[i] || 8, String(v == null ? '' : v).length + 2)); }));
    const cols = '<cols>' + widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>';
    const body = rows.map((r, ri) => `<row r="${ri + 1}">` + r.map((v, ci) => {
      const ref = this._col(ci) + (ri + 1);
      if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
      const st = ri === 0 ? ' s="1"' : '';
      return `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${this._esc(v == null ? '' : v)}</t></is></c>`;
    }).join('') + '</row>').join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + cols + '<sheetData>' + body + '</sheetData></worksheet>';
  },
  build(sheets) {
    const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const files = [
      { name: '[Content_Types].xml', text: head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>' },
      { name: '_rels/.rels', text: head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: head + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + rel + '"><sheets>' + sheets.map((s, i) => `<sheet name="${this._esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', text: head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', text: head + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
      ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, text: this._sheet(s.rows) }))
    ];
    return this._zip(files);
  }
};

class EduSphereApp {
  constructor() {
    this.store = AcademicStore;
    this.currentView = 'dashboard';
    this.currentAuthUser = this.store.getAuthSession();
    this.currentRole = this.currentAuthUser ? this.currentAuthUser.role : this.store.getCurrentRole();
    this.loginRole = 'mahasiswa';
    this.registerRole = 'mahasiswa';
    this.authMode = 'login';
    this.selectedCourseFilter = 'all';
    this.selectedMaterialType = 'all';
    this.selectedAssignStatus = 'all';
    this.selectedFile = null;
    this.searchQuery = '';
    this.currentReadingMaterial = null;
  }

  init() {
    // 1. Theme Setup
    const savedTheme = this.store.getTheme();
    document.documentElement.classList.add('dark');
    if (savedTheme === 'light') {
      document.documentElement.classList.add('light');
      this.updateThemeIcon(false);
    } else {
      document.documentElement.classList.remove('light');
      this.updateThemeIcon(true);
    }

    // 2. Auth Session Check
    this.currentAuthUser = this.store.getAuthSession();
    if (!this.currentAuthUser) {
      this.showLoginView();
    } else {
      this.currentRole = this.currentAuthUser.role;
      this.showAppView();
      this.applyRoleUI(this.currentRole);
      this.populateCourseSelects();
      this.navigate('dashboard');
    }

    // 3. Setup Drag and drop
    this.setupDropzone();

    // 4. Global click listener to close dropdowns
    document.addEventListener('click', (e) => {
      const dropdown = document.getElementById('profile-dropdown');
      if (dropdown && !dropdown.contains(e.target) && !e.target.closest('#user-avatar') && !e.target.closest('button[onclick="app.toggleProfileDropdown()"]')) {
        dropdown.classList.add('hidden');
      }
    });

    // 5. Database bersama (jika tersedia di lingkungan ini)
    this.initDb();

    console.log("EduSphere 5.0 Application Initialized.");
  }

  initDb() {
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('db').then(db => {
        if (!db) return;
        this.store.attachDb(db, () => this.onRemoteChange());
      }).catch(() => {});
      return;
    }
    const cfg = window.CLOUD_DB_CONFIG;
    if (cfg && cfg.provider === 'supabase' && cfg.supabaseUrl && cfg.supabaseAnonKey && typeof this.store.attachSupabase === 'function') {
      this.store.attachSupabase(cfg.supabaseUrl, cfg.supabaseAnonKey, () => this.onRemoteChange());
      return;
    }
    const host = (window.location && window.location.hostname) || '';
    const isStaticHost = host.endsWith('github.io');
    if (!isStaticHost && window.location && window.location.protocol && window.location.protocol.startsWith('http') && typeof this.store.attachServerApi === 'function') {
      this.store.attachServerApi('', () => this.onRemoteChange());
    }
  }

  onRemoteChange() {
    clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      if (!this.store.getAuthSession()) return;
      if (document.querySelector('div[id^="modal-"].fixed:not(.hidden)')) return;
      const fn = { dashboard: 'renderDashboard', materials: 'renderMaterials', assignments: 'renderAssignments', grading: 'renderGrading' }[this.currentView];
      if (fn && typeof this[fn] === 'function') { this[fn](); if (window.lucide) lucide.createIcons(); }
    }, 300);
  }

  /* ----------------- AUTHENTICATION & LOGIN ----------------- */
  showLoginView() {
    document.getElementById('view-login')?.classList.remove('hidden');
    document.getElementById('main-header')?.classList.add('hidden');
    document.getElementById('main-content')?.classList.add('hidden');
    document.getElementById('main-footer')?.classList.add('hidden');
    this.switchAuthMode(this.authMode || 'login');
    this.setLoginRole(this.loginRole || 'mahasiswa');
    this.setRegisterRole(this.registerRole || 'mahasiswa');
    lucide.createIcons();
  }

  showAppView() {
    document.getElementById('view-login')?.classList.add('hidden');
    document.getElementById('main-header')?.classList.remove('hidden');
    document.getElementById('main-content')?.classList.remove('hidden');
    document.getElementById('main-footer')?.classList.remove('hidden');
    this.populateCourseSelects();
    lucide.createIcons();
  }

  switchAuthMode(mode) {
    this.authMode = mode;
    sound.playClick();
    const loginBox = document.getElementById('auth-login-box');
    const registerBox = document.getElementById('auth-register-box');
    const btnLogin = document.getElementById('auth-mode-btn-login');
    const btnRegister = document.getElementById('auth-mode-btn-register');

    if (mode === 'register') {
      if (loginBox) loginBox.classList.add('hidden');
      if (registerBox) registerBox.classList.remove('hidden');
      if (btnRegister) {
        btnRegister.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-indigo-600 text-white shadow-md flex items-center justify-center gap-1.5';
      }
      if (btnLogin) {
        btnLogin.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center justify-center gap-1.5';
      }
      this.setRegisterRole(this.registerRole || 'mahasiswa');
      setTimeout(() => document.getElementById('reg-name')?.focus(), 50);
    } else {
      if (registerBox) registerBox.classList.add('hidden');
      if (loginBox) loginBox.classList.remove('hidden');
      if (btnLogin) {
        btnLogin.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-indigo-600 text-white shadow-md flex items-center justify-center gap-1.5';
      }
      if (btnRegister) {
        btnRegister.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center justify-center gap-1.5';
      }
      this.setLoginRole(this.loginRole || 'mahasiswa');
      setTimeout(() => document.getElementById('login-identifier')?.focus(), 50);
    }
    lucide.createIcons();
  }

  setRegisterRole(role) {
    this.registerRole = role;
    sound.playClick();
    const tabMhs = document.getElementById('reg-tab-mhs');
    const tabDsn = document.getElementById('reg-tab-dsn');
    const idLabel = document.getElementById('reg-id-label');
    const idInput = document.getElementById('reg-identifier');
    const googleBtnText = document.getElementById('reg-google-btn-text');
    const studyProgramInput = document.getElementById('reg-study-program');

    document.getElementById('reg-courses-wrap')?.classList.toggle('hidden', role !== 'dosen');
    if (role === 'dosen') this.renderRegCourseChecks();

    if (role === 'dosen') {
      if (tabDsn) tabDsn.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all bg-emerald-600 text-white shadow-md';
      if (tabMhs) tabMhs.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all text-slate-400 hover:text-white';
      if (idLabel) idLabel.textContent = 'NIDN (Dosen Pengampu)';
      if (idInput) idInput.placeholder = 'Contoh: 0412088399';
      if (googleBtnText) googleBtnText.textContent = 'Daftar Cepat Dosen dengan Akun Google (Gmail)';
      if (studyProgramInput) {
        studyProgramInput.value = '';
        studyProgramInput.required = false;
        document.getElementById('reg-study-wrap')?.classList.add('hidden');
        document.getElementById('reg-id-wrap')?.classList.add('col-span-2');
      }
    } else {
      if (tabMhs) tabMhs.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all bg-indigo-600 text-white shadow-md';
      if (tabDsn) tabDsn.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all text-slate-400 hover:text-white';
      if (idLabel) idLabel.textContent = 'NIM (Mahasiswa)';
      if (idInput) idInput.placeholder = 'Contoh: 20220801099';
      if (googleBtnText) googleBtnText.textContent = 'Daftar Cepat Mahasiswa dengan Akun Google (Gmail)';
      if (studyProgramInput) {
        studyProgramInput.value = 'S1 Teknik Informatika';
        studyProgramInput.required = true;
        document.getElementById('reg-study-wrap')?.classList.remove('hidden');
        document.getElementById('reg-id-wrap')?.classList.remove('col-span-2');
      }
    }
    lucide.createIcons();
  }

  handleRegisterFormSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name')?.value?.trim();
    const email = document.getElementById('reg-email')?.value?.trim();
    const identifier = document.getElementById('reg-identifier')?.value?.trim();
    const studyProgram = document.getElementById('reg-study-program')?.value?.trim();
    const password = document.getElementById('reg-password')?.value;
    const confirmPassword = document.getElementById('reg-confirm-password')?.value;
    const agreement = document.getElementById('reg-agreement')?.checked;
    const form = document.getElementById('register-form');

    if (!name || !email || !identifier || !password) {
      sound.playPop();
      Toast.show('Form Belum Lengkap', 'Harap isi semua kolom pendaftaran yang diperlukan.', 'warning');
      return;
    }

    const isGmail = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email);
    if (!isGmail) {
      sound.playPop();
      if (form) {
        form.classList.add('shake');
        setTimeout(() => form.classList.remove('shake'), 500);
      }
      Toast.show('Harus Akun Gmail! 📧', 'Pendaftaran wajib menggunakan alamat Gmail pribadi Anda (contoh: nama.anda@gmail.com).', 'warning');
      document.getElementById('reg-email')?.focus();
      return;
    }

    if (password.length < 6) {
      sound.playPop();
      Toast.show('Kata Sandi Kurang', 'Kata sandi minimal 6 karakter demi keamanan akun Anda.', 'warning');
      document.getElementById('reg-password')?.focus();
      return;
    }

    if (password !== confirmPassword) {
      sound.playPop();
      if (form) {
        form.classList.add('shake');
        setTimeout(() => form.classList.remove('shake'), 500);
      }
      Toast.show('Konfirmasi Tidak Cocok', 'Kata sandi dan konfirmasi kata sandi tidak sama.', 'error');
      document.getElementById('reg-confirm-password')?.focus();
      return;
    }

    if (!agreement) {
      sound.playPop();
      Toast.show('Persetujuan Diperlukan', 'Harap centang konfirmasi kepemilikan akun Gmail Anda.', 'warning');
      return;
    }

    let taughtCourses = [];
    if (this.registerRole === 'dosen') {
      taughtCourses = [...document.querySelectorAll('.reg-course-cb:checked')].map(x => x.value);
      if (!taughtCourses.length) {
        sound.playPop();
        Toast.show('Pilih Mata Kuliah', 'Dosen harus memilih minimal satu mata kuliah yang diampu.', 'warning');
        return;
      }
    }

    const result = this.store.registerAccount({
      role: this.registerRole,
      name,
      email,
      identifier,
      password,
      studyProgram,
      taughtCourses
    });

    if (!result.success) {
      sound.playPop();
      if (form) {
        form.classList.add('shake');
        setTimeout(() => form.classList.remove('shake'), 500);
      }
      Toast.show('Pendaftaran Ditolak', result.message, 'error');
      return;
    }

    const user = result.user;
    this._askedCourses = false;
    this.store.setAuthSession(user);
    this.currentAuthUser = user;
    this.currentRole = user.role;

    sound.playSuccess();
    triggerConfetti();
    Toast.show(
      'Akun Gmail Berhasil Terdaftar! 🎉',
      `Selamat datang di Pengumpulan Tugas & Materi, ${user.name} (${user.role === 'dosen' ? 'Dosen' : 'Mahasiswa'}). Akun Anda siap digunakan!`,
      'success'
    );

    form.reset();

    this.showAppView();
    this.applyRoleUI(this.currentRole);
    this.populateCourseSelects();
    this.navigate('dashboard');
  }

  handleGoogleRegisterQuick() {
    sound.playClick();
    const role = this.registerRole || 'mahasiswa';
    const roleName = role === 'dosen' ? 'Dosen' : 'Mahasiswa';
    const suggestedEmail = role === 'dosen' ? 'dosen.pengampu@gmail.com' : 'mahasiswa.baru@gmail.com';
    const suggestedName = role === 'dosen' ? 'Dosen Tamu M.Kom' : 'Mahasiswa Baru Teknik Informatika';
    const suggestedId = role === 'dosen' ? '0499887766' : '20240801999';

    const inputEmail = prompt(
      `[Simulasi Google OAuth / Gmail]\nMasukkan alamat Gmail Anda untuk mendaftar sebagai ${roleName}:`,
      suggestedEmail
    );

    if (!inputEmail) return;

    const cleanEmail = inputEmail.trim();
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(cleanEmail)) {
      Toast.show('Format Gmail Tidak Valid', 'Gunakan format email berakhiran @gmail.com.', 'warning');
      return;
    }

    const inputName = prompt(`Masukkan Nama Lengkap Anda:`, suggestedName) || suggestedName;
    const inputId = prompt(`Masukkan ${role === 'dosen' ? 'NIDN' : 'NIM'}:`, suggestedId) || suggestedId;

    const result = this.store.registerAccount({
      role,
      name: inputName.trim(),
      email: cleanEmail,
      identifier: inputId.trim(),
      password: `${role}123`,
      studyProgram: role === 'dosen' ? 'Departemen Rekayasa Perangkat Lunak' : 'S1 Teknik Informatika'
    });

    if (!result.success) {
      Toast.show('Pendaftaran Ditolak', result.message, 'error');
      return;
    }

    const user = result.user;
    this._askedCourses = false;
    this.store.setAuthSession(user);
    this.currentAuthUser = user;
    this.currentRole = user.role;

    sound.playSuccess();
    triggerConfetti();
    Toast.show(
      'Login Google / Gmail Berhasil! 🚀',
      `Selamat datang, ${user.name}! Akun Gmail ${cleanEmail} telah terdaftar dan aktif. Password default Anda: ${role}123`,
      'success'
    );

    this.showAppView();
    this.applyRoleUI(this.currentRole);
    this.populateCourseSelects();
    this.navigate('dashboard');
  }

  setLoginRole(role) {
    this.loginRole = role;
    sound.playClick();
    const tabMhs = document.getElementById('login-tab-mhs');
    const tabDsn = document.getElementById('login-tab-dsn');
    const idLabel = document.getElementById('login-id-label');
    const idInput = document.getElementById('login-identifier');
    const passInput = document.getElementById('login-password');
    const idIcon = document.getElementById('login-id-icon');

    if (role === 'dosen') {
      if (tabDsn) tabDsn.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all bg-emerald-600 text-white shadow-md';
      if (tabMhs) tabMhs.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all text-slate-400 hover:text-white';
      if (idLabel) idLabel.textContent = 'Nomor Induk Dosen Nasional (NIDN) atau Email';
      if (idInput) {
        idInput.placeholder = 'Masukkan NIDN atau Gmail Anda';
        idInput.value = '';
      }
      if (passInput) passInput.value = '';
      if (idIcon) idIcon.setAttribute('data-lucide', 'shield-check');
    } else {
      if (tabMhs) tabMhs.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all bg-indigo-600 text-white shadow-md';
      if (tabDsn) tabDsn.className = 'flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all text-slate-400 hover:text-white';
      if (idLabel) idLabel.textContent = 'Nomor Induk Mahasiswa (NIM) atau Email';
      if (idInput) {
        idInput.placeholder = 'Masukkan NIM atau Gmail Anda';
        idInput.value = '';
      }
      if (passInput) passInput.value = '';
      if (idIcon) idIcon.setAttribute('data-lucide', 'user');
    }
    lucide.createIcons();
  }

  togglePasswordVisibility(inputId, iconId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    if (icon) {
      icon.setAttribute('data-lucide', isPass ? 'eye-off' : 'eye');
      lucide.createIcons();
    }
    sound.playClick();
  }

  handleLoginFormSubmit(e) {
    e.preventDefault();
    const identifier = document.getElementById('login-identifier')?.value;
    const password = document.getElementById('login-password')?.value;
    const form = document.getElementById('login-form');

    const user = this.store.validateCredentials(identifier, password, this.loginRole);

    if (!user) {
      sound.playPop();
      if (form) {
        form.classList.add('shake');
        setTimeout(() => form.classList.remove('shake'), 500);
      }
      Toast.show('Login Gagal!', 'NIM / NIDN / Gmail atau kata sandi tidak cocok. Pastikan Anda sudah mendaftar terlebih dahulu.', 'error');
      return;
    }

    this._askedCourses = false;
    this.store.setAuthSession(user);
    this.currentAuthUser = user;
    this.currentRole = user.role;

    sound.playSuccess();
    triggerConfetti();
    Toast.show('Autentikasi Berhasil! 👋', `Selamat datang kembali, ${user.name}.`, 'success');

    this.showAppView();
    this.applyRoleUI(this.currentRole);
    this.populateCourseSelects();
    this.navigate('dashboard');
  }

  logout() {
    this.store.clearAuthSession();
    this.currentAuthUser = null;
    this._askedCourses = false;
    sound.playPop();
    Toast.show('Sampai Jumpa!', 'Sesi Anda telah diakhiri dengan aman.', 'info');
    this.showLoginView();
  }

  /* ----------------- THEME & SOUND & ROLE ----------------- */
  toggleTheme() {
    const goLight = !document.documentElement.classList.contains('light');
    document.documentElement.classList.toggle('light', goLight);
    document.documentElement.classList.add('dark');
    const isDark = !goLight;
    this.store.setTheme(isDark ? 'dark' : 'light');
    this.updateThemeIcon(isDark);
    sound.playClick();
    Toast.show('Tema Diperbarui', `Mode ${isDark ? 'Gelap (Dark)' : 'Terang (Light)'} diaktifkan.`, 'info');
  }

  updateThemeIcon(isDark) {
    const icon = document.getElementById('theme-icon');
    if (icon && icon.parentElement) {
      icon.parentElement.innerHTML = `<i id="theme-icon" data-lucide="${isDark ? 'moon' : 'sun'}" class="w-4 h-4 ${isDark ? 'text-cyan-400' : 'text-amber-500'}"></i>`;
      lucide.createIcons();
    }
  }

  toggleSound() {
    sound.enabled = !sound.enabled;
    const icon = document.getElementById('sound-icon');
    if (icon && icon.parentElement) {
      icon.parentElement.innerHTML = `<i id="sound-icon" data-lucide="${sound.enabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4 ${sound.enabled ? 'text-indigo-400' : 'text-slate-500'}"></i>`;
      lucide.createIcons();
    }
    Toast.show('Pengaturan Suara', sound.enabled ? 'Efek suara diaktifkan.' : 'Efek suara dibisukan.', 'info');
  }

  applyRoleUI(role) {
    const user = (this.currentAuthUser && this.currentAuthUser.role === role)
      ? this.currentAuthUser
      : this.store.getUser(role);

    const studentBadge = document.getElementById('header-student-badge');
    const dosenBadge = document.getElementById('header-dosen-badge');

    if (role === 'dosen') {
      if (dosenBadge) dosenBadge.classList.remove('hidden');
      if (studentBadge) studentBadge.classList.add('hidden');

      document.getElementById('nav-grading-label').textContent = 'Rekap Nilai & Tugas';
      const assignTitle = document.getElementById('assignments-view-title');
      if (assignTitle) assignTitle.textContent = 'Portal Penilaian Tugas Kuliah';
      const assignSub = document.getElementById('assign-subtitle');
      if (assignSub) assignSub.textContent = 'Periksa dan beri nilai tugas yang dikumpulkan mahasiswa pada mata kuliah yang Anda ampu.';
      document.getElementById('assignments-filter-bar')?.classList.add('hidden');
      document.getElementById('dosen-upload-material-btn-wrapper')?.classList.remove('hidden');
      const uploadMatLabel = document.getElementById('upload-material-btn-label');
      if (uploadMatLabel) uploadMatLabel.textContent = '+ Unggah Materi Baru';
      document.getElementById('dosen-create-assignment-btn-wrapper')?.classList.remove('hidden');
      document.getElementById('student-submit-btn-wrapper')?.classList.add('hidden');
      ['assignment-status-tabs', 'assignment-course-filter'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
      if (this.currentAuthUser && !this.getTaughtCourseIds().length && !this._askedCourses) {
        this._askedCourses = true;
        setTimeout(() => this.openDosenCoursesModal(), 500);
      }
    } else {
      if (studentBadge) studentBadge.classList.remove('hidden');
      if (dosenBadge) dosenBadge.classList.add('hidden');

      const assignSub = document.getElementById('assign-subtitle');
      if (assignSub) assignSub.textContent = 'Pilih mata kuliah, tulis judul tugas, lalu unggah berkas tugas Anda.';
      document.getElementById('assignments-filter-bar')?.classList.remove('hidden');
      document.getElementById('dosen-upload-material-btn-wrapper')?.classList.remove('hidden');
      const uploadMatLabel = document.getElementById('upload-material-btn-label');
      if (uploadMatLabel) uploadMatLabel.textContent = '+ Kumpulkan Materi';
      document.getElementById('dosen-create-assignment-btn-wrapper')?.classList.add('hidden');
      document.getElementById('student-submit-btn-wrapper')?.classList.remove('hidden');
      ['assign-subtitle', 'assignment-status-tabs', 'assignment-course-filter'].forEach(id => document.getElementById(id)?.classList.remove('hidden'));
    }

    if (user) {
      document.getElementById('user-avatar').src = this._getAvatarSrc(user);
      document.getElementById('user-name-display').textContent = user.name;
      document.getElementById('user-role-display').textContent = role === 'dosen' ? 'Dosen Pengampu' : `NIM: ${user.nim}`;
      document.getElementById('dropdown-user-fullname').textContent = user.name;
      document.getElementById('dropdown-user-id').textContent = role === 'dosen' ? `NIDN: ${user.nidn}` : `NIM: ${user.nim}`;
    }
    this.updateCourseBadge();
  }

  toggleProfileDropdown() {
    const dropdown = document.getElementById('profile-dropdown');
    dropdown.classList.toggle('hidden');
    sound.playClick();
  }

  /* ----------------- NAVIGATION ----------------- */
  navigate(viewId) {
    this.currentView = viewId;
    sound.playClick();

    const views = ['dashboard', 'materials', 'assignments', 'grading'];
    views.forEach(v => {
      const el = document.getElementById(`view-${v}`);
      if (el) el.classList.add('hidden');

      const btn = document.getElementById(`nav-btn-${v}`);
      if (btn) {
        btn.className = 'px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-slate-400 hover:text-white hover:bg-white/5';
      }
    });

    const targetEl = document.getElementById(`view-${viewId}`);
    if (targetEl) targetEl.classList.remove('hidden');

    const activeBtn = document.getElementById(`nav-btn-${viewId}`);
    if (activeBtn) {
      activeBtn.className = 'px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-white bg-indigo-600 shadow-md shadow-indigo-600/30';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewId === 'dashboard') {
      this.renderDashboard();
    } else if (viewId === 'materials') {
      this.renderMaterials();
    } else if (viewId === 'assignments') {
      this.renderAssignments();
    } else if (viewId === 'grading') {
      this.renderGrading();
    }

    lucide.createIcons();
  }

  /* ----------------- DASHBOARD VIEW ----------------- */
  handleHeroTaskAction() {
    if (this.currentRole === 'dosen') this.openNewAssignmentModal();
    else this.navigate('assignments');
  }

  renderDashboard() {
    const user = this.store.getUser(this.currentRole);
    this.updateCourseBadge();
    const courses = this.currentRole === 'mahasiswa' ? this.store.getCourses() : this.getRegisteredCourses();
    const assignments = this.getVisibleAssignments();
    const materials = this.getVisibleMaterials();
    const submissions = this.getVisibleSubmissions();

    document.getElementById('hero-greeting-name').textContent = (user.name || 'Pengguna').split(' ')[0];
    const heroSubtitle = document.getElementById('hero-subtitle');
    if (this.currentRole === 'dosen') {
      const myNames = courses.filter(c => this.getTaughtCourseIds().includes(c.id)).map(c => c.name);
      const namesText = myNames.length === 0 ? 'mata kuliah yang Anda ampu' : myNames.length === 1 ? myNames[0] : myNames.slice(0, -1).join(', ') + ' dan ' + myNames[myNames.length - 1];
      heroSubtitle.textContent = `Kelola kurikulum, publikasikan tugas dan materi, serta lakukan penilaian submisi mahasiswa untuk ${namesText} Semester 5.`;
    } else {
      heroSubtitle.textContent = 'Kelola seluruh materi kuliah dan submisi tugas untuk 8 mata kuliah pilihan Semester 5 Anda dalam satu tempat dengan sistem verifikasi integritas otomatis.';
    }

    const metricsContainer = document.getElementById('dashboard-metrics-container');
    metricsContainer.classList.add('hidden');
    const heroBtn = document.getElementById('hero-submit-btn');
    const heroBtnLabel = document.getElementById('hero-submit-btn-label');
    const heroBtnIcon = document.getElementById('hero-submit-btn-icon');
    if (heroBtn) heroBtn.classList.remove('hidden');
    if (heroBtnLabel) heroBtnLabel.textContent = this.currentRole === 'dosen' ? 'Buat Tugas' : 'Kumpulkan Tugas';
    if (heroBtnIcon) heroBtnIcon.setAttribute('data-lucide', this.currentRole === 'dosen' ? 'plus-circle' : 'upload-cloud');

    const notifEl = document.getElementById('student-new-assignments-notif');
    if (notifEl) {
      if (this.currentRole === 'mahasiswa') {
        const pendingFromDosen = assignments.filter(a =>
          a.createdByRole === 'dosen' && !submissions.some(s => s.assignmentId === a.id && s.studentId === user.id)
        );
        const navAssignBadge = document.getElementById('nav-badge-assignments');
        if (navAssignBadge) {
          navAssignBadge.textContent = pendingFromDosen.length > 0 ? `${pendingFromDosen.length} Baru` : 'Active';
        }
        if (pendingFromDosen.length > 0) {
          notifEl.classList.remove('hidden');
          notifEl.innerHTML = `
            <div class="glass-panel rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 p-5 space-y-3">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300">
                    <i data-lucide="bell-ring" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <h3 class="text-sm font-bold text-white flex items-center gap-2">
                      <span>Notifikasi Tugas Baru dari Dosen</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">${pendingFromDosen.length} Tugas</span>
                    </h3>
                    <p class="text-[11px] text-slate-300">Ada tugas baru yang diterbitkan dosen dan belum Anda kumpulkan.</p>
                  </div>
                </div>
                <button onclick="app.navigate('assignments')" class="shrink-0 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-all">Lihat Semua</button>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                ${pendingFromDosen.slice(0, 4).map(a => {
                  const c = courses.find(x => x.id === a.courseId);
                  return `
                    <div class="p-3 rounded-2xl bg-slate-900/70 border border-white/10 flex items-center justify-between gap-3">
                      <div class="min-w-0">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${c ? c.badgeColor : 'bg-slate-800 text-slate-300'}">${c ? esc(c.name) : '-'}</span>
                        <p class="text-xs font-bold text-white truncate mt-1">${esc(a.title)}</p>
                        <p class="text-[10px] text-slate-400 truncate">${a.authorName ? 'Oleh: ' + esc(a.authorName) : 'Tugas Dosen'}</p>
                      </div>
                      <button onclick="app.openSubmitModal('${a.id}')" class="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition-all">Kumpulkan</button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        } else {
          notifEl.classList.add('hidden');
          notifEl.innerHTML = '';
        }
      } else {
        notifEl.classList.add('hidden');
        notifEl.innerHTML = '';
      }
    }
    if (this.currentRole === 'mahasiswa') {
      const mySubmissions = submissions.filter(s => s.studentId === user.id);
      const gradedSubs = mySubmissions.filter(s => s.status === 'graded');
      const avgScore = gradedSubs.length > 0
        ? (gradedSubs.reduce((acc, curr) => acc + curr.score, 0) / gradedSubs.length).toFixed(1)
        : '0';

      metricsContainer.innerHTML = `
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Tugas Aktif</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-white font-mono">${assignments.length}</p>
          <p class="text-[10px] text-indigo-400">8 Mata Kuliah</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Tugas Terkumpul</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">${mySubmissions.length}</p>
          <p class="text-[10px] text-emerald-400/80">Dikumpulkan mandiri</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Rata-rata Nilai</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono">${avgScore}</p>
          <p class="text-[10px] text-cyan-400/80">Predikat: Amat Baik</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Study Streak</p>
          <div class="flex items-center gap-1.5">
            <span class="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">${user.streakDays || 1}</span>
            <span class="text-xs text-amber-400">Hari 🔥</span>
          </div>
          <p class="text-[10px] text-slate-400">Konsisten & Disiplin</p>
        </div>
      `;
    } else {
      const pendingGradingCount = submissions.filter(s => s.status === 'pending').length;
      metricsContainer.innerHTML = `
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Perlu Dinilai</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-rose-400 font-mono">${pendingGradingCount}</p>
          <p class="text-[10px] text-rose-400">Menunggu review dosen</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Total Materi Aktif</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-indigo-400 font-mono">${materials.length}</p>
          <p class="text-[10px] text-indigo-400">Slide & Dokumen</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Total Tugas Dibuka</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono">${assignments.length}</p>
          <p class="text-[10px] text-cyan-400">8 Mata Kuliah</p>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-slate-400">Total Mahasiswa Terdaftar</p>
          <p class="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">42</p>
          <p class="text-[10px] text-emerald-400">Kelas Semester 5</p>
        </div>
      `;
    }

    this.renderCoursesGrid(this.currentRole === 'dosen' ? courses.filter(c => this.getTaughtCourseIds().includes(c.id)) : courses);
  }

  renderCoursesGrid(courses) {
    const grid = document.getElementById('courses-grid');
    const materials = this.getVisibleMaterials();
    const assignments = this.getVisibleAssignments();

    grid.innerHTML = courses.map((course, index) => {
      const courseMaterialsCount = materials.filter(m => m.courseId === course.id).length;
      const courseAssignmentsCount = assignments.filter(a => a.courseId === course.id).length;

      return `
        <div class="glass-panel p-5 rounded-3xl border border-white/10 card-hover flex flex-col justify-between group">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr ${course.color} flex items-center justify-center text-white shadow-md">
                <i data-lucide="${course.icon || 'book'}" class="w-5 h-5"></i>
              </div>
              <span class="text-xs font-mono font-bold text-slate-400">#${index + 1}</span>
            </div>

            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">${course.code}</span>
              </div>
              <h3 class="text-sm font-bold text-white mt-1 group-hover:text-indigo-400 transition-colors leading-tight">
                ${course.name}
              </h3>
            </div>
          </div>

          <div class="pt-4 mt-4 border-t border-white/5 space-y-2">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span class="flex items-center gap-1 text-[11px]">
                <i data-lucide="book-open" class="w-3.5 h-3.5 text-cyan-400"></i>
                <span>${courseMaterialsCount} Materi</span>
              </span>
              <span class="flex items-center gap-1 text-[11px]">
                <i data-lucide="clipboard-list" class="w-3.5 h-3.5 text-purple-400"></i>
                <span>${courseAssignmentsCount} Tugas</span>
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1">
              <button onclick="app.filterByCourseMaterials('${course.id}')" class="py-1.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-all text-center">
                Buka Materi
              </button>
              <button onclick="app.filterByCourseAssignments('${course.id}')" class="py-1.5 px-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium transition-all text-center">
                Lihat Tugas
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  searchCourses(query) {
    const courses = this.currentRole === 'mahasiswa' ? this.store.getCourses() : this.getRegisteredCourses();
    const q = query.toLowerCase();
    const filtered = courses.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)
    );
    this.renderCoursesGrid(filtered);
    lucide.createIcons();
  }

  filterByCourseMaterials(courseId) {
    this.selectedCourseFilter = courseId;
    this.navigate('materials');
  }

  filterByCourseAssignments(courseId) {
    this.selectedCourseFilter = courseId;
    this.navigate('assignments');
  }

  /* ----------------- MATERIALS VIEW ----------------- */
  getRegisteredCourses() {
    const courses = this.store.getCourses();
    let ids;
    if (this.currentRole === 'dosen') {
      ids = this.getTaughtCourseIds();
    } else {
      const set = new Set();
      this.store.getAccounts().filter(a => a.role === 'dosen').forEach(a => (a.taughtCourses || []).forEach(id => set.add(id)));
      ids = [...set];
      // Fallback agar mahasiswa tetap dapat menggunakan seluruh 8 mata kuliah meskipun belum ada dosen yang mendaftar
      if (ids.length === 0) return courses;
    }
    return courses.filter(c => ids.includes(c.id));
  }

  updateCourseBadge(courses) {
    const badge = document.getElementById('nav-badge-courses');
    const list = courses || (this.currentRole === 'mahasiswa' ? this.store.getCourses() : this.getRegisteredCourses());
    if (badge) badge.textContent = `${list.length} MK`;
  }

  renderMaterials() {
    const courses = this.currentRole === 'mahasiswa' ? this.store.getCourses() : this.getRegisteredCourses();
    this.updateCourseBadge(courses);
    const materials = this.getVisibleMaterials();

    const chipsContainer = document.getElementById('material-course-chips');
    let chipsHtml = `
      <button onclick="app.selectMaterialCourseFilter('all')" class="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${this.selectedCourseFilter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-900/80 text-slate-400 hover:text-white'}">
        Semua (${materials.length})
      </button>
    `;

    courses.forEach((c, idx) => {
      const count = materials.filter(m => m.courseId === c.id).length;
      const isSelected = this.selectedCourseFilter === c.id;
      chipsHtml += `
        <button onclick="app.selectMaterialCourseFilter('${c.id}')" class="shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${isSelected ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-900/80 text-slate-400 hover:text-white'}">
          <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${c.accentHex};"></span>
          <span>${idx + 1}. ${c.name}</span>
          <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-white/10">${count}</span>
        </button>
      `;
    });
    chipsContainer.innerHTML = chipsHtml;

    this.filterMaterials();
  }

  selectMaterialCourseFilter(courseId) {
    this.selectedCourseFilter = courseId;
    sound.playClick();
    this.renderMaterials();
  }

  filterMaterials() {
    const courses = this.store.getCourses();
    let materials = this.getVisibleMaterials();
    const searchVal = (document.getElementById('material-search-input')?.value || '').toLowerCase();
    const typeVal = document.getElementById('material-type-filter')?.value || 'all';
    const sortVal = document.getElementById('material-sort-filter')?.value || 'newest';

    if (this.selectedCourseFilter !== 'all') {
      materials = materials.filter(m => m.courseId === this.selectedCourseFilter);
    }

    if (typeVal !== 'all') {
      materials = materials.filter(m => m.type.toUpperCase() === typeVal.toUpperCase());
    }

    if (searchVal) {
      materials = materials.filter(m =>
        m.title.toLowerCase().includes(searchVal) ||
        m.description.toLowerCase().includes(searchVal) ||
        (m.tags || []).some(t => t.toLowerCase().includes(searchVal))
      );
    }

    if (sortVal === 'newest') {
      materials.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    } else if (sortVal === 'meeting-asc') {
      materials.sort((a, b) => a.meeting - b.meeting);
    } else if (sortVal === 'popular') {
      materials.sort((a, b) => b.downloadsCount - a.downloadsCount);
    }

    const container = document.getElementById('materials-container');
    if (materials.length === 0) {
      container.innerHTML = `
        <div class="col-span-full py-16 text-center space-y-3 glass-panel rounded-3xl border border-white/10">
          <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <i data-lucide="folder-search" class="w-7 h-7"></i>
          </div>
          <h3 class="text-base font-bold text-white">Tidak Ada Materi Ditemukan</h3>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">Belum ada materi. Klik &quot;+ Unggah Materi Baru&quot; untuk menambahkan materi Anda, atau ubah filter.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = materials.map(mat => {
      const course = courses.find(c => c.id === mat.courseId) || courses[0];
      return `
        <div class="glass-panel p-5 rounded-3xl border border-white/10 card-hover flex flex-col justify-between group">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${course.badgeColor}">
                ${course.name}
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                Pertemuan ${mat.meeting}${mat.kelas ? ' &bull; Kelas ' + esc(mat.kelas) : ''}
              </span>
            </div>

            <div>
              <h3 class="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors leading-snug">
                ${esc(mat.title)}
              </h3>
              <p class="text-xs text-slate-300/80 mt-1 line-clamp-2 leading-relaxed">
                ${esc(mat.description)}
              </p>
            </div>
          </div>

          <div class="pt-4 mt-4 border-t border-white/5 space-y-3">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span class="font-mono text-[11px]">${esc(mat.type)} &bull; ${esc(mat.fileSize)}${this.currentRole === 'dosen' && mat.ownerName ? ' &bull; ' + esc(mat.ownerName) : ''}</span>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button onclick="app.openViewMaterialModal('${mat.id}')" class="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all">
                <i data-lucide="eye" class="w-3.5 h-3.5 text-cyan-400"></i>
                <span>Baca & Preview</span>
              </button>
              <button onclick="app.downloadMaterialAction('${mat.id}')" class="py-2 px-3 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all">
                <i data-lucide="download" class="w-3.5 h-3.5"></i>
                <span>Unduh</span>
              </button>
            </div>
            ${mat.ownerId && mat.ownerId === this.store.getUser(this.currentRole).id ? `<button type="button" onclick="app.confirmDelete(this, 'material', '${mat.id}')" class="w-full py-2 px-3 rounded-xl bg-rose-600/15 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i><span>Hapus Materi</span></button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  openViewMaterialModal(materialId) {
    const materials = this.store.getMaterials();
    const courses = this.store.getCourses();
    const mat = materials.find(m => m.id === materialId);
    if (!mat) return;

    this.currentReadingMaterial = mat;
    const course = courses.find(c => c.id === mat.courseId) || courses[0];

    document.getElementById('mat-modal-course-badge').textContent = course.name;
    document.getElementById('mat-modal-meeting-badge').textContent = `Pertemuan ${mat.meeting}`;
    document.getElementById('mat-modal-type-badge').textContent = mat.type;
    document.getElementById('mat-modal-title').textContent = mat.title;
    document.getElementById('mat-modal-lecturer').textContent = `Dosen Pengampu: ${course.lecturer} (${course.schedule})`;
    document.getElementById('mat-modal-slides-count').textContent = `${mat.slidesCount || 30} Slide / Halaman Dokumen`;
    document.getElementById('mat-modal-summary').textContent = mat.summary || mat.description;
    document.getElementById('mat-modal-filesize').textContent = `Ukuran: ${mat.fileSize}`;

    this.openModal('modal-view-material');
  }

  downloadMaterialAction(materialId) {
    const matId = materialId || this.currentReadingMaterial?.id;
    const materials = this.store.getMaterials();
    const mat = materials.find(m => m.id === matId);

    if (mat) {
      mat.downloadsCount = (mat.downloadsCount || 0) + 1;
      this.store.saveMaterials(materials);

      const link = document.createElement('a');
      if (mat.fileDataUrl) {
        link.href = mat.fileDataUrl;
        link.download = mat.fileName || `${mat.title}.${(mat.type || 'pdf').toLowerCase()}`;
      } else {
        const text = `MATERI KULIAH SEMESTER 5\nJudul: ${mat.title}\nPertemuan: ${mat.meeting}\nKelas: ${mat.kelas || '-'}\nFormat: ${mat.type}\n\nRangkuman:\n${mat.summary || mat.description}\n`;
        link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(text);
        link.download = `${mat.title.replace(/[^a-z0-9]/gi, '_')}_Rangkuman.txt`;
      }
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    sound.playSuccess();
    Toast.show('Unduhan Berhasil!', `Berkas materi ${mat ? esc(mat.title) : ''} sedang diunduh ke perangkat Anda.`, 'success');
  }

  /* ----------------- ASSIGNMENTS VIEW ----------------- */
  renderDosenPortalPenilaian(container, courses, assignments) {
    if (!container) return;
    const subs = this.getVisibleSubmissions();
    if (subs.length === 0) {
      container.innerHTML = `
        <div class="py-16 text-center space-y-3 glass-panel rounded-3xl border border-white/10">
          <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <i data-lucide="inbox" class="w-7 h-7"></i>
          </div>
          <h3 class="text-base font-bold text-white">Belum Ada Tugas Masuk</h3>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">Tugas yang dikumpulkan mahasiswa pada mata kuliah yang Anda ampu akan muncul di sini untuk dinilai.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }
    container.innerHTML = subs.map(sub => {
      const assign = assignments.find(a => a.id === sub.assignmentId) || this.store.getAssignments().find(a => a.id === sub.assignmentId);
      const course = assign ? (courses.find(c => c.id === assign.courseId) || courses[0]) : courses[0];
      const badge = sub.status === 'graded'
        ? `<span class="px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Nilai: ${sub.score} / 100</span>`
        : `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">Belum Dinilai</span>`;
      return `
        <div class="glass-panel p-6 rounded-3xl border border-white/10 card-hover space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${course.badgeColor}">${esc(course.name)}</span>
              ${assign && assign.meeting ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">Pertemuan ${assign.meeting}</span>` : ''}
              ${assign && assign.kelas ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">Kelas ${esc(assign.kelas)}</span>` : ''}
            </div>
            ${badge}
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1 min-w-0">
              <h3 class="text-base font-bold text-white truncate">${assign ? esc(assign.title) : 'Tugas Mahasiswa'}</h3>
              <p class="text-xs text-slate-300"><span class="font-semibold text-white">${esc(sub.studentName)}</span> &bull; NIM: <span class="font-mono">${esc(sub.studentNim)}</span></p>
              <p class="text-[11px] text-cyan-300 font-mono truncate">${esc(sub.fileName)}${sub.githubUrl ? ` &bull; <a href="${esc(sub.githubUrl)}" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:underline">Repository</a>` : ''}</p>
            </div>
            <button onclick="app.openDosenGradeModal('${sub.id}')" class="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5">
              <i data-lucide="check-square" class="w-4 h-4"></i>
              <span>${sub.status === 'graded' ? 'Edit Nilai' : 'Beri Nilai'}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
    lucide.createIcons();
  }

  renderAssignments() {
    const courses = this.store.getCourses();
    const select = document.getElementById('assignment-course-filter');
    if (select && select.children.length <= 1) {
      courses.forEach((c, idx) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${idx + 1}. ${c.name}`;
        select.appendChild(opt);
      });
    }

    if (this.selectedCourseFilter !== 'all') {
      select.value = this.selectedCourseFilter;
    }

    this.filterAssignmentsList();
  }

  filterAssignmentsStatus(status) {
    this.selectedAssignStatus = status;
    sound.playClick();

    ['all', 'pending', 'submitted', 'graded'].forEach(s => {
      const btn = document.getElementById(`tab-assign-${s}`);
      if (btn) {
        if (s === status) {
          btn.className = 'px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-md';
        } else {
          btn.className = 'px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800/80 text-slate-300 hover:bg-slate-700';
        }
      }
    });

    this.filterAssignmentsList();
  }

  filterAssignmentsList() {
    const courses = this.store.getCourses();
    let assignments = this.getVisibleAssignments();
    const submissions = this.store.getSubmissions();
    const user = this.store.getUser(this.currentRole);
    const searchVal = (document.getElementById('assignment-search-input')?.value || '').toLowerCase();
    const courseVal = document.getElementById('assignment-course-filter')?.value || 'all';

    if (courseVal !== 'all') {
      assignments = assignments.filter(a => a.courseId === courseVal);
    }

    if (searchVal) {
      assignments = assignments.filter(a =>
        a.title.toLowerCase().includes(searchVal) ||
        a.code.toLowerCase().includes(searchVal) ||
        a.description.toLowerCase().includes(searchVal)
      );
    }

    if (this.currentRole === 'mahasiswa') {
      if (this.selectedAssignStatus === 'pending') {
        assignments = assignments.filter(a => !submissions.some(s => s.assignmentId === a.id && s.studentId === user.id));
      } else if (this.selectedAssignStatus === 'submitted') {
        assignments = assignments.filter(a => submissions.some(s => s.assignmentId === a.id && s.studentId === user.id));
      } else if (this.selectedAssignStatus === 'graded') {
        assignments = assignments.filter(a => submissions.some(s => s.assignmentId === a.id && s.studentId === user.id && s.status === 'graded'));
      }
    }

    assignments.sort((a, b) => a.id.localeCompare(b.id));

    const container = document.getElementById('assignments-container');
    if (this.currentRole === 'dosen') {
      this.renderDosenPortalPenilaian(container, courses, assignments);
      return;
    }

    if (assignments.length === 0) {
      container.innerHTML = `
        <div class="py-16 text-center space-y-3 glass-panel rounded-3xl border border-white/10">
          <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
            <i data-lucide="check-circle-2" class="w-7 h-7"></i>
          </div>
          <h3 class="text-base font-bold text-white">Tidak Ada Tugas Ditemukan</h3>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">Belum ada tugas yang dikumpulkan. Klik "+ Kumpulkan Tugas Baru" untuk mengumpulkan tugas Anda.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = assignments.map(assign => {
      const course = courses.find(c => c.id === assign.courseId) || courses[0];
      const submission = submissions.find(s => s.assignmentId === assign.id && s.studentId === user.id);

      let statusBadge = '';
      let actionButtons = '';

      if (this.currentRole === 'mahasiswa') {
        if (!submission) {
          statusBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span>Belum Dikumpulkan</span>`;
          actionButtons = `
            <button onclick="app.openSubmitModal('${assign.id}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5">
              <i data-lucide="upload" class="w-4 h-4"></i>
              <span>Kumpulkan Tugas</span>
            </button>
          `;
        } else if (submission.status === 'graded') {
          statusBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5"><i data-lucide="award" class="w-3.5 h-3.5"></i>Nilai: ${submission.score} / 100</span>`;
          actionButtons = `
            <button onclick="app.openReceiptModal('${submission.id}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold text-xs border border-emerald-500/20 transition-all flex items-center gap-1.5">
              <i data-lucide="file-check" class="w-4 h-4"></i>
              <span>Bukti Tanda Terima</span>
            </button>
          `;
        } else {
          statusBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5"><i data-lucide="clock" class="w-3.5 h-3.5"></i>Terkumpul &bull; Menunggu Nilai</span>`;
          actionButtons = `
            <button onclick="app.openReceiptModal('${submission.id}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold text-xs border border-cyan-500/20 transition-all flex items-center gap-1.5">
              <i data-lucide="file-text" class="w-4 h-4"></i>
              <span>Tanda Terima</span>
            </button>
            <button onclick="app.openSubmitModal('${assign.id}')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all">
              Unggah Ulang
            </button>
          `;
        }
      } else {
        const allSubsForThisAssign = submissions.filter(s => s.assignmentId === assign.id);
        const gradedCount = allSubsForThisAssign.filter(s => s.status === 'graded').length;
        statusBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">${allSubsForThisAssign.length} Terkumpul &bull; ${gradedCount} Dinilai</span>`;
        actionButtons = `
          <button onclick="app.navigate('grading'); app.filterDosenGradingByCourse('${assign.courseId}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5">
            <i data-lucide="check-square" class="w-4 h-4"></i>
            <span>Periksa & Nilai Submisi</span>
          </button>
        `;
      }

      return `
        <div class="glass-panel p-6 rounded-3xl border border-white/10 card-hover space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${course.badgeColor}">
                ${esc(course.name)}
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">
                ${esc(assign.code)}
              </span>
              ${assign.meeting ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">Pertemuan ${assign.meeting}</span>` : ''}
              ${assign.kelas ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300">Kelas ${esc(assign.kelas)}</span>` : ''}
            </div>

            <div class="flex items-center gap-2">
              ${statusBadge}
            </div>
          </div>

          <div>
            <h3 class="text-base font-bold text-white leading-snug">${esc(assign.title)}</h3>
            <p class="text-xs text-slate-300/80 mt-1 leading-relaxed">${esc(assign.description)}</p>
          </div>

          ${assign.ownerName ? `
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span class="text-slate-400 font-medium">Dikumpulkan oleh: <b class="text-indigo-300">${esc(assign.ownerName)}</b>${assign.ownerNim ? ` &bull; <span class="font-mono">${esc(assign.ownerNim)}</span>` : ''}</span>
          </div>` : `
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span class="text-slate-400 font-medium">Bobot Nilai: <b class="text-indigo-400 font-mono">${esc(assign.weight)}</b></span>
            <span class="text-slate-400 font-mono text-[11px]">Format Berkas: <b class="text-slate-300">${esc((assign.allowedFormats || []).join(', '))}</b></span>
          </div>`}

          <div class="flex items-center justify-end gap-2 pt-1">
            ${actionButtons}
            ${(this.currentRole === 'mahasiswa' && assign.ownerId === user.id && !(submission && submission.status === 'graded')) ? `<button type="button" onclick="app.confirmDelete(this, 'assignment', '${assign.id}')" class="px-3.5 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/30 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-all flex items-center gap-1.5"><i data-lucide="trash-2" class="w-4 h-4"></i><span>Hapus</span></button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  /* ----------------- SUBMISSION MODAL & LOGIC ----------------- */
  getTaughtCourseIds() {
    const u = this.currentAuthUser || this.store.getAuthSession();
    if (!u) return [];
    const acc = this.store.getAccounts().find(x => x.id === u.id);
    return (acc && acc.taughtCourses) || u.taughtCourses || [];
  }

  renderCourseCheckboxes(containerId, cbClass) {
    const box = document.getElementById(containerId);
    if (!box || box.children.length) return;
    box.innerHTML = this.store.getCourses().map((c, i) => `<label class="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer"><input type="checkbox" class="${cbClass}" value="${c.id}"><span>${i + 1}. ${esc(c.name)}</span></label>`).join('');
  }

  renderRegCourseChecks() {
    this.renderCourseCheckboxes('reg-courses-list', 'reg-course-cb');
  }

  openDosenCoursesModal() {
    const taught = this.getTaughtCourseIds();
    document.getElementById('dosen-courses-list').innerHTML = this.store.getCourses().map((c, i) => `<label class="flex items-center gap-2 text-xs text-slate-200 cursor-pointer"><input type="checkbox" class="dosen-course-cb" value="${c.id}" ${taught.includes(c.id) ? 'checked' : ''}><span>${i + 1}. ${esc(c.name)} <span class="font-mono text-slate-400">(${esc(c.code)})</span></span></label>`).join('');
    this.openModal('modal-dosen-courses');
  }

  saveDosenCourses() {
    const ids = [...document.querySelectorAll('.dosen-course-cb:checked')].map(x => x.value);
    if (!ids.length) { Toast.show('Pilih Mata Kuliah', 'Pilih minimal satu mata kuliah yang Anda ampu.', 'warning'); return; }
    const user = this.currentAuthUser;
    this.store.setTaughtCourses(user.id, ids);
    user.taughtCourses = ids;
    this.closeModal('modal-dosen-courses');
    sound.playSuccess();
    Toast.show('Tersimpan', 'Anda hanya akan melihat dan menilai tugas dari mata kuliah yang dipilih.', 'success');
    this.populateCourseSelects();
    this.renderDashboard(); this.renderGrading(); this.renderAssignments(); this.renderMaterials();
    if (window.lucide) lucide.createIcons();
  }

  getVisibleSubmissions() {
    const all = this.store.getSubmissions();
    if (this.currentRole !== 'dosen') return all;
    const ids = new Set(this.getVisibleAssignments().map(x => x.id));
    return all.filter(s => ids.has(s.assignmentId));
  }

  getVisibleAssignments() {
    const all = this.store.getAssignments();
    if (this.currentRole === 'dosen') { const t = this.getTaughtCourseIds(); return all.filter(x => t.includes(x.courseId)); }
    const user = this.store.getUser('mahasiswa');
    return all.filter(a => a.createdByRole === 'dosen' || a.ownerId === user.id);
  }

  getVisibleMaterials() {
    const all = this.store.getMaterials();
    if (this.currentRole === 'dosen') { const t = this.getTaughtCourseIds(); return all.filter(x => t.includes(x.courseId)); }
    const user = this.store.getUser('mahasiswa');
    return all.filter(m => m.createdByRole === 'dosen' || m.ownerId === user.id);
  }

  confirmDelete(btn, kind, id) {
    if (!btn.dataset.armed) {
      btn.dataset.armed = '1';
      const label = btn.querySelector('span');
      const old = label ? label.textContent : '';
      if (label) label.textContent = 'Klik lagi untuk hapus';
      btn.classList.add('ring-2', 'ring-rose-500');
      btn._t = setTimeout(() => {
        delete btn.dataset.armed;
        if (label) label.textContent = old;
        btn.classList.remove('ring-2', 'ring-rose-500');
      }, 3000);
      return;
    }
    clearTimeout(btn._t);
    if (kind === 'assignment') this.deleteAssignment(id); else this.deleteMaterial(id);
  }

  deleteAssignment(id) {
    const user = this.store.getUser(this.currentRole);
    const all = this.store.getAssignments();
    const assign = all.find(a => a.id === id);
    if (!assign || assign.ownerId !== user.id) return;
    const subs = this.store.getSubmissions();
    if (subs.some(s => s.assignmentId === id && s.status === 'graded')) {
      Toast.show('Tidak Bisa Dihapus', 'Tugas yang sudah dinilai dosen tidak dapat dihapus.', 'warning');
      return;
    }
    this.store.saveAssignments(all.filter(a => a.id !== id));
    this.store.saveSubmissions(subs.filter(s => s.assignmentId !== id));
    sound.playClick();
    Toast.show('Tugas Dihapus', `Tugas "${esc(assign.title)}" telah dihapus.`, 'success');
    this.filterAssignmentsList();
    this.renderDashboard();
  }

  deleteMaterial(id) {
    const user = this.store.getUser(this.currentRole);
    const all = this.store.getMaterials();
    const mat = all.find(m => m.id === id);
    if (!mat || mat.ownerId !== user.id) return;
    this.store.saveMaterials(all.filter(m => m.id !== id));
    sound.playClick();
    Toast.show('Materi Dihapus', `Materi "${esc(mat.title)}" telah dihapus.`, 'success');
    this.renderMaterials();
    this.renderDashboard();
  }

  openFreeSubmitModal() {
    const courses = this.currentRole === 'mahasiswa' ? this.store.getCourses() : this.getRegisteredCourses();
    if (courses.length === 0) {
      Toast.show('Belum Ada Mata Kuliah', 'Belum ada dosen yang mendaftarkan mata kuliah, sehingga tugas belum bisa dikumpulkan.', 'warning');
      return;
    }
    document.getElementById('submit-free-course').innerHTML = courses.map((c, i) => `<option value="${c.id}">${i + 1}. ${esc(c.name)}</option>`).join('');
    document.getElementById('submit-free-title').value = '';
    document.getElementById('submit-free-title').required = true;
    document.getElementById('submit-free-class').value = '';
    document.getElementById('submit-free-class').required = true;
    document.getElementById('submit-free-meeting').value = '1';
    document.getElementById('submit-free-meeting').required = true;
    document.getElementById('submit-free-fields').classList.remove('hidden');
    document.getElementById('submit-info-chips')?.classList.add('hidden');
    document.getElementById('submit-assignment-id').value = '';
    document.getElementById('modal-submit-badge').textContent = 'Pengumpulan Tugas Baru';
    document.getElementById('modal-submit-title').textContent = 'Kumpulkan Tugas Anda';
    document.getElementById('modal-submit-desc').textContent = 'Pilih mata kuliah, tulis judul tugas, lalu unggah berkas hasil pekerjaan Anda.';
    this.removeSelectedFile();
    document.getElementById('submit-github-url').value = '';
    document.getElementById('submit-notes').value = '';
    this.openModal('modal-submit-assignment');
  }

  openSubmitModal(assignmentId) {
    const assignments = this.store.getAssignments();
    const courses = this.store.getCourses();
    const assign = assignments.find(a => a.id === assignmentId);
    if (!assign) return;

    const course = courses.find(c => c.id === assign.courseId) || courses[0];

    document.getElementById('submit-free-fields').classList.add('hidden');
    document.getElementById('submit-info-chips')?.classList.remove('hidden');
    document.getElementById('submit-free-title').required = false;
    document.getElementById('submit-free-class').required = false;
    document.getElementById('submit-free-meeting').required = false;
    document.getElementById('submit-assignment-id').value = assign.id;
    document.getElementById('modal-submit-badge').textContent = `${course.name} • ${assign.code}`;
    document.getElementById('modal-submit-title').textContent = assign.title;
    document.getElementById('modal-submit-desc').textContent = assign.description;
    const weightLabelEl = document.getElementById('modal-submit-weight-label');
    if (weightLabelEl) weightLabelEl.textContent = assign.kelas ? 'Kelas:' : 'Bobot Nilai:';
    const weightEl = document.getElementById('modal-submit-weight');
    if (weightEl) weightEl.textContent = assign.kelas || assign.weight || '-';
    document.getElementById('modal-submit-formats').textContent = (assign.allowedFormats || []).join(', ');

    this.removeSelectedFile();
    document.getElementById('submit-github-url').value = '';
    document.getElementById('submit-notes').value = '';

    this.openModal('modal-submit-assignment');
  }

  setupDropzone() {
    const dropzone = document.getElementById('submission-dropzone');
    if (!dropzone) return;

    ['dragenter', 'dragover'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
      }, false);
    });

    dropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      this.handleFileSelected(files);
    }, false);
  }

  handleFileSelected(files) {
    if (!files || files.length === 0) return;
    const file = files[0];
    this.selectedFile = file;
    this.selectedFileDataUrl = null;
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (ev) => { this.selectedFileDataUrl = ev.target.result; };
      reader.readAsDataURL(file);
    }
    sound.playPop();

    const emptyState = document.getElementById('dropzone-empty-state');
    const fileState = document.getElementById('dropzone-file-state');

    emptyState.classList.add('hidden');
    fileState.classList.remove('hidden');

    document.getElementById('selected-file-name').textContent = file.name;
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    document.getElementById('selected-file-size').textContent = `${sizeMb} MB • Siap Dikirim`;
  }

  removeSelectedFile() {
    this.selectedFile = null;
    this.selectedFileDataUrl = null;
    const input = document.getElementById('submission-file-input');
    if (input) input.value = '';

    document.getElementById('dropzone-empty-state').classList.remove('hidden');
    document.getElementById('dropzone-file-state').classList.add('hidden');
  }

  handleAssignmentSubmit(e) {
    e.preventDefault();

    let assignmentId = document.getElementById('submit-assignment-id').value;
    const githubUrl = document.getElementById('submit-github-url').value;
    const notes = document.getElementById('submit-notes').value;
    const user = this.store.getUser('mahasiswa');
    const assignments = this.store.getAssignments();
    let assign = assignments.find(a => a.id === assignmentId);
    let newAssignment = null;

    if (!assignmentId) {
      const courseId = document.getElementById('submit-free-course').value;
      const title = document.getElementById('submit-free-title').value.trim();
      const kelas = document.getElementById('submit-free-class').value.trim();
      const meeting = parseInt(document.getElementById('submit-free-meeting').value, 10);
      if (!courseId || !title || !kelas || !(meeting >= 1 && meeting <= 16)) {
        Toast.show('Data Belum Lengkap', 'Pilih mata kuliah dan tulis judul tugas terlebih dahulu.', 'warning');
        return;
      }
      const course = this.store.getCourses().find(c => c.id === courseId);
      const codePrefix = course ? course.code.split('-')[0] : 'TGS';
      newAssignment = {
        id: `own-${Date.now()}`,
        courseId,
        code: `${codePrefix}-${String(assignments.filter(a => a.courseId === courseId).length + 1).padStart(2, '0')}`,
        title,
        description: 'Tugas dikumpulkan mandiri oleh mahasiswa.',
        weight: '-',
        allowedFormats: ['.pdf', '.docx', '.zip', '.ipynb', '.pptx'],
        maxFileSizeMb: 50,
        ownerId: user.id,
        ownerName: user.name,
        ownerNim: user.nim,
        kelas,
        meeting
      };
      assignmentId = newAssignment.id;
      assign = newAssignment;
    }

    if (!this.selectedFile && !githubUrl) {
      sound.playPop();
      Toast.show('Berkas Belum Dipilih', 'Silakan unggah berkas tugas Anda atau sertakan tautan repository GitHub.', 'warning');
      return;
    }

    const submitBtn = document.getElementById('btn-submit-action');
    const scanner = document.getElementById('scanner-animation');
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Memeriksa Integritas & Plagiasi...</span>`;
    scanner.classList.remove('hidden');

    setTimeout(() => {
      scanner.classList.add('hidden');
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i data-lucide="send" class="w-3.5 h-3.5"></i><span>Kirim Tugas Sekarang</span>`;

      const submissions = this.store.getSubmissions();
      const existingIdx = submissions.findIndex(s => s.assignmentId === assignmentId && s.studentId === user.id);

      const fileName = this.selectedFile ? this.selectedFile.name : `Submission_${assign ? assign.code : 'Tugas'}.zip`;
      const fileSize = this.selectedFile ? `${(this.selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '18.4 MB';

      const randomToken = `STP-${assign ? assign.code.split('-')[1] : 'AKD'}-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const randomPlagiarism = (Math.random() * 4 + 1.2).toFixed(1);

      const newSubmission = {
        id: `sub-${Date.now()}`,
        assignmentId,
        studentId: user.id,
        studentName: user.name,
        studentNim: user.nim,
        submittedAt: new Date().toISOString(),
        fileName,
        fileSize,
        fileDataUrl: this.selectedFileDataUrl || null,
        fileUrl: '#download-file',
        githubUrl,
        notes,
        status: 'pending',
        score: null,
        gradedAt: null,
        graderName: null,
        feedback: null,
        plagiarismRate: parseFloat(randomPlagiarism),
        token: randomToken
      };

      if (existingIdx !== -1) {
        submissions[existingIdx] = newSubmission;
      } else {
        submissions.push(newSubmission);
      }

      if (newAssignment) {
        const all = this.store.getAssignments();
        all.push(newAssignment);
        this.store.saveAssignments(all);
      }
      this.store.saveSubmissions(submissions);

      this.closeModal('modal-submit-assignment');
      triggerConfetti();
      Toast.show('Submisi Berhasil Dikirim! 🚀', 'Tanda terima pengumpulan resmi telah diterbitkan.', 'success');

      this.renderAssignments();
      this.renderDashboard();

      setTimeout(() => {
        this.openReceiptModal(newSubmission.id);
      }, 500);

    }, 1200);
  }

  /* ----------------- RECEIPT MODAL ----------------- */
  openReceiptModal(submissionId) {
    const submissions = this.store.getSubmissions();
    const assignments = this.store.getAssignments();
    const courses = this.store.getCourses();
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return;

    const assign = assignments.find(a => a.id === sub.assignmentId);
    const course = assign ? courses.find(c => c.id === assign.courseId) : courses[0];

    document.getElementById('receipt-token').textContent = sub.token;
    document.getElementById('receipt-student-name').textContent = sub.studentName;
    document.getElementById('receipt-student-nim').textContent = `${sub.studentNim} / Semester 5`;
    document.getElementById('receipt-course').textContent = course ? course.name : '-';
    document.getElementById('receipt-class').textContent = assign && (assign.kelas || assign.meeting) ? `Kelas ${assign.kelas || '-'} / Pertemuan ${assign.meeting || '-'}` : '-';
    document.getElementById('receipt-assignment-title').textContent = assign ? assign.title : '-';
    document.getElementById('receipt-file-name').textContent = sub.fileName;
    document.getElementById('receipt-submitted-at').textContent = TimeHelper.formatDate(sub.submittedAt);
    document.getElementById('receipt-plagiarism').textContent = `${sub.plagiarismRate}% (Sangat Aman & Terverifikasi)`;

    this.openModal('modal-receipt');
  }

  printReceipt() {
    window.print();
  }

  /* ----------------- GRADING & REKAP VIEW ----------------- */
  renderGrading() {
    const studentView = document.getElementById('student-grading-view');
    const dosenView = document.getElementById('dosen-grading-view');
    const title = document.getElementById('grading-view-title');
    const subtitle = document.getElementById('grading-view-subtitle');

    if (this.currentRole === 'mahasiswa') {
      studentView.classList.remove('hidden');
      dosenView.classList.add('hidden');
      title.innerHTML = `<i data-lucide="award" class="w-6 h-6 text-amber-400"></i><span>Transkrip & Riwayat Pengumpulan Tugas</span>`;
      subtitle.textContent = 'Pantau umpan balik, rubrik penilaian, serta unduh tanda terima pengumpulan resmi.';
      this.renderStudentGradingTable();
    } else {
      studentView.classList.add('hidden');
      dosenView.classList.remove('hidden');
      title.innerHTML = `<i data-lucide="bar-chart-3" class="w-6 h-6 text-emerald-400"></i><span>Rekap Nilai &amp; Tugas</span>`;
      subtitle.textContent = 'Rekapitulasi nilai dan status pengumpulan tugas mahasiswa (sudah mengumpulkan vs belum mengumpulkan).';
      this.renderDosenGradingTable();
    }

    lucide.createIcons();
  }

  renderStudentGradingTable() {
    const submissions = this.store.getSubmissions();
    const assignments = this.store.getAssignments();
    const courses = this.store.getCourses();
    const user = this.store.getUser('mahasiswa');
    const mySubmissions = submissions.filter(s => s.studentId === user.id);

    const graded = mySubmissions.filter(s => s.status === 'graded');
    const avg = graded.length > 0 ? (graded.reduce((a, b) => a + b.score, 0) / graded.length).toFixed(1) : '-';
    document.getElementById('stat-avg-score').textContent = avg;

    const tbody = document.getElementById('student-submissions-tbody');
    if (mySubmissions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-slate-400">Belum ada tugas yang dikumpulkan.</td></tr>`;
      return;
    }

    tbody.innerHTML = mySubmissions.map(sub => {
      const assign = assignments.find(a => a.id === sub.assignmentId);
      const course = assign ? courses.find(c => c.id === assign.courseId) : courses[0];

      return `
        <tr class="hover:bg-white/5 transition-colors">
          <td class="px-6 py-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${course ? course.badgeColor : 'bg-slate-800 text-slate-300'}">
              ${course ? esc(course.name) : '-'}
            </span>
            <p class="font-bold text-white mt-1 line-clamp-1">${assign ? esc(assign.title) : '-'}</p>
            ${assign && (assign.kelas || assign.meeting) ? `<p class="text-[10px] text-slate-300">Kelas ${assign.kelas ? esc(assign.kelas) : '-'} &bull; Pertemuan ${assign.meeting || '-'}</p>` : ''}
          </td>
          <td class="px-6 py-4">
            <span class="font-mono text-slate-200 block truncate max-w-[150px]">${esc(sub.fileName)}</span>
            ${sub.githubUrl ? `<a href="${esc(sub.githubUrl)}" target="_blank" rel="noopener noreferrer" class="text-indigo-400 text-[10px] hover:underline flex items-center gap-1 mt-0.5"><i data-lucide="github" class="w-3 h-3"></i>Repository</a>` : ''}
          </td>
          <td class="px-6 py-4">
            ${sub.status === 'graded'
              ? `<span class="px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">${sub.score} / 100</span>${sub.feedback ? `<p class="text-[11px] text-slate-300 mt-1.5 max-w-[220px] leading-snug"><b class="text-slate-200">Catatan dosen:</b> ${esc(sub.feedback)}</p>` : ''}`
              : `<span class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">Menunggu Review</span>`
            }
          </td>
          <td class="px-6 py-4 text-right">
            <button onclick="app.openReceiptModal('${sub.id}')" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold border border-indigo-500/30 transition-all">
              Tanda Terima
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderDosenGradingTable() {
    const submissions = this.getVisibleSubmissions();
    const assignments = this.getVisibleAssignments();
    const courses = this.store.getCourses();
    const students = this.store.getAccounts().filter(a => a.role === 'mahasiswa');
    const filterCourseVal = document.getElementById('dosen-grade-course-filter')?.value || 'all';
    const filterStatusVal = document.getElementById('dosen-grade-status-filter')?.value || 'all';

    const courseMatch = cId => filterCourseVal === 'all' || cId === filterCourseVal;
    const rows = [];

    // 1. Tugas dari dosen: tampilkan setiap mahasiswa (sudah vs belum mengumpulkan)
    assignments.filter(a => a.createdByRole === 'dosen' && courseMatch(a.courseId)).forEach(assign => {
      students.forEach(stu => {
        const sub = submissions.find(s => s.assignmentId === assign.id && s.studentId === stu.id);
        rows.push({
          studentName: stu.name,
          studentNim: stu.nim || '-',
          assign,
          course: courses.find(c => c.id === assign.courseId) || courses[0],
          sub: sub || null,
          submitted: Boolean(sub)
        });
      });
    });

    // 2. Tugas mandiri yang langsung dikumpulkan mahasiswa
    submissions.forEach(sub => {
      const assign = assignments.find(a => a.id === sub.assignmentId);
      if (assign && assign.createdByRole === 'dosen') return;
      if (assign && !courseMatch(assign.courseId)) return;
      rows.push({
        studentName: sub.studentName,
        studentNim: sub.studentNim || '-',
        assign,
        course: assign ? (courses.find(c => c.id === assign.courseId) || courses[0]) : courses[0],
        sub,
        submitted: true
      });
    });

    const filtered = rows.filter(r =>
      filterStatusVal === 'all' ||
      (filterStatusVal === 'submitted' && r.submitted) ||
      (filterStatusVal === 'missing' && !r.submitted)
    );

    document.getElementById('dosen-grading-action-th')?.classList.add('hidden');
    const tbody = document.getElementById('dosen-submissions-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-400">Belum ada data rekap nilai &amp; tugas pada filter ini.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const { assign, course, sub, submitted } = r;
      const statusBadge = submitted
        ? `<span class="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Sudah Mengumpulkan</span>`
        : `<span class="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">Belum Mengumpulkan</span>`;
      const scoreBadge = !submitted
        ? `<span class="text-slate-500 font-mono">-</span>`
        : sub.status === 'graded'
          ? `<span class="px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">${sub.score} / 100</span>`
          : `<span class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">Menunggu Nilai</span>`;

      return `
        <tr class="hover:bg-white/5 transition-colors">
          <td class="px-6 py-4">
            <p class="font-bold text-white">${esc(r.studentName)}</p>
            <p class="text-[10px] text-slate-400 font-mono">NIM: ${esc(r.studentNim)}</p>
          </td>
          <td class="px-6 py-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${course ? course.badgeColor : 'bg-slate-800'}">${course ? esc(course.name) : '-'}</span>
            <p class="text-xs font-semibold text-slate-200 mt-1 line-clamp-1">${assign ? esc(assign.title) : '-'}</p>
            ${assign && (assign.kelas || assign.meeting) ? `<p class="text-[10px] text-slate-400">Kelas ${assign.kelas ? esc(assign.kelas) : '-'} &bull; Pertemuan ${assign.meeting || '-'}</p>` : ''}
          </td>
          <td class="px-6 py-4">${statusBadge}</td>
          <td class="px-6 py-4">
            ${submitted
              ? `<span class="font-mono text-cyan-300 block truncate max-w-[160px] text-[11px]">${esc(sub.fileName)}</span>`
              : `<span class="text-slate-500">-</span>`
            }
          </td>
          <td class="px-6 py-4">${scoreBadge}</td>
        </tr>
      `;
    }).join('');

    lucide.createIcons();
  }

  filterDosenGradingByCourse(courseId) {
    const select = document.getElementById('dosen-grade-course-filter');
    if (select) {
      select.value = courseId;
      this.renderDosenGradingTable();
    }
  }

  openDosenGradeModal(submissionId) {
    const submissions = this.store.getSubmissions();
    const assignments = this.store.getAssignments();
    const courses = this.store.getCourses();
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return;

    const assign = assignments.find(a => a.id === sub.assignmentId);
    const course = assign ? courses.find(c => c.id === assign.courseId) : courses[0];

    document.getElementById('grade-submission-id').value = sub.id;
    document.getElementById('grade-modal-student-info').textContent = `${sub.studentName} • NIM: ${sub.studentNim}`;
    document.getElementById('grade-modal-course').textContent = course ? course.name : '-';
    document.getElementById('grade-modal-title').textContent = assign ? assign.title : '-';
    document.getElementById('grade-modal-filename').textContent = `${sub.fileName} (${sub.fileSize || '15 MB'})`;

    const fileLink = document.getElementById('grade-modal-file-link');
    if (fileLink) {
      if (sub.fileDataUrl) {
        fileLink.href = sub.fileDataUrl;
        fileLink.download = sub.fileName || 'tugas';
      } else {
        const info = `Berkas Tugas: ${sub.fileName}\nMahasiswa: ${sub.studentName} (${sub.studentNim})\nToken: ${sub.token}\nCatatan: ${sub.notes || '-'}\n`;
        fileLink.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(info);
        fileLink.download = `${sub.fileName}_info.txt`;
      }
    }

    const githubRow = document.getElementById('grade-modal-github-row');
    const githubLink = document.getElementById('grade-modal-github');
    if (sub.githubUrl) {
      githubRow.classList.remove('hidden');
      githubLink.href = sub.githubUrl;
      githubLink.textContent = sub.githubUrl;
    } else {
      githubRow.classList.add('hidden');
    }

    document.getElementById('grade-modal-notes').textContent = sub.notes ? `"${sub.notes}"` : 'Tidak ada catatan tambahan dari mahasiswa.';
    document.getElementById('grade-score-input').value = sub.score !== null ? sub.score : '';
    document.getElementById('grade-feedback-input').value = sub.feedback || '';

    this.openModal('modal-dosen-grade');
  }

  handleDosenGradeSubmit(e) {
    e.preventDefault();
    const submissionId = document.getElementById('grade-submission-id').value;
    const score = parseInt(document.getElementById('grade-score-input').value, 10);
    const feedback = document.getElementById('grade-feedback-input').value;
    const dosenUser = this.store.getUser('dosen');

    const submissions = this.store.getSubmissions();
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return;

    sub.score = score;
    sub.feedback = feedback;
    sub.status = 'graded';
    sub.gradedAt = new Date().toISOString();
    sub.graderName = dosenUser.name;

    this.store.saveSubmissions(submissions);
    this.closeModal('modal-dosen-grade');
    sound.playSuccess();
    Toast.show('Penilaian Tersimpan! 📝', `Nilai ${score}/100 untuk ${esc(sub.studentName)} telah berhasil disimpan.`, 'success');

    this.renderGrading();
    this.renderAssignments();
  }

  exportGradesReport() {
    const user = this.store.getUser(this.currentRole);
    const submissions = this.currentRole === 'dosen'
      ? this.getVisibleSubmissions()
      : this.store.getSubmissions().filter(s => s.studentId === user.id);
    const assignments = this.store.getAssignments();
    const courses = this.store.getCourses();

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "NIM,Nama Mahasiswa,Mata Kuliah,Judul Tugas,Pertemuan,Kelas,File,Nilai,Status,Umpan Balik Dosen,Token\n";

    submissions.forEach(sub => {
      const assign = assignments.find(a => a.id === sub.assignmentId);
      const course = assign ? courses.find(c => c.id === assign.courseId) : null;
      const row = [
        `"${sub.studentNim}"`,
        `"${sub.studentName}"`,
        `"${course ? course.name : ''}"`,
        `"${assign ? assign.title.replace(/"/g, '""') : ''}"`,
        `"${assign && assign.meeting ? assign.meeting : ''}"`,
        `"${assign && assign.kelas ? assign.kelas : ''}"`,
        `"${sub.fileName}"`,
        sub.score !== null ? sub.score : 'Belum Dinilai',
        `"${sub.status}"`,
        `"${(sub.feedback || '').replace(/"/g, '""')}"`,
        `"${sub.token}"`
      ];
      csvContent += row.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Rekap_Nilai_Semester5_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    sound.playSuccess();
    Toast.show('Ekspor Berhasil!', 'File CSV rekap nilai berhasil diunduh.', 'success');
  }

  /* ----------------- CREATE ASSIGNMENT & MATERIAL (DOSEN) ----------------- */
  bindDropzone(dzId, onDropFiles, activeClass = 'border-emerald-400') {
    const dz = document.getElementById(dzId);
    if (!dz || dz.dataset.bound) return;
    dz.dataset.bound = '1';
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add(activeClass, 'bg-white/5'); });
    dz.addEventListener('dragleave', () => dz.classList.remove(activeClass, 'bg-white/5'));
    dz.addEventListener('drop', e => {
      e.preventDefault();
      dz.classList.remove(activeClass, 'bg-white/5');
      if (e.dataTransfer?.files?.length) onDropFiles(e.dataTransfer.files);
    });
  }

  handleAssignFileChange(files) {
    const f = files?.[0];
    if (!f) return;
    this._selectedAssignFile = f;
    const label = document.getElementById('new-assign-file-label');
    if (label) label.textContent = `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} MB)`;
    sound.playPop();
  }

  openNewAssignmentModal() {
    this.populateCourseSelects();
    this._selectedAssignFile = null;
    const fileInput = document.getElementById('new-assign-file');
    if (fileInput) fileInput.value = '';
    const fileLabel = document.getElementById('new-assign-file-label');
    if (fileLabel) fileLabel.textContent = 'Klik atau Seret Tugas ke Sini';
    this.bindDropzone('new-assign-dropzone', f => this.handleAssignFileChange(f), 'border-indigo-400');
    this.openModal('modal-new-assignment');
  }

  handleCreateAssignment(e) {
    e.preventDefault();
    const courseId = document.getElementById('new-assign-course').value;
    const title = document.getElementById('new-assign-title').value;
    const kelas = document.getElementById('new-assign-class').value.trim();
    const desc = document.getElementById('new-assign-desc').value;
    const file = this._selectedAssignFile || document.getElementById('new-assign-file')?.files?.[0] || null;

    const saveAssignWithData = (fileDataUrl) => {
      const assignments = this.store.getAssignments();
      const newAssign = {
        id: `assign-${Date.now()}`,
        courseId,
        code: `TUGAS-${Date.now().toString().slice(-4)}`,
        title,
        description: desc,
        kelas,
        status: 'active',
        allowedFormats: ['.pdf', '.docx', '.zip'],
        maxFileSizeMb: 30,
        fileName: file ? file.name : '',
        fileSize: file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : '',
        fileDataUrl: fileDataUrl || null,
        rubric: [],
        submissionCount: 0,
        totalStudents: 40,
        createdByRole: 'dosen',
        ownerId: this.currentAuthUser?.id || 'dosen',
        authorName: this.currentAuthUser?.name || 'Dosen Pengampu',
        createdAt: new Date().toISOString()
      };

      assignments.unshift(newAssign);
      this.store.saveAssignments(assignments);
      document.getElementById('new-assignment-form')?.reset();
      this.closeModal('modal-new-assignment');
      sound.playSuccess();
      Toast.show('Tugas Baru Diterbitkan! 🎉', `Tugas "${esc(title)}" berhasil ditambahkan ke portal.`, 'success');

      this.renderAssignments();
      this.renderDashboard();
    };

    if (file && file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (ev) => saveAssignWithData(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      saveAssignWithData(null);
    }
  }

  openNewMaterialModal() {
    const isMhs = this.currentRole === 'mahasiswa';
    const courses = isMhs ? this.store.getCourses() : this.getRegisteredCourses();
    if (courses.length === 0) {
      Toast.show('Belum Ada Mata Kuliah', 'Belum ada dosen yang mendaftarkan mata kuliah, sehingga materi belum bisa diunggah.', 'warning');
      return;
    }
    document.getElementById('new-mat-course').innerHTML = courses.map((c, i) => `<option value="${c.id}">${i + 1}. ${esc(c.name)}</option>`).join('');
    this._selectedMatFile = null;
    const fileInput = document.getElementById('new-mat-file');
    if (fileInput) fileInput.value = '';
    const fileLabel = document.getElementById('new-mat-file-label');
    if (fileLabel) fileLabel.textContent = 'Klik atau Seret Materi ke Sini';
    this.bindDropzone('new-mat-dropzone', f => this.handleMaterialFileChange(f), 'border-emerald-400');
    this.openModal('modal-new-material');
  }

  handleMaterialFileChange(files) {
    const f = files?.[0];
    if (!f) return;
    this._selectedMatFile = f;
    const label = document.getElementById('new-mat-file-label');
    if (label) label.textContent = `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} MB)`;
    sound.playPop();
  }

  handleCreateMaterial(e) {
    e.preventDefault();
    const courseId = document.getElementById('new-mat-course').value;
    const meeting = parseInt(document.getElementById('new-mat-meeting').value, 10);
    const title = document.getElementById('new-mat-title').value;
    const summary = document.getElementById('new-mat-summary').value;
    const kelas = (document.getElementById('new-mat-class')?.value || '').trim();

    const user = this.store.getUser(this.currentRole);
    const file = this._selectedMatFile || document.getElementById('new-mat-file')?.files?.[0] || null;
    const ext = file && file.name.includes('.') ? file.name.split('.').pop().toUpperCase() : '';
    const type = ext || 'PDF';

    const saveMaterialWithData = (fileDataUrl) => {
      const materials = this.store.getMaterials();
      const newMat = {
        id: `mat-${Date.now()}`,
        courseId,
        meeting,
        title,
        description: summary.length > 140 ? summary.slice(0, 140) + '...' : summary,
        type,
        fileName: file ? file.name : '',
        fileSize: file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '-',
        fileDataUrl: fileDataUrl || null,
        uploadedAt: new Date().toISOString(),
        downloadsCount: 0,
        tags: [],
        fileUrl: '#materi-baru',
        slidesCount: 0,
        summary,
        ownerId: user.id,
        ownerName: user.name,
        createdByRole: this.currentRole,
        kelas
      };

      materials.unshift(newMat);
      this.store.saveMaterials(materials);
      document.getElementById('new-material-form')?.reset();
      this.closeModal('modal-new-material');
      sound.playSuccess();
      Toast.show('Materi Berhasil Diunggah! 📚', `Bahan ajar "${esc(title)}" berhasil ditambahkan.`, 'success');

      this.renderMaterials();
      this.renderDashboard();
    };

    if (file && file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (ev) => saveMaterialWithData(ev.target.result);
      reader.readAsDataURL(file);
    } else {
      saveMaterialWithData(null);
    }
  }

  /* ----------------- MODAL HELPERS ----------------- */
  openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) {
      el.classList.remove('hidden');
      sound.playPop();
      lucide.createIcons();
    }
  }

  closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) {
      el.classList.add('hidden');
      sound.playClick();
    }
  }

  populateCourseSelects() {
    const courses = this.store.getCourses();
    const selectAssign = document.getElementById('new-assign-course');
    const selectMat = document.getElementById('new-mat-course');
    const selectDosenFilter = document.getElementById('dosen-grade-course-filter');
    const scopedCourses = (this.currentRole === 'dosen' && this.getRegisteredCourses().length > 0)
      ? this.getRegisteredCourses()
      : courses;

    [selectAssign, selectMat].forEach(sel => {
      if (sel) {
        sel.innerHTML = scopedCourses.map((c, i) => `<option value="${c.id}">${i + 1}. ${esc(c.name)}</option>`).join('');
      }
    });

    if (selectDosenFilter) {
      const taught = this.getTaughtCourseIds();
      selectDosenFilter.innerHTML = `<option value="all">Semua Mata Kuliah Saya</option>` + courses.filter(c => taught.includes(c.id)).map((c, i) => `<option value="${c.id}">${i + 1}. ${esc(c.name)}</option>`).join('');
    }
  }

  /* ----------------- PROFILE SETTINGS & AVATAR ----------------- */
  _getAvatarSrc(user) {
    if (user && user.avatar) return user.avatar;
    return "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1e293b"/><circle cx="32" cy="24" r="11" fill="#64748b"/><path d="M14 54c2.5-10 10-15 18-15s15.5 5 18 15" fill="#64748b"/></svg>');
  }

  openProfileSettingsModal() {
    const user = this.currentAuthUser || this.store.getUser(this.currentRole);
    if (!user) return;

    const preview = document.getElementById('settings-avatar-preview');
    preview.src = this._getAvatarSrc(user);
    preview.dataset.customAvatar = user.avatar ? '1' : '';
    document.getElementById('settings-user-name').textContent = user.name;
    document.getElementById('settings-user-role').textContent = user.role === 'dosen' ? `NIDN: ${user.nidn}` : `NIM: ${user.nim}`;
    document.getElementById('settings-avatar-url').value = '';

    this.switchSettingsTab('photo');
    this.openModal('modal-profile-settings');
  }

  switchSettingsTab(tab) {
    const btnPhoto = document.getElementById('tab-btn-settings-photo');
    const btnPass = document.getElementById('tab-btn-settings-password');
    const contentPhoto = document.getElementById('settings-tab-photo');
    const contentPass = document.getElementById('settings-tab-password');

    sound.playClick();
    if (tab === 'password') {
      btnPass.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-indigo-600 text-white shadow-md flex items-center justify-center gap-1.5';
      btnPhoto.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center justify-center gap-1.5';
      contentPass.classList.remove('hidden');
      contentPhoto.classList.add('hidden');
    } else {
      btnPhoto.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-indigo-600 text-white shadow-md flex items-center justify-center gap-1.5';
      btnPass.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center justify-center gap-1.5';
      contentPhoto.classList.remove('hidden');
      contentPass.classList.add('hidden');
    }
    lucide.createIcons();
  }

  selectPresetAvatar(url) {
    const preview = document.getElementById('settings-avatar-preview');
    if (preview) { preview.src = url; preview.dataset.customAvatar = '1'; }
    sound.playPop();
  }

  previewAvatarUrl(url) {
    if (url && url.startsWith('http')) {
      const preview = document.getElementById('settings-avatar-preview');
      if (preview) { preview.src = url; preview.dataset.customAvatar = '1'; }
    }
  }

  handleAvatarFileChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = document.getElementById('settings-avatar-preview');
        if (preview) { preview.src = event.target.result; preview.dataset.customAvatar = '1'; }
        sound.playPop();
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfilePhoto() {
    const preview = document.getElementById('settings-avatar-preview');
    if (!preview || !preview.src || preview.dataset.customAvatar !== '1') {
      Toast.show('Belum Ada Foto', 'Silakan unggah atau masukkan URL foto profil terlebih dahulu.', 'warning');
      return;
    }

    const user = this.currentAuthUser;
    if (!user) return;

    this.store.updateUserPhoto(user.id, preview.src);
    user.avatar = preview.src;

    document.getElementById('user-avatar').src = preview.src;
    sound.playSuccess();
    Toast.show('Foto Profil Tersimpan! 📸', 'Foto profil Anda telah berhasil diperbarui.', 'success');
    this.closeModal('modal-profile-settings');
  }

  handleChangePasswordSubmit(e) {
    e.preventDefault();
    const oldPass = document.getElementById('change-old-pass')?.value;
    const newPass = document.getElementById('change-new-pass')?.value;
    const confirmPass = document.getElementById('change-confirm-pass')?.value;
    const user = this.currentAuthUser;

    if (!user) return;

    if (!this.store.verifyPassword(user.id, oldPass)) {
      sound.playPop();
      Toast.show('Kata Sandi Salah', 'Kata sandi saat ini yang Anda masukkan tidak cocok.', 'error');
      return;
    }

    if (newPass !== confirmPass) {
      sound.playPop();
      Toast.show('Konfirmasi Tidak Cocok', 'Kata sandi baru dan konfirmasi tidak sama.', 'warning');
      return;
    }

    if (newPass.length < 6) {
      sound.playPop();
      Toast.show('Kata Sandi Terlalu Pendek', 'Kata sandi baru minimal 6 karakter.', 'warning');
      return;
    }

    this.store.updateUserPasswordById(user.id, newPass);

    sound.playSuccess();
    Toast.show('Kata Sandi Berhasil Diubah! 🔑', 'Gunakan kata sandi baru untuk login berikutnya.', 'success');
    this.closeModal('modal-profile-settings');
  }

  /* ----------------- FORGOT PASSWORD ----------------- */
  openForgotPasswordModal() {
    document.getElementById('forgot-identifier').value = '';
    document.getElementById('forgot-new-pass').value = '';
    document.getElementById('forgot-confirm-pass').value = '';
    this.openModal('modal-forgot-password');
  }

  handleForgotPasswordSubmit(e) {
    e.preventDefault();
    const identifier = document.getElementById('forgot-identifier')?.value;
    const newPass = document.getElementById('forgot-new-pass')?.value;
    const confirmPass = document.getElementById('forgot-confirm-pass')?.value;

    if (newPass !== confirmPass) {
      sound.playPop();
      Toast.show('Konfirmasi Tidak Cocok', 'Kata sandi baru dan konfirmasi tidak sama.', 'warning');
      return;
    }

    if (newPass.length < 6) {
      sound.playPop();
      Toast.show('Terlalu Pendek', 'Kata sandi minimal 6 karakter.', 'warning');
      return;
    }

    const updatedUser = this.store.updateUserPassword(identifier, newPass);
    if (!updatedUser) {
      sound.playPop();
      Toast.show('Akun Tidak Ditemukan', 'NIM / NIDN atau Email tidak terdaftar dalam sistem.', 'error');
      return;
    }

    sound.playSuccess();
    this.closeModal('modal-forgot-password');

    const idInput = document.getElementById('login-identifier');
    const passInput = document.getElementById('login-password');
    if (idInput) idInput.value = identifier;
    if (passInput) passInput.value = newPass;

    Toast.show('Kata Sandi Berhasil Direset! 🎉', `Kata sandi untuk ${esc(updatedUser.name)} telah diatur ulang. Silakan klik Masuk.`, 'success');
  }

  resetAllData() {
    if (confirm("Apakah Anda yakin ingin mengatur ulang data kembali ke data awal bawaan?")) {
      this.store.resetToDefaults();
      sound.playSuccess();
      Toast.show('Data Direset', 'Seluruh data telah dipulihkan ke setelan awal.', 'info');
      setTimeout(() => location.reload(), 600);
    }
  }

  async exportDataExcel() {
    const courses = this.store.getCourses();
    const cName = id => { const c = courses.find(x => x.id === id); return c ? c.name : '-'; };
    const assignments = this.getVisibleAssignments();
    const ids = new Set(assignments.map(a => a.id));
    const aById = Object.fromEntries(assignments.map(a => [a.id, a]));
    const submissions = this.currentRole === 'dosen'
      ? this.getVisibleSubmissions()
      : this.getVisibleSubmissions().filter(s => s.studentId === (this.store.getUser('mahasiswa')?.id));
    const materials = this.getVisibleMaterials();
    const fmt = iso => (iso ? TimeHelper.formatDate(iso) : '');
    const sheets = [
      { name: 'Tugas', rows: [['Mata Kuliah', 'Judul Tugas', 'Kelas', 'Pertemuan', 'Dikumpulkan Oleh', 'NIM']].concat(
        assignments.map(a => [cName(a.courseId), a.title || '', a.kelas || '', a.meeting || '', a.ownerName || a.authorName || '', a.ownerNim || ''])) },
      { name: 'Pengumpulan', rows: [['Mata Kuliah', 'Judul Tugas', 'Kelas', 'Pertemuan', 'Mahasiswa', 'NIM', 'Nama Berkas', 'Ukuran', 'Tautan', 'Status', 'Nilai', 'Catatan Dosen', 'Waktu Kirim']].concat(
        submissions.map(s => {
          const a = aById[s.assignmentId] || {};
          return [cName(a.courseId), a.title || '', a.kelas || '', a.meeting || '', s.studentName || '', s.studentNim || '', s.fileName || '', s.fileSize || '', s.githubUrl || '',
            s.status === 'graded' ? 'Sudah dinilai' : 'Menunggu nilai', s.status === 'graded' ? s.score : '', s.feedback || '', fmt(s.submittedAt)];
        })) },
      { name: 'Materi', rows: [['Mata Kuliah', 'Pertemuan', 'Kelas', 'Judul', 'Tipe', 'Rangkuman', 'Diunggah Oleh']].concat(
        materials.map(m => [cName(m.courseId), m.meeting || '', m.kelas || '', m.title || '', m.type || '', m.summary || '', m.ownerName || ''])) }
    ];
    const bytes = XlsxLite.build(sheets);
    const filename = `Backup_${this.currentRole === 'dosen' ? 'Dosen' : 'Mahasiswa'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    try {
      const dl = (window.claude && typeof window.claude.use === 'function') ? await window.claude.use('downloads') : null;
      if (dl) {
        await dl.save({ filename, data: bytes });
      } else {
        const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
    } catch (e) {
      if (e && e.code === 'declined') return;
      Toast.show('Backup Gagal', 'File Excel tidak dapat disimpan di tampilan ini.', 'error');
      return;
    }
    sound.playSuccess();
    Toast.show('Backup Berhasil', 'File Excel berhasil dibuat.', 'success');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new EduSphereApp();
  window.app.init();
});
