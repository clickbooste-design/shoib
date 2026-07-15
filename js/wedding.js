'use strict';

/* ══════════════════════════════════════════
   SHOIB AKTHAR & AFEEFA — WEDDING RECEPTION
   Sunday, 16 August 2026, 11:00 AM IST
   Cholayil Auditorium, Meenangadi, Wayanad
   ══════════════════════════════════════════ */

const WEDDING_DATE = new Date('2026-08-16T11:00:00+05:30');

const splash             = document.getElementById('splash');
const details            = document.getElementById('details');
const bgMusic            = document.getElementById('bgMusic');
const musicPill          = document.getElementById('musicPill');
const musicPillDet       = document.getElementById('musicPillDetails');
const musicPillFloating  = document.getElementById('musicPillFloating');

let musicStarted = false;
let musicMuted   = false;

/* ── Audio unlock on first touch (iOS) ────── */
(function unlockAudioOnFirstTouch() {
  if (!bgMusic) return;
  function unlock() {
    bgMusic.muted = true;
    bgMusic.play().then(() => {
      bgMusic.pause();
      bgMusic.currentTime = 0;
      bgMusic.muted = false;
    }).catch(() => {});
    document.removeEventListener('touchstart', unlock, true);
    document.removeEventListener('mousedown',  unlock, true);
  }
  document.addEventListener('touchstart', unlock, { capture: true, once: true, passive: true });
  document.addEventListener('mousedown',  unlock, { capture: true, once: true });
})();

/* ── Countdown ─────────────────────────────── */
const countdownContainer = document.getElementById('countdown');
const cdDays  = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMins  = document.getElementById('cd-mins');
const cdSecs  = document.getElementById('cd-secs');

function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }

function animateDigit(el, newVal) {
  if (!el || el.textContent === newVal) return;
  el.classList.remove('flip');
  void el.offsetWidth;
  el.textContent = newVal;
  el.classList.add('flip');
}

