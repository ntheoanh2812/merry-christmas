/**
 * Phòng ảnh kỷ niệm 3D — Pure CSS 3D Carousel
 * Chỉ được tải khi người dùng click vào trang 3D từ thiệp chính.
 */
(() => {
  "use strict";

  const CFG = window.CARD_CONFIG;
  if (!CFG || !CFG.gallery3d) {
    console.error("Thiếu cấu hình gallery3d trong config.js");
    return;
  }

  // Giữ tính riêng tư: nếu bật auth mà chưa mở khóa trong phiên này thì quay lại thiệp
  if (CFG.auth && CFG.auth.enabled && CFG.auth.rememberSession) {
    let unlocked = false;
    try {
      unlocked = sessionStorage.getItem(CFG.auth.storageKey) === "1";
    } catch (_) {}
    if (!unlocked) {
      window.location.replace("./index.html");
      return;
    }
  }

  const G = CFG.gallery3d;
  const prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  // Render copy
  document.title = G.pageTitle || document.title;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text ?? "";
  };
  setText("back-label", G.backLabel);
  setText("gal-eyebrow", G.eyebrow);
  setText("gal-title", G.title);
  setText("gal-subtitle", G.subtitle);

  // Nhạc nền dùng chung cấu hình với thiệp chính
  const musicBtn = document.getElementById("gallery-music-toggle");
  const musicLabel = document.getElementById("gallery-music-label");
  let isMusicPlaying = false;
  let userToggledMusic = false;
  let musicAudio = null;
  let musicContext = null;
  let melodyTimer = null;

  function ensureMusicAudio() {
    if (!CFG.music || !CFG.music.audioUrl) return null;
    if (!musicAudio) {
      musicAudio = new Audio(CFG.music.audioUrl);
      musicAudio.loop = true;
      musicAudio.preload = "auto";
      musicAudio.volume = 0.45;
      musicAudio.setAttribute("playsinline", "");
    }
    return musicAudio;
  }

  function setMusicUI(playing) {
    isMusicPlaying = playing;
    if (musicBtn) musicBtn.setAttribute("aria-pressed", String(playing));
    if (musicLabel && CFG.music) {
      musicLabel.textContent = playing ? CFG.music.labelOn : CFG.music.labelOff;
    }
  }

  const melody = [
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
    [587.33, 1.0], [587.33, 0.5], [493.88, 1.5],
    [523.25, 1.0], [523.25, 0.5], [392.0, 1.5],
    [440.0, 1.0], [440.0, 0.5], [523.25, 0.75], [493.88, 0.25], [440.0, 0.5],
    [392.0, 0.75], [440.0, 0.25], [392.0, 0.5], [329.63, 1.5],
  ];

  function scheduleMelody() {
    if (!isMusicPlaying || !musicContext) return;
    let cursor = musicContext.currentTime + 0.05;
    let total = 0;
    for (const [frequency, beats] of melody) {
      const duration = beats * 0.72;
      const oscillator = musicContext.createOscillator();
      const gain = musicContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, cursor);
      gain.gain.setValueAtTime(0.0001, cursor);
      gain.gain.exponentialRampToValueAtTime(0.045, cursor + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, cursor + duration * 1.4);
      oscillator.connect(gain);
      gain.connect(musicContext.destination);
      oscillator.start(cursor);
      oscillator.stop(cursor + duration * 1.4 + 0.02);
      cursor += duration;
      total += duration;
    }
    melodyTimer = setTimeout(scheduleMelody, Math.max(1000, total * 1000 + 800));
  }

  function startMusicBox() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      console.error("Trình duyệt không hỗ trợ phát nhạc nền trong Gallery.");
      setMusicUI(false);
      return Promise.resolve(false);
    }
    if (!musicContext) musicContext = new AudioContextClass();
    const resumed = musicContext.state === "suspended"
      ? musicContext.resume()
      : Promise.resolve();
    return resumed.then(() => {
      if (musicContext.state !== "running") {
        setMusicUI(false);
        return false;
      }
      setMusicUI(true);
      scheduleMelody();
      return true;
    }).catch((error) => {
      if (error && error.name !== "NotAllowedError") {
        console.error("Không thể khởi động Web Audio trong Gallery:", error);
      }
      setMusicUI(false);
      return false;
    });
  }

  function startMusic({ fromAuto = false } = {}) {
    if (isMusicPlaying || !CFG.music || !CFG.music.enabled) {
      return Promise.resolve(isMusicPlaying);
    }

    const audio = ensureMusicAudio();
    if (audio) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        return playPromise.then(() => {
          setMusicUI(true);
          return true;
        }).catch((error) => {
          // Trình duyệt chặn autoplay: giữ nguyên đối tượng audio để phát lại ở lần click sau
          if (error && error.name === "NotAllowedError") {
            setMusicUI(false);
            return false;
          }
          audio.pause();
          if (fromAuto) {
            setMusicUI(false);
            return false;
          }
          console.error("Không thể phát nhạc nền trong Gallery:", error);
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
    if (musicAudio) musicAudio.pause();
    if (musicContext && musicContext.state === "running") {
      musicContext.suspend().catch((error) => {
        console.error("Không thể tạm dừng Web Audio trong Gallery:", error);
      });
    }
    setMusicUI(false);
  }

  function removeAutoStartListeners() {
    document.removeEventListener("click", autoStartMusic, true);
    document.removeEventListener("keydown", autoStartMusic);
  }

  function autoStartMusic(event) {
    if (userToggledMusic || isMusicPlaying) {
      removeAutoStartListeners();
      return;
    }
    if (event.target instanceof Node && musicBtn && musicBtn.contains(event.target)) {
      return;
    }
    startMusic({ fromAuto: true }).then((started) => {
      if (started || userToggledMusic) {
        removeAutoStartListeners();
      }
    });
  }

  if (CFG.music && CFG.music.enabled && musicBtn) {
    musicBtn.hidden = false;
    setMusicUI(false);
    ensureMusicAudio();

    musicBtn.addEventListener("click", () => {
      userToggledMusic = true;
      removeAutoStartListeners();
      if (isMusicPlaying) stopMusic();
      else startMusic({ fromAuto: false });
    });

    // Gắn listener ngay lập tức để không bỏ lỡ cú chạm đầu tiên khi mạng chậm / trên Android
    document.addEventListener("click", autoStartMusic, true);
    document.addEventListener("keydown", autoStartMusic);

    // Thử tự phát ngay khi mở trang; nếu thành công thì gỡ listener
    startMusic({ fromAuto: true }).then((started) => {
      if (started) {
        removeAutoStartListeners();
      }
    });
  }

  const memories = Array.isArray(G.memories) ? G.memories : [];

  const viewport = document.getElementById("carousel-viewport");
  const ring = document.getElementById("carousel-ring");
  const activeIndexEl = document.getElementById("active-index");
  const totalCountEl = document.getElementById("total-count");
  const activeCaptionEl = document.getElementById("active-caption");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const autoBtn = document.getElementById("auto-rotate-btn");
  const autoLabel = document.getElementById("auto-rotate-label");

  const postcardIcons = ["❄", "✦", "☾", "♡", "✧"];

  function buildMediaElement(mem, index, forLightbox = false) {
    const cleanUrl = (mem.url || "").trim();
    if (cleanUrl) {
      const img = document.createElement("img");
      img.src = cleanUrl;
      img.alt = mem.title || "Ảnh kỷ niệm";
      img.loading = forLightbox ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        const parent = img.parentElement;
        if (!parent) return;
        parent.innerHTML = "";
        parent.appendChild(buildFallbackArt(mem, index));
      });
      return img;
    }
    return buildFallbackArt(mem, index);
  }

  function buildFallbackArt(mem, index) {
    const box = document.createElement("div");
    box.className = "postcard-art";
    const icon = document.createElement("span");
    icon.className = "postcard-icon";
    icon.textContent = postcardIcons[index % postcardIcons.length];
    const stamp = document.createElement("span");
    stamp.className = "postcard-stamp";
    stamp.textContent = mem.date || "Noel 2026";
    box.appendChild(icon);
    box.appendChild(stamp);
    return box;
  }

  // 3D Carousel state
  let currentAngle = 0;
  let targetAngle = 0;
  let autoRotate = !prefersReducedMotion;
  let isDragging = false;
  let startX = 0;
  let startTarget = 0;
  let dragDistance = 0;
  let rafId = null;
  let lastTime = performance.now();
  let pausedByTab = false;
  let radius = 260;

  function computeRadius() {
    const count = Math.max(memories.length, 3);
    const cardW = window.innerWidth <= 480 ? 196 : 240;
    const minRadius = window.innerWidth <= 480 ? 210 : 280;
    const calc = Math.round((cardW + 40) / (2 * Math.tan(Math.PI / count)));
    return Math.max(minRadius, Math.min(calc, 480));
  }

  function updateActiveMeta() {
    const n = memories.length;
    if (n === 0) {
      activeIndexEl.textContent = "0";
      totalCountEl.textContent = "0";
      activeCaptionEl.textContent = "Chưa có ảnh kỷ niệm nào.";
      return;
    }
    const step = 360 / n;
    const normalized = ((-currentAngle % 360) + 360) % 360;
    const idx = Math.round(normalized / step) % n;
    activeIndexEl.textContent = String(idx + 1);
    totalCountEl.textContent = String(n);
    const mem = memories[idx];
    activeCaptionEl.textContent = mem.caption || mem.title || "";

    const cards = ring.querySelectorAll(".memory-card-3d");
    cards.forEach((c, i) => {
      c.classList.toggle("is-front", i === idx);
    });
  }

  function renderCards() {
    ring.innerHTML = "";
    const n = memories.length;
    radius = computeRadius();
    const step = n > 0 ? 360 / n : 0;

    memories.forEach((mem, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card-3d";
      card.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;

      const media = document.createElement("div");
      media.className = "card-media";
      media.appendChild(buildMediaElement(mem, i, false));

      const meta = document.createElement("div");
      meta.className = "card-meta";
      const dateEl = document.createElement("span");
      dateEl.className = "card-date";
      dateEl.textContent = mem.date || "Kỷ niệm";
      const titleEl = document.createElement("h3");
      titleEl.className = "card-title";
      titleEl.textContent = mem.title || "Khoảnh khắc nhỏ";
      const placeEl = document.createElement("span");
      placeEl.className = "card-place";
      placeEl.textContent = mem.place || "";

      meta.appendChild(dateEl);
      meta.appendChild(titleEl);
      if (mem.place) meta.appendChild(placeEl);

      card.appendChild(media);
      card.appendChild(meta);

      card.addEventListener("click", () => {
        if (dragDistance > 10) return;
        openLightbox(mem, i);
      });

      ring.appendChild(card);
    });

    applyTransform();
    updateActiveMeta();
  }

  function applyTransform() {
    ring.style.transform = `translateZ(${-radius}px) rotateY(${currentAngle}deg)`;
  }

  function animate(now) {
    if (pausedByTab) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (autoRotate && !isDragging && !isModalOpen()) {
      targetAngle -= dt * 7.5; // Xoay chậm dịu dàng (7.5 deg/s)
    }

    const diff = targetAngle - currentAngle;
    if (Math.abs(diff) > 0.02) {
      currentAngle += diff * Math.min(1, dt * 8.5);
      applyTransform();
      updateActiveMeta();
    } else if (diff !== 0) {
      currentAngle = targetAngle;
      applyTransform();
      updateActiveMeta();
    }

    rafId = requestAnimationFrame(animate);
  }

  function stepBy(dir) {
    const n = memories.length;
    if (n === 0) return;
    const step = 360 / n;
    targetAngle = Math.round(targetAngle / step) * step + dir * step;
  }

  // Drag / Swipe events
  viewport.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragDistance = 0;
    startX = e.clientX;
    startTarget = targetAngle;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    dragDistance = Math.max(dragDistance, Math.abs(dx));
    targetAngle = startTarget + dx * 0.36;
  });

  window.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
  });

  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") stepBy(1);
    if (e.key === "ArrowRight") stepBy(-1);
  });

  prevBtn.addEventListener("click", () => stepBy(1));
  nextBtn.addEventListener("click", () => stepBy(-1));

  function updateAutoBtn() {
    autoBtn.setAttribute("aria-pressed", String(autoRotate));
    autoLabel.textContent = autoRotate ? "Tự xoay" : "Đã dừng";
  }
  updateAutoBtn();
  autoBtn.addEventListener("click", () => {
    autoRotate = !autoRotate;
    updateAutoBtn();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderCards();
    }, 150);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pausedByTab = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      pausedByTab = false;
      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(animate);
    }
  });

  // ── Lightbox Modal ──
  const lightboxModal = document.getElementById("lightbox-modal");
  const lbMedia = document.getElementById("lb-media");
  const lbMeta = document.getElementById("lb-meta");
  const lbTitle = document.getElementById("lb-title");
  const lbCaption = document.getElementById("lb-caption");
  const lbCloseBtn = document.getElementById("lb-close-btn");

  function isModalOpen() {
    return !lightboxModal.hidden;
  }

  function openLightbox(mem, idx) {
    lbMedia.innerHTML = "";
    lbMedia.appendChild(buildMediaElement(mem, idx, true));
    const metaParts = [mem.date, mem.place].filter(Boolean);
    lbMeta.textContent = metaParts.join(" · ") || "Kỷ niệm mùa đông";
    lbTitle.textContent = mem.title || "";
    lbCaption.textContent = mem.caption || "";
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    lightboxModal.hidden = true;
  }

  lbCloseBtn.addEventListener("click", closeLightbox);
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!lightboxModal.hidden) closeLightbox();
    }
  });

  // Init
  renderCards();
  lastTime = performance.now();
  rafId = requestAnimationFrame(animate);
})();
