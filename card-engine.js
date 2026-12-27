(() => {
  const cfg = window.CARD_CONFIG;
  if (!cfg) return;

  const variant = document.body.dataset.variant || "v1";
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? "";
  };

  /* ---------------- ССЫЛКА НА ДРУГОЙ СТИЛЬ ---------------- */
  const styleBack = document.getElementById("styleSwitcher");
  if (cfg.showStyleSwitcher && styleBack) {
    styleBack.hidden = false;
  }

  /* ---------------- ТЕКСТЫ ---------------- */
  setText("frostTitle", cfg.frostTitle);
  setText("frostHint", cfg.frostHint);
  setText("frostSkip", cfg.frostSkipLabel);

  setText("eyebrow", cfg.eyebrow);
  setText("recipientName", cfg.recipientName);
  setText("heroWordTop", cfg.heroWordTop);
  setText("heroWordBottom", cfg.heroWordBottom);
  setText("heroFullTitle", cfg.heroFullTitle);
  setText("heroYearTop", cfg.heroYearTop);
  setText("heroYearBottom", cfg.heroYearBottom);
  setText("heroSubtitle", cfg.heroSubtitle);

  setText("envelopesEyebrow", cfg.envelopesEyebrow);
  setText("envelopesTitle", cfg.envelopesTitle);
  setText("envelopesSubtitle", cfg.envelopesSubtitle);

  setText("couponEyebrow", cfg.couponEyebrow);
  setText("couponTitle", cfg.couponTitle);
  setText("couponTag", cfg.couponTag);
  setText("couponReward", cfg.couponReward);
  setText("couponNote", cfg.couponNote);

  setText("letterEyebrow", cfg.letterEyebrow);
  setText("letterTitle", cfg.letterTitle);
  setText("letterSignature", cfg.letterSignature);

  setText("hugBtnText", cfg.hugButtonLabel);
  setText("hugDoneTitle", cfg.hugDoneTitle);
  setText("hugDoneSubtitle", cfg.hugDoneSubtitle);
  setText("replayFrost", cfg.replayFrostLabel);

  const letterBody = document.getElementById("letterBody");
  if (letterBody && Array.isArray(cfg.letterParagraphs)) {
    letterBody.innerHTML = "";
    cfg.letterParagraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      letterBody.appendChild(p);
    });
  }

  /* ---------------- СЧЁТЧИК ДНЕЙ ---------------- */
  function pluralDays(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "день";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "дня";
    return "дней";
  }

  if (cfg.showDaysCounter && cfg.metDate) {
    const start = new Date(cfg.metDate + "T00:00:00");
    const days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
    const pill = document.getElementById("daysPill");
    const countEl = document.getElementById("daysCount");
    const txt = document.getElementById("daysText");
    if (pill && !Number.isNaN(days)) {
      if (countEl) {
        countEl.textContent = String(days);
        if (txt) txt.textContent = `${pluralDays(days)} мы знакомы`;
      } else if (txt) {
        txt.textContent = `${cfg.daysPrefix} ${days} ${pluralDays(days)}`;
      }
      pill.hidden = false;
    }
  }

  /* ---------------- КАРУСЕЛЬ РОМАНТИЧНЫХ ФОНОВ ---------------- */
  const bgContainer = document.getElementById("bgCarousel");
  const bgDots = document.getElementById("bgDots");
  const bgCaption = document.getElementById("bgCaption");
  const scenes = Array.isArray(cfg.bgScenes) ? cfg.bgScenes : [];
  let slideIdx = 0;
  let slideEls = [];
  let dotEls = [];
  let carouselTimer = null;

  function setSlide(nextIdx) {
    if (!slideEls.length) return;
    slideIdx = (nextIdx + slideEls.length) % slideEls.length;
    slideEls.forEach((el, i) => {
      el.classList.toggle("is-active", i === slideIdx);
    });
    dotEls.forEach((el, i) => {
      el.classList.toggle("is-active", i === slideIdx);
    });
    if (bgCaption && scenes[slideIdx]) {
      bgCaption.textContent = scenes[slideIdx].label || "";
    }
  }

  function startCarouselTimer() {
    if (carouselTimer) clearInterval(carouselTimer);
    if (scenes.length <= 1) return;
    const interval = Math.max(2500, cfg.bgSlideMs || 4800);
    carouselTimer = setInterval(() => setSlide(slideIdx + 1), interval);
  }

  if (bgContainer && scenes.length) {
    scenes.forEach((scene, i) => {
      const div = document.createElement("div");
      div.className = "bg-slide" + (i === 0 ? " is-active" : "");
      div.style.backgroundImage = `url("${scene.src}")`;
      bgContainer.appendChild(div);
      slideEls.push(div);

      if (bgDots) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "bg-dot" + (i === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", scene.label || `Сцена ${i + 1}`);
        dot.addEventListener("click", () => {
          setSlide(i);
          startCarouselTimer();
        });
        bgDots.appendChild(dot);
        dotEls.push(dot);
      }
    });
    if (bgCaption && scenes[0]) bgCaption.textContent = scenes[0].label || "";
    startCarouselTimer();
  }

  /* ---------------- КОНВЕРТЫ ---------------- */
  const listEl = document.getElementById("envelopesList");
  const progressEl = document.getElementById("envelopesProgress");
  const modal = document.getElementById("noteModal");
  const modalClose = document.getElementById("modalClose");
  const modalNext = document.getElementById("modalNext");
  const openedIds = new Set();
  let activeIndex = -1;

  function updateProgress() {
    if (progressEl) {
      progressEl.textContent = `Открыто ${openedIds.size} из ${cfg.envelopes.length}`;
    }
  }

  const romanNums = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  const tagThemes = ["tag-green", "tag-red", "tag-cream", "tag-pine"];

  let isAnimatingEnvelope = false;

  function renderEnvelopes() {
    if (!listEl) return;
    listEl.innerHTML = "";
    cfg.envelopes.forEach((env, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const tagClass = tagThemes[idx % tagThemes.length];
      btn.className = `envelope-card reveal ${tagClass}`;
      const sealMark = variant === "v1" ? (romanNums[idx] || String(idx + 1)) : String(idx + 1);
      if (variant === "v1") {
        btn.innerHTML = `
          <span class="card-hangtag" aria-hidden="true">
            <span class="card-string"></span>
            <span class="card-tag-body">
              <span class="card-tag-hole"></span>
              <span class="card-tag-num">${sealMark}</span>
            </span>
          </span>
          <div class="kraft-envelope">
            <div class="kraft-cavity"></div>
            <div class="env-letter-slip">
              <span class="env-slip-title"></span>
            </div>
            <div class="kraft-pocket"></div>
            <div class="kraft-flap">
              <svg class="kraft-flap-svg" viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="flapGrad-${idx}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#d5aa7c" />
                    <stop offset="65%" stop-color="#bb8a5a" />
                    <stop offset="100%" stop-color="#a27143" />
                  </linearGradient>
                </defs>
                <polygon points="0,0 360,0 180,96" fill="url(#flapGrad-${idx})" stroke="#6b411e" stroke-opacity="0.38" stroke-width="1.5" />
                <line x1="2" y1="1" x2="358" y2="1" stroke="#ffe9c7" stroke-opacity="0.45" stroke-width="2" />
              </svg>
              <span class="kraft-wax">♡</span>
            </div>
            <div class="kraft-front-label">
              <span class="envelope-title"></span>
            </div>
          </div>
        `;
        btn.querySelector(".env-slip-title").textContent = env.title;
      } else {
        btn.innerHTML = `
          <span class="envelope-seal" aria-hidden="true">${sealMark}</span>
          <span class="envelope-info">
            <span class="envelope-tag"></span>
            <span class="envelope-title"></span>
          </span>
          <span class="envelope-state">открыть</span>
        `;
        btn.querySelector(".envelope-tag").textContent = env.tag;
      }
      btn.querySelector(".envelope-title").textContent = env.title;
      btn.addEventListener("click", () => handleEnvelopeClick(idx, btn));
      listEl.appendChild(btn);
    });
    updateProgress();
    observeReveals();
  }

  function handleEnvelopeClick(idx, cardBtn) {
    if (variant !== "v1") {
      openEnvelope(idx);
      return;
    }
    if (isAnimatingEnvelope) return;
    isAnimatingEnvelope = true;
    cardBtn.classList.add("is-opening");
    // 1) Клапан разворачивается назад на 180°
    // 2) Письмо плавно поднимается вверх из кармана конверта
    // 3) Открывается полная открытка для чтения
    setTimeout(() => {
      openEnvelope(idx);
      setTimeout(() => {
        cardBtn.classList.remove("is-opening");
        isAnimatingEnvelope = false;
      }, 420);
    }, 1180);
  }

  function openEnvelope(idx) {
    const env = cfg.envelopes[idx];
    if (!env || !modal) return;
    activeIndex = idx;
    openedIds.add(env.id);

    setText("modalTag", env.tag);
    setText("modalDate", env.dateLabel || "");
    setText("modalTitle", env.title);
    setText("modalText", env.text);

    const photoWrap = document.getElementById("modalPhotoWrap");
    const photoImg = document.getElementById("modalPhoto");
    const photoCap = document.getElementById("modalPhotoCaption");
    if (env.photo && photoWrap && photoImg) {
      photoImg.src = env.photo;
      photoImg.alt = env.photoCaption || env.title;
      if (photoCap) photoCap.textContent = env.photoCaption || "";
      photoWrap.hidden = false;
    } else if (photoWrap) {
      photoWrap.hidden = true;
    }

    const modalTagEl = document.getElementById("modalHangtag");
    const modalTagNum = document.getElementById("modalHangtagNum");
    if (modalTagEl && modalTagNum) {
      modalTagEl.className = `modal-hangtag ${tagThemes[idx % tagThemes.length]}`;
      modalTagNum.textContent = romanNums[idx] || String(idx + 1);
    }

    if (modalNext) {
      modalNext.textContent =
        idx < cfg.envelopes.length - 1 ? "Дальше →" : "Закрыть";
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => modal.classList.add("open"));

    const card = listEl?.querySelectorAll(".envelope-card")[idx];
    if (card) {
      card.classList.add("opened");
      const seal = card.querySelector(".envelope-seal");
      const tagNum = card.querySelector(".card-tag-num");
      const state = card.querySelector(".envelope-state");
      if (seal) seal.textContent = variant === "v1" ? "✦" : "✓";
      if (tagNum) tagNum.textContent = "✦";
      if (state) state.textContent = "открыто";
    }
    updateProgress();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      modal.hidden = true;
    }, 300);
  }

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  modalNext?.addEventListener("click", () => {
    if (activeIndex < cfg.envelopes.length - 1) openEnvelope(activeIndex + 1);
    else closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) closeModal();
      if (floatingOverlay && !floatingOverlay.hidden) closeFloatingTree();
    }
  });

  document.getElementById("scrollToEnvelopes")?.addEventListener("click", () => {
    document.getElementById("envelopesSection")?.scrollIntoView({ behavior: "smooth" });
  });

  /* ---------------- REVEAL ---------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  function observeReveals() {
    document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
      revealObserver.observe(el);
    });
  }

  renderEnvelopes();
  observeReveals();

  /* ---------------- ЗАМЁРЗШЕЕ СТЕКЛО ---------------- */
  const frostOverlay = document.getElementById("frostOverlay");
  const frostCanvas = document.getElementById("frostCanvas");
  const frostHud = document.getElementById("frostHud");
  const frostProgressBar = document.getElementById("frostProgressBar");
  const frostSkip = document.getElementById("frostSkip");
  const replayFrostBtn = document.getElementById("replayFrost");
  const frostCtx = frostCanvas.getContext("2d", { willReadFrequently: true });

  let frostCleared = false;
  let frostDrawing = false;
  let lastFrostPt = null;
  let frostStrokes = 0;

  function drawFrostSurface() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    frostCanvas.width = w * dpr;
    frostCanvas.height = h * dpr;
    frostCanvas.style.width = w + "px";
    frostCanvas.style.height = h + "px";
    frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frostCtx.globalCompositeOperation = "source-over";

    const grad = frostCtx.createLinearGradient(0, 0, w, h);
    if (variant === "v1") {
      grad.addColorStop(0, "rgba(232, 220, 212, 0.96)");
      grad.addColorStop(0.5, "rgba(218, 200, 194, 0.95)");
      grad.addColorStop(1, "rgba(230, 216, 208, 0.97)");
    } else {
      grad.addColorStop(0, "rgba(247, 239, 232, 0.97)");
      grad.addColorStop(0.5, "rgba(238, 226, 218, 0.96)");
      grad.addColorStop(1, "rgba(244, 233, 225, 0.97)");
    }
    frostCtx.fillStyle = grad;
    frostCtx.fillRect(0, 0, w, h);

    // Тёплые размытые блики за стеклом
    const glows = [
      { x: w * 0.25, y: h * 0.2, r: Math.max(w, h) * 0.26, a: 0.48 },
      { x: w * 0.8, y: h * 0.36, r: Math.max(w, h) * 0.22, a: 0.34 },
      { x: w * 0.45, y: h * 0.82, r: Math.max(w, h) * 0.3, a: 0.32 }
    ];
    glows.forEach((g) => {
      const rg = frostCtx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
      rg.addColorStop(0, `rgba(255, 251, 244, ${g.a})`);
      rg.addColorStop(1, "rgba(255, 255, 255, 0)");
      frostCtx.fillStyle = rg;
      frostCtx.fillRect(0, 0, w, h);
    });

    const dots = Math.min(240, Math.floor((w * h) / 2400));
    for (let i = 0; i < dots; i++) {
      frostCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.48 + 0.18})`;
      frostCtx.beginPath();
      frostCtx.arc(Math.random() * w, Math.random() * h, Math.random() * 2 + 0.5, 0, Math.PI * 2);
      frostCtx.fill();
    }
  }

  function eraseFrostPoint(x, y) {
    frostCtx.globalCompositeOperation = "destination-out";
    const radius = 56;
    const rg = frostCtx.createRadialGradient(x, y, radius * 0.22, x, y, radius);
    rg.addColorStop(0, "rgba(0,0,0,1)");
    rg.addColorStop(0.7, "rgba(0,0,0,0.85)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    frostCtx.fillStyle = rg;
    frostCtx.beginPath();
    frostCtx.arc(x, y, radius, 0, Math.PI * 2);
    frostCtx.fill();
  }

  function scratchFrost(cx, cy) {
    if (frostCleared) return;
    const rect = frostCanvas.getBoundingClientRect();
    const x = cx - rect.left;
    const y = cy - rect.top;

    if (lastFrostPt) {
      const dx = x - lastFrostPt.x;
      const dy = y - lastFrostPt.y;
      const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / 14));
      for (let i = 0; i <= steps; i++) {
        eraseFrostPoint(lastFrostPt.x + (dx * i) / steps, lastFrostPt.y + (dy * i) / steps);
      }
    } else {
      eraseFrostPoint(x, y);
    }

    lastFrostPt = { x, y };
    frostStrokes++;
    frostHud?.classList.add("dim");

    if (frostStrokes % 6 === 0) {
      const w = frostCanvas.width;
      const h = frostCanvas.height;
      const data = frostCtx.getImageData(0, 0, w, h).data;
      let total = 0;
      let cleared = 0;
      for (let yIdx = 0; yIdx < h; yIdx += 28) {
        for (let xIdx = 0; xIdx < w; xIdx += 28) {
          total++;
          if (data[(yIdx * w + xIdx) * 4 + 3] < 110) cleared++;
        }
      }
      const ratio = total ? cleared / total : 0;
      const pct = Math.min(100, Math.round((ratio / 0.34) * 100));
      if (frostProgressBar) frostProgressBar.style.width = `${pct}%`;
      if (ratio >= 0.34) clearFrost();
    }
  }

  function clearFrost() {
    if (frostCleared) return;
    frostCleared = true;
    if (frostProgressBar) frostProgressBar.style.width = "100%";
    spawnFrostMist();
    frostOverlay?.classList.add("cleared");
    document.body.classList.remove("locked");
  }

  // Мягкое облачко тающего инея при исчезновении экрана
  function spawnFrostMist() {
    const bc = document.getElementById("burstCanvas");
    if (!bc) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    bc.width = w;
    bc.height = h;
    for (let i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -0.6 - Math.random() * 1.4,
        gravity: -0.01,
        drag: 0.99,
        size: 8 + Math.random() * 16,
        life: 0,
        maxLife: 65 + Math.random() * 45,
        color: Math.random() > 0.35 ? "rgba(255,252,246,0.72)" : "rgba(244,218,168,0.5)",
        type: "dot",
        rot: 0
      });
    }
    ensureBurstLoop();
  }

  function resetFrost() {
    frostCleared = false;
    frostStrokes = 0;
    lastFrostPt = null;
    if (frostProgressBar) frostProgressBar.style.width = "0%";
    frostHud?.classList.remove("dim");
    window.scrollTo({ top: 0, behavior: "instant" });
    drawFrostSurface();
    frostOverlay?.classList.remove("cleared");
    document.body.classList.add("locked");
  }

  document.body.classList.add("locked");
  drawFrostSurface();

  frostCanvas.addEventListener("pointerdown", (e) => {
    frostDrawing = true;
    lastFrostPt = null;
    frostCanvas.setPointerCapture?.(e.pointerId);
    scratchFrost(e.clientX, e.clientY);
  });
  frostCanvas.addEventListener("pointermove", (e) => {
    if (!frostDrawing) return;
    scratchFrost(e.clientX, e.clientY);
  });
  const endFrost = () => {
    frostDrawing = false;
    lastFrostPt = null;
  };
  frostCanvas.addEventListener("pointerup", endFrost);
  frostCanvas.addEventListener("pointercancel", endFrost);
  frostSkip?.addEventListener("click", clearFrost);
  replayFrostBtn?.addEventListener("click", resetFrost);

  /* ---------------- СКРЕТЧ-КУПОН ---------------- */
  const couponCard = document.getElementById("couponCard");
  const couponCanvas = document.getElementById("couponCanvas");
  const couponCtx = couponCanvas.getContext("2d", { willReadFrequently: true });
  let couponRevealed = false;
  let couponDrawing = false;
  let lastCouponPt = null;
  let couponStrokes = 0;

  function drawCouponCover() {
    if (!couponCard || !couponCanvas) return;
    const rect = couponCard.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(196, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    couponCanvas.width = w * dpr;
    couponCanvas.height = h * dpr;
    couponCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    couponCtx.globalCompositeOperation = "source-over";

    const g = couponCtx.createLinearGradient(0, 0, w, h);
    if (variant === "v1") {
      g.addColorStop(0, "#c89b52");
      g.addColorStop(0.5, "#efd396");
      g.addColorStop(1, "#a67937");
    } else {
      g.addColorStop(0, "#8d0b12");
      g.addColorStop(0.5, "#bc1d25");
      g.addColorStop(1, "#7c090f");
    }
    couponCtx.fillStyle = g;
    couponCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 80; i++) {
      couponCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.22})`;
      couponCtx.beginPath();
      couponCtx.arc(Math.random() * w, Math.random() * h, Math.random() * 2 + 0.5, 0, Math.PI * 2);
      couponCtx.fill();
    }

    couponCtx.strokeStyle = "rgba(255,255,255,0.42)";
    couponCtx.setLineDash([5, 5]);
    couponCtx.lineWidth = 1.2;
    couponCtx.strokeRect(12, 12, w - 24, h - 24);
    couponCtx.setLineDash([]);

    couponCtx.fillStyle = variant === "v1" ? "rgba(44, 24, 14, 0.88)" : "rgba(255, 246, 238, 0.94)";
    const labelFont = variant === "v1" ? "400 12.5px 'Tenor Sans', sans-serif" : "600 13px 'Onest', sans-serif";
    couponCtx.font = labelFont;
    couponCtx.textAlign = "center";
    couponCtx.textBaseline = "middle";
    couponCtx.fillText(cfg.couponCoverText.toUpperCase(), w / 2, h / 2);
  }

  function scratchCoupon(cx, cy) {
    if (couponRevealed) return;
    const rect = couponCanvas.getBoundingClientRect();
    const x = cx - rect.left;
    const y = cy - rect.top;
    couponCtx.globalCompositeOperation = "destination-out";
    const r = 24;

    if (lastCouponPt) {
      const dx = x - lastCouponPt.x;
      const dy = y - lastCouponPt.y;
      const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / 8));
      for (let i = 0; i <= steps; i++) {
        couponCtx.beginPath();
        couponCtx.arc(
          lastCouponPt.x + (dx * i) / steps,
          lastCouponPt.y + (dy * i) / steps,
          r,
          0,
          Math.PI * 2
        );
        couponCtx.fill();
      }
    } else {
      couponCtx.beginPath();
      couponCtx.arc(x, y, r, 0, Math.PI * 2);
      couponCtx.fill();
    }

    lastCouponPt = { x, y };
    couponStrokes++;

    if (couponStrokes % 6 === 0) {
      const data = couponCtx.getImageData(0, 0, couponCanvas.width, couponCanvas.height).data;
      let total = 0;
      let cleared = 0;
      for (let yIdx = 0; yIdx < couponCanvas.height; yIdx += 18) {
        for (let xIdx = 0; xIdx < couponCanvas.width; xIdx += 18) {
          total++;
          if (data[(yIdx * couponCanvas.width + xIdx) * 4 + 3] < 100) cleared++;
        }
      }
      if (total && cleared / total >= 0.42) {
        couponRevealed = true;
        couponCanvas.classList.add("revealed");
        couponCard?.classList.add("is-revealed");
        if (variant === "v1") triggerBlowingKiss();
      }
    }
  }

  // Тап по уже открытому купону мягко повторяет Z-приближение и воздушный поцелуй
  couponCard?.addEventListener("click", () => {
    if (!couponRevealed || variant !== "v1") return;
    couponCard.classList.remove("is-revealed");
    void couponCard.offsetWidth;
    couponCard.classList.add("is-revealed");
    triggerBlowingKiss();
  });

  /* ---------------- ВОЗДУШНЫЙ ПОЦЕЛУЙ: РУКА + БОЛЬШОЕ СЕРДЕЧКО ВДАЛЬ И РАСПЫЛЕНИЕ ---------------- */
  const kissFx = document.getElementById("kissFx");
  const kissCanvas = document.getElementById("kissCanvas");
  const kissHandImg = document.getElementById("kissHandImg");
  let kissRaf = null;
  let kissTimers = [];

  function drawGlowingHeart(ctx, x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    const s = size / 16;
    ctx.scale(s, s);
    ctx.shadowColor = "rgba(255, 115, 136, 0.9)";
    ctx.shadowBlur = 24;
    const grad = ctx.createRadialGradient(-3, -6, 1, 0, -2, 16);
    grad.addColorStop(0, "#ffe0e6");
    grad.addColorStop(0.32, "#eb364b");
    grad.addColorStop(1, "#850a18");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-9, -4, -14, -12, -7, -14);
    ctx.bezierCurveTo(-2, -15, 0, -10, 0, -9);
    ctx.bezierCurveTo(0, -10, 2, -15, 7, -14);
    ctx.bezierCurveTo(14, -12, 9, -4, 0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function triggerBlowingKiss() {
    if (!kissFx || !kissCanvas) return;
    kissTimers.forEach(clearTimeout);
    kissTimers = [];
    if (kissRaf) cancelAnimationFrame(kissRaf);

    const kCtx = kissCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    kissCanvas.width = w * dpr;
    kissCanvas.height = h * dpr;
    kCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    kissFx.classList.remove("is-active", "is-blowing");
    void kissFx.offsetWidth;
    kissFx.classList.add("is-active");

    kissTimers.push(
      setTimeout(() => {
        kissFx.classList.add("is-blowing");
        launchRecedingHeart(kCtx, w, h);
      }, 640)
    );

    kissTimers.push(
      setTimeout(() => {
        kissFx.classList.remove("is-blowing", "is-active");
      }, 3900)
    );
  }

  function launchRecedingHeart(kCtx, w, h) {
    // Вычисляем реальное положение ладони на экране (и на айфоне, и на компьютере)
    let startX = w * 0.48;
    let startY = h - 180;
    if (kissHandImg) {
      const r = kissHandImg.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        startX = r.left + r.width * 0.64;
        startY = r.top + r.height * 0.34;
      }
    }
    const endX = w * 0.54;
    const endY = h * 0.2;

    let frame = 0;
    const flyFrames = 98;
    let dust = [];
    let trail = [];
    let dissolved = false;

    function step() {
      kCtx.clearRect(0, 0, w, h);
      frame++;

      if (!dissolved) {
        const t = Math.min(1, frame / flyFrames);
        const ease = 1 - Math.pow(1 - t, 2.25);
        const arcX = Math.sin(t * Math.PI) * 38;
        const hx = startX + (endX - startX) * ease + arcX;
        const hy = startY + (endY - startY) * ease;
        // Большое выразительное сердце: раздувается до 118px и плавно уходит вдаль до 28px
        const size = t < 0.22
          ? 44 + (t / 0.22) * 74
          : 118 * (1 - ((t - 0.22) / 0.78) * 0.76);
        const rot = -0.16 + Math.sin(t * Math.PI * 2) * 0.09;

        if (frame % 2 === 0) {
          trail.push({
            x: hx + (Math.random() - 0.5) * size * 0.45,
            y: hy + (Math.random() - 0.5) * size * 0.45,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -0.25 - Math.random() * 0.4,
            r: 1.5 + Math.random() * 2.8,
            life: 0,
            maxLife: 38 + Math.random() * 22,
            color: Math.random() > 0.42 ? "#ffd8a8" : "#ff94aa"
          });
        }

        drawGlowingHeart(kCtx, hx, hy, size, rot, 1 - t * 0.14);

        if (t >= 1) {
          dissolved = true;
          const colors = ["#ff94aa", "#ffd6de", "#f4cf86", "#fff4df", "#e63e52"];
          for (let i = 0; i < 115; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 3.4;
            dust.push({
              x: hx + (Math.random() - 0.5) * 20,
              y: hy + (Math.random() - 0.5) * 20,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.4,
              r: 1.2 + Math.random() * 3.2,
              life: 0,
              maxLife: 60 + Math.random() * 48,
              color: colors[Math.floor(Math.random() * colors.length)]
            });
          }
        }
      }

      trail = trail.filter((p) => p.life < p.maxLife);
      trail.forEach((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        kCtx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife) * 0.85;
        kCtx.fillStyle = p.color;
        kCtx.beginPath();
        kCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        kCtx.fill();
      });

      dust = dust.filter((p) => p.life < p.maxLife);
      dust.forEach((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.972;
        p.vy = p.vy * 0.972 + 0.015;
        const a = Math.max(0, 1 - p.life / p.maxLife);
        kCtx.globalAlpha = a;
        kCtx.fillStyle = p.color;
        kCtx.shadowColor = p.color;
        kCtx.shadowBlur = 10;
        kCtx.beginPath();
        kCtx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
        kCtx.fill();
      });
      kCtx.shadowBlur = 0;
      kCtx.globalAlpha = 1;

      if (!dissolved || dust.length > 0 || trail.length > 0) {
        kissRaf = requestAnimationFrame(step);
      } else {
        kCtx.clearRect(0, 0, w, h);
        kissRaf = null;
      }
    }

    kissRaf = requestAnimationFrame(step);
  }

  drawCouponCover();
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!couponRevealed && couponStrokes === 0) drawCouponCover();
    });
  }

  couponCanvas.addEventListener("pointerdown", (e) => {
    couponDrawing = true;
    lastCouponPt = null;
    couponCanvas.setPointerCapture?.(e.pointerId);
    scratchCoupon(e.clientX, e.clientY);
  });
  couponCanvas.addEventListener("pointermove", (e) => {
    if (!couponDrawing) return;
    scratchCoupon(e.clientX, e.clientY);
  });
  const endCoupon = () => {
    couponDrawing = false;
    lastCouponPt = null;
  };
  couponCanvas.addEventListener("pointerup", endCoupon);
  couponCanvas.addEventListener("pointercancel", endCoupon);

  /* ---------------- ЛЁГКИЙ СНЕГ ---------------- */
  const snowCanvas = document.getElementById("snowCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let snowflakes = [];

  function initSnow() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    snowCanvas.width = w;
    snowCanvas.height = h;
    const count = reducedMotion ? 16 : Math.min(68, Math.max(42, Math.floor((w * h) / 11500)));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.3 + 0.85,
      vy: Math.random() * 0.62 + 0.28,
      vx: Math.random() * 0.32 - 0.16,
      phase: Math.random() * Math.PI * 2,
      a: Math.random() * 0.5 + 0.26
    }));
  }

  function animateSnow() {
    const w = snowCanvas.width;
    const h = snowCanvas.height;
    snowCtx.clearRect(0, 0, w, h);
    const rgb = variant === "v1" ? "255, 248, 238" : "158, 12, 20";
    const alphaScale = variant === "v1" ? 1 : 0.34;

    snowflakes.forEach((f) => {
      if (!reducedMotion) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.014 + f.phase) * 0.26;
        if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
      }
      snowCtx.fillStyle = `rgba(${rgb}, ${f.a * alphaScale})`;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    });

    if (!reducedMotion) requestAnimationFrame(animateSnow);
  }

  initSnow();
  animateSnow();

  /* ---------------- ФОНОВАЯ МУЗЫКА (Last Christmas — тихо и уютно на фоне) ---------------- */
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const BG_VOLUME = 0.07;
  let musicStarted = false;
  let musicMutedByUser = false;
  let audioCtx = null;

  if (bgMusic) {
    bgMusic.volume = BG_VOLUME;
  }

  // Web Audio GainNode снижает громкость даже на iPhone Safari (где audio.volume игнорируется)
  function ensureQuietAudioGraph() {
    if (audioCtx || !bgMusic) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaElementSource(bgMusic);
      const gain = audioCtx.createGain();
      gain.gain.value = BG_VOLUME;
      source.connect(gain);
      gain.connect(audioCtx.destination);
      // При подключённом GainNode держим сам элемент на 1.0, чтобы не делить громкость дважды
      bgMusic.volume = 1.0;
    } catch (_) {
      audioCtx = null;
      bgMusic.volume = BG_VOLUME;
    }
  }

  function tryStartMusic() {
    if (!bgMusic || musicStarted || musicMutedByUser) return;
    ensureQuietAudioGraph();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (!audioCtx) bgMusic.volume = BG_VOLUME;
    const p = bgMusic.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        musicStarted = true;
        musicToggle?.classList.add("is-playing");
      }).catch(() => {
        // Браузер на телефоне ждёт первого касания
      });
    }
  }

  // Пытаемся запустить сразу при загрузке
  tryStartMusic();

  // На iPhone/Android звук запускается в момент самого первого касания
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach((ev) => {
    window.addEventListener(ev, tryStartMusic, { capture: true, passive: true });
  });

  musicToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!bgMusic) return;
    if (bgMusic.paused) {
      musicMutedByUser = false;
      ensureQuietAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      if (!audioCtx) bgMusic.volume = BG_VOLUME;
      bgMusic.play().then(() => {
        musicStarted = true;
        musicToggle.classList.add("is-playing");
      }).catch(() => {});
    } else {
      musicMutedByUser = true;
      bgMusic.pause();
      musicToggle.classList.remove("is-playing");
    }
  });

  /* ---------------- САЛЮТ + КОНФЕТТИ + ЗАЖИГАНИЕ ЁЛКИ ---------------- */
  const burstCanvas = document.getElementById("burstCanvas");
  const burstCtx = burstCanvas.getContext("2d");
  const hugBtn = document.getElementById("hugBtn");
  const hugResponse = document.getElementById("hugResponse");
  const heroSection = document.getElementById("heroSection");
  const hugToast = document.getElementById("hugToast");
  const hugToastText = document.getElementById("hugToastText");
  let particles = [];
  let burstActive = false;
  let toastTimer = null;

  function drawHeart(ctx, x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s / 16, s / 16);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-8, -4, -12, -11, -6, -13);
    ctx.bezierCurveTo(-2, -14, 0, -10, 0, -9);
    ctx.bezierCurveTo(0, -10, 2, -14, 6, -13);
    ctx.bezierCurveTo(12, -11, 8, -4, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateBurst() {
    burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    particles = particles.filter((p) => p.life < p.maxLife);
    particles.forEach((p) => {
      p.life++;
      p.x += p.vx + (p.sway ? Math.sin(p.life * p.swayFreq) * p.sway : 0);
      p.y += p.vy;
      p.vy += p.gravity ?? 0.11;
      p.vx *= p.drag ?? 0.985;
      p.rot += p.vrot ?? 0;
      const fadeStart = p.maxLife * 0.65;
      const alpha = p.life < fadeStart ? 1 : 1 - (p.life - fadeStart) / (p.maxLife - fadeStart);
      burstCtx.globalAlpha = Math.max(0, alpha);
      burstCtx.fillStyle = p.color;

      if (p.type === "heart") {
        drawHeart(burstCtx, p.x, p.y, p.size, p.rot);
      } else if (p.type === "confetti") {
        burstCtx.save();
        burstCtx.translate(p.x, p.y);
        burstCtx.rotate(p.rot);
        burstCtx.scale(Math.cos(p.life * 0.18 + p.phase), 1);
        burstCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        burstCtx.restore();
      } else {
        burstCtx.beginPath();
        burstCtx.arc(p.x, p.y, p.size * 0.34, 0, Math.PI * 2);
        burstCtx.fill();
      }
    });
    burstCtx.globalAlpha = 1;
    if (particles.length) requestAnimationFrame(animateBurst);
    else {
      burstActive = false;
      burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    }
  }

  function ensureBurstLoop() {
    burstCanvas.width = window.innerWidth;
    burstCanvas.height = window.innerHeight;
    if (!burstActive) {
      burstActive = true;
      animateBurst();
    }
  }

  function spawnTopConfetti(palette) {
    const w = window.innerWidth;
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * w,
        y: -14 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.6 + Math.random() * 2.8,
        gravity: 0.045,
        drag: 0.996,
        sway: 0.6 + Math.random() * 1.1,
        swayFreq: 0.05 + Math.random() * 0.05,
        w: 5 + Math.random() * 6,
        h: 9 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 135 + Math.random() * 75,
        color: palette[Math.floor(Math.random() * palette.length)],
        type: "confetti"
      });
    }
    ensureBurstLoop();
  }

  function spawnButtonBurst(ox, oy, palette) {
    for (let i = 0; i < 54; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.8 + Math.random() * 6.5;
      const isConfetti = i % 2 === 0;
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 3.2,
        gravity: isConfetti ? 0.095 : 0.12,
        drag: 0.985,
        size: 6 + Math.random() * 8,
        w: 5 + Math.random() * 6,
        h: 8 + Math.random() * 6,
        life: 0,
        maxLife: isConfetti ? 110 + Math.random() * 55 : 70 + Math.random() * 35,
        color: palette[Math.floor(Math.random() * palette.length)],
        type: isConfetti ? "confetti" : Math.random() > 0.35 ? "heart" : "dot",
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2
      });
    }
    ensureBurstLoop();
  }

  const floatingOverlay = document.getElementById("floatingTreeOverlay");
  const floatingBackdrop = document.getElementById("floatingTreeBackdrop");
  const floatingClose = document.getElementById("floatingTreeClose");
  const floatingReplay = document.getElementById("floatTreeReplay");
  const floatCaption = document.getElementById("floatTreeCaption");

  function igniteFloatingTree(palette) {
    if (!floatingOverlay) return;
    if (floatCaption) floatCaption.textContent = cfg.hugDoneTitle || "Обнимаю крепко";
    floatingOverlay.hidden = false;
    floatingOverlay.setAttribute("aria-hidden", "false");
    floatingOverlay.classList.remove("tree-lit");
    requestAnimationFrame(() => {
      floatingOverlay.classList.add("is-open");
      setTimeout(() => {
        floatingOverlay.classList.remove("tree-lit");
        void floatingOverlay.offsetWidth;
        floatingOverlay.classList.add("tree-lit");
      }, 280);
    });

    // Конфетти сыпется сверху, пока ёлка загорается сверху вниз!
    setTimeout(() => spawnTopConfetti(palette), 520);
    setTimeout(() => spawnTopConfetti(palette), 1450);
  }

  function closeFloatingTree() {
    if (!floatingOverlay) return;
    floatingOverlay.classList.remove("is-open", "tree-lit");
    floatingOverlay.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (!floatingOverlay.classList.contains("is-open")) {
        floatingOverlay.hidden = true;
      }
    }, 400);
  }

  floatingBackdrop?.addEventListener("click", closeFloatingTree);
  floatingClose?.addEventListener("click", closeFloatingTree);
  const floatTreeStage = document.querySelector(".float-tree-stage");
  const replayTreeLights = () => {
    const palette = ["#f4cf86", "#ffe9b8", "#f7ede1", "#d9828c", "#9da896"];
    floatingOverlay?.classList.remove("tree-lit");
    void floatingOverlay?.offsetWidth;
    floatingOverlay?.classList.add("tree-lit");
    spawnTopConfetti(palette);
  };
  floatingReplay?.addEventListener("click", replayTreeLights);
  floatTreeStage?.addEventListener("click", replayTreeLights);

  const fingerHeartOverlay = document.getElementById("fingerHeartOverlay");
  let hugSequenceTimers = [];

  function playFingerHeartThenTree(palette) {
    if (!fingerHeartOverlay) {
      igniteFloatingTree(palette);
      return;
    }
    hugSequenceTimers.forEach(clearTimeout);
    hugSequenceTimers = [];
    closeFloatingTree();

    fingerHeartOverlay.hidden = false;
    fingerHeartOverlay.setAttribute("aria-hidden", "false");
    fingerHeartOverlay.classList.remove("is-open", "is-leaving");
    void fingerHeartOverlay.offsetWidth;
    requestAnimationFrame(() => {
      fingerHeartOverlay.classList.add("is-open");
    });

    // Небольшой всплеск мягких сердечек/искр в момент скрещивания пальцев
    hugSequenceTimers.push(
      setTimeout(() => {
        spawnButtonBurst(window.innerWidth / 2, window.innerHeight * 0.36, palette);
      }, 620)
    );

    // Плавно убираем жест сердечка и на то же место выводим горящую ёлку!
    hugSequenceTimers.push(
      setTimeout(() => {
        fingerHeartOverlay.classList.add("is-leaving");
      }, 1580)
    );

    hugSequenceTimers.push(
      setTimeout(() => {
        fingerHeartOverlay.classList.remove("is-open", "is-leaving");
        fingerHeartOverlay.hidden = true;
        fingerHeartOverlay.setAttribute("aria-hidden", "true");
        igniteFloatingTree(palette);
      }, 1980)
    );
  }

  hugBtn?.addEventListener("click", () => {
    const r = hugBtn.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    const palette =
      variant === "v1"
        ? ["#f4cf86", "#ffe9b8", "#f7ede1", "#d9828c", "#9da896"]
        : ["#9e0c14", "#c92a32", "#d8a556", "#f4d2c1"];

    // 1) Конфетти + сердечки от кнопки
    spawnButtonBurst(ox, oy, palette);
    if (hugResponse) hugResponse.hidden = false;
    setText("hugBtnText", "Обнять ещё раз");

    // 2) Сначала в центре выезжает жест сердечка из пальцев, затем на этом же месте загорается ёлка!
    if (variant === "v1" && floatingOverlay) {
      playFingerHeartThenTree(palette);
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      initSnow();
      if (!frostCleared) drawFrostSurface();
      if (!couponRevealed) drawCouponCover();
    }, 180);
  });
})();
