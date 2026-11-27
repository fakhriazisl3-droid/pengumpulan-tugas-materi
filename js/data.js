/**
 * STUDISPHERE / KAMPUSKU 5.0 - Mock Data & Initial State
 * Mata Kuliah Semester 5:
 * 1. Analisis dan Design PL
 * 2. AIK4
 * 3. Data Science
 * 4. Interaksi Manusia dan Komputer
 * 5. Manajemen Proyek Teknologi Informasi
 * 6. Natural Language Processing
 * 7. Pemograman Berbasis Platfrom
 * 8. Tata Tulis Ilmiyah
 */

const INITIAL_COURSES = [
  {
    id: "course-1",
    code: "ADPL-501",
    name: "Analisis dan Design PL",
    sks: 3,
    lecturer: "Dr. Ir. Hendra Gunawan, M.Kom",
    lecturerNip: "198305142008121002",
    color: "from-indigo-600 to-violet-700",
    badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    accentHex: "#6366f1",
    icon: "layers",
    room: "Lab Rekayasa PL - R.304",
    schedule: "Senin, 08.00 - 10.30 WIB",
    description: "Mempelajari siklus hidup pengembangan perangkat lunak (SDLC), analisis kebutuhan sistem, pemodelan UML (Use Case, Sequence, Class Diagram), serta perancangan arsitektur modern (Clean Architecture & Microservices)."
  },
  {
    id: "course-2",
    code: "AIK-502",
    name: "AIK4",
    sks: 2,
    lecturer: "Ust. Prof. Dr. M. Rizal Syarif, M.Ag",
    lecturerNip: "197508202002121001",
    color: "from-emerald-600 to-teal-700",
    badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    accentHex: "#10b981",
    icon: "book-open",
    room: "Auditorium Al-Ikhlas - Lt. 2",
    schedule: "Selasa, 13.00 - 14.40 WIB",
    description: "Pendalaman Al-Islam dan Kemuhammadiyahan 4: Islam, Sains, Teknologi, dan Etika Profesi. Menanamkan integritas moral, kejujuran akademik, dan tanggung jawab sosial bagi praktisi teknologi modern."
  },
  {
    id: "course-3",
    code: "DSC-503",
    name: "Data Science",
    sks: 3,
    lecturer: "Prof. Dr. Dian Pratiwi, M.Sc",
    lecturerNip: "198711032014042001",
    color: "from-cyan-600 to-blue-700",
    badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    accentHex: "#06b6d4",
    icon: "bar-chart-3",
    room: "Lab Big Data & AI - R.401",
    schedule: "Rabu, 09.30 - 12.00 WIB",
    description: "Eksplorasi data science end-to-end: Data Wrangling, Exploratory Data Analysis (EDA) dengan Python Pandas & Seaborn, Model Machine Learning (Supervised & Unsupervised), serta metrik evaluasi model."
  },
  {
    id: "course-4",
    code: "IMK-504",
    name: "Interaksi Manusia dan Komputer",
    sks: 3,
    lecturer: "Rina Agustina, S.T., M.Cs",
    lecturerNip: "199104192019032014",
    color: "from-rose-500 to-pink-700",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    accentHex: "#f43f5e",
    icon: "layout",
    room: "Studio UI/UX Design - R.202",
    schedule: "Kamis, 08.00 - 10.30 WIB",
    description: "Perancangan antarmuka pengguna berbasis pengguna (UCD), Heuristic Evaluation 10 Prinsip Nielsen, Wireframing, Interactive Prototyping dengan Figma, serta pengujian kemudahan pakai (Usability Testing)."
  },
  {
    id: "course-5",
    code: "MPTI-505",
    name: "Manajemen Proyek Teknologi Informasi",
    sks: 3,
    lecturer: "Budi Hartono, M.T., PMP",
    lecturerNip: "198002152006041003",
    color: "from-amber-500 to-orange-700",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    accentHex: "#f59e0b",
    icon: "target",
    room: "Ruang Seminar Bisnis - R.105",
    schedule: "Kamis, 13.00 - 15.30 WIB",
    description: "Standar tata kelola proyek TI berbasis PMBOK dan Agile Scrum: Pembuatan Project Charter, WBS (Work Breakdown Structure), penjadwalan Gantt Chart, manajemen risiko TI, estimasi biaya, dan manajemen stakeholder."
  },
  {
    id: "course-6",
    code: "NLP-506",
    name: "Natural Language Processing",
    sks: 3,
    lecturer: "Fajar Nugroho, Ph.D.",
    lecturerNip: "198809122015041002",
    color: "from-purple-600 to-fuchsia-700",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    accentHex: "#a855f7",
    icon: "brain",
    room: "Lab Kecerdasan Komputasi - R.405",
    schedule: "Jumat, 08.00 - 10.30 WIB",
    description: "Pemrosesan bahasa alami: Text Preprocessing, N-Gram, TF-IDF, Word2Vec, Recurrent Neural Network (LSTM/GRU), Arsitektur Transformer, fine-tuning model BERT Bahasa Indonesia, dan LLM Prompt Engineering."
  },
  {
    id: "course-7",
    code: "PBP-507",
    name: "Pemograman Berbasis Platfrom",
    sks: 3,
    lecturer: "Kevin Sanjaya, M.Kom",
    lecturerNip: "199307082020121004",
    color: "from-blue-600 to-indigo-800",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    accentHex: "#3b82f6",
    icon: "code-2",
    room: "Lab Software Engineering - R.302",
    schedule: "Selasa, 08.00 - 10.30 WIB",
    description: "Arsitektur multiplatform modern: RESTful API design, integrasi frontend-backend (Node.js/React/Flutter), asynchronous programming, otentikasi JWT/OAuth2, containerisasi Docker, dan continuous deployment."
  },
  {
    id: "course-8",
    code: "TTI-508",
    name: "Tata Tulis Ilmiyah",
    sks: 2,
    lecturer: "Dr. Sri Wahyuni, M.Hum",
    lecturerNip: "197801232005012002",
    color: "from-fuchsia-600 to-rose-700",
    badgeColor: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
    accentHex: "#d946ef",
    icon: "file-text",
    room: "Ruang Kuliah Teori - R.201",
    schedule: "Rabu, 13.00 - 14.40 WIB",
    description: "Metodologi penulisan karya ilmiah akademik terindeks nasional/internasional: Sistematika IMRAD, perumusan rumusan masalah & hipotesis, teknik sitasi otomatis (Mendeley/Zotero), parafrase bebas plagiarisme, dan review jurnal."
  }
];

