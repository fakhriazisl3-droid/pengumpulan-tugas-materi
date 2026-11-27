/**
 * STUDISPHERE / KAMPUSKU 5.0 - UI Components, Audio Synthesizer & Helpers
 */

// 1. Synthetic Web Audio FX (Zero External Assets Needed)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playPop() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      // Audio might be blocked before first user gesture
    }
  }

  playSuccess() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + (idx * 0.09));
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime + (idx * 0.09));
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + (idx * 0.09) + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + (idx * 0.09));
        osc.stop(this.ctx.currentTime + (idx * 0.09) + 0.25);
      });
    } catch (e) {}
  }

  playClick() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch (e) {}
  }
}

const sound = new SoundFX();

// 2. Toast System
const Toast = {
  container: null,

  ensureContainer() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4';
      document.body.appendChild(this.container);
    }
  },

  show(title, message, type = 'info', duration = 3500) {
    this.ensureContainer();
    sound.playPop();

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto transform transition-all duration-300 translate-y-3 opacity-0 rounded-xl p-4 shadow-xl border flex items-start gap-3 backdrop-blur-xl ${
      type === 'success' 
        ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-100 shadow-emerald-900/30'
        : type === 'warning'
        ? 'bg-amber-950/90 border-amber-500/30 text-amber-100 shadow-amber-900/30'
        : type === 'error'
        ? 'bg-rose-950/90 border-rose-500/30 text-rose-100 shadow-rose-900/30'
        : 'bg-slate-900/90 border-slate-700/60 text-slate-100 shadow-slate-950/40'
    }`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg class="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;
    } else if (type === 'warning') {
      iconSvg = `<svg class="w-5 h-5 text-amber-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg class="w-5 h-5 text-rose-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`;
    } else {
      iconSvg = `<svg class="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
    }

    toast.innerHTML = `
      ${iconSvg}
      <div class="flex-1 text-sm">
        <h4 class="font-semibold text-white">${title}</h4>
        <p class="text-xs text-slate-300 mt-0.5 leading-relaxed">${message}</p>
      </div>
      <button class="text-slate-400 hover:text-white transition-colors" onclick="this.parentElement.remove()">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    `;

    this.container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-3', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('translate-y-3', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

// 3. Simple In-House Confetti Generator (No External Library Dependency!)
function triggerConfetti() {
  sound.playSuccess();
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  canvas.className = 'fixed inset-0 pointer-events-none z-50 w-full h-full';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#6366f1', '#a855f7', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#3b82f6'];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 200,
      y: window.innerHeight * 0.6,
      vx: (Math.random() - 0.5) * 16,
      vy: -(Math.random() * 14 + 10),
      size: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 10,
      gravity: 0.35,
      opacity: 1
    });
  }

  let animationId;
  const start = performance.now();

  function render(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    for (let p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.vRot;
      p.opacity -= 0.007;

      if (p.opacity > 0) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
    }

    if (alive && performance.now() - start < 3500) {
      animationId = requestAnimationFrame(render);
    } else {
      cancelAnimationFrame(animationId);
      canvas.remove();
    }
  }

  requestAnimationFrame(render);
}

// 4. Time Formatting Helpers
const TimeHelper = {
  formatDate(isoString) {
    if (!isoString) return "-";
    const date = new Date(isoString);
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const d = date.getDate();
    const m = months[date.getMonth()];
    const y = date.getFullYear();
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${d} ${m} ${y}, ${h}:${min} WIB`;
  },

  getCountdown(deadlineIso) {
    const now = new Date().getTime();
    const target = new Date(deadlineIso).getTime();
    const diff = target - now;

    if (diff <= 0) {
      return { expired: true, text: "Tenggat Waktu Berakhir", urgency: "critical", hoursLeft: 0 };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    let text = "";
    if (days > 0) {
      text = `${days}h ${hours}j ${minutes}m lagi`;
    } else {
      text = `${hours}j ${minutes}m lagi`;
    }

    let urgency = "normal";
    if (diff < 1000 * 60 * 60 * 24) { // kurang dari 24 jam
      urgency = "high";
    } else if (diff < 1000 * 60 * 60 * 72) { // kurang dari 3 hari
      urgency = "medium";
    }

    return { expired: false, text, urgency, days, hours, minutes, totalHours: diff / (1000 * 60 * 60) };
  }
};

// 5. Pomodoro Focus Study Timer State
const FocusTimer = {
  timerId: null,
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  isRunning: false,
  mode: 'focus', // 'focus' or 'break'

  start(onTick, onComplete) {
    if (this.isRunning) return;
    this.isRunning = true;
    sound.playClick();
    this.timerId = setInterval(() => {
      if (this.remainingSeconds > 0) {
        this.remainingSeconds--;
        if (onTick) onTick(this.format());
      } else {
        this.stop();
        sound.playSuccess();
        if (this.mode === 'focus') {
          this.mode = 'break';
          this.remainingSeconds = 5 * 60;
          this.totalSeconds = 5 * 60;
          Toast.show('Fokus Selesai! 🎉', 'Istirahat 5 menit sejenak sebelum lanjut belajar.', 'success');
        } else {
          this.mode = 'focus';
          this.remainingSeconds = 25 * 60;
          this.totalSeconds = 25 * 60;
          Toast.show('Waktu Istirahat Usai!', 'Ayo kembali produktif menyelesaikan tugas.', 'info');
        }
        if (onComplete) onComplete(this.mode);
      }
    }, 1000);
  },

  pause() {
    this.isRunning = false;
    sound.playClick();
    clearInterval(this.timerId);
  },

  reset() {
    this.pause();
    this.remainingSeconds = this.totalSeconds;
    return this.format();
  },

  format() {
    const mins = Math.floor(this.remainingSeconds / 60);
    const secs = this.remainingSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
};

// Export to window
window.sound = sound;
window.Toast = Toast;
window.triggerConfetti = triggerConfetti;
window.TimeHelper = TimeHelper;
window.FocusTimer = FocusTimer;