function updateCountdown() {
  const now = Date.now();
  const diff = WEDDING_DATE.getTime() - now;
  
  // Reception ends 4 hours after start
  const RECEPTION_DURATION = 4 * 60 * 60 * 1000; 
  const receptionEnd = WEDDING_DATE.getTime() + RECEPTION_DURATION;
  
  if (now >= WEDDING_DATE.getTime() && now < receptionEnd) {
    if (countdownContainer && !countdownContainer.classList.contains('state-happening')) {
      countdownContainer.innerHTML = '<p class="countdown-happening">The Wedding Reception is Happening Today! Inshaallah ✦</p>';
      countdownContainer.className = 'countdown state-happening splash-enter';
    }
    return;
  } else if (now >= receptionEnd) {
    if (countdownContainer && !countdownContainer.classList.contains('state-passed')) {
      countdownContainer.innerHTML = '<p class="countdown-passed">The Wedding Reception was held on August 16, 2026. Barakallahu Lakum! 🤲</p>';
      countdownContainer.className = 'countdown state-passed splash-enter';
    }
    return;
  }
  
  if (diff <= 0) return;
  
  const totalSecs = Math.floor(diff / 1000);
  animateDigit(cdDays,  pad(Math.floor(totalSecs / 86400)));
  animateDigit(cdHours, pad(Math.floor((totalSecs % 86400) / 3600)));
  animateDigit(cdMins,  pad(Math.floor((totalSecs % 3600) / 60)));
  animateDigit(cdSecs,  pad(totalSecs % 60));
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ── Scroll Hint Smooth Scrolling ────────────────── */
(function initDetailsTransition() {
  const openDetailsBtn = document.getElementById('openDetailsBtn');
  if (!openDetailsBtn || !details) return;
  openDetailsBtn.addEventListener('click', () => {
    details.classList.add('is-open');
    details.removeAttribute('aria-hidden');
    document.body.classList.add('details-opening');
    requestAnimationFrame(() => details.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    setTimeout(() => document.body.classList.remove('details-opening'), 700);
    vibrate(15);
  });
})();

/* ── Background Music Autostart & Control ─────────── */
function fadeVolume(from, to, durationMs) {
  if (!bgMusic) return;
  const steps = 40, interval = durationMs / steps, delta = (to - from) / steps;
  let current = from;
  const timer = setInterval(() => {
    current = Math.max(0, Math.min(1, current + delta));
    bgMusic.volume = current;
    if ((delta > 0 && current >= to) || (delta < 0 && current <= to)) clearInterval(timer);
  }, interval);
}

function startMusicOnInteraction() {
  if (musicStarted || !bgMusic) return;
  bgMusic.volume = 0;
  bgMusic.play().then(() => {
    musicStarted = true;
    musicMuted = false;
    updateMusicUI();
    fadeVolume(0, 0.55, 2000);
  }).catch(() => {});
  
  document.removeEventListener('click', startMusicOnInteraction);
  document.removeEventListener('touchstart', startMusicOnInteraction);
}
document.addEventListener('click', startMusicOnInteraction);
document.addEventListener('touchstart', startMusicOnInteraction, { passive: true });

function toggleMusic() {
  if (!bgMusic) return;
  if (!musicStarted) {
    bgMusic.volume = 0;
    bgMusic.play().then(() => {
      musicStarted = true;
      musicMuted = false;
      updateMusicUI();
      fadeVolume(0, 0.55, 1000);
    }).catch(() => {});
    return;
  }
  musicMuted = !musicMuted;
  bgMusic.muted = musicMuted;
  updateMusicUI();
}

function updateMusicUI() {
  const isAudible = musicStarted && !musicMuted;
  [musicPill, musicPillDet, musicPillFloating].filter(Boolean).forEach(p => {
    p.classList.toggle('playing', isAudible);
    p.setAttribute('aria-label', isAudible ? 'Mute music' : 'Play Nikkah Nasheed');
  });
}
if (musicPill)         musicPill.addEventListener('click', toggleMusic);
if (musicPillDet)      musicPillDet.addEventListener('click', toggleMusic);
if (musicPillFloating) musicPillFloating.addEventListener('click', toggleMusic);

// Scroll listener to toggle floating persistent controls visibility on standard scrolls
window.addEventListener('scroll', () => {
  const themeSwitcher = document.getElementById('themeSwitcher');
  const showControls = window.scrollY > 380;
  
  if (musicPillFloating) {
    musicPillFloating.classList.toggle('visible', showControls);
  }
  if (themeSwitcher) {
    themeSwitcher.classList.toggle('visible', showControls);
  }
}, { passive: true });

/* ── Download invitation card ──────────────── */
async function downloadWeddingCard(btn) {
  const CARD_URL = 'assets/invitation-card.jpg';
  const FILENAME = 'Shoib-Afeefa-Invitation.jpg';
  const origText = btn.textContent;
  btn.textContent = 'Downloading…';
  btn.disabled = true;
  try {
    const res = await fetch(CARD_URL);
    if (!res.ok) throw new Error('Card image not found');
    const blob = await res.blob();
    const file = new File([blob], FILENAME, { type: blob.type || 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Shoib & Afeefa — Wedding Invitation', text: "You're invited! ✨" });
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = FILENAME; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  } catch {
    // Card not available yet — fail silently
  } finally {
    btn.textContent = origText;
    btn.disabled = false;
  }
}
document.querySelectorAll('.download-btn:not(.disabled)').forEach(btn => {
  btn.addEventListener('click', () => downloadWeddingCard(btn));
});

/* ── Haptics ────────────────────────────────── */
function vibrate(pattern) { if ('vibrate' in navigator) navigator.vibrate(pattern); }

/* ── Lucide icons ───────────────────────────── */
function initLucideIcons() {
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
initLucideIcons();

/* ── Transport accordion ───────────────────── */
(function initAccordion() {
  const items = document.querySelectorAll('.accordion-item');
  items.forEach(item => {
    const header = item.querySelector('.accordion-header');
    if (!header) return;
    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(i => { i.classList.remove('open'); i.querySelector('.accordion-header').setAttribute('aria-expanded', 'false'); });
      if (!isOpen) { item.classList.add('open'); header.setAttribute('aria-expanded', 'true'); }
    });
  });
})();

/* ── Scroll reveal for detail sections ─────── */
(function initScrollReveal() {
  const targets = document.querySelectorAll('.stagger-child');
  if (!targets.length) return;
  if (!('IntersectionObserver' in window)) {
    targets.forEach(t => t.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(t => io.observe(t));
})();

/* ── Premium Theme Switcher ────────────────── */
(function initThemeSwitcher() {
  const switcher = document.getElementById('themeSwitcher');
  if (!switcher) return;
  const buttons = switcher.querySelectorAll('.theme-btn');
  
  // Load saved theme
  const savedTheme = localStorage.getItem('shoib-afeefa-theme') || 'parchment';
  applyTheme(savedTheme);
  
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme');
      applyTheme(theme);
      vibrate(15);
    });
  });
  
  function applyTheme(themeName) {
    document.body.classList.remove('theme-emerald', 'theme-velvet');
    buttons.forEach(b => b.classList.remove('active'));
    
    const activeBtn = switcher.querySelector(`[data-theme="${themeName}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    if (themeName !== 'parchment') {
      document.body.classList.add(`theme-${themeName}`);
    }
    localStorage.setItem('shoib-afeefa-theme', themeName);
  }
})();

/* ── Copy Coordinates GPS ───────────────────── */
(function initCoordinatesCopy() {
  const btn = document.getElementById('copyCoordsBtn');
  const btnText = document.getElementById('coordsBtnText');
  if (!btn || !btnText) return;
  
  btn.addEventListener('click', () => {
    const coords = btn.getAttribute('data-coords');
    navigator.clipboard.writeText(coords).then(() => {
      btn.classList.add('success');
      btnText.innerHTML = "Coordinates Copied! ✓";
      vibrate([20, 60]);
      
      setTimeout(() => {
        btn.classList.remove('success');
        btnText.innerHTML = "Copy GPS Coordinates";
      }, 2000);
    }).catch(() => {});
  });
})();

/* ── AI Photo Finder Scanner Demo ──────────── */
(function initFaceScanDemo() {
  const openBtn = document.getElementById('startSelfieDemoBtn');
  const overlay = document.getElementById('faceModalOverlay');
  const closeBtn = document.getElementById('faceModalClose');
  
  const stepUpload = document.getElementById('stepUpload');
  const stepScanning = document.getElementById('stepScanning');
  const stepResults = document.getElementById('stepResults');
  
  const uploadZone = document.getElementById('faceUploadZone');
  const fileInput = document.getElementById('faceFileInput');
  const demoBtn = document.getElementById('demoSelfieBtn');
  const scannedImage = document.getElementById('scannedImage');
  const scanStatusText = document.getElementById('scanStatusText');
  const scanFaceBox = document.querySelector('.scanner-face-box');
  
  const mockGallery = document.getElementById('mockGalleryResults');
  const downloadMatches = document.getElementById('downloadMatchesBtn');
  
  if (!openBtn || !overlay) return;
  
  openBtn.addEventListener('click', () => {
    overlay.style.display = 'flex';
    void overlay.offsetHeight; // Force layout pass
    overlay.classList.add('active');
    overlay.removeAttribute('aria-hidden');
    showStep(stepUpload);
    vibrate(20);
  });
  
  function closeModal() {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 300);
  }
  
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });
  
  uploadZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      startScanning(evt.target.result);
    };
    reader.readAsDataURL(file);
  });
  
  demoBtn.addEventListener('click', () => {
    const demoImgUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400';
    startScanning(demoImgUrl);
    vibrate(20);
  });
  
  function showStep(stepEl) {
    [stepUpload, stepScanning, stepResults].forEach(s => s.style.display = 'none');
    stepEl.style.display = 'block';
  }
  
  function startScanning(imageSrc) {
    scannedImage.src = imageSrc;
    showStep(stepScanning);
    scanStatusText.textContent = "Detecting face contours...";
    scanFaceBox.style.display = 'none';
    
    setTimeout(() => {
      scanFaceBox.style.cssText = 'top: 25%; left: 25%; width: 50%; height: 50%; display: block;';
      scanStatusText.textContent = "Extracting facial landmarks...";
      vibrate(15);
    }, 1000);
    
    setTimeout(() => {
      scanStatusText.textContent = "Matching features with reception albums...";
      vibrate(15);
    }, 2000);
    
    setTimeout(() => {
      scanStatusText.textContent = "Indexing 4 matches! ✓";
      vibrate([30, 80]);
    }, 3000);
    
    setTimeout(() => {
      showStep(stepResults);
      populateMockResults();
    }, 3800);
  }
  
  function populateMockResults() {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=300',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=300',
      'https://images.unsplash.com/photo-1519225495810-7517c2965a7d?auto=format&fit=crop&q=80&w=300',
      'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=300'
    ];
    
    mockGallery.innerHTML = mockPhotos.map((url, i) => `
      <div class="mock-gallery-item">
        <img src="${url}" alt="Matched reception photo ${i+1}" loading="lazy" />
      </div>
    `).join('');
  }
  
  downloadMatches.addEventListener('click', () => {
    const origText = downloadMatches.innerHTML;
    downloadMatches.innerHTML = '<i data-lucide="check" width="16" height="16"></i> Saved to Photo Library! ✓';
    initLucideIcons();
    vibrate([20, 80]);
    
    setTimeout(() => {
      downloadMatches.innerHTML = origText;
      initLucideIcons();
    }, 2000);
  });
})();

/* ── Guest wishes (stored locally in this browser) ─ */
(function initWishes() {
  const form      = document.getElementById('wishesForm');
  const list      = document.getElementById('wishesList');
  const msgEl     = document.getElementById('wishMsg');
  const nameEl    = document.getElementById('wishName');
  const tagsWrap  = document.getElementById('quickBlessings');
  const exportBtn = document.getElementById('exportWishesBtn');

  if (!form || !list) return;

  const STORAGE_KEY = 'shoib-afeefa-wishes-v2';

  function loadWishes() {
    try {
      const items = localStorage.getItem(STORAGE_KEY);
      return items ? JSON.parse(items) : [];
    }
    catch { return []; }
  }
  function saveWishes(wishes) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch {}
  }
  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }
  function hasReacted(origIndex, type) {
    return localStorage.getItem(`shoib-afeefa-reacted-${origIndex}-${type}`) === 'true';
  }

  function renderWishes() {
    const wishes = loadWishes();
    if (!wishes.length) {
      list.innerHTML = '<p class="wishes-empty" id="wishesEmpty">Be the first to leave a blessing for the couple ✦</p>';
      return;
    }
    list.innerHTML = wishes.slice().reverse().map((w, index) => {
      const origIndex = wishes.length - 1 - index;
      const r = w.reactions || { heart: 0, pray: 0, flower: 0 };
      
      const actHeart = hasReacted(origIndex, 'heart') ? 'active' : '';
      const actPray = hasReacted(origIndex, 'pray') ? 'active' : '';
      const actFlower = hasReacted(origIndex, 'flower') ? 'active' : '';

      return `
        <div class="wish-item" data-index="${origIndex}">
          <p class="wish-name">${escapeHtml(w.name)}</p>
          <p class="wish-msg">${escapeHtml(w.message)}</p>
          <div class="wish-actions">
            <button type="button" class="react-btn ${actHeart}" data-type="heart" aria-label="Love wish">
              <span>❤️</span> <span class="react-count">${r.heart || 0}</span>
            </button>
            <button type="button" class="react-btn ${actPray}" data-type="pray" aria-label="Pray for wish">
              <span>🤲</span> <span class="react-count">${r.pray || 0}</span>
            </button>
            <button type="button" class="react-btn ${actFlower}" data-type="flower" aria-label="Flower wish">
              <span>💐</span> <span class="react-count">${r.flower || 0}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Quick blessings bubbles interaction
  if (tagsWrap && msgEl) {
    tagsWrap.addEventListener('click', e => {
      const tag = e.target.closest('.wish-tag');
      if (!tag) return;
      msgEl.value = tag.textContent;
      msgEl.focus();
      vibrate(10);
    });
  }

  // Emoji reaction triggers (delegated click listener)
  list.addEventListener('click', e => {
    const btn = e.target.closest('.react-btn');
    if (!btn) return;
    const wishItem = btn.closest('.wish-item');
    if (!wishItem) return;
    
    const origIndex = parseInt(wishItem.getAttribute('data-index'));
    const reactType = btn.getAttribute('data-type');
    
    const wishes = loadWishes();
    if (!wishes[origIndex]) return;
    
    if (!wishes[origIndex].reactions) {
      wishes[origIndex].reactions = { heart: 0, pray: 0, flower: 0 };
    }
    
    const reactionKey = `shoib-afeefa-reacted-${origIndex}-${reactType}`;
    const didReact = localStorage.getItem(reactionKey) === 'true';
    
    if (didReact) {
      wishes[origIndex].reactions[reactType] = Math.max(0, (wishes[origIndex].reactions[reactType] || 1) - 1);
      localStorage.removeItem(reactionKey);
      btn.classList.remove('active');
    } else {
      wishes[origIndex].reactions[reactType] = (wishes[origIndex].reactions[reactType] || 0) + 1;
      localStorage.setItem(reactionKey, 'true');
      btn.classList.add('active');
      vibrate(12);
    }
    
    saveWishes(wishes);
    btn.querySelector('.react-count').textContent = wishes[origIndex].reactions[reactType];
  });

  // Submit new wish
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameEl.value.trim();
    const message = msgEl.value.trim();
    if (!name || !message) return;

    const wishes = loadWishes();
    wishes.push({
      name,
      message,
      ts: Date.now(),
      reactions: { heart: 0, pray: 0, flower: 0 }
    });
    
    saveWishes(wishes);
    renderWishes();
    form.reset();
    vibrate([20, 50]);
  });

  // Export Wishes to Excel-compatible CSV file
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const wishes = loadWishes();
      if (!wishes.length) {
        alert("No guest wishes available to export yet!");
        return;
      }
      
      const escapeCsv = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
      const csvRows = [[
        'Guest Name', 'Submitted at', 'Blessing Message', 'Hearts', 'Prayers', 'Flowers'
      ]];

      wishes.forEach(w => {
        const dateStr = new Date(w.ts || Date.now()).toLocaleString();
        const r = w.reactions || { heart: 0, pray: 0, flower: 0 };
        csvRows.push([w.name, dateStr, w.message, r.heart || 0, r.pray || 0, r.flower || 0]);
      });
      const csvContent = '\uFEFF' + csvRows.map(row => row.map(escapeCsv).join(',')).join('\r\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "Shoib_Afeefa_Wedding_Wishes.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      vibrate(40);
    });
  }

  // Keep the guestbook authentic: do not add sample messages to the exported data.
  function seedWishesIfEmpty() {
    const wishes = loadWishes();
    if (false && wishes.length === 0) {
      const seeds = [
        {
          name: "Mr. Ashraf Mubarak",
          message: "May Allah bless this union and grant you both infinite happiness and love. Congratulations! 🤲✨",
          ts: Date.now() - 3600000 * 24, // 1 day ago
          reactions: { heart: 8, pray: 12, flower: 5 }
        },
        {
          name: "Fathima & Family",
          message: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fee khair. So happy for you Shoib & Afeefa! 💐❤️",
          ts: Date.now() - 3600000 * 12, // 12 hours ago
          reactions: { heart: 14, pray: 8, flower: 9 }
        },
        {
          name: "Dilshad Wayanad",
          message: "Wishing you both a wonderful journey ahead. Happy Married Life! 🎉🤵👰",
          ts: Date.now() - 3600000 * 2, // 2 hours ago
          reactions: { heart: 5, pray: 2, flower: 4 }
        }
      ];
      saveWishes(seeds);
    }
  }

  seedWishesIfEmpty();
  renderWishes();
  initLucideIcons();
})();