const INITIAL_MATERIALS = []; // tidak ada materi bawaan: materi diunggah sendiri oleh pengguna

const INITIAL_ASSIGNMENTS = []; // tidak ada tugas bawaan: mahasiswa mengumpulkan tugasnya sendiri

const INITIAL_SUBMISSIONS = [];

const REGISTERED_ACCOUNTS = []; // tidak ada akun demo: pengguna wajib mendaftar

const CURRENT_USER_MAHASISWA = null;
const CURRENT_USER_DOSEN = null;

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    courseId: "course-1",
    author: "Dr. Ir. Hendra Gunawan, M.Kom",
    title: "Reminder: Pengumpulan SRS dan UML Tugas 1 Analisis & Design PL",
    content: "Diharapkan seluruh mahasiswa menyertakan sequence diagram dengan standar UML 2.5 terbaru. Gunakan software pemodelan seperti StarUML atau Visual Paradigm.",
    date: "2026-11-24T10:00:00",
    isPinned: true
  },
  {
    id: "ann-2",
    courseId: "course-7",
    author: "Kevin Sanjaya, M.Kom",
    title: "Jadwal Live Review Kode & Demo Docker REST API",
    content: "Sesi live review tugas Pemrograman Berbasis Platform akan diadakan Kamis lusa via Zoom. Mahasiswa diwajibkan telah push Dockerfile ke branch main.",
    date: "2026-11-25T08:00:00",
    isPinned: false
  },
  {
    id: "ann-3",
    courseId: "course-6",
    author: "Fajar Nugroho, Ph.D.",
    title: "Akses Google Colab Pro GPU untuk Tugas IndoBERT",
    content: "Kupon kredit komputasi Google Cloud & GPU Colab untuk mata kuliah NLP sudah dikirimkan ke email student masing-masing.",
    date: "2026-11-23T15:30:00",
    isPinned: false
  }
];

