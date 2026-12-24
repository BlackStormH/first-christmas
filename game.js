/* Midnight Care Package — Handcrafted HTML5 Canvas Minigame for Steph */
(function () {
  "use strict";

  const LOGICAL_W = 760;
  const LOGICAL_H = 460;
  const ROUND_SECONDS = 45;
  const MAX_HEARTS = 3;
  const CHAMPION_SCORE = 250;
  const STORAGE_BEST = "steph_xmas_game_best_v1";
  const STORAGE_CHAMP = "steph_xmas_game_champ_v1";

  const ITEMS = [
    { kind: "water", good: true, points: 10, weight: 24, speed: 128, label: "drink water!!" },
    { kind: "shawarma", good: true, points: 15, weight: 20, speed: 138, label: "eat it slowwww" },
    { kind: "cupcake", good: true, points: 20, weight: 17, speed: 150, label: "walking cupcake" },
    { kind: "gummy", good: true, points: 25, weight: 13, speed: 162, label: "my gummy bear" },
    { kind: "letter", good: true, points: 30, weight: 10, speed: 174, label: "goodmorning angel" },
    { kind: "gclass", good: true, points: 50, weight: 5, speed: 205, label: "passenger princess!" },
    { kind: "uno", good: false, points: 0, weight: 12, speed: 165, label: "no mercy on Christmas" },
    { kind: "alarm", good: false, points: 0, weight: 10, speed: 175, label: "go sleep angel!" },
    { kind: "bug", good: false, points: 0, weight: 9, speed: 185, label: "discord beta bug!" }
  ];

  const TOTAL_WEIGHT = ITEMS.reduce((sum, it) => sum + it.weight, 0);

  function pickItem() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (let i = 0; i < ITEMS.length; i++) {
      r -= ITEMS[i].weight;
      if (r <= 0) return ITEMS[i];
    }
    return ITEMS[0];
  }

  function storageGet(k) {
    try { return localStorage.getItem(k); } catch (_) { return null; }
  }
  function storageSet(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }

  class SoundBox {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }
    unlock() {
      if (!this.enabled) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!this.ctx) this.ctx = new AC();
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      } catch (_) {}
    }
    tone(freq, dur, type, vol, slideTo) {
      if (!this.enabled || !this.ctx) return;
      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, t);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(vol || 0.08, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (_) {}
    }
    catchGood(isRare) {
      this.unlock();
      if (isRare) {
        this.tone(587.3, 0.16, "triangle", 0.09);
        setTimeout(() => this.tone(784, 0.18, "triangle", 0.09), 70);
        setTimeout(() => this.tone(1046.5, 0.28, "sine", 0.09), 140);
      } else {
        this.tone(523.25, 0.12, "triangle", 0.065, 659.25);
        setTimeout(() => this.tone(784, 0.15, "sine", 0.05), 55);
      }
    }
    hitBad() {
      this.unlock();
      this.tone(195, 0.22, "sawtooth", 0.06, 98);
    }
    win() {
      this.unlock();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this.tone(f, 0.26, "triangle", 0.075), idx * 95);
      });
    }
  }

  function createGame() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");

    const ui = {
      score: document.getElementById("gScore"),
      combo: document.getElementById("gCombo"),
      hearts: document.getElementById("gHearts"),
      time: document.getElementById("gTime"),
      best: document.getElementById("gBest"),
      overlay: document.getElementById("gameOverlay"),
      kicker: document.getElementById("overlayKicker"),
      title: document.getElementById("overlayTitle"),
      desc: document.getElementById("overlayDesc"),
      stats: document.getElementById("overlayStats"),
      endScore: document.getElementById("endScore"),
      endCaught: document.getElementById("endCaught"),
      endBest: document.getElementById("endBest"),
      startBtn: document.getElementById("gameStartBtn"),
      pauseBtn: document.getElementById("gamePauseBtn"),
      soundBtn: document.getElementById("gameSoundBtn"),
      touchLeft: document.getElementById("touchLeft"),
      touchRight: document.getElementById("touchRight"),
      champCard: document.getElementById("championCard")
    };

    const sound = new SoundBox();

    // HiDPI scaling
    let dpr = 1;
    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(LOGICAL_W * dpr);
      canvas.height = Math.round(LOGICAL_H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Pre-generate static stars & parallax snow
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 197 + 41) % LOGICAL_W),
      y: ((i * 89 + 19) % 210) + 12,
      r: (i % 3 === 0) ? 1.8 : 1.1,
      phase: i * 0.7
    }));

    const snow = Array.from({ length: 46 }, () => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * LOGICAL_H,
      r: 1.1 + Math.random() * 2.2,
      vy: 18 + Math.random() * 28,
      vx: -8 + Math.random() * 16,
      alpha: 0.3 + Math.random() * 0.55
    }));

    const state = {
      mode: "idle", // idle | playing | paused | over
      score: 0,
      best: Number(storageGet(STORAGE_BEST) || 0),
      championUnlocked: storageGet(STORAGE_CHAMP) === "1",
      hearts: MAX_HEARTS,
      timeLeft: ROUND_SECONDS,
      streak: 0,
      caught: 0,
      spawnTimer: 0.4,
      elapsed: 0,
      shake: 0,
      invuln: 0,
      basket: { x: LOGICAL_W / 2, y: LOGICAL_H - 54, w: 92, h: 42, targetX: LOGICAL_W / 2, tilt: 0 },
      items: [],
      particles: [],
      popups: [],
      keys: { left: false, right: false }
    };

    if (ui.best) ui.best.textContent = state.best;
    if (ui.champCard && state.championUnlocked) {
      ui.champCard.hidden = false;
    }

    function comboMult() {
      if (state.streak >= 10) return 3;
      if (state.streak >= 5) return 2;
      return 1;
    }

    function updateHud() {
      ui.score.textContent = state.score;
      const mult = comboMult();
      ui.combo.textContent = "x" + mult;
      ui.combo.style.color = mult >= 3 ? "#f0c969" : mult === 2 ? "#e8b8b3" : "";
      ui.time.textContent = Math.max(0, Math.ceil(state.timeLeft)) + "s";
      ui.best.textContent = state.best;
      const heartEls = ui.hearts.querySelectorAll(".life-heart");
      heartEls.forEach((h, i) => h.classList.toggle("lost", i >= state.hearts));
    }

    function spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 48 + Math.random() * 110;
        state.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          r: 2 + Math.random() * 3,
          life: 0.5 + Math.random() * 0.3,
          maxLife: 0.8,
          color
        });
      }
    }

    function spawnPopup(x, y, text, color) {
      state.popups.push({
        x: Math.max(70, Math.min(LOGICAL_W - 70, x)),
        y,
        text,
        color,
        life: 1.05,
        maxLife: 1.05
      });
    }

    function startRound() {
      sound.unlock();
      state.mode = "playing";
      state.score = 0;
      state.hearts = MAX_HEARTS;
      state.timeLeft = ROUND_SECONDS;
      state.streak = 0;
      state.caught = 0;
      state.spawnTimer = 0.25;
      state.shake = 0;
      state.invuln = 0;
      state.items = [];
      state.particles = [];
      state.popups = [];
      state.basket.x = LOGICAL_W / 2;
      state.basket.targetX = LOGICAL_W / 2;
      state.basket.tilt = 0;
      ui.overlay.hidden = true;
      ui.pauseBtn.textContent = "Pause";
      updateHud();
    }

    function togglePause() {
      if (state.mode === "playing") {
        state.mode = "paused";
        ui.pauseBtn.textContent = "Resume";
        ui.kicker.textContent = "Take a breather";
        ui.title.textContent = "Game paused.";
        ui.desc.textContent = "Grab a sip of water and jump back in whenever you’re ready.";
        ui.stats.hidden = true;
        ui.startBtn.textContent = "Resume Round";
        ui.overlay.hidden = false;
      } else if (state.mode === "paused") {
        state.mode = "playing";
        ui.pauseBtn.textContent = "Pause";
        ui.overlay.hidden = true;
        lastTime = performance.now();
      }
    }

    function finishRound(reason) {
      state.mode = "over";
      if (state.score > state.best) {
        state.best = state.score;
        storageSet(STORAGE_BEST, String(state.best));
      }

      const unlockedNow = state.score >= CHAMPION_SCORE;
      if (unlockedNow) {
        state.championUnlocked = true;
        storageSet(STORAGE_CHAMP, "1");
        if (ui.champCard) ui.champCard.hidden = false;
        sound.win();
      }

      ui.kicker.textContent = reason === "hearts" ? "Out of hearts" : "Time’s up!";
      if (state.score >= CHAMPION_SCORE) {
        ui.title.textContent = "Champion score. Wow.";
        ui.desc.textContent = "You unlocked the secret 250+ Christmas Champion Keepsake right below the cabinet!";
      } else if (state.score >= 160) {
        ui.title.textContent = "So close to the crown.";
        ui.desc.textContent = "Honestly impressive. One more round and that 250-point keepsake is yours.";
      } else if (state.score >= 80) {
        ui.title.textContent = "Solid midnight haul.";
        ui.desc.textContent = "You kept yourself fed and mostly hydrated. Dodge those UNO +4s and go again!";
      } else {
        ui.title.textContent = "Did you close your eyes?";
        ui.desc.textContent = "Just kidding, angel. Warm up those reflexes and try catching the cupcakes!";
      }

      ui.endScore.textContent = state.score;
      ui.endCaught.textContent = state.caught;
      ui.endBest.textContent = state.best;
      ui.stats.hidden = false;
      ui.startBtn.textContent = "Play Again";
      ui.pauseBtn.textContent = "Pause";
      ui.overlay.hidden = false;
      updateHud();
    }

    // ---- Drawing Helpers ----
    function drawBackground() {
      // Deep winter twilight sky
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      sky.addColorStop(0, "#0f1c26");
      sky.addColorStop(0.58, "#182c33");
      sky.addColorStop(1, "#223934");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Soft warm moon
      const moonX = 626;
      const moonY = 82;
      const glow = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 125);
      glow.addColorStop(0, "rgba(248, 232, 194, 0.32)");
      glow.addColorStop(1, "rgba(248, 232, 194, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 125, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f5e7c4";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#14242c";
      ctx.beginPath();
      ctx.arc(moonX + 10, moonY - 5, 23, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      stars.forEach((s) => {
        const a = 0.35 + 0.45 * Math.abs(Math.sin(state.elapsed * 1.4 + s.phase));
        ctx.fillStyle = "rgba(255, 246, 224, " + a.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant hills
      ctx.fillStyle = "#142724";
      ctx.beginPath();
      ctx.moveTo(0, LOGICAL_H);
      ctx.quadraticCurveTo(180, 290, 380, 340);
      ctx.quadraticCurveTo(590, 285, LOGICAL_W, 338);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.closePath();
      ctx.fill();

      // Pine tree silhouettes
      const drawPine = (x, baseY, h, color) => {
        ctx.fillStyle = color;
        for (let tier = 0; tier < 3; tier++) {
          const top = baseY - h + tier * (h * 0.24);
          const bot = baseY - h * 0.14 + tier * (h * 0.25);
          const w = (h * 0.26) + tier * (h * 0.11);
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x - w, bot);
          ctx.lineTo(x + w, bot);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "#2b2017";
        ctx.fillRect(x - 4, baseY - h * 0.14, 8, h * 0.16);
      };

      drawPine(64, 396, 120, "#193129");
      drawPine(124, 404, 92, "#203d32");
      drawPine(205, 406, 76, "#1a332a");
      drawPine(548, 404, 86, "#1a332a");
      drawPine(692, 398, 126, "#182e26");

      // Cozy lit cabin in distance
      const cx = 602, cy = 356;
      // Smoke puffs
      for (let i = 0; i < 3; i++) {
        const drift = ((state.elapsed * 18 + i * 24) % 72);
        const alpha = Math.max(0, 0.34 - drift / 220);
        ctx.fillStyle = "rgba(240, 236, 228, " + alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(cx + 46 + Math.sin(drift * 0.08 + i) * 6, cy - 16 - drift * 0.7, 5 + drift * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Chimney
      ctx.fillStyle = "#593b2a";
      ctx.fillRect(cx + 41, cy - 14, 10, 22);
      // Cabin wall
      ctx.fillStyle = "#5c3b28";
      ctx.fillRect(cx, cy, 62, 38);
      // Roof + snow cap
      ctx.fillStyle = "#3a2518";
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 2);
      ctx.lineTo(cx + 31, cy - 22);
      ctx.lineTo(cx + 70, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#efe8d8";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 1);
      ctx.lineTo(cx + 31, cy - 21);
      ctx.lineTo(cx + 68, cy + 1);
      ctx.stroke();
      // Warm windows
      ctx.fillStyle = "#f2c16b";
      ctx.fillRect(cx + 10, cy + 12, 13, 13);
      ctx.fillRect(cx + 39, cy + 12, 13, 13);
      ctx.strokeStyle = "#4b3020";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx + 10, cy + 12, 13, 13);
      ctx.strokeRect(cx + 39, cy + 12, 13, 13);
      // Warm glow spill
      const winGlow = ctx.createRadialGradient(cx + 31, cy + 20, 4, cx + 31, cy + 20, 56);
      winGlow.addColorStop(0, "rgba(242, 193, 107, 0.24)");
      winGlow.addColorStop(1, "rgba(242, 193, 107, 0)");
      ctx.fillStyle = winGlow;
      ctx.beginPath();
      ctx.arc(cx + 31, cy + 20, 56, 0, Math.PI * 2);
      ctx.fill();

      // Snowbank ground
      ctx.fillStyle = "#e6dfd0";
      ctx.beginPath();
      ctx.moveTo(0, 404);
      ctx.quadraticCurveTo(190, 386, 390, 404);
      ctx.quadraticCurveTo(580, 416, LOGICAL_W, 394);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.closePath();
      ctx.fill();

      // Soft ambient snowfall
      snow.forEach((f) => {
        ctx.fillStyle = "rgba(255, 250, 240, " + f.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawBasket() {
      const b = state.basket;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.tilt);

      if (state.invuln > 0 && Math.floor(state.invuln * 14) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      // Ground shadow
      ctx.fillStyle = "rgba(22, 38, 31, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 24, b.w * 0.48, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Woven basket body
      const w = b.w, h = b.h;
      const bodyGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      bodyGrad.addColorStop(0, "#b8844c");
      bodyGrad.addColorStop(1, "#7d5328");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.48, -h * 0.35);
      ctx.lineTo(w * 0.48, -h * 0.35);
      ctx.lineTo(w * 0.36, h * 0.48);
      ctx.lineTo(-w * 0.36, h * 0.48);
      ctx.closePath();
      ctx.fill();

      // Weave lines
      ctx.strokeStyle = "rgba(58, 36, 16, 0.4)";
      ctx.lineWidth = 1.5;
      for (let row = -4; row <= 12; row += 8) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.43, row);
        ctx.lineTo(w * 0.43, row);
        ctx.stroke();
      }
      for (let col = -30; col <= 30; col += 15) {
        ctx.beginPath();
        ctx.moveTo(col, -h * 0.32);
        ctx.lineTo(col * 0.78, h * 0.45);
        ctx.stroke();
      }

      // Cranberry plush cuff rim
      ctx.fillStyle = "#8e2428";
      ctx.beginPath();
      ctx.roundRect(-w * 0.52, -h * 0.52, w * 1.04, 15, 7);
      ctx.fill();
      ctx.strokeStyle = "#5c1417";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cream trim dots
      ctx.fillStyle = "#f5eee0";
      ctx.fillRect(-w * 0.46, -h * 0.52 + 11, w * 0.92, 3);

      // Tiny holly sprig on front
      ctx.fillStyle = "#2b4f3a";
      ctx.beginPath();
      ctx.ellipse(-8, -h * 0.34, 8, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(8, -h * 0.34, 8, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cf4247";
      ctx.beginPath();
      ctx.arc(0, -h * 0.34, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawItem(it) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);

      switch (it.kind) {
        case "water":
          // Cute winter water bottle
          ctx.fillStyle = "#8fd0ee";
          ctx.strokeStyle = "#254e63";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-10, -14, 20, 30, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 0.65;
          ctx.fillRect(-10, -2, 20, 9);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#2d7599";
          ctx.fillRect(-6, -20, 12, 6);
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.fillRect(-6, -11, 3, 21);
          break;

        case "shawarma":
          // Foil-wrapped shawarma
          ctx.rotate(-0.35);
          ctx.fillStyle = "#e3c08d";
          ctx.strokeStyle = "#6e4722";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-16, -9, 32, 18, 6);
          ctx.fill();
          ctx.stroke();
          // Foil lower wrap
          ctx.fillStyle = "#c9ced1";
          ctx.beginPath();
          ctx.roundRect(-2, -9.5, 19, 19, 5);
          ctx.fill();
          ctx.stroke();
          // Grill stripes
          ctx.strokeStyle = "#8a562a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-11, -6); ctx.lineTo(-11, 6);
          ctx.moveTo(-6, -6); ctx.lineTo(-6, 6);
          ctx.stroke();
          // Lettuce peek
          ctx.fillStyle = "#6ca156";
          ctx.beginPath();
          ctx.arc(-15, -2, 3.5, 0, Math.PI * 2);
          ctx.fill();
          break;

        case "cupcake":
          // Vanilla cupcake
          ctx.fillStyle = "#c4846c";
          ctx.strokeStyle = "#5c3428";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-13, 2); ctx.lineTo(13, 2); ctx.lineTo(9, 16); ctx.lineTo(-9, 16);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Vanilla frosting swirl
          ctx.fillStyle = "#fbf3e4";
          ctx.beginPath();
          ctx.arc(-7, 0, 8, 0, Math.PI * 2);
          ctx.arc(7, 0, 8, 0, Math.PI * 2);
          ctx.arc(0, -6, 9, 0, Math.PI * 2);
          ctx.fill();
          // Berry/cherry on top
          ctx.fillStyle = "#a62e33";
          ctx.beginPath();
          ctx.arc(0, -15, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-1.5, -16.5, 1.3, 0, Math.PI * 2);
          ctx.fill();
          break;

        case "gummy":
          // Cute red gummy bear
          ctx.fillStyle = "#df5560";
          ctx.strokeStyle = "#7a1f27";
          ctx.lineWidth = 1.5;
          // Ears
          ctx.beginPath(); ctx.arc(-8, -14, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(8, -14, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Body + head
          ctx.beginPath(); ctx.ellipse(0, 5, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -7, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Belly gloss
          ctx.fillStyle = "rgba(255,215,220,0.45)";
          ctx.beginPath(); ctx.ellipse(-3, 3, 3.2, 6, -0.2, 0, Math.PI * 2); ctx.fill();
          // Tiny eyes
          ctx.fillStyle = "#3a1014";
          ctx.beginPath(); ctx.arc(-3.5, -8, 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(3.5, -8, 1.5, 0, Math.PI * 2); ctx.fill();
          break;

        case "letter":
          // Wax-sealed envelope
          ctx.fillStyle = "#f7eedb";
          ctx.strokeStyle = "#8a6d43";
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.roundRect(-17, -12, 34, 24, 3);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-17, -12); ctx.lineTo(0, 2); ctx.lineTo(17, -12);
          ctx.stroke();
          ctx.fillStyle = "#8e2428";
          ctx.beginPath();
          ctx.arc(0, 2, 5, 0, Math.PI * 2);
          ctx.fill();
          break;

        case "gclass":
          // Rare Golden G-Class!
          ctx.shadowColor = "rgba(240, 198, 92, 0.7)";
          ctx.shadowBlur = 12;
          ctx.fillStyle = "#e6b94c";
          ctx.strokeStyle = "#6e4e10";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-22, -6, 44, 18, 4);
          ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.roundRect(-16, -18, 28, 14, 3);
          ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0;
          // Windows
          ctx.fillStyle = "#263a47";
          ctx.fillRect(-12, -15, 10, 9);
          ctx.fillRect(0, -15, 9, 9);
          // Wheels
          ctx.fillStyle = "#222";
          ctx.beginPath(); ctx.arc(-13, 12, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(13, 12, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e6b94c";
          ctx.beginPath(); ctx.arc(-13, 12, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(13, 12, 2.5, 0, Math.PI * 2); ctx.fill();
          // Spare tire
          ctx.fillStyle = "#333";
          ctx.fillRect(21, -4, 4, 12);
          break;

        case "uno":
          // UNO +4 Card (Hazard)
          ctx.fillStyle = "#1f1d1c";
          ctx.strokeStyle = "#f2e8d4";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-14, -19, 28, 38, 5);
          ctx.fill(); ctx.stroke();
          // Colored mini oval
          ctx.fillStyle = "#c9383c";
          ctx.beginPath();
          ctx.ellipse(0, 0, 11, 15, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 14px 'DM Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+4", 0, 1);
          break;

        case "alarm":
          // 3h-sleep alarm clock (Hazard)
          ctx.fillStyle = "#d9d4ea";
          ctx.strokeStyle = "#483a63";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 2, 15, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          // Top bells
          ctx.fillStyle = "#a6383d";
          ctx.beginPath(); ctx.arc(-11, -12, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(11, -12, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#3a2538";
          ctx.font = "bold 10px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("3AM", 0, 2);
          break;

        case "bug":
          // Glitched Discord Bug (Hazard)
          ctx.fillStyle = "#5865f2";
          ctx.strokeStyle = "#1c1f4a";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 2, 13, 10, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          // Legs
          ctx.strokeStyle = "#2b2f66";
          ctx.lineWidth = 2;
          for (let s = -1; s <= 1; s += 2) {
            ctx.beginPath();
            ctx.moveTo(s * 11, -2); ctx.lineTo(s * 18, -7);
            ctx.moveTo(s * 12, 3); ctx.lineTo(s * 19, 3);
            ctx.moveTo(s * 11, 8); ctx.lineTo(s * 17, 13);
            ctx.stroke();
          }
          // Glowing warning eyes
          ctx.fillStyle = "#ffe08a";
          ctx.beginPath(); ctx.arc(-4.5, 1, 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(4.5, 1, 2.6, 0, Math.PI * 2); ctx.fill();
          break;
      }

      ctx.restore();
    }

    function update(dt) {
      state.elapsed += dt;

      // Update ambient snow
      snow.forEach((f) => {
        f.y += f.vy * dt;
        f.x += f.vx * dt + Math.sin(state.elapsed + f.r) * 8 * dt;
        if (f.y > LOGICAL_H + 6) {
          f.y = -8;
          f.x = Math.random() * LOGICAL_W;
        }
        if (f.x < -8) f.x = LOGICAL_W + 8;
        if (f.x > LOGICAL_W + 8) f.x = -8;
      });

      if (state.mode !== "playing") return;

      // Timer
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        finishRound("time");
        return;
      }

      if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 28);

      // Keyboard movement
      const keySpeed = 480;
      if (state.keys.left) state.basket.targetX -= keySpeed * dt;
      if (state.keys.right) state.basket.targetX += keySpeed * dt;

      const minX = state.basket.w / 2 + 12;
      const maxX = LOGICAL_W - state.basket.w / 2 - 12;
      state.basket.targetX = Math.max(minX, Math.min(maxX, state.basket.targetX));

      const prevX = state.basket.x;
      state.basket.x += (state.basket.targetX - state.basket.x) * Math.min(1, dt * 16);
      state.basket.tilt = Math.max(-0.18, Math.min(0.18, (state.basket.x - prevX) * 0.015));

      // Spawn ramp gets slightly livelier as round progresses
      const progress = 1 - state.timeLeft / ROUND_SECONDS;
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const def = pickItem();
        state.items.push({
          ...def,
          x: 42 + Math.random() * (LOGICAL_W - 84),
          y: -28,
          vy: def.speed * (1 + progress * 0.36) * (0.92 + Math.random() * 0.16),
          rot: (Math.random() - 0.5) * 0.28,
          spin: (Math.random() - 0.5) * (def.good ? 0.8 : 1.5),
          sway: Math.random() * Math.PI * 2
        });
        state.spawnTimer = Math.max(0.38, 0.78 - progress * 0.28) + Math.random() * 0.16;
      }

      // Move & check collisions
      const b = state.basket;
      for (let i = state.items.length - 1; i >= 0; i--) {
        const it = state.items[i];
        it.y += it.vy * dt;
        it.x += Math.sin(state.elapsed * 2 + it.sway) * 14 * dt;
        it.rot += it.spin * dt;

        const dx = Math.abs(it.x - b.x);
        const dy = Math.abs(it.y - (b.y - 8));
        if (dx < b.w * 0.5 + 14 && dy < 28) {
          if (it.good) {
            state.streak += 1;
            state.caught += 1;
            const pts = it.points * comboMult();
            state.score += pts;
            sound.catchGood(it.kind === "gclass" || it.kind === "letter");
            spawnBurst(it.x, it.y, it.kind === "gclass" ? "#f0c969" : "#fff4dc", it.kind === "gclass" ? 16 : 9);
            spawnPopup(it.x, it.y - 18, "+" + pts + " " + it.label, it.kind === "gclass" ? "#f5d376" : "#fff7e8");
          } else if (state.invuln <= 0) {
            state.hearts -= 1;
            state.streak = 0;
            state.invuln = 1.15;
            state.shake = 10;
            sound.hitBad();
            spawnBurst(it.x, it.y, "#d95b5f", 14);
            spawnPopup(it.x, it.y - 18, it.label, "#ff9fa2");
            if (state.hearts <= 0) {
              state.items.splice(i, 1);
              finishRound("hearts");
              return;
            }
          }
          state.items.splice(i, 1);
          updateHud();
          continue;
        }

        if (it.y > LOGICAL_H + 40) {
          if (it.good && it.kind !== "gclass") {
            state.streak = 0;
          }
          state.items.splice(i, 1);
        }
      }

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 180 * dt;
        p.life -= dt;
        if (p.life <= 0) state.particles.splice(i, 1);
      }

      // Floating score popups
      for (let i = state.popups.length - 1; i >= 0; i--) {
        const pop = state.popups[i];
        pop.y -= 34 * dt;
        pop.life -= dt;
        if (pop.life <= 0) state.popups.splice(i, 1);
      }

      updateHud();
    }

    function render() {
      ctx.save();
      if (state.shake > 0.2) {
        const sx = (Math.random() - 0.5) * state.shake;
        const sy = (Math.random() - 0.5) * state.shake;
        ctx.translate(sx, sy);
      }

      drawBackground();
      state.items.forEach(drawItem);
      drawBasket();

      state.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      state.popups.forEach((pop) => {
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.font = "600 16px 'Caveat', cursive";
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(18, 28, 24, 0.85)";
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      });
      ctx.globalAlpha = 1;

      // Subtle combo banner when streaking
      const mult = comboMult();
      if (state.mode === "playing" && mult > 1) {
        ctx.fillStyle = "rgba(245, 211, 118, 0.9)";
        ctx.font = "600 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText("STREAK " + state.streak + " · " + mult + "X BONUS", 16, 26);
      }

      ctx.restore();
    }

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // ---- Input Handling ----
    function pointerToLogicalX(clientX) {
      const rect = canvas.getBoundingClientRect();
      return ((clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_W;
    }

    canvas.addEventListener("pointermove", (e) => {
      if (state.mode !== "playing") return;
      state.basket.targetX = pointerToLogicalX(e.clientX);
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (state.mode !== "playing") return;
      state.basket.targetX = pointerToLogicalX(e.clientX);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        state.keys.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        state.keys.right = true;
      } else if ((e.key === " " || e.key === "p" || e.key === "P") && (state.mode === "playing" || state.mode === "paused")) {
        e.preventDefault();
        togglePause();
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = false;
    });

    function bindHold(el, side) {
      if (!el) return;
      const set = (on) => (e) => {
        e.preventDefault();
        state.keys[side] = on;
      };
      el.addEventListener("pointerdown", set(true));
      el.addEventListener("pointerup", set(false));
      el.addEventListener("pointerleave", set(false));
      el.addEventListener("pointercancel", set(false));
    }
    bindHold(ui.touchLeft, "left");
    bindHold(ui.touchRight, "right");

    ui.startBtn.addEventListener("click", () => {
      if (state.mode === "paused") {
        togglePause();
      } else {
        startRound();
      }
    });

    ui.pauseBtn.addEventListener("click", togglePause);

    ui.soundBtn.addEventListener("click", () => {
      sound.enabled = !sound.enabled;
      ui.soundBtn.setAttribute("aria-pressed", String(sound.enabled));
      ui.soundBtn.textContent = "Sound: " + (sound.enabled ? "On" : "Off");
    });

    updateHud();

    return {
      sound,
      startRound,
      getBest: () => state.best
    };
  }

  window.ChristmasGame = {
    init: createGame
  };
})();
