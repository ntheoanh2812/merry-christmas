/**
 * Thiệp Giáng Sinh Cá Nhân Hóa — Logic & iOS Spring Engine
 * Không phụ thuộc thư viện ngoài. Chỉ animate compositor properties (transform, opacity).
 */
(() => {
  "use strict";

  const CFG = window.CARD_CONFIG;
  if (!CFG) {
    console.error("Không tìm thấy window.CARD_CONFIG trong config.js");
    return;
  }

  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  /* ──────────────────────────────────────────────────────────
     1. BỘ iOS SPRING SOLVER (requestAnimationFrame nhẹ)
        mass: 1, stiffness: 260–320, damping: 24–30 (UI/cards/modal)
        mass: 1, stiffness: 420, damping: 28 (button press feedback)
     ────────────────────────────────────────────────────────── */
  const activeSprings = new WeakMap();

  function runSpring({
    keyEl,
    from = 0,
    to = 1,
    stiffness = 280,
    damping = 26,
    mass = 1,
    velocity = 0,
    onUpdate,
    onComplete,
  }) {
    if (prefersReducedMotion) {
      onUpdate(to);
      if (onComplete) onComplete();
      return;
    }

    // Hủy spring cũ trên cùng element nếu đang chạy
    if (keyEl && activeSprings.has(keyEl)) {
      cancelAnimationFrame(activeSprings.get(keyEl));
      activeSprings.delete(keyEl);
    }

    let x = from;
    let v = velocity;
    let lastTime = performance.now();

    function step(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      const force = -stiffness * (x - to);
      const dampingForce = -damping * v;
      const accel = (force + dampingForce) / mass;

      v += accel * dt;
      x += v * dt;

      onUpdate(x);

      const done = Math.abs(x - to) < 0.01 && Math.abs(v) < 0.02;
      if (done) {
        onUpdate(to);
        if (keyEl) activeSprings.delete(keyEl);
        if (onComplete) onComplete();
        return;
      }

      const id = requestAnimationFrame(step);
      if (keyEl) activeSprings.set(keyEl, id);
    }

    const rafId = requestAnimationFrame(step);
    if (keyEl) activeSprings.set(keyEl, rafId);
  }

  function bindSpringPress(el, scaleDown = 0.96) {
    if (!el || prefersReducedMotion) return;
    let currentScale = 1;

    const animateTo = (target) => {
      runSpring({
        keyEl: el,
        from: currentScale,
        to: target,
        stiffness: 420,
        damping: 28,
        mass: 1,
        onUpdate: (val) => {
          currentScale = val;
          el.style.transform = `scale3d(${val}, ${val}, 1)`;
        },
        onComplete: () => {
          if (target === 1) el.style.transform = "";
        },
      });
    };

    el.addEventListener("pointerdown", () => animateTo(scaleDown));
    el.addEventListener("pointerup", () => animateTo(1));
    el.addEventListener("pointercancel", () => animateTo(1));
    el.addEventListener("pointerleave", () => {
      if (currentScale !== 1) animateTo(1);
    });
  }

  function shakeSpring(el) {
    if (!el || prefersReducedMotion) return;
    runSpring({
      keyEl: el,
      from: 0,
      to: 0,
      stiffness: 480,
      damping: 14,
      mass: 1,
      velocity: 380,
      onUpdate: (x) => {
        el.style.transform = `translate3d(${x}px, 0, 0)`;
      },
      onComplete: () => {
        el.style.transform = "";
      },
    });
  }

  /* ──────────────────────────────────────────────────────────
     2. SINGLE CANVAS TUYẾT & BOKEH MỀM (tối ưu pin / máy yếu)
     ────────────────────────────────────────────────────────── */
  function initSnowCanvas() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 700;
    const mem = navigator.deviceMemory || 4;
    let particleCount;
    if (isMobile) {
      particleCount = mem <= 2 ? 28 : mem <= 4 ? 36 : 44;
    } else {
      particleCount = mem <= 4 ? 46 : 62;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;
    let paused = false;

    function createParticle(randomY = true) {
      const isBokeh = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12,
        r: isBokeh ? 10 + Math.random() * 18 : 1.1 + Math.random() * 2.1,
        vy: isBokeh ? 0.12 + Math.random() * 0.2 : 0.35 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * (isBokeh ? 0.12 : 0.28),
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.004 + Math.random() * 0.009,
        alpha: isBokeh ? 0.035 + Math.random() * 0.05 : 0.28 + Math.random() * 0.52,
        isBokeh,
        warm: isBokeh || Math.random() < 0.25,
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = Array.from({ length: particleCount }, () => createParticle(true));
      }
      drawFrame(false);
    }

    function drawFrame(advance = true) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (advance) {
          p.swayPhase += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * (p.isBokeh ? 0.08 : 0.22);
          p.y += p.vy;

          if (p.y > height + p.r + 6) {
            particles[i] = createParticle(false);
            continue;
          }
          if (p.x < -p.r - 10) p.x = width + p.r;
          if (p.x > width + p.r + 10) p.x = -p.r;
        }

        ctx.beginPath();
        if (p.isBokeh) {
          ctx.fillStyle = `rgba(243, 207, 160, ${p.alpha})`;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.warm
            ? `rgba(243, 207, 160, ${p.alpha})`
            : `rgba(247, 239, 230, ${p.alpha})`;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function loop() {
      if (paused) return;
      drawFrame(true);
      rafId = requestAnimationFrame(loop);
    }

    resize();
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });

    if (prefersReducedMotion) {
      drawFrame(false);
      return;
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        paused = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        paused = false;
        if (!rafId) loop();
      }
    });

    loop();
  }

  /* ──────────────────────────────────────────────────────────
     3. NHẠC NỀN HỘP NHẠC (Web Audio API — tắt mặc định)
     ────────────────────────────────────────────────────────── */
  const musicBtn = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  let isPlaying = false;
  let userToggledMusic = false;
  let audioEl = null;
  let audioCtx = null;
  let melodyTimer = null;

  function ensureAudioElement() {
    if (!CFG.music || !CFG.music.audioUrl) return null;
    if (!audioEl) {
      audioEl = new Audio(CFG.music.audioUrl);
      audioEl.loop = true;
      audioEl.preload = "auto";
      audioEl.volume = 0.45;
      audioEl.setAttribute("playsinline", "");
    }
    return audioEl;
  }

  function setMusicUI(playing) {
    isPlaying = playing;
    if (musicBtn) musicBtn.setAttribute("aria-pressed", String(playing));
    if (musicLabel && CFG.music) {
      musicLabel.textContent = playing ? CFG.music.labelOn : CFG.music.labelOff;
    }
  }

  function playMusicBoxNote(ctx, freq, time, duration) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.045, time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  // Đoạn giai điệu nhẹ nhàng kiểu "Silent Night" (hộp nhạc)
  const melody = [
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
    [587.33, 1.0], [587.33, 0.5], [493.88, 1.5],
    [523.25, 1.0], [523.25, 0.5], [392.0, 1.5],
    [440.0, 1.0], [440.0, 0.5], [523.25, 0.75], [493.88, 0.25], [440.0, 0.5],
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
  ];

  function scheduleMelody() {
    if (!isPlaying || !audioCtx) return;
    let cursor = audioCtx.currentTime + 0.05;
    let total = 0;
    for (const [freq, beats] of melody) {
      const dur = beats * 0.72;
      playMusicBoxNote(audioCtx, freq, cursor, dur * 1.4);
      cursor += dur;
      total += dur;
    }
    melodyTimer = setTimeout(scheduleMelody, Math.max(1000, total * 1000 + 800));
  }

  function startMusicBox() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve(false);
    if (!audioCtx) audioCtx = new AC();
    const resumed = audioCtx.state === "suspended"
      ? audioCtx.resume()
      : Promise.resolve();
    return resumed.then(() => {
      if (audioCtx.state !== "running") {
        setMusicUI(false);
        return false;
      }
      setMusicUI(true);
      scheduleMelody();
      return true;
    }).catch((error) => {
      if (error && error.name !== "NotAllowedError") {
        console.error("Could not start the fallback music.", error);
      }
      setMusicUI(false);
      return false;
    });
  }

  function startMusic({ fromAuto = false } = {}) {
    if (isPlaying) return Promise.resolve(true);

    const el = ensureAudioElement();
    if (el) {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === "function") {
        return playPromise.then(() => {
          setMusicUI(true);
          return true;
        }).catch((error) => {
          // Nếu trình duyệt chặn autoplay, giữ nguyên audio và chờ lần click hợp lệ
          if (error && error.name === "NotAllowedError") {
            setMusicUI(false);
            return false;
          }
          el.pause();
          if (fromAuto) {
            setMusicUI(false);
            return false;
          }
          console.warn("Could not play the configured music file; using the music box instead.", error);
          return startMusicBox();
        });
      }
      setMusicUI(true);
      return Promise.resolve(true);
    }

    return startMusicBox();
  }

  function stopMusic() {
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    if (audioEl) audioEl.pause();
    if (audioCtx && audioCtx.state === "running") audioCtx.suspend().catch(() => {});
    setMusicUI(false);
  }

  function removeAutoPlayListeners() {
    document.removeEventListener("click", autoPlayOnInteract, true);
    document.removeEventListener("keydown", autoPlayOnInteract);
  }

  function autoPlayOnInteract(event) {
    if (userToggledMusic || isPlaying) {
      removeAutoPlayListeners();
      return;
    }
    const target = event.target;
    const lockButton = document.getElementById("lock-btn");
    if (target instanceof Node) {
      if (musicBtn && musicBtn.contains(target)) return;
      if (lockButton && lockButton.contains(target)) return;
    }
    startMusic({ fromAuto: true }).then((started) => {
      if (started || userToggledMusic) {
        removeAutoPlayListeners();
      }
    });
  }

  if (CFG.music && CFG.music.enabled && musicBtn) {
    musicBtn.hidden = false;
    setMusicUI(false);
    ensureAudioElement();
    bindSpringPress(musicBtn, 0.94);

    musicBtn.addEventListener("click", () => {
      userToggledMusic = true;
      removeAutoPlayListeners();
      if (isPlaying) stopMusic();
      else startMusic({ fromAuto: false });
    });

    // Gắn listener ngay lập tức để không bỏ lỡ cú chạm đầu tiên khi mạng chậm / trên Android
    document.addEventListener("click", autoPlayOnInteract, true);
    document.addEventListener("keydown", autoPlayOnInteract);

    // Thử tự phát ngay khi mở trang; nếu thành công thì gỡ listener
    startMusic({ fromAuto: true }).then((started) => {
      if (started) {
        removeAutoPlayListeners();
      }
    });
  }

  /* ──────────────────────────────────────────────────────────
     4. RENDER NỘI DUNG TỪ config.js
     ────────────────────────────────────────────────────────── */
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text ?? "";
  };

  document.title = CFG.meta.pageTitle || document.title;

  // Login copy
  setText("login-eyebrow", CFG.auth.title);
  setText("login-title", `Gửi ${CFG.meta.recipientName}`);
  setText("login-subtitle", CFG.auth.subtitle);
  setText("login-button-text", CFG.auth.buttonText);
  setText("login-hint", CFG.auth.hint);

  // Envelope copy
  setText("env-eyebrow", CFG.envelope.eyebrow);
  setText("env-heading", CFG.envelope.heading);
  setText("env-subtext", CFG.envelope.subtext);
  setText("env-cta", CFG.envelope.cta);

  // Hero copy
  setText("hero-eyebrow", CFG.header.eyebrow);
  setText("hero-title", CFG.header.title);
  setText("hero-dedication", CFG.header.dedication);
  setText("city-from", CFG.meta.fromCity);
  setText("city-to", CFG.meta.toCity);
  setText("distance-note", CFG.header.distanceNote);
  setText("secret-btn-label", CFG.secretNote.buttonLabel);

  // Days counter since startDate
  function updateMilestoneAndClock() {
    const now = new Date();
    // Tính ngày theo giờ Việt Nam (UTC+7)
    const vnFormatter = new Intl.DateTimeFormat("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const vnDateParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);

    const start = new Date(`${CFG.meta.startDate}T00:00:00+07:00`);
    const todayVn = new Date(`${vnDateParts}T00:00:00+07:00`);
    const diffDays = Math.floor((todayVn - start) / 86400000) + 1;

    const counterEl = document.getElementById("milestone-counter");
    if (counterEl) {
      if (diffDays >= 1) {
        counterEl.textContent = `${CFG.header.milestoneLabel} ${CFG.header.milestoneDisplay} · ngày thứ ${diffDays}`;
      } else {
        counterEl.textContent = `${CFG.header.milestoneLabel} ${CFG.header.milestoneDisplay}`;
      }
    }

    const clockEl = document.getElementById("live-clock");
    if (clockEl) {
      clockEl.textContent = `${CFG.header.clockLabel}: ${vnFormatter.format(now)}`;
    }
  }
  updateMilestoneAndClock();
  setInterval(updateMilestoneAndClock, 1000);

  // Secret Modal copy
  setText("secret-modal-badge", CFG.secretNote.badge);
  setText("secret-modal-title", CFG.secretNote.title);
  setText("secret-modal-content", CFG.secretNote.content);
  setText("secret-modal-footnote", CFG.secretNote.footnote);

  // Main letter
  setText("letter-salutation", CFG.mainLetter.salutation);
  const letterBody = document.getElementById("letter-body");
  if (letterBody) {
    letterBody.innerHTML = "";
    CFG.mainLetter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }

  // Timeline
  if (CFG.timelineSection) {
    setText("timeline-title", CFG.timelineSection.title);
    setText("timeline-subtitle", CFG.timelineSection.subtitle);
  }
  const timelineList = document.getElementById("timeline-list");
  if (timelineList && Array.isArray(CFG.timeline)) {
    timelineList.innerHTML = "";
    CFG.timeline.forEach((item) => {
      const li = document.createElement("li");
      li.className = "timeline-item";
      li.innerHTML = `
        <p class="timeline-date">${item.date}</p>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-detail">${item.detail}</p>
      `;
      timelineList.appendChild(li);
    });
  }

  // Little things
  if (CFG.littleThingsSection) {
    setText("little-title", CFG.littleThingsSection.title);
    setText("little-subtitle", CFG.littleThingsSection.subtitle);
  }
  const littleGrid = document.getElementById("little-grid");
  if (littleGrid && Array.isArray(CFG.littleThings)) {
    littleGrid.innerHTML = "";
    CFG.littleThings.forEach((item) => {
      const card = document.createElement("div");
      card.className = "little-card";
      card.innerHTML = `
        <span class="little-icon" aria-hidden="true">${item.icon}</span>
        <h3 class="little-title">${item.title}</h3>
        <p class="little-detail">${item.detail}</p>
      `;
      littleGrid.appendChild(card);
    });
  }

  // Evening rituals
  if (CFG.eveningRitualSection) {
    setText("ritual-title", CFG.eveningRitualSection.title);
    setText("ritual-subtitle", CFG.eveningRitualSection.subtitle);
  }
  const ritualList = document.getElementById("ritual-list");
  if (ritualList && Array.isArray(CFG.eveningRituals)) {
    ritualList.innerHTML = "";
    CFG.eveningRituals.forEach((text, i) => {
      const li = document.createElement("li");
      li.className = "ritual-item";
      li.innerHTML = `
        <span class="ritual-num" aria-hidden="true">${i + 1}</span>
        <span>${text}</span>
      `;
      ritualList.appendChild(li);
    });
  }

  // 3D Gallery Entry (lazy-load: only opens gallery.html when clicked)
  const galleryNavLink = document.getElementById("gallery-nav-link");
  const galleryEntryBtn = document.getElementById("gallery-entry-btn");
  if (CFG.galleryEntry) {
    setText("gallery-nav-label", CFG.galleryEntry.navLabel);
    setText("gallery-entry-eyebrow", CFG.galleryEntry.eyebrow);
    setText("gallery-entry-title", CFG.galleryEntry.title);
    setText("gallery-entry-desc", CFG.galleryEntry.description);
    setText("gallery-entry-btn-label", CFG.galleryEntry.buttonLabel);
    if (galleryNavLink) {
      galleryNavLink.href = CFG.galleryEntry.href;
      bindSpringPress(galleryNavLink, 0.94);
    }
    if (galleryEntryBtn) {
      galleryEntryBtn.href = CFG.galleryEntry.href;
      bindSpringPress(galleryEntryBtn, 0.96);
    }
  }

  // Mood wishes cards
  setText("mood-title", CFG.moodWishesSection.title);
  setText("mood-subtitle", CFG.moodWishesSection.subtitle);
  const moodGrid = document.getElementById("mood-grid");
  if (moodGrid) {
    moodGrid.innerHTML = "";
    CFG.moodWishes.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mood-card spring-btn";
      btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = `
        <div class="mood-card-head">
          <span class="mood-title-group">
            <span class="mood-icon" aria-hidden="true">${item.icon}</span>
            <span class="mood-label">${item.label}</span>
          </span>
          <span class="mood-chevron" aria-hidden="true">⌄</span>
        </div>
        <div class="mood-message-wrap">
          <div class="mood-message-inner">
            <p class="mood-message">${item.message}</p>
          </div>
        </div>
      `;

      const msgEl = btn.querySelector(".mood-message");
      bindSpringPress(btn, 0.975);
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        const next = !expanded;
        btn.setAttribute("aria-expanded", String(next));

        if (next) {
          runSpring({
            keyEl: msgEl,
            from: 0,
            to: 1,
            stiffness: 280,
            damping: 26,
            onUpdate: (v) => {
              msgEl.style.opacity = String(Math.max(0, Math.min(1, v)));
              msgEl.style.transform = `translate3d(0, ${(1 - v) * 10}px, 0)`;
            },
          });
        } else {
          msgEl.style.opacity = "0";
          msgEl.style.transform = "translate3d(0, 6px, 0)";
        }
      });

      moodGrid.appendChild(btn);
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);

    runSpring({
      keyEl: toastEl,
      from: 0,
      to: 1,
      stiffness: 320,
      damping: 26,
      onUpdate: (v) => {
        toastEl.style.opacity = String(Math.max(0, Math.min(1, v)));
        toastEl.style.transform = `translate3d(-50%, ${(1 - v) * 16}px, 0)`;
      },
    });

    toastTimer = setTimeout(() => {
      runSpring({
        keyEl: toastEl,
        from: 1,
        to: 0,
        stiffness: 300,
        damping: 30,
        onUpdate: (v) => {
          toastEl.style.opacity = String(Math.max(0, Math.min(1, v)));
          toastEl.style.transform = `translate3d(-50%, ${(1 - v) * 12}px, 0)`;
        },
        onComplete: () => {
          toastEl.hidden = true;
        },
      });
    }, 2400);
  }

  // Vouchers (localStorage persistence)
  setText("voucher-title", CFG.voucherSection.title);
  setText("voucher-subtitle", CFG.voucherSection.subtitle);
  const voucherList = document.getElementById("voucher-list");
  const voucherStatus = document.getElementById("voucher-status");
  const voucherSavedText = document.getElementById("voucher-saved-text");
  const copyVoucherBtn = document.getElementById("copy-voucher-btn");
  if (copyVoucherBtn) {
    copyVoucherBtn.textContent = CFG.voucherSection.copyButton;
    bindSpringPress(copyVoucherBtn, 0.96);
  }

  let selectedVoucherId = "";
  try {
    selectedVoucherId = localStorage.getItem(CFG.voucherSection.storageKey) || "";
  } catch (_) {}

  // Nếu chưa chọn lần nào (hoặc lần đầu mở), mặc định chọn phiếu thứ 2 (nếu có)
  if (!selectedVoucherId && CFG.vouchers && CFG.vouchers.length >= 2) {
    selectedVoucherId = CFG.vouchers[1].id;
    try {
      localStorage.setItem(CFG.voucherSection.storageKey, selectedVoucherId);
    } catch (_) {}
  }

  function updateVoucherUI(shouldToast = false) {
    const buttons = voucherList.querySelectorAll(".voucher-option");
    let chosenObj = null;
    buttons.forEach((b) => {
      const active = b.dataset.id === selectedVoucherId;
      b.setAttribute("aria-checked", String(active));
      const check = b.querySelector(".voucher-check");
      if (check) check.textContent = active ? "✓" : "";
      if (active) {
        chosenObj = CFG.vouchers.find((v) => v.id === selectedVoucherId) || null;
      }
    });

    if (chosenObj) {
      voucherStatus.hidden = false;
      voucherSavedText.textContent = `${CFG.voucherSection.savedPrefix} "${chosenObj.title}"`;
      if (shouldToast) showToast("Đã lưu phiếu hẹn mùa đông ❄");
    } else {
      voucherStatus.hidden = true;
    }
  }

  if (voucherList) {
    voucherList.innerHTML = "";
    CFG.vouchers.forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "voucher-option spring-btn";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.dataset.id = v.id;
      btn.innerHTML = `
        <span class="voucher-check" aria-hidden="true"></span>
        <span class="voucher-copy">
          <span class="voucher-title">${v.title}</span>
          <span class="voucher-detail">${v.detail}</span>
        </span>
      `;
      bindSpringPress(btn, 0.98);
      btn.addEventListener("click", () => {
        selectedVoucherId = v.id;
        try {
          localStorage.setItem(CFG.voucherSection.storageKey, v.id);
        } catch (_) {}
        updateVoucherUI(true);
      });
      voucherList.appendChild(btn);
    });
    updateVoucherUI(false);
  }

  if (copyVoucherBtn) {
    copyVoucherBtn.addEventListener("click", async () => {
      const chosen = CFG.vouchers.find((v) => v.id === selectedVoucherId);
      if (!chosen) return;
      const text = `Mèo Con chọn phiếu hẹn mùa đông: "${chosen.title}" — ${chosen.detail}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        showToast(CFG.voucherSection.copiedText);
      } catch (_) {
        showToast("Không sao chép tự động được, chụp màn hình nhé!");
      }
    });
  }

  // Signature
  setText("sig-closing", CFG.signature.closing);
  setText("sig-name", CFG.signature.name);
  setText("sig-tag", CFG.signature.tag);

  /* ──────────────────────────────────────────────────────────
     5. MODAL GHI CHÚ BÍ MẬT (iOS spring scale + opacity)
     ────────────────────────────────────────────────────────── */
  const secretBtn = document.getElementById("secret-btn");
  const secretModal = document.getElementById("secret-modal");
  const secretPanel = document.getElementById("secret-modal-panel");
  const closeSecretBtn = document.getElementById("close-secret-btn");

  bindSpringPress(secretBtn, 0.96);
  bindSpringPress(closeSecretBtn, 0.96);

  function openSecretModal() {
    secretModal.hidden = false;
    runSpring({
      keyEl: secretModal,
      from: 0,
      to: 1,
      stiffness: 300,
      damping: 30,
      onUpdate: (v) => {
        secretModal.style.opacity = String(Math.max(0, Math.min(1, v)));
      },
    });
    runSpring({
      keyEl: secretPanel,
      from: 0,
      to: 1,
      stiffness: 290,
      damping: 25,
      onUpdate: (v) => {
        const clamped = Math.max(0, Math.min(1, v));
        const scale = 0.92 + 0.08 * v;
        const y = (1 - v) * 20;
        secretPanel.style.opacity = String(clamped);
        secretPanel.style.transform = `translate3d(0, ${y}px, 0) scale3d(${scale}, ${scale}, 1)`;
      },
    });
    closeSecretBtn.focus({ preventScroll: true });
  }

  function closeSecretModal() {
    runSpring({
      keyEl: secretPanel,
      from: 1,
      to: 0,
      stiffness: 320,
      damping: 30,
      onUpdate: (v) => {
        const clamped = Math.max(0, Math.min(1, v));
        const scale = 0.94 + 0.06 * v;
        const y = (1 - v) * 14;
        secretPanel.style.opacity = String(clamped);
        secretPanel.style.transform = `translate3d(0, ${y}px, 0) scale3d(${scale}, ${scale}, 1)`;
      },
    });
    runSpring({
      keyEl: secretModal,
      from: 1,
      to: 0,
      stiffness: 320,
      damping: 30,
      onUpdate: (v) => {
        secretModal.style.opacity = String(Math.max(0, Math.min(1, v)));
      },
      onComplete: () => {
        secretModal.hidden = true;
      },
    });
    secretBtn.focus({ preventScroll: true });
  }

  if (secretBtn) secretBtn.addEventListener("click", openSecretModal);
  if (closeSecretBtn) closeSecretBtn.addEventListener("click", closeSecretModal);
  if (secretModal) {
    secretModal.addEventListener("click", (e) => {
      if (e.target === secretModal) closeSecretModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !secretModal.hidden) closeSecretModal();
  });

  /* ──────────────────────────────────────────────────────────
     6. LUỒNG ĐĂNG NHẬP -> PHONG BÌ -> NỘI DUNG THIỆP
     ────────────────────────────────────────────────────────── */
  const loginView = document.getElementById("login-view");
  const loginCard = loginView.querySelector(".login-card");
  const loginForm = document.getElementById("login-form");
  const usernameInput = document.getElementById("username-input");
  const passwordInput = document.getElementById("password-input");
  const togglePwdBtn = document.getElementById("toggle-password");
  const loginError = document.getElementById("login-error");
  const loginSubmit = document.getElementById("login-submit");

  const envelopeView = document.getElementById("envelope-view");
  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const cardView = document.getElementById("card-view");
  const lockBtn = document.getElementById("lock-btn");

  bindSpringPress(loginSubmit, 0.97);
  bindSpringPress(openEnvelopeBtn, 0.97);
  bindSpringPress(lockBtn, 0.94);

  if (togglePwdBtn) {
    togglePwdBtn.addEventListener("click", () => {
      const showing = passwordInput.type === "text";
      passwordInput.type = showing ? "password" : "text";
      togglePwdBtn.textContent = showing ? "Hiện" : "Ẩn";
    });
  }

  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(str)
    );
    return [...new Uint8Array(buf)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function verifyCredentials(userRaw, passRaw) {
    const expectedUser = (CFG.auth.username || "").trim().toLowerCase();
    const inputUser = (userRaw || "").trim().toLowerCase();
    if (inputUser !== expectedUser) return false;

    const hash = (CFG.auth.passwordHash || "").trim().toLowerCase();
    if (hash && window.crypto && window.crypto.subtle) {
      const computed = await sha256Hex(passRaw || "");
      return computed === hash;
    }
    return (passRaw || "") === (CFG.auth.password || "");
  }

  function showEnvelope() {
    loginView.hidden = true;
    cardView.hidden = true;
    envelopeView.hidden = false;
    lockBtn.hidden = false;
    if (galleryNavLink) galleryNavLink.hidden = false;

    runSpring({
      keyEl: openEnvelopeBtn,
      from: 0,
      to: 1,
      stiffness: 270,
      damping: 25,
      onUpdate: (v) => {
        const clamped = Math.max(0, Math.min(1, v));
        const scale = 0.92 + 0.08 * v;
        const y = (1 - v) * 26;
        openEnvelopeBtn.style.opacity = String(clamped);
        openEnvelopeBtn.style.transform = `translate3d(0, ${y}px, 0) scale3d(${scale}, ${scale}, 1)`;
      },
    });
  }

  function revealCard() {
    envelopeView.hidden = true;
    cardView.hidden = false;
    lockBtn.hidden = false;
    if (galleryNavLink) galleryNavLink.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });

    const items = cardView.querySelectorAll(".reveal-item");
    items.forEach((el, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 75;
      setTimeout(() => {
        runSpring({
          keyEl: el,
          from: 0,
          to: 1,
          stiffness: 265,
          damping: 26,
          onUpdate: (v) => {
            const clamped = Math.max(0, Math.min(1, v));
            const y = (1 - v) * 22;
            const scale = 0.985 + 0.015 * v;
            el.style.opacity = String(clamped);
            el.style.transform = `translate3d(0, ${y}px, 0) scale3d(${scale}, ${scale}, 1)`;
          },
          onComplete: () => {
            el.style.transform = "";
          },
        });
      }, delay);
    });
  }

  if (openEnvelopeBtn) {
    openEnvelopeBtn.addEventListener("click", () => {
      openEnvelopeBtn.disabled = true;
      runSpring({
        keyEl: openEnvelopeBtn,
        from: 1,
        to: 0,
        stiffness: 420,
        damping: 36,
        onUpdate: (v) => {
          const clamped = Math.max(0, Math.min(1, v));
          const scale = 0.94 + 0.08 * clamped;
          openEnvelopeBtn.style.opacity = String(clamped);
          openEnvelopeBtn.style.transform = `translate3d(0, ${(1 - clamped) * -22}px, 0) scale3d(${scale}, ${scale}, 1)`;
        },
        onComplete: () => {
          openEnvelopeBtn.disabled = false;
          revealCard();
        },
      });
    });
  }

  if (loginForm) {
    let isSubmitting = false;
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      loginError.textContent = "";

      const ok = await verifyCredentials(usernameInput.value, passwordInput.value);
      if (!ok) {
        loginError.textContent = CFG.auth.errorText;
        shakeSpring(loginCard);
        passwordInput.focus();
        return;
      }

      isSubmitting = true;
      loginSubmit.disabled = true;
      if (document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
      }

      if (CFG.auth.rememberSession) {
        try {
          sessionStorage.setItem(CFG.auth.storageKey, "1");
        } catch (_) {}
      }

      runSpring({
        keyEl: loginCard,
        from: 1,
        to: 0,
        stiffness: 460,
        damping: 38,
        onUpdate: (v) => {
          const clamped = Math.max(0, Math.min(1, v));
          const scale = 0.96 + 0.04 * clamped;
          loginCard.style.opacity = String(clamped);
          loginCard.style.transform = `translate3d(0, ${(1 - clamped) * -14}px, 0) scale3d(${scale}, ${scale}, 1)`;
        },
        onComplete: () => {
          showEnvelope();
          loginCard.style.opacity = "";
          loginCard.style.transform = "";
          isSubmitting = false;
          loginSubmit.disabled = false;
        },
      });
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      try {
        sessionStorage.removeItem(CFG.auth.storageKey);
      } catch (_) {}
      stopMusic();
      passwordInput.value = "";
      loginError.textContent = "";
      cardView.hidden = true;
      envelopeView.hidden = true;
      lockBtn.hidden = true;
      if (galleryNavLink) galleryNavLink.hidden = true;
      loginView.hidden = false;
      runSpring({
        keyEl: loginCard,
        from: 0,
        to: 1,
        stiffness: 280,
        damping: 26,
        onUpdate: (v) => {
          loginCard.style.opacity = String(Math.max(0, Math.min(1, v)));
          loginCard.style.transform = `translate3d(0, ${(1 - v) * 16}px, 0)`;
        },
      });
    });
  }

  // Khởi tạo màn đầu tiên
  initSnowCanvas();

  let alreadyUnlocked = false;
  if (!CFG.auth.enabled) {
    alreadyUnlocked = true;
  } else if (CFG.auth.rememberSession) {
    try {
      alreadyUnlocked = sessionStorage.getItem(CFG.auth.storageKey) === "1";
    } catch (_) {}
  }

  if (alreadyUnlocked) {
    showEnvelope();
  } else {
    loginView.hidden = false;
    runSpring({
      keyEl: loginCard,
      from: 0,
      to: 1,
      stiffness: 270,
      damping: 25,
      onUpdate: (v) => {
        const clamped = Math.max(0, Math.min(1, v));
        loginCard.style.opacity = String(clamped);
        loginCard.style.transform = `translate3d(0, ${(1 - v) * 18}px, 0) scale3d(${0.96 + 0.04 * v}, ${0.96 + 0.04 * v}, 1)`;
      },
    });
  }
})();