// SHA-256 sinkron: kata sandi disimpan sebagai hash, bukan teks biasa, karena database bersama bisa dibaca semua pengguna
function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const P = []; for (let n = 2; P.length < 64; n++) if (P.every(p => n % p)) P.push(n);
  const fr = x => Math.floor((x - Math.floor(x)) * 4294967296);
  const K = P.map(p => fr(Math.cbrt(p)));
  const H = P.slice(0, 8).map(p => fr(Math.sqrt(p)));
  const l = bytes.length, padLen = ((l + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(padLen); m.set(bytes); m[l] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 4, (l * 8) >>> 0, false);
  dv.setUint32(padLen - 8, Math.floor(l / 536870912), false);
  const rr = (x, n) => (x >>> n) | (x << (32 - n));
  const w = new Uint32Array(64);
  for (let o = 0; o < padLen; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rr(w[i-15], 7) ^ rr(w[i-15], 18) ^ (w[i-15] >>> 3);
      const s1 = rr(w[i-2], 17) ^ rr(w[i-2], 19) ^ (w[i-2] >>> 10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return Array.from(H, x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

// Store: localStorage sebagai cache lokal + database bersama sebagai sumber data
class AcademicStoreClass {
  constructor() {
    this.STORAGE_KEY_PREFIX = "studisphere_5_";
    this.init();
  }

  /* ---------- Lapisan database bersama ---------- */
  static get SHARED() { return ['accounts', 'assignments', 'submissions', 'materials']; }

  attachDb(db, onChange) {
    this.db = db;
    this._remote = {};
    const clearKey = this.STORAGE_KEY_PREFIX + 'cleared_tasks_materials_v1';
    try {
      if (!localStorage.getItem(clearKey)) {
        ['assignments', 'submissions', 'materials'].forEach(n => localStorage.setItem(this.STORAGE_KEY_PREFIX + n, '[]'));
        localStorage.setItem(clearKey, '1');
      }
    } catch (e) {}
    AcademicStoreClass.SHARED.forEach(name => {
      let first = true;
      db.collection(name).onSnapshot(snap => {
        const remote = snap.docs.map(x => x.data()).filter(Boolean);
        const remoteIds = new Set(remote.map(x => x.id));
        this._remote[name] = new Map(remote.map(x => [x.id, JSON.stringify(this._forDb(name, x))]));
        let merged = remote;
        if (first) {
          const local = this._readLocal(name).filter(x => x && x.id && !remoteIds.has(x.id) && (!['materials', 'assignments'].includes(name) || x.ownerId) && (name !== 'submissions' || String(x.assignmentId).startsWith('own-')) && (name !== 'accounts' || !/^(dsn|mhs)-\d+$/.test(x.id)));
          merged = remote.concat(local);
          local.forEach(x => this._putDoc(name, x));
          first = false;
        }
        localStorage.setItem(this.STORAGE_KEY_PREFIX + name, JSON.stringify(merged));
        if (onChange) onChange(name);
      }, err => console.warn('DB listener error (' + name + '):', err && (err.code || err.message)));
    });
  }

  _readLocal(name) {
    try { return JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + name)) || []; } catch (e) { return []; }
  }

  _forDb(name, obj) {
    const o = Object.assign({}, obj);
    delete o.password;
    if (typeof o.avatar === 'string' && o.avatar.startsWith('data:') && o.avatar.length > 120000) delete o.avatar;
    if (typeof o.fileDataUrl === 'string' && o.fileDataUrl.length > 200000) delete o.fileDataUrl;
    return o;
  }

  _putDoc(name, obj) {
    if (!this.db || !obj || !obj.id) return;
    const body = this._forDb(name, obj);
    this._remote[name] = this._remote[name] || new Map();
    this._remote[name].set(obj.id, JSON.stringify(body));
    this.db.doc(name + '/' + obj.id).set(body).catch(e => this._dbError(e));
  }

  _dbError(e) {
    console.warn('DB write error:', e && (e.code || e.message));
    if (this._warned) return;
    this._warned = true;
    if (window.Toast) Toast.show('Database Tidak Dapat Ditulis', 'Perubahan hanya tersimpan di perangkat ini. Pastikan akses Anda minimal Contributor.', 'warning');
  }

  _saveShared(name, arr) {
    localStorage.setItem(this.STORAGE_KEY_PREFIX + name, JSON.stringify(arr));
    if (this._supabase) {
      this._saveSupabaseCollection(name, arr);
    }
    if (this._serverApi) {
      fetch(`${this._serverApi}/api/collection/${name}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arr)
      }).catch(e => console.warn('Server DB write error (' + name + '):', e && e.message));
    }
    if (!this.db) return;
    const known = (this._remote && this._remote[name]) || new Map();
    const ids = new Set();
    arr.forEach(x => {
      if (!x || !x.id) return;
      ids.add(x.id);
      if (known.get(x.id) !== JSON.stringify(this._forDb(name, x))) this._putDoc(name, x);
    });
    known.forEach((_, id) => {
      if (!ids.has(id)) { known.delete(id); this.db.doc(name + '/' + id).delete().catch(e => this._dbError(e)); }
    });
  }

  _supabaseHeaders(extra) {
    const h = {
      apikey: this._supabase.key,
      'Content-Type': 'application/json'
    };
    if (this._supabase.key.startsWith('eyJ')) {
      h.Authorization = `Bearer ${this._supabase.key}`;
    }
    return Object.assign(h, extra || {});
  }

  _saveSupabaseCollection(name, arr) {
    if (!this._supabase) return;
    const rows = arr.filter(x => x && x.id).map(x => {
      const safe = { ...x };
      delete safe.password;
      return { collection: name, id: String(safe.id), data: safe, updated_at: new Date().toISOString() };
    });
    const base = `${this._supabase.url}/rest/v1/records`;
    const upsertPromise = rows.length > 0
      ? fetch(`${base}?on_conflict=collection,id`, {
          method: 'POST',
          headers: this._supabaseHeaders({ Prefer: 'resolution=merge-duplicates' }),
          body: JSON.stringify(rows)
        })
      : Promise.resolve();

    upsertPromise.then(() => {
      if (rows.length === 0) {
        return fetch(`${base}?collection=eq.${encodeURIComponent(name)}`, {
          method: 'DELETE',
          headers: this._supabaseHeaders()
        });
      }
      const idFilter = rows.map(r => `"${r.id.replace(/"/g, '')}"`).join(',');
      return fetch(`${base}?collection=eq.${encodeURIComponent(name)}&id=not.in.(${encodeURIComponent(idFilter)})`, {
        method: 'DELETE',
        headers: this._supabaseHeaders()
      });
    }).catch(e => console.warn('Supabase write error (' + name + '):', e && e.message));
  }

  attachSupabase(url, anonKey, onChange) {
    if (!url || !anonKey) return;
    this._supabase = { url: url.replace(/\/+$/, ''), key: anonKey.trim() };
    const base = `${this._supabase.url}/rest/v1/records`;
    const syncOnce = (isInitial) => {
      fetch(`${base}?select=collection,id,data&order=updated_at.asc`, {
        headers: this._supabaseHeaders()
      })
        .then(r => (r.ok ? r.json() : null))
        .then(rows => {
          if (!Array.isArray(rows)) return;
          const grouped = { accounts: [], assignments: [], submissions: [], materials: [] };
          rows.forEach(r => {
            if (r && grouped[r.collection] && r.data) grouped[r.collection].push(r.data);
          });
          AcademicStoreClass.SHARED.forEach(name => {
            const remoteArr = grouped[name] || [];
            let merged = remoteArr;
            if (isInitial) {
              const remoteIds = new Set(remoteArr.map(x => x && x.id));
              const localOnly = this._readLocal(name).filter(x => x && x.id && !remoteIds.has(x.id));
              if (localOnly.length > 0) {
                merged = remoteArr.concat(localOnly);
                this._saveSupabaseCollection(name, merged);
              }
            }
            const nextJson = JSON.stringify(merged);
            const prevJson = localStorage.getItem(this.STORAGE_KEY_PREFIX + name);
            if (nextJson !== prevJson) {
              localStorage.setItem(this.STORAGE_KEY_PREFIX + name, nextJson);
              if (onChange) onChange(name);
            }
          });
        })
        .catch(() => {});
    };
    syncOnce(true);
    if (!this._supabasePollTimer && typeof setInterval === 'function') {
      this._supabasePollTimer = setInterval(() => syncOnce(false), 5000);
    }
  }

  attachServerApi(baseUrl, onChange) {
    this._serverApi = baseUrl || '';
    const syncOnce = (isInitial) => {
      fetch(`${this._serverApi}/api/sync`)
        .then(r => (r.ok ? r.json() : null))
        .then(remote => {
          if (!remote) return;
          AcademicStoreClass.SHARED.forEach(name => {
            const remoteArr = Array.isArray(remote[name]) ? remote[name] : [];
            let merged = remoteArr;
            if (isInitial) {
              const remoteIds = new Set(remoteArr.map(x => x && x.id));
              const localOnly = this._readLocal(name).filter(x => x && x.id && !remoteIds.has(x.id));
              if (localOnly.length > 0) {
                merged = remoteArr.concat(localOnly);
                fetch(`${this._serverApi}/api/collection/${name}`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(merged)
                }).catch(() => {});
              }
            }
            const nextJson = JSON.stringify(merged);
            const prevJson = localStorage.getItem(this.STORAGE_KEY_PREFIX + name);
            if (nextJson !== prevJson) {
              localStorage.setItem(this.STORAGE_KEY_PREFIX + name, nextJson);
              if (onChange) onChange(name);
            }
          });
        })
        .catch(() => {});
    };
    syncOnce(true);
    if (!this._serverPollTimer && typeof setInterval === 'function') {
      this._serverPollTimer = setInterval(() => syncOnce(false), 5000);
    }
  }

  _hashPw(id, pw) { return sha256Hex(id + ':' + (pw || '').trim()); }

  verifyPassword(userId, pw) {
    const acc = this.getAccounts().find(x => x.id === userId);
    if (!acc) return false;
    return acc.passwordHash ? acc.passwordHash === this._hashPw(acc.id, pw) : acc.password === (pw || '').trim();
  }

  init() {
    if (!localStorage.getItem(this.STORAGE_KEY_PREFIX + "courses")) {
      this.resetToDefaults();
    }
  }

  resetToDefaults() {
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "courses", JSON.stringify(INITIAL_COURSES));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "materials", JSON.stringify(INITIAL_MATERIALS));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "assignments", JSON.stringify(INITIAL_ASSIGNMENTS));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "submissions", JSON.stringify(INITIAL_SUBMISSIONS));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "announcements", JSON.stringify(INITIAL_ANNOUNCEMENTS));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "accounts", JSON.stringify(REGISTERED_ACCOUNTS));
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "currentRole", "mahasiswa");
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "theme", "dark");
    this.clearAuthSession();
    console.log("AcademicStore: Reset to default mock data successfully.");
  }

  getAuthSession() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_PREFIX + "authSession");
      if (!raw) return null;
      const u = JSON.parse(raw);
      if (u && u.avatar && u.avatar.includes('1534528741775')) u.avatar = '';
      return u;
    } catch (e) {
      return null;
    }
  }

  setAuthSession(user) {
    if (user) {
      const { password, passwordHash, ...safe } = user;
      localStorage.setItem(this.STORAGE_KEY_PREFIX + "authSession", JSON.stringify(safe));
      this.setCurrentRole(user.role);
    } else {
      this.clearAuthSession();
    }
  }

  clearAuthSession() {
    localStorage.removeItem(this.STORAGE_KEY_PREFIX + "authSession");
  }

  getAccounts() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY_PREFIX + "accounts");
      if (raw) {
        return JSON.parse(raw).map(a => (a && a.avatar && a.avatar.includes('1534528741775')) ? { ...a, avatar: '' } : a);
      }
    } catch (e) {}
    return REGISTERED_ACCOUNTS;
  }

  registerAccount({ role, name, email, identifier, password, studyProgram, faculty, avatar, taughtCourses }) {
    const accounts = this.getAccounts();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanId = (identifier || '').trim().toLowerCase();

    const existing = accounts.find(a =>
      (a.email && a.email.toLowerCase() === cleanEmail) ||
      (cleanId && a.nim && a.nim.toLowerCase() === cleanId) ||
      (cleanId && a.nidn && a.nidn.toLowerCase() === cleanId)
    );

    if (existing) {
      return {
        success: false,
        message: 'Akun Gmail atau NIM/NIDN ini sudah terdaftar sebelumnya. Silakan langsung masuk di menu Login.'
      };
    }

    const newId = `${role === 'dosen' ? 'dsn' : 'mhs'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const defaultAvatar = avatar || "";

    const newUser = {
      id: newId,
      role: role || 'mahasiswa',
      name: name.trim(),
      email: cleanEmail,
      username: cleanId || cleanEmail.split('@')[0],
      passwordHash: this._hashPw(newId, password),
      avatar: defaultAvatar,
      ...(role === 'dosen' ? {
        nidn: cleanId || `04${Math.floor(10000000 + Math.random() * 90000000)}`,
        department: studyProgram || 'Departemen Rekayasa Perangkat Lunak',
        faculty: faculty || 'Fakultas Ilmu Komputer',
        position: 'Dosen Pengampu',
        taughtCourses: Array.isArray(taughtCourses) ? taughtCourses : []
      } : {
        nim: cleanId || `2024${Math.floor(1000000 + Math.random() * 9000000)}`,
        studyProgram: studyProgram || 'S1 Teknik Informatika',
        faculty: faculty || 'Fakultas Ilmu Komputer',
        semester: 5,
        academicYear: '2026/2027 Ganjil',
        gpa: 3.80,
        totalSks: 22,
        streakDays: 1,
        completedAssignments: 0,
        rankInClass: 10,
        totalStudents: 42
      })
    };

    accounts.push(newUser);
    this.saveAccounts(accounts);
    return { success: true, user: newUser };
  }

  saveAccounts(accounts) {
    this._saveShared("accounts", accounts);
  }

  setTaughtCourses(userId, courseIds) {
    const accounts = this.getAccounts();
    const user = accounts.find(a => a.id === userId);
    if (!user) return null;
    user.taughtCourses = courseIds;
    this.saveAccounts(accounts);
    const session = this.getAuthSession();
    if (session && session.id === userId) { session.taughtCourses = courseIds; this.setAuthSession(session); }
    return user;
  }

  updateUserPhoto(userId, newPhotoUrl) {
    const accounts = this.getAccounts();
    const user = accounts.find(a => a.id === userId);
    if (user) {
      user.avatar = newPhotoUrl;
      this.saveAccounts(accounts);

      const session = this.getAuthSession();
      if (session && session.id === userId) {
        session.avatar = newPhotoUrl;
        this.setAuthSession(session);
      }
      return user;
    }
    return null;
  }

  updateUserPasswordById(userId, newPassword) {
    const accounts = this.getAccounts();
    const user = accounts.find(a => a.id === userId);
    if (user) {
      user.passwordHash = this._hashPw(user.id, newPassword);
      delete user.password;
      this.saveAccounts(accounts);
      return true;
    }
    return false;
  }

  updateUserPassword(identifier, newPassword) {
    const cleanId = (identifier || '').trim().toLowerCase();
    const accounts = this.getAccounts();
    const user = accounts.find(acc =>
      (acc.username && acc.username.toLowerCase() === cleanId) ||
      (acc.email && acc.email.toLowerCase() === cleanId) ||
      (acc.nim && acc.nim.toLowerCase() === cleanId) ||
      (acc.nidn && acc.nidn.toLowerCase() === cleanId)
    );
    if (user) {
      user.passwordHash = this._hashPw(user.id, newPassword);
      delete user.password;
      this.saveAccounts(accounts);
      return user;
    }
    return null;
  }

  validateCredentials(identifier, password, role) {
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const accounts = this.getAccounts();

    return accounts.find(acc => {
      const matchRole = role ? acc.role === role : true;
      const matchId = (acc.username.toLowerCase() === cleanId) ||
                      (acc.email.toLowerCase() === cleanId) ||
                      (acc.nim && acc.nim.toLowerCase() === cleanId) ||
                      (acc.nidn && acc.nidn.toLowerCase() === cleanId);
      if (!(matchRole && matchId)) return false;
      if (acc.passwordHash) return acc.passwordHash === this._hashPw(acc.id, cleanPass);
      if (acc.password === cleanPass) {
        acc.passwordHash = this._hashPw(acc.id, cleanPass); delete acc.password; this.saveAccounts(accounts);
        return true;
      }
      return false;
    });
  }

  getCourses() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + "courses")) || INITIAL_COURSES;
  }

  getMaterials() {
    return (JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + "materials")) || INITIAL_MATERIALS).filter(m => m && m.ownerId);
  }

  saveMaterials(materials) {
    this._saveShared("materials", materials);
  }

  getAssignments() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + "assignments")) || INITIAL_ASSIGNMENTS;
  }

  saveAssignments(assignments) {
    this._saveShared("assignments", assignments);
  }

  getSubmissions() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + "submissions")) || INITIAL_SUBMISSIONS;
  }

  saveSubmissions(submissions) {
    this._saveShared("submissions", submissions);
  }

  getAnnouncements() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY_PREFIX + "announcements")) || INITIAL_ANNOUNCEMENTS;
  }

  getCurrentRole() {
    return localStorage.getItem(this.STORAGE_KEY_PREFIX + "currentRole") || "mahasiswa";
  }

  setCurrentRole(role) {
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "currentRole", role);
  }

  getTheme() {
    return localStorage.getItem(this.STORAGE_KEY_PREFIX + "theme") || "dark";
  }

  setTheme(theme) {
    localStorage.setItem(this.STORAGE_KEY_PREFIX + "theme", theme);
  }

  getUser(role) {
    return this.getAuthSession() || { id: "guest", role, name: "Tamu", avatar: "", email: "" };
  }
}

const AcademicStore = new AcademicStoreClass();
window.AcademicStore = AcademicStore;
window.REGISTERED_ACCOUNTS = REGISTERED_ACCOUNTS;
window.INITIAL_COURSES = INITIAL_COURSES;
window.INITIAL_MATERIALS = INITIAL_MATERIALS;
window.INITIAL_ASSIGNMENTS = INITIAL_ASSIGNMENTS;
window.INITIAL_SUBMISSIONS = INITIAL_SUBMISSIONS;
window.CURRENT_USER_MAHASISWA = CURRENT_USER_MAHASISWA;
window.CURRENT_USER_DOSEN = CURRENT_USER_DOSEN;
