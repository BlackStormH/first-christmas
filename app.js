/* Our First Christmas — Entry Gate, Gifts, 11-Photo Scrapbook, Receipt & Holiday Film Reels */
(function () {
  "use strict";

  const START_DATE = "2026-08-19T04:00:00+03:00";
  const STORAGE_GIFTS = "steph_xmas_opened_gifts_v1";
  const STORAGE_COUPONS = "steph_xmas_coupons_v1";
  const STORAGE_CONTRACT = "steph_xmas_gclass_signed_v1";
  const STORAGE_CABIN = "steph_xmas_cabin_v1";
  const STORAGE_STAMP = "steph_xmas_receipt_stamp_v1";
  const STORAGE_REEL_HEARTS = "steph_xmas_reel_hearts_v1";
  const STORAGE_SCRATCH = "steph_xmas_scratch_v1";
  const STORAGE_TREE = "steph_xmas_tree_v1";

  // Always use the warm white/cream & evergreen theme (clear any saved dark mode)
  try { localStorage.removeItem("steph_xmas_candle_v1"); } catch (_) {}
  document.documentElement.removeAttribute("data-theme");

  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function storageGet(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }
  function storageSet(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }
  function loadJson(k, fallback) {
    try {
      const raw = storageGet(k, null);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  /* ================= 0. AUDIO CHIMES (WEB AUDIO, NO MP3 FILES) ================= */
  let audioCtx = null;
  function getCtx() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playNote(freq, startOffset, dur, vol, type) {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol || 0.06, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playMusicBoxEntry() {
    // Gentle music-box Christmas arpeggio: E5 -> G5 -> C6 -> B5 -> G5
    playNote(659.25, 0.0, 0.42, 0.065, "sine");
    playNote(783.99, 0.16, 0.42, 0.06, "sine");
    playNote(1046.5, 0.34, 0.56, 0.07, "triangle");
    playNote(987.77, 0.58, 0.42, 0.055, "sine");
    playNote(783.99, 0.80, 0.72, 0.06, "triangle");
  }

  function playUnwrapChime() {
    playNote(523.25, 0.0, 0.32, 0.055, "triangle");
    playNote(659.25, 0.065, 0.32, 0.055, "triangle");
    playNote(783.99, 0.13, 0.36, 0.055, "triangle");
  }

  /* ================= 1. FROSTED BLACK ENTRY GATE & CHRISTMAS REVEAL ================= */
  const entryGate = document.getElementById("entryGate");
  const openGateBtn = document.getElementById("openGateBtn");
  const gatePrompt = document.getElementById("gatePrompt");
  const gateReveal = document.getElementById("gateReveal");
  const gateSparkles = document.getElementById("gateSparkles");

  function spawnGateSparkles() {
    if (!gateSparkles || REDUCED_MOTION) return;
    for (let i = 0; i < 28; i++) {
      const s = document.createElement("span");
      s.className = "gate-spark";
      const size = 4 + Math.random() * 8;
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.left = (15 + Math.random() * 70) + "%";
      s.style.top = (28 + Math.random() * 52) + "%";
      s.style.setProperty("--gx", (Math.random() * 140 - 70).toFixed(0) + "px");
      s.style.setProperty("--gy", (-60 - Math.random() * 150).toFixed(0) + "px");
      s.style.animationDelay = (Math.random() * 0.55).toFixed(2) + "s";
      gateSparkles.appendChild(s);
    }
  }

  function preventGateScroll(e) {
    if (document.body.classList.contains("gate-locked")) {
      e.preventDefault();
    }
  }

  function dismissGate() {
    if (!entryGate) return;
    entryGate.classList.add("leaving");
    document.body.classList.remove("gate-locked");
    entryGate.removeEventListener("wheel", preventGateScroll);
    entryGate.removeEventListener("touchmove", preventGateScroll);
    window.scrollTo(0, 0);
    setTimeout(() => {
      entryGate.hidden = true;
    }, REDUCED_MOTION ? 0 : 660);
  }

  const topMusicBtn = document.getElementById("topMusicBtn");
  const stickyMusicBtn = document.getElementById("stickyMusicBtn");
  const footerMusicBtn = document.getElementById("footerMusicBtn");
  const stickySnowBtn = document.getElementById("stickySnowBtn");

  function syncMusicButtons() {
    const on = Boolean(window.ChristmasMusic && window.ChristmasMusic.isPlaying());
    const label = "Music: " + (on ? "On" : "Off");
    [topMusicBtn, stickyMusicBtn].forEach((btn) => {
      if (btn) {
        btn.setAttribute("aria-pressed", String(on));
        btn.textContent = label;
      }
    });
    if (footerMusicBtn) footerMusicBtn.textContent = label;
  }

  function toggleMusic() {
    if (!window.ChristmasMusic) return;
    window.ChristmasMusic.toggle();
    syncMusicButtons();
  }

  [topMusicBtn, stickyMusicBtn, footerMusicBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", toggleMusic);
  });

  if (openGateBtn && entryGate) {
    entryGate.addEventListener("wheel", preventGateScroll, { passive: false });
    entryGate.addEventListener("touchmove", preventGateScroll, { passive: false });
    openGateBtn.addEventListener("click", () => {
      if (window.ChristmasMusic) {
        window.ChristmasMusic.start();
        syncMusicButtons();
      } else {
        playMusicBoxEntry();
      }
      if (REDUCED_MOTION) {
        dismissGate();
        return;
      }
      if (gatePrompt) gatePrompt.hidden = true;
      if (gateReveal) {
        gateReveal.hidden = false;
        void gateReveal.offsetWidth;
        gateReveal.classList.add("animating");
      }
      spawnGateSparkles();
      setTimeout(dismissGate, 2000);
    });
  } else {
    document.body.classList.remove("gate-locked");
  }

  /* ================= 2. AMBIENT HERO SNOWFALL ================= */
  const snowCanvas = document.getElementById("snowCanvas");
  let snowEnabled = !REDUCED_MOTION;
  const topSnowBtn = document.getElementById("topSnowBtn");
  const footerSnowBtn = document.getElementById("footerSnowBtn");

  function syncSnowButtons() {
    const label = "Snow: " + (snowEnabled ? "On" : "Off");
    [topSnowBtn, stickySnowBtn].forEach((btn) => {
      if (btn) {
        btn.setAttribute("aria-pressed", String(snowEnabled));
        btn.textContent = label;
      }
    });
    if (footerSnowBtn) footerSnowBtn.textContent = label;
  }

  if (snowCanvas) {
    const sctx = snowCanvas.getContext("2d");
    let sw = 0, sh = 0;
    let flakes = [];

    function resizeSnow() {
      const hero = snowCanvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = hero.offsetWidth;
      sh = hero.offsetHeight;
      snowCanvas.width = Math.round(sw * dpr);
      snowCanvas.height = Math.round(sh * dpr);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(72, Math.max(28, Math.round(sw / 18)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * sw,
        y: Math.random() * sh,
        r: 1 + Math.random() * 2.4,
        vy: 16 + Math.random() * 26,
        vx: -10 + Math.random() * 20,
        alpha: 0.18 + Math.random() * 0.45
      }));
    }
    resizeSnow();
    window.addEventListener("resize", resizeSnow);

    let last = performance.now();
    function tickSnow(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sctx.clearRect(0, 0, sw, sh);
      if (snowEnabled) {
        flakes.forEach((f) => {
          f.y += f.vy * dt;
          f.x += f.vx * dt + Math.sin(now * 0.0008 + f.r * 3) * 8 * dt;
          if (f.y > sh + 6) {
            f.y = -6;
            f.x = Math.random() * sw;
          }
          if (f.x < -6) f.x = sw + 6;
          if (f.x > sw + 6) f.x = -6;
          sctx.fillStyle = "rgba(250, 244, 232, " + f.alpha.toFixed(2) + ")";
          sctx.beginPath();
          sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          sctx.fill();
        });
      }
      requestAnimationFrame(tickSnow);
    }
    requestAnimationFrame(tickSnow);
  }

  function toggleSnow() {
    snowEnabled = !snowEnabled;
    syncSnowButtons();
  }
  syncSnowButtons();
  [topSnowBtn, stickySnowBtn, footerSnowBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", toggleSnow);
  });

  /* ================= 3. LIVE COUNTERS ================= */
  const startMs = new Date(START_DATE).getTime();
  const tDays = document.getElementById("tDays");
  const tHours = document.getElementById("tHours");
  const tMins = document.getElementById("tMins");
  const tSecs = document.getElementById("tSecs");
  const xmasLabel = document.getElementById("xmasLabel");
  const xmasCountdown = document.getElementById("xmasCountdown");
  const pad2 = (n) => String(n).padStart(2, "0");

  function updateClocks() {
    const now = Date.now();
    let diff = Math.max(0, now - startMs);
    const d = Math.floor(diff / 86400000); diff %= 86400000;
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (tDays) tDays.textContent = d;
    if (tHours) tHours.textContent = pad2(h);
    if (tMins) tMins.textContent = pad2(m);
    if (tSecs) tSecs.textContent = pad2(s);

    const local = new Date(now);
    const xmasStart = new Date(2026, 11, 25, 0, 0, 0).getTime();
    if (now < xmasStart) {
      let rem = xmasStart - now;
      const rh = Math.floor(rem / 3600000); rem %= 3600000;
      const rm = Math.floor(rem / 60000);
      const rs = Math.floor((rem % 60000) / 1000);
      if (xmasLabel) xmasLabel.textContent = "Countdown to Christmas Morning";
      if (xmasCountdown) xmasCountdown.textContent = rh + "h " + pad2(rm) + "m " + pad2(rs) + "s until December 25th";
    } else if (local.getFullYear() === 2026 && local.getMonth() === 11 && local.getDate() === 25) {
      if (xmasLabel) xmasLabel.textContent = "December 25, 2026";
      if (xmasCountdown) xmasCountdown.textContent = "Merry Christmas, my angel ♡";
    } else {
      if (xmasLabel) xmasLabel.textContent = "First Christmas Unlocked";
      if (xmasCountdown) xmasCountdown.textContent = "Merry Christmas, my angel ♡ (always open)";
    }
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* ================= 4. PAPER CONFETTI ================= */
  function burstPaper(originEl) {
    if (REDUCED_MOTION || !originEl) return;
    const r = originEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.3;
    const colors = ["#8e2428", "#cfa35f", "#f5eee0", "#284236", "#d8be98"];
    for (let i = 0; i < 20; i++) {
      const el = document.createElement("span");
      el.className = "paper-confetti";
      el.style.left = cx + "px";
      el.style.top = cy + "px";
      el.style.background = colors[i % colors.length];
      const ang = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.4;
      const dist = 55 + Math.random() * 115;
      el.style.setProperty("--tx", (Math.cos(ang) * dist).toFixed(1) + "px");
      el.style.setProperty("--ty", (Math.sin(ang) * dist - 45).toFixed(1) + "px");
      el.style.setProperty("--rot", (Math.random() * 440 - 220).toFixed(0) + "deg");
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1050);
    }
  }

  /* ================= 5. UNDER THE TREE — 6 GIFTS + SECRET 7TH ================= */
  const openedGifts = new Set(loadJson(STORAGE_GIFTS, []));
  const giftButtons = Array.from(document.querySelectorAll(".gift-box[data-gift]"));
  const giftProgress = document.getElementById("giftProgress");
  const rewrapBtn = document.getElementById("rewrapBtn");
  const secretLocked = document.getElementById("secretLocked");
  const secretEnvelope = document.getElementById("secretEnvelope");

  const giftDialog = document.getElementById("giftDialog");
  const giftModalTag = document.getElementById("giftModalTag");
  const giftModalTitle = document.getElementById("giftModalTitle");
  const giftModalBody = document.getElementById("giftModalBody");
  const giftCloseBtn = document.getElementById("giftCloseBtn");
  const giftDoneBtn = document.getElementById("giftDoneBtn");

  function syncGiftsUI() {
    giftButtons.forEach((btn) => {
      const id = btn.dataset.gift;
      const isOpen = openedGifts.has(id);
      btn.classList.toggle("opened", isOpen);
      const stateEl = btn.querySelector(".gift-state");
      if (stateEl) stateEl.textContent = isOpen ? "Unwrapped · tap to revisit" : "Tap to unwrap";
    });
    const count = openedGifts.size;
    if (giftProgress) giftProgress.textContent = count + " / 6 unwrapped";
    const allOpen = count >= 6;
    if (secretLocked) secretLocked.hidden = allOpen;
    if (secretEnvelope) secretEnvelope.hidden = !allOpen;
  }

  function renderPyjamasGift() {
    return (
      '<p>Back on December 4th and 5th you kept telling me <em>&ldquo;OOO buy christmas pyjamas,&rdquo;</em> <em>&ldquo;and put Santa hat,&rdquo;</em> and <em>&ldquo;TAKE PICS WITH SANTA&rdquo;</em>, and I replied <em>&ldquo;who’s santa.&rdquo;</em></p>' +
      '<div class="voucher-box">' +
      '<strong>Official Matching Pyjama Voucher</strong>' +
      '<p style="margin:0;">Good for our very first Christmas face to face. No negotiating on the ridiculous photo.</p>' +
      '<ul class="voucher-list">' +
      '<li>Matching flannel pyjamas (you pick the color, I wear it without complaining).</li>' +
      '<li>Hot cocoa or tea, warm blanket, and whatever movie we actually finish watching.</li>' +
      '<li>Mandatory Santa hat photo together for the real-life scrapbook.</li>' +
      '</ul></div>' +
      '<p style="margin:0;">Consider this pre-booked for the day we finally close the distance, angel.</p>'
    );
  }

  function renderGClassGift() {
    const signed = storageGet(STORAGE_CONTRACT, "0") === "1";
    return (
      '<p>On December 5th you stated your terms very clearly: <em>&ldquo;hey as long as I get my g-class and I am NOT the one driving it.&rdquo;</em></p>' +
      '<div class="contract-box">' +
      '<p class="eyebrow" style="margin-bottom:6px;">Passenger Princess Deed &middot; No. 2026-GC</p>' +
      '<p>I, Kiyo, hereby agree that when we finally meet in person and trade modded GTA cars for the real thing, Steph gets full passenger-seat privileges: playlist control, warm seat, snacks on deck, and zero driving duties unless she randomly feels like it.</p>' +
      '<p style="margin-bottom:0;">Payment required: one smug smile whenever we pull up.</p>' +
      '<div class="contract-seal-row">' +
      '<span class="signature-line" id="gclassSig">' + (signed ? "Claimed by Steph ✓" : "Waiting for Steph…") + '</span>' +
      '<button type="button" class="btn-wax" id="signContractBtn">' + (signed ? "Stamped with Seal" : "Sign &amp; Claim") + '</button>' +
      '</div></div>'
    );
  }

  function renderCouponsGift() {
    const redeemed = new Set(loadJson(STORAGE_COUPONS, []));
    const list = [
      { id: "notannoying", title: "Not Annoying Guarantee", desc: "Redeem anytime your brain lies to you. I’ll remind you cleanly, zero jokes, as many times as it takes." },
      { id: "rant", title: "Unlimited Rant + Late Call", desc: "No reason required, no need to feel like a burden. Call me, vent, or just sit on the line in silence." },
      { id: "forehead", title: "Dramatic Forehead Kiss", desc: "One (1) over-the-top forehead kiss owed for the very first time I see you in person, full Romanian accent included." },
      { id: "roblox", title: "Roblox Horror Co-op", desc: "Next scary game you find, I walk through the dark door first while you safely watch from behind me." }
    ];
    return (
      '<p>Tap any coupon below to tear &amp; redeem it. They save in your browser, and honestly you can reuse them anytime you actually need one.</p>' +
      '<div class="coupon-grid">' +
      list.map((c) => {
        const done = redeemed.has(c.id);
        return (
          '<button type="button" class="coupon' + (done ? " redeemed" : "") + '" data-coupon="' + c.id + '">' +
          '<strong>' + c.title + '</strong>' +
          '<span>' + c.desc + '</span>' +
          '<em>' + (done ? "Redeemed ✓" : "Tap to redeem") + '</em>' +
          '</button>'
        );
      }).join("") +
      '</div>'
    );
  }

  function renderSnowAngelGift() {
    return (
      '<p>You told me on November 29th you saw me making snow angels in a dream, and by December 15th my hands were actually freezing while typing to you in the snow. Here’s a tiny piece of Romanian winter that won’t freeze your fingers.</p>' +
      '<div class="globe-wrap">' +
      '<div class="snow-globe" id="snowGlobe" aria-label="Interactive snow globe with snow angel">' +
      '<svg viewBox="0 0 220 220" width="220" height="220" aria-hidden="true">' +
      '<circle cx="110" cy="48" r="14" fill="#f5e7c4" opacity="0.9"/>' +
      '<ellipse cx="110" cy="186" rx="98" ry="38" fill="#eae2d2"/>' +
      '<path d="M28 164l22-56 22 56z" fill="#1e3c31"/>' +
      '<path d="M152 162l20-48 20 48z" fill="#1b352b"/>' +
      '<g transform="translate(110 176)" fill="#d5cbb8" stroke="#c0b49d" stroke-width="1">' +
      '<circle cx="0" cy="-18" r="7"/>' +
      '<path d="M0 -10c-12 0-22-4-28-10 4 12 10 19 20 20l-10 14h36l-10-14c10-1 16-8 20-20-6 6-16 10-28 10z"/>' +
      '</g>' +
      '</svg>' +
      '</div>' +
      '<div class="globe-base" aria-hidden="true"></div>' +
      '<button type="button" class="btn-paper-outline" id="shakeGlobeBtn">Shake the snow globe</button>' +
      '</div>' +
      '<p style="margin:0;text-align:center;font-style:italic;font-size:15px;">&ldquo;My hands froze writing cause is snowing&rdquo; (Kiyo, Dec 15, 2026)</p>'
    );
  }

  function renderCabinGift() {
    const saved = loadJson(STORAGE_CABIN, { wreath: false, lights: false, fire: false, snowmen: false });
    return (
      '<p>Back on July 23rd you said you just wanted to build a cute house with a farm. While I’m working toward my 9.50+ and psychology in Bucharest, I still picture this little place for the day we finally meet face to face and close the distance. Tap below to decorate it for our first December.</p>' +
      '<div class="cabin-stage">' +
      '<svg viewBox="0 0 420 210" width="100%" id="cabinSvg" aria-label="Interactive cozy cabin drawing">' +
      '<rect width="420" height="210" fill="#14242b"/>' +
      '<circle cx="352" cy="42" r="18" fill="#f3e5c0" opacity="0.9"/>' +
      '<circle cx="360" cy="38" r="15" fill="#14242b"/>' +
      '<circle cx="52" cy="32" r="1.5" fill="#fff"/><circle cx="118" cy="24" r="1.2" fill="#fff"/><circle cx="204" cy="38" r="1.6" fill="#fff"/><circle cx="282" cy="22" r="1.3" fill="#fff"/>' +
      '<ellipse cx="210" cy="202" rx="230" ry="44" fill="#eae2d2"/>' +
      '<path d="M40 174l24-66 24 66z" fill="#1d392f"/><path d="M332 174l24-62 24 62z" fill="#1d392f"/>' +
      '<g id="cabinSmoke" style="opacity:' + (saved.fire ? 1 : 0) + ';transition:opacity .35s;">' +
      '<circle cx="268" cy="54" r="7" fill="rgba(244,238,226,0.45)"/>' +
      '<circle cx="277" cy="40" r="9" fill="rgba(244,238,226,0.35)"/>' +
      '<circle cx="289" cy="24" r="11" fill="rgba(244,238,226,0.22)"/>' +
      '</g>' +
      '<rect x="260" y="64" width="16" height="36" fill="#5e3d2b"/>' +
      '<rect x="136" y="102" width="148" height="72" fill="#6b462e" stroke="#452b1b" stroke-width="2"/>' +
      '<path d="M122 106L210 52l88 54z" fill="#3a2417"/>' +
      '<path d="M120 106L210 50l90 56" fill="none" stroke="#f0e8d7" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="196" y="128" width="28" height="46" rx="2" fill="#422819"/>' +
      '<circle cx="218" cy="153" r="2.2" fill="#cfa35f"/>' +
      '<rect id="cabinWinL" x="154" y="122" width="28" height="26" rx="2" fill="' + (saved.fire ? "#f2be61" : "#26363d") + '" stroke="#3b2517" stroke-width="2"/>' +
      '<rect id="cabinWinR" x="238" y="122" width="28" height="26" rx="2" fill="' + (saved.fire ? "#f2be61" : "#26363d") + '" stroke="#3b2517" stroke-width="2"/>' +
      '<g id="cabinWreath" style="opacity:' + (saved.wreath ? 1 : 0) + ';transition:opacity .35s;">' +
      '<circle cx="210" cy="144" r="8" fill="none" stroke="#2f6144" stroke-width="4.5"/>' +
      '<circle cx="210" cy="136" r="2.5" fill="#a62e33"/>' +
      '</g>' +
      '<g id="cabinLights" style="opacity:' + (saved.lights ? 1 : 0) + ';transition:opacity .35s;">' +
      '<path d="M132 106 Q210 118 288 106" fill="none" stroke="#33261b" stroke-width="1.5"/>' +
      '<circle cx="150" cy="109" r="3.4" fill="#f5cf73"/><circle cx="170" cy="111" r="3.4" fill="#d95b5f"/>' +
      '<circle cx="190" cy="112" r="3.4" fill="#f5cf73"/><circle cx="210" cy="113" r="3.4" fill="#82c4a2"/>' +
      '<circle cx="230" cy="112" r="3.4" fill="#f5cf73"/><circle cx="250" cy="111" r="3.4" fill="#d95b5f"/>' +
      '<circle cx="270" cy="109" r="3.4" fill="#f5cf73"/>' +
      '</g>' +
      '<g id="cabinSnowmen" style="opacity:' + (saved.snowmen ? 1 : 0) + ';transition:opacity .35s;">' +
      '<circle cx="102" cy="170" r="11" fill="#fcfaf5" stroke="#c8bfa9"/><circle cx="102" cy="153" r="8" fill="#fcfaf5" stroke="#c8bfa9"/>' +
      '<rect x="95" y="159" width="14" height="3" fill="#a62e33"/>' +
      '<circle cx="316" cy="172" r="9.5" fill="#fcfaf5" stroke="#c8bfa9"/><circle cx="316" cy="157" r="7" fill="#fcfaf5" stroke="#c8bfa9"/>' +
      '<rect x="310" y="162" width="12" height="3" fill="#2d543e"/>' +
      '</g>' +
      '</svg>' +
      '</div>' +
      '<div class="cabin-toggles">' +
      '<button type="button" class="cabin-btn' + (saved.wreath ? " on" : "") + '" data-cabin="wreath">Hang Wreath</button>' +
      '<button type="button" class="cabin-btn' + (saved.lights ? " on" : "") + '" data-cabin="lights">String Warm Lights</button>' +
      '<button type="button" class="cabin-btn' + (saved.fire ? " on" : "") + '" data-cabin="fire">Light Fireplace</button>' +
      '<button type="button" class="cabin-btn' + (saved.snowmen ? " on" : "") + '" data-cabin="snowmen">Build Two Snowmen</button>' +
      '</div>' +
      '<p class="cabin-done-msg" id="cabinDoneMsg"></p>'
    );
  }

  function renderLetterGift() {
    return (
      '<div class="letter-paper">' +
      '<p>Hi, my sweet angel,</p>' +
      '<p>Even though we haven’t met face to face yet, you still became my favorite part of every single day. It honestly feels a little crazy how one small &ldquo;Hi ^^&rdquo; back in July changed the rest of my year.</p>' +
      '<p>Out of everything we’ve talked about over these past months, my favorite parts are still the quiet, ordinary ones, waking up to your good morning messages telling me to eat and drink water, losing track of time on calls until we’ve stacked nearly five hundred hours, and you teasing me until I forget whatever bad mood I started the day with.</p>' +
      '<p>On December 12th I told you I hug my pillow wishing it were you. That’s still true every night. Until we finally meet in person and I don’t have to send digital hugs through a screen, I hope you remember how proud I am of you, how deeply you matter to me, and that you’re never annoying, not even once.</p>' +
      '<p>I’m glad it’s you. Merry first Christmas, baby.</p>' +
      '<p class="letter-sign">Your sweet boy &middot; Si eu te iubesc ♡</p>' +
      '</div>'
    );
  }

  const GIFT_CONTENT = {
    pyjamas: { tag: "Gift No. 01 · Cozy Rule", title: "Matching Christmas Pyjamas Voucher", render: renderPyjamasGift },
    gclass: { tag: "Gift No. 02 · Official Deed", title: "Passenger Princess G-Class Contract", render: renderGClassGift },
    coupons: { tag: "Gift No. 03 · Tear When Needed", title: "Emergency Coupon Book", render: renderCouponsGift },
    snowangel: { tag: "Gift No. 04 · From Romania", title: "Snow Angel Postcard", render: renderSnowAngelGift },
    cabin: { tag: "Gift No. 05 · Someday Home", title: "Our Future Cabin & Farm", render: renderCabinGift },
    letter: { tag: "Gift No. 06 · Wax Seal", title: "A Christmas Letter for Steph", render: renderLetterGift },
    secret: {
      tag: "Gift No. 07 · Unlocked Envelope",
      title: "One last note under the tree.",
      render: function () {
        return (
          '<div class="letter-paper">' +
          '<p>You actually opened every single gift. I knew you would.</p>' +
          '<p>I don’t have a big dramatic speech left, just a quiet promise that I’m still going to be here next winter, cheering for you through every school day, roasting you back on call, reminding you to drink water, and saving up every real hug for the very first time I finally hold you in person.</p>' +
          '<p style="margin-bottom:14px;">Put our shared playlist on tonight, get under your blanket, and have the softest Christmas, angel.</p>' +
          '<a class="btn-wax" href="https://open.spotify.com/playlist/2H3lREZd8M5a8GvszjEbGJ" target="_blank" rel="noopener noreferrer">Open Our Spotify Playlist &#8599;</a>' +
          '<p class="letter-sign">Always yours, Kiyo</p>' +
          '</div>'
        );
      }
    }
  };

  function populateGlobeFlakes() {
    const globe = document.getElementById("snowGlobe");
    if (!globe) return;
    globe.querySelectorAll(".globe-flake").forEach((n) => n.remove());
    for (let i = 0; i < 24; i++) {
      const f = document.createElement("span");
      f.className = "globe-flake";
      const size = 2.5 + Math.random() * 3.8;
      f.style.width = size + "px";
      f.style.height = size + "px";
      f.style.left = (Math.random() * 210) + "px";
      f.style.top = (-12 - Math.random() * 80) + "px";
      f.style.setProperty("--sway", (Math.random() * 38 - 19).toFixed(0) + "px");
      f.style.animationDuration = (2.6 + Math.random() * 2.8).toFixed(2) + "s";
      f.style.animationDelay = (-Math.random() * 3).toFixed(2) + "s";
      globe.appendChild(f);
    }
  }

  function wireGiftModalExtras(id) {
    if (id === "gclass") {
      const btn = document.getElementById("signContractBtn");
      const sig = document.getElementById("gclassSig");
      if (btn) {
        btn.addEventListener("click", () => {
          storageSet(STORAGE_CONTRACT, "1");
          if (sig) sig.textContent = "Claimed by Steph ✓";
          btn.textContent = "Stamped with Seal";
          playUnwrapChime();
          burstPaper(btn);
        });
      }
    } else if (id === "coupons") {
      const redeemed = new Set(loadJson(STORAGE_COUPONS, []));
      giftModalBody.querySelectorAll("[data-coupon]").forEach((el) => {
        el.addEventListener("click", () => {
          const cid = el.dataset.coupon;
          if (redeemed.has(cid)) {
            redeemed.delete(cid);
          } else {
            redeemed.add(cid);
            playUnwrapChime();
          }
          storageSet(STORAGE_COUPONS, JSON.stringify(Array.from(redeemed)));
          const on = redeemed.has(cid);
          el.classList.toggle("redeemed", on);
          el.querySelector("em").textContent = on ? "Redeemed ✓" : "Tap to redeem";
        });
      });
    } else if (id === "snowangel") {
      populateGlobeFlakes();
      const shakeBtn = document.getElementById("shakeGlobeBtn");
      const globe = document.getElementById("snowGlobe");
      if (shakeBtn && globe) {
        shakeBtn.addEventListener("click", () => {
          globe.classList.remove("shaking");
          void globe.offsetWidth;
          globe.classList.add("shaking");
          populateGlobeFlakes();
          playUnwrapChime();
        });
      }
    } else if (id === "cabin") {
      const cabinState = loadJson(STORAGE_CABIN, { wreath: false, lights: false, fire: false, snowmen: false });
      const msg = document.getElementById("cabinDoneMsg");
      const applyCabin = () => {
        const w = document.getElementById("cabinWreath");
        const l = document.getElementById("cabinLights");
        const s = document.getElementById("cabinSmoke");
        const sm = document.getElementById("cabinSnowmen");
        const wl = document.getElementById("cabinWinL");
        const wr = document.getElementById("cabinWinR");
        if (w) w.style.opacity = cabinState.wreath ? "1" : "0";
        if (l) l.style.opacity = cabinState.lights ? "1" : "0";
        if (s) s.style.opacity = cabinState.fire ? "1" : "0";
        if (sm) sm.style.opacity = cabinState.snowmen ? "1" : "0";
        if (wl) wl.setAttribute("fill", cabinState.fire ? "#f2be61" : "#26363d");
        if (wr) wr.setAttribute("fill", cabinState.fire ? "#f2be61" : "#26363d");
        const allOn = cabinState.wreath && cabinState.lights && cabinState.fire && cabinState.snowmen;
        if (msg) msg.textContent = allOn ? "Home looks warm enough for us already." : "";
      };
      giftModalBody.querySelectorAll("[data-cabin]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const part = btn.dataset.cabin;
          cabinState[part] = !cabinState[part];
          btn.classList.toggle("on", cabinState[part]);
          storageSet(STORAGE_CABIN, JSON.stringify(cabinState));
          applyCabin();
          if (cabinState[part]) playUnwrapChime();
        });
      });
      applyCabin();
    }
  }

  function openGiftModal(id) {
    const def = GIFT_CONTENT[id];
    if (!def || !giftDialog) return;
    giftModalTag.textContent = def.tag;
    giftModalTitle.textContent = def.title;
    giftModalBody.innerHTML = def.render();
    wireGiftModalExtras(id);
    if (typeof giftDialog.showModal === "function") {
      giftDialog.showModal();
    } else {
      giftDialog.setAttribute("open", "");
    }
  }

  function closeGiftModal() {
    if (typeof giftDialog.close === "function") {
      giftDialog.close();
    } else {
      giftDialog.removeAttribute("open");
    }
  }

  giftButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.gift;
      const wasOpen = openedGifts.has(id);
      if (!wasOpen) {
        btn.classList.add("opening");
        playUnwrapChime();
        burstPaper(btn);
        openedGifts.add(id);
        storageSet(STORAGE_GIFTS, JSON.stringify(Array.from(openedGifts)));
        setTimeout(() => {
          btn.classList.remove("opening");
          syncGiftsUI();
          openGiftModal(id);
        }, REDUCED_MOTION ? 0 : 280);
      } else {
        openGiftModal(id);
      }
    });
  });

  if (secretEnvelope) {
    secretEnvelope.addEventListener("click", () => {
      playUnwrapChime();
      burstPaper(secretEnvelope);
      openGiftModal("secret");
    });
  }

  if (rewrapBtn) {
    rewrapBtn.addEventListener("click", () => {
      openedGifts.clear();
      storageSet(STORAGE_GIFTS, "[]");
      syncGiftsUI();
    });
  }

  if (giftCloseBtn) giftCloseBtn.addEventListener("click", closeGiftModal);
  if (giftDoneBtn) giftDoneBtn.addEventListener("click", closeGiftModal);
  if (giftDialog) {
    giftDialog.addEventListener("click", (e) => {
      if (e.target === giftDialog) closeGiftModal();
    });
  }

  syncGiftsUI();

  /* ================= 6. WINTER SCRAPBOOK, 14 PHOTOS + FILTERS + LIGHTBOX ================= */
  const PHOTOS = [
    {
      src: "photos/IMG_1589.jpg",
      date: "Late December 2026",
      title: "Curly hair magic",
      desc: "One of the newest photos you sent right before Christmas, honestly stop being this pretty."
    },
    {
      src: "photos/IMG_1590.jpg",
      date: "Late December 2026",
      title: "That look back",
      desc: "That tiny smile in the mirror is unfair, I literally stared at this one way too long."
    },
    {
      src: "photos/IMG_1595.jpg",
      date: "Late December 2026",
      title: "Effortlessly pretty",
      desc: "You really just sit down, take a quick mirror photo, and ruin my focus for the whole evening."
    },
    {
      src: "photos/IMG_1320.jpg",
      date: "3 December 2026",
      title: "“My bwautyy”",
      desc: "You sent “:>> I miss ya” and this photo right after. All I could type back was “Omagaaaa / My bwautyy.”",
      rotCcw: true
    },
    {
      src: "photos/IMG_1340.jpg",
      date: "4 December 2026",
      title: "“I took so many photos :>>”",
      desc: "You got home and dropped the cutest batch of selfies ever. My exact reaction: “You look so beautifullllll.”"
    },
    {
      src: "photos/IMG_1341.jpg",
      date: "4 December 2026",
      title: "Golden lighting",
      desc: "Part of the same December 4th batch. “Gorgeous · Perfect”, not a single bad angle exists."
    },
    {
      src: "photos/IMG_1342.jpg",
      date: "4 December 2026",
      title: "That soft smile",
      desc: "That look right into the camera literally stole my focus for the whole evening. “Amazing · Eye taking <333333.”"
    },
    {
      src: "photos/IMG_1345.jpg",
      date: "4 December 2026",
      title: "Cozy back home",
      desc: "Right after getting home and missing each other, you kept sending photos and made the night ten times better.",
      rotCcw: true
    },
    {
      src: "photos/IMG_1346.jpg",
      date: "4 December 2026",
      title: "Couldn’t pick just one",
      desc: "Honestly I couldn’t pick a favorite out of this batch so I put every single one in the Christmas scrapbook.",
      rotCcw: true
    },
    {
      src: "photos/IMG_0652.png",
      date: "30 October 2026",
      title: "“selfies selfies”",
      desc: "You sent this batch of selfies and my jaw genuinely dropped. Look at this beauty, made my entire day better instantly."
    },
    {
      src: "photos/125db853-6972-4aec-af38-176a13fbe76b.jpg",
      date: "31 October 2026",
      title: "Spooky season princess",
      desc: "Halloween night snapshot. Chilling at home, looking effortlessly cozy. No costume needed at all."
    },
    {
      src: "photos/IMG_0879.jpg",
      date: "12 November 2026",
      title: "The golden evening",
      desc: "Right after you got home and sent me this evening selfie. I basically forgot how to spell words for a minute."
    },
    {
      src: "photos/IMG_0932.png",
      date: "13 November 2026",
      title: "Permanent wallpaper",
      desc: "You really typed “For once in my life I look so good” like you don’t look gorgeous every single day. Went straight onto my wallpaper."
    },
    {
      src: "photos/IMG_0942.jpg",
      date: "13 November 2026",
      title: "Those brown eyes",
      desc: "Trading selfies and you laughed about the light reflecting on your eyes. Easily one of my favorite photos of you."
    }
  ];

  // Filter tabs
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab[data-filter]"));
  const polaroidButtons = Array.from(document.querySelectorAll(".polaroid[data-photo]"));

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      polaroidButtons.forEach((card) => {
        const show = filter === "all" || card.dataset.group === filter;
        card.hidden = !show;
      });
    });
  });

  // Lightbox
  const photoDialog = document.getElementById("photoDialog");
  const photoImg = document.getElementById("photoImg");
  const photoDate = document.getElementById("photoDate");
  const photoTitle = document.getElementById("photoTitle");
  const photoDesc = document.getElementById("photoDesc");
  const photoCounter = document.getElementById("photoCounter");
  const photoPrevBtn = document.getElementById("photoPrevBtn");
  const photoNextBtn = document.getElementById("photoNextBtn");
  const photoCloseBtn = document.getElementById("photoCloseBtn");
  let activePhoto = 0;

  function renderPhoto(idx) {
    activePhoto = (idx + PHOTOS.length) % PHOTOS.length;
    const p = PHOTOS[activePhoto];
    photoImg.src = p.src;
    photoImg.alt = p.title;
    photoImg.classList.toggle("rot-ccw", Boolean(p.rotCcw));
    photoDate.textContent = p.date;
    photoTitle.textContent = p.title;
    photoDesc.textContent = p.desc;
    photoCounter.textContent = (activePhoto + 1) + " / " + PHOTOS.length;
  }

  polaroidButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      renderPhoto(Number(btn.dataset.photo));
      if (typeof photoDialog.showModal === "function") photoDialog.showModal();
    });
  });
  if (photoPrevBtn) photoPrevBtn.addEventListener("click", () => renderPhoto(activePhoto - 1));
  if (photoNextBtn) photoNextBtn.addEventListener("click", () => renderPhoto(activePhoto + 1));
  if (photoCloseBtn) photoCloseBtn.addEventListener("click", () => photoDialog.close());
  if (photoDialog) {
    photoDialog.addEventListener("click", (e) => {
      if (e.target === photoDialog) photoDialog.close();
    });
  }

  /* ================= 7. RECEIPT STAMP & PRINT ================= */
  const thermalReceipt = document.getElementById("thermalReceipt");
  const stampReceiptBtn = document.getElementById("stampReceiptBtn");
  const printReceiptBtn = document.getElementById("printReceiptBtn");

  let isStamped = storageGet(STORAGE_STAMP, "0") === "1";
  function syncStamp() {
    if (!thermalReceipt) return;
    thermalReceipt.classList.toggle("stamped", isStamped);
    if (stampReceiptBtn) {
      stampReceiptBtn.textContent = isStamped ? "Remove Stamp" : "Stamp \u201cPaid in Forehead Kisses\u201d";
    }
  }
  syncStamp();

  if (stampReceiptBtn) {
    stampReceiptBtn.addEventListener("click", () => {
      isStamped = !isStamped;
      storageSet(STORAGE_STAMP, isStamped ? "1" : "0");
      syncStamp();
      if (isStamped) playUnwrapChime();
    });
  }
  if (printReceiptBtn) {
    printReceiptBtn.addEventListener("click", () => window.print());
  }

  /* ================= 8. HOLIDAY FILM REELS — HEARTS & AUTO-PAUSE ================= */
  const reelHearts = loadJson(STORAGE_REEL_HEARTS, { reel1: 0, reel2: 0 });
  const c1 = document.getElementById("heartCountReel1");
  const c2 = document.getElementById("heartCountReel2");

  function syncReelHearts() {
    if (c1) c1.textContent = reelHearts.reel1 || 0;
    if (c2) c2.textContent = reelHearts.reel2 || 0;
  }
  syncReelHearts();

  function popHeartsFrom(el) {
    if (REDUCED_MOTION || !el) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      const h = document.createElement("span");
      h.className = "floating-heart";
      h.textContent = "♥";
      h.style.left = (r.left + r.width * (0.25 + Math.random() * 0.5)) + "px";
      h.style.top = (r.top + 4) + "px";
      h.style.setProperty("--hx", (Math.random() * 54 - 27).toFixed(0) + "px");
      h.style.animationDelay = (i * 0.06).toFixed(2) + "s";
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1100);
    }
  }

  document.querySelectorAll("[data-reel-heart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.reelHeart;
      reelHearts[key] = (reelHearts[key] || 0) + 1;
      storageSet(STORAGE_REEL_HEARTS, JSON.stringify(reelHearts));
      syncReelHearts();
      playUnwrapChime();
      popHeartsFrom(btn);
    });
  });

  // Pause the other reel when one starts playing, and duck background Christmas music
  const reelVideos = Array.from(document.querySelectorAll(".film-viewport video"));
  const anyReelPlaying = () => reelVideos.some((vid) => !vid.paused && !vid.ended);
  reelVideos.forEach((v) => {
    v.addEventListener("play", () => {
      reelVideos.forEach((other) => {
        if (other !== v && !other.paused) other.pause();
      });
      if (window.ChristmasMusic) window.ChristmasMusic.duckForVideo(true);
    });
    v.addEventListener("pause", () => {
      if (window.ChristmasMusic && !anyReelPlaying()) {
        window.ChristmasMusic.duckForVideo(false);
      }
    });
    v.addEventListener("ended", () => {
      if (window.ChristmasMusic && !anyReelPlaying()) {
        window.ChristmasMusic.duckForVideo(false);
      }
    });
  });

  /* ================= 9. TWO CLOCKS, ONE WINTER ================= */
  const clockRo = document.getElementById("clockRo");
  const clockSa = document.getElementById("clockSa");
  const periodRo = document.getElementById("periodRo");
  const periodSa = document.getElementById("periodSa");
  const iconRo = document.getElementById("iconRo");
  const iconSa = document.getElementById("iconSa");
  const clockMood = document.getElementById("clockMood");
  const clockDiff = document.getElementById("clockDiff");

  const SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
  const MOON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6z"/></svg>';

  function getTzParts(date, tz) {
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      });
      const map = {};
      fmt.formatToParts(date).forEach((p) => { map[p.type] = p.value; });
      const hour = Number(map.hour === "24" ? 0 : map.hour);
      return { hour, minute: Number(map.minute), text: pad2(hour) + ":" + map.minute };
    } catch (_) {
      return { hour: date.getHours(), minute: date.getMinutes(), text: pad2(date.getHours()) + ":" + pad2(date.getMinutes()) };
    }
  }

  function periodForHour(h) {
    if (h >= 5 && h < 12) return { label: "morning", isDay: true };
    if (h >= 12 && h < 17) return { label: "afternoon", isDay: true };
    if (h >= 17 && h < 21) return { label: "evening", isDay: false };
    return { label: "late night", isDay: false };
  }

  function moodForHours(roH, saH) {
    if (saH >= 23 || saH < 5) return "Late night call hours, if you are awake go sleep angel.";
    if (saH >= 5 && saH < 10) return "Good morning check in window, eat something and drink water.";
    if (roH >= 17 && roH < 23) return "Peak cozy evening window, basically our favorite time to call.";
    if (roH >= 10 && roH < 17) return "Daytime across both skies, thinking of you while getting through the day.";
    return "Different time zones, same sky, always close in my head.";
  }

  function updateWorldClocks() {
    if (!clockRo || !clockSa) return;
    const now = new Date();
    const ro = getTzParts(now, "Europe/Bucharest");
    const sa = getTzParts(now, "Asia/Riyadh");
    const pr = periodForHour(ro.hour);
    const ps = periodForHour(sa.hour);
    clockRo.textContent = ro.text;
    clockSa.textContent = sa.text;
    if (periodRo) periodRo.textContent = pr.label;
    if (periodSa) periodSa.textContent = ps.label;
    if (iconRo) iconRo.innerHTML = pr.isDay ? SUN_SVG : MOON_SVG;
    if (iconSa) iconSa.innerHTML = ps.isDay ? SUN_SVG : MOON_SVG;
    if (clockMood) clockMood.textContent = moodForHours(ro.hour, sa.hour);
    if (clockDiff) {
      let d = (sa.hour - ro.hour + 24) % 24;
      if (d > 12) d -= 24;
      const absD = Math.abs(d);
      clockDiff.textContent = absD === 0 ? "same hour right now" : absD + (absD === 1 ? " hour apart" : " hours apart");
    }
  }
  updateWorldClocks();
  setInterval(updateWorldClocks, 1000);

  /* ================= 10. GOLD-FOIL SCRATCH-OFF TICKET ================= */
  const scratchCanvas = document.getElementById("scratchCanvas");
  const scratchTicket = document.getElementById("scratchTicket");
  const scratchHint = document.getElementById("scratchHint");
  const revealScratchBtn = document.getElementById("revealScratchBtn");
  const resetScratchBtn = document.getElementById("resetScratchBtn");

  if (scratchCanvas && scratchTicket) {
    const scCtx = scratchCanvas.getContext("2d", { willReadFrequently: true });
    let scratching = false;
    let lastPt = null;
    let scratchRevealed = storageGet(STORAGE_SCRATCH, "0") === "1";
    let moveCounter = 0;

    function paintFoil() {
      const rect = scratchTicket.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width || 760));
      const h = Math.max(180, Math.round(rect.height || 210));
      scratchCanvas.width = w;
      scratchCanvas.height = h;
      scCtx.globalCompositeOperation = "source-over";

      const grad = scCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#b88d48");
      grad.addColorStop(0.28, "#e3c37f");
      grad.addColorStop(0.55, "#c59850");
      grad.addColorStop(0.8, "#ebd094");
      grad.addColorStop(1, "#a77c3b");
      scCtx.fillStyle = grad;
      scCtx.fillRect(0, 0, w, h);

      // Subtle brushed foil sheen lines
      scCtx.strokeStyle = "rgba(255, 248, 224, 0.22)";
      scCtx.lineWidth = 1;
      for (let i = -h; i < w + h; i += 9) {
        scCtx.beginPath();
        scCtx.moveTo(i, 0);
        scCtx.lineTo(i - h * 0.5, h);
        scCtx.stroke();
      }

      // Inner embossed frame
      scCtx.strokeStyle = "rgba(84, 58, 18, 0.45)";
      scCtx.lineWidth = 2;
      scCtx.setLineDash([7, 6]);
      scCtx.strokeRect(12, 12, w - 24, h - 24);
      scCtx.setLineDash([]);

      // Prompt text
      scCtx.fillStyle = "rgba(56, 38, 10, 0.85)";
      scCtx.textAlign = "center";
      scCtx.textBaseline = "middle";
      scCtx.font = "600 " + Math.max(13, Math.round(w * 0.02)) + "px 'JetBrains Mono', monospace";
      scCtx.fillText("SCRATCH HERE WITH FINGER OR MOUSE", w / 2, h / 2 - 12);
      scCtx.font = "italic 600 " + Math.max(20, Math.round(w * 0.032)) + "px 'Fraunces', Georgia, serif";
      scCtx.fillText("Three small Christmas prizes underneath", w / 2, h / 2 + 16);
    }

    function setRevealed(isOpen, celebrate) {
      scratchRevealed = isOpen;
      scratchCanvas.classList.toggle("revealed", isOpen);
      storageSet(STORAGE_SCRATCH, isOpen ? "1" : "0");
      if (scratchHint) {
        scratchHint.textContent = isOpen ? "All 3 prizes unlocked" : "Rub with finger or mouse";
      }
      if (isOpen && celebrate) {
        playUnwrapChime();
        burstPaper(scratchTicket);
      }
    }

    function checkClearedRatio() {
      if (scratchRevealed) return;
      try {
        const w = scratchCanvas.width;
        const h = scratchCanvas.height;
        const data = scCtx.getImageData(0, 0, w, h).data;
        let cleared = 0;
        let total = 0;
        const stride = 24;
        for (let y = 0; y < h; y += stride) {
          for (let x = 0; x < w; x += stride) {
            total += 1;
            if (data[(y * w + x) * 4 + 3] < 80) cleared += 1;
          }
        }
        const pct = total > 0 ? cleared / total : 0;
        if (scratchHint && pct > 0.04) {
          scratchHint.textContent = Math.min(99, Math.round(pct * 100)) + "% scratched";
        }
        if (pct >= 0.5) {
          setRevealed(true, true);
        }
      } catch (_) {}
    }

    function scratchAt(clientX, clientY) {
      const r = scratchCanvas.getBoundingClientRect();
      const x = ((clientX - r.left) / Math.max(1, r.width)) * scratchCanvas.width;
      const y = ((clientY - r.top) / Math.max(1, r.height)) * scratchCanvas.height;
      scCtx.globalCompositeOperation = "destination-out";
      const radius = 24;
      if (lastPt) {
        const dist = Math.hypot(x - lastPt.x, y - lastPt.y);
        const steps = Math.max(1, Math.ceil(dist / 6));
        for (let i = 1; i <= steps; i++) {
          const ix = lastPt.x + ((x - lastPt.x) * i) / steps;
          const iy = lastPt.y + ((y - lastPt.y) * i) / steps;
          scCtx.beginPath();
          scCtx.arc(ix, iy, radius, 0, Math.PI * 2);
          scCtx.fill();
        }
      } else {
        scCtx.beginPath();
        scCtx.arc(x, y, radius, 0, Math.PI * 2);
        scCtx.fill();
      }
      lastPt = { x, y };
      moveCounter += 1;
      if (moveCounter % 10 === 0) checkClearedRatio();
    }

    scratchCanvas.addEventListener("pointerdown", (e) => {
      if (scratchRevealed) return;
      scratching = true;
      lastPt = null;
      scratchCanvas.setPointerCapture?.(e.pointerId);
      scratchAt(e.clientX, e.clientY);
    });
    scratchCanvas.addEventListener("pointermove", (e) => {
      if (!scratching || scratchRevealed) return;
      scratchAt(e.clientX, e.clientY);
    });
    const endScratch = () => {
      if (!scratching) return;
      scratching = false;
      lastPt = null;
      checkClearedRatio();
    };
    scratchCanvas.addEventListener("pointerup", endScratch);
    scratchCanvas.addEventListener("pointercancel", endScratch);

    if (revealScratchBtn) {
      revealScratchBtn.addEventListener("click", () => setRevealed(true, !scratchRevealed));
    }
    if (resetScratchBtn) {
      resetScratchBtn.addEventListener("click", () => {
        paintFoil();
        setRevealed(false, false);
      });
    }

    paintFoil();
    if (scratchRevealed) setRevealed(true, false);
    window.addEventListener("resize", () => {
      if (!scratchRevealed) paintFoil();
    });
  }

  /* ================= 11. POSTCARD BACK TO KIYO ================= */
  const postcardMsg = document.getElementById("postcardMsg");
  const postcardFrom = document.getElementById("postcardFrom");
  const copyPostcardBtn = document.getElementById("copyPostcardBtn");
  const savePostcardBtn = document.getElementById("savePostcardBtn");
  const postcardStatus = document.getElementById("postcardStatus");
  const stampOpts = Array.from(document.querySelectorAll(".stamp-opt[data-stamp]"));
  let selectedStamp = "holly";

  const STAMP_LABELS = {
    holly: { title: "Holly", mark: "HOLLY" },
    snow: { title: "Snow", mark: "SNOW" },
    gclass: { title: "G-Class", mark: "G-CLASS" }
  };

  stampOpts.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedStamp = btn.dataset.stamp;
      stampOpts.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-checked", String(on));
      });
    });
  });

  function setPostcardStatus(msg) {
    if (postcardStatus) postcardStatus.textContent = msg;
  }

  function copyTextFallback(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove();
  }

  if (copyPostcardBtn) {
    copyPostcardBtn.addEventListener("click", async () => {
      const note = (postcardMsg?.value || "").trim() || "Merry first Christmas, Kiyo! Don't forget to drink water.";
      const from = (postcardFrom?.value || "").trim() || "Steph";
      const st = STAMP_LABELS[selectedStamp]?.title || "Holly";
      const formatted = [
        "**Christmas Postcard for Kiyo**",
        "Stamp: " + st + " (Dec 25, 2026)",
        "",
        "> " + note.replace(/\n/g, "\n> "),
        "",
        "From: " + from
      ].join("\n");

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(formatted);
        } else {
          copyTextFallback(formatted);
        }
        playUnwrapChime();
        setPostcardStatus("Copied! Paste it right into our Discord DM.");
      } catch (_) {
        copyTextFallback(formatted);
        playUnwrapChime();
        setPostcardStatus("Copied! Paste it right into our Discord DM.");
      }
    });
  }

  function wrapCanvasText(c, text, maxW) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach((w) => {
      const test = current ? current + " " + w : w;
      if (c.measureText(test).width > maxW && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  if (savePostcardBtn) {
    savePostcardBtn.addEventListener("click", () => {
      const note = (postcardMsg?.value || "").trim() || "Merry first Christmas, Kiyo! Don't forget to drink water.";
      const from = (postcardFrom?.value || "").trim() || "Steph";
      const st = STAMP_LABELS[selectedStamp] || STAMP_LABELS.holly;

      const cv = document.createElement("canvas");
      cv.width = 1000;
      cv.height = 640;
      const c = cv.getContext("2d");

      // Cream stationery background
      c.fillStyle = "#fbf6ea";
      c.fillRect(0, 0, cv.width, cv.height);

      // Airmail striped top & bottom border
      const stripeW = 28;
      for (let x = -40; x < cv.width + 40; x += stripeW * 2) {
        c.fillStyle = "#8e2428";
        c.beginPath();
        c.moveTo(x, 0); c.lineTo(x + stripeW, 0); c.lineTo(x + stripeW - 14, 16); c.lineTo(x - 14, 16);
        c.closePath(); c.fill();
        c.fillStyle = "#1d3b2e";
        c.beginPath();
        c.moveTo(x + stripeW, cv.height); c.lineTo(x + stripeW * 2, cv.height);
        c.lineTo(x + stripeW * 2 - 14, cv.height - 16); c.lineTo(x + stripeW - 14, cv.height - 16);
        c.closePath(); c.fill();
      }

      // Inner frame & vertical divider
      c.strokeStyle = "rgba(37, 30, 24, 0.22)";
      c.lineWidth = 2;
      c.strokeRect(32, 42, cv.width - 64, cv.height - 84);
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(590, 74); c.lineTo(590, cv.height - 74);
      c.stroke();
      c.setLineDash([]);

      // Left note lines
      c.strokeStyle = "rgba(37, 30, 24, 0.12)";
      c.lineWidth = 1.5;
      for (let y = 170; y <= 460; y += 56) {
        c.beginPath();
        c.moveTo(68, y); c.lineTo(550, y);
        c.stroke();
      }

      c.fillStyle = "#8e2428";
      c.font = "600 15px 'JetBrains Mono', monospace";
      c.fillText("CHRISTMAS POSTCARD", 68, 96);

      c.fillStyle = "#251e18";
      c.font = "italic 34px Georgia, serif";
      const paragraphs = note.split("\n");
      let yPos = 158;
      paragraphs.forEach((para) => {
        const lines = wrapCanvasText(c, para, 470);
        lines.forEach((ln) => {
          if (yPos <= 455) {
            c.fillText(ln, 68, yPos);
            yPos += 56;
          }
        });
      });

      c.fillStyle = "#16261f";
      c.font = "600 22px Georgia, serif";
      c.fillText("From: " + from, 68, 535);

      // Right stamp corner
      c.fillStyle = "#f5e6df";
      c.fillRect(806, 78, 120, 144);
      c.strokeStyle = "#8e2428";
      c.lineWidth = 3;
      c.setLineDash([4, 5]);
      c.strokeRect(806, 78, 120, 144);
      c.setLineDash([]);
      c.fillStyle = "#8e2428";
      c.textAlign = "center";
      c.font = "700 18px 'JetBrains Mono', monospace";
      c.fillText("25¢", 866, 114);
      c.font = "700 15px 'JetBrains Mono', monospace";
      c.fillText(st.mark, 866, 158);
      c.font = "500 12px 'JetBrains Mono', monospace";
      c.fillText("DEC 2026", 866, 198);

      // Postmark circle
      c.strokeStyle = "rgba(142, 36, 40, 0.55)";
      c.lineWidth = 2;
      c.beginPath(); c.arc(760, 152, 46, 0, Math.PI * 2); c.stroke();
      c.font = "600 11px 'JetBrains Mono', monospace";
      c.fillStyle = "rgba(142, 36, 40, 0.78)";
      c.fillText("SA TO RO", 760, 148);
      c.fillText("25 DEC 26", 760, 166);

      // Right address lines
      c.textAlign = "left";
      c.fillStyle = "#695d50";
      c.font = "600 13px 'JetBrains Mono', monospace";
      c.fillText("DELIVER TO", 630, 310);

      c.fillStyle = "#251e18";
      c.font = "28px Georgia, serif";
      const addr = ["Kiyo", "Winter Desk, Romania", "First Christmas, 2026"];
      addr.forEach((line, idx) => {
        const ly = 365 + idx * 62;
        c.fillText(line, 630, ly);
        c.strokeStyle = "rgba(37, 30, 24, 0.18)";
        c.beginPath(); c.moveTo(630, ly + 14); c.lineTo(926, ly + 14); c.stroke();
      });

      const link = document.createElement("a");
      link.download = "christmas-postcard-for-kiyo.png";
      link.href = cv.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();
      playUnwrapChime();
      setPostcardStatus("Saved christmas-postcard-for-kiyo.png!");
    });
  }

  /* ================= 12. HIDDEN EASTER EGGS ================= */
  const secretStampBtn = document.getElementById("secretStampBtn");
  let stampTaps = 0;
  if (secretStampBtn) {
    secretStampBtn.addEventListener("click", () => {
      stampTaps += 1;
      secretStampBtn.classList.remove("wiggle");
      void secretStampBtn.offsetWidth;
      secretStampBtn.classList.add("wiggle");
      if (stampTaps >= 5) {
        stampTaps = 0;
        playUnwrapChime();
        burstPaper(secretStampBtn);
        if (giftDialog && giftModalTag && giftModalTitle && giftModalBody) {
          giftModalTag.textContent = "Secret Easter Egg #1";
          giftModalTitle.textContent = "Si eu te iubesc, pitic.";
          giftModalBody.innerHTML =
            '<div class="letter-paper">' +
            '<p>You found the hidden postage stamp secret.</p>' +
            '<p>Every single day, even from 3,300 km away, you are my favorite person. Thank you for picking me and sticking around through the weird hours and terrible jokes.</p>' +
            '<p class="letter-sign">Always yours, Kiyo</p>' +
            '</div>';
          if (typeof giftDialog.showModal === "function") giftDialog.showModal();
        }
      }
    });
  }

  const secretFooterFlake = document.getElementById("secretFooterFlake");
  const footerSecretNote = document.getElementById("footerSecretNote");
  if (secretFooterFlake && footerSecretNote) {
    secretFooterFlake.addEventListener("click", () => {
      const opening = footerSecretNote.hidden;
      footerSecretNote.hidden = !opening;
      if (opening) {
        playUnwrapChime();
        popHeartsFrom(secretFooterFlake);
      }
    });
  }

  // Rotate button for each 35mm reel
  const ROT_STEPS = [0, -90, 90];
  document.querySelectorAll("[data-reel-rotate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.reelRotate);
      const vid = reelVideos[idx];
      if (!vid) return;
      const cur = Number(vid.dataset.rot || 0);
      const next = ROT_STEPS[(ROT_STEPS.indexOf(cur) + 1) % ROT_STEPS.length];
      if (next === 0) {
        vid.removeAttribute("data-rot");
        btn.textContent = "Rotate";
      } else {
        vid.dataset.rot = String(next);
        btn.textContent = next === -90 ? "90° Left" : "90° Right";
      }
    });
  });

  /* ================= 13. SCROLL RIBBON, STICKY NAV & FAIRY LIGHTS ================= */
  const scrollRibbon = document.getElementById("scrollRibbon");
  const stickyNav = document.getElementById("stickyNav");
  const heroHeader = document.getElementById("top");
  let scrollQueued = false;

  function updateScrollChrome() {
    scrollQueued = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (scrollRibbon) scrollRibbon.style.width = pct.toFixed(2) + "%";
    if (stickyNav && heroHeader) {
      const threshold = Math.max(260, heroHeader.offsetHeight * 0.65);
      stickyNav.classList.toggle("visible", window.scrollY > threshold);
    }
  }
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(updateScrollChrome);
    }
  }, { passive: true });
  updateScrollChrome();

  // Interactive hero fairy light bulbs
  const BULB_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
  document.querySelectorAll(".fairy-bulb").forEach((bulb, i) => {
    bulb.addEventListener("click", () => {
      bulb.classList.remove("flash");
      void bulb.getBoundingClientRect();
      bulb.classList.add("flash");
      playNote(BULB_NOTES[i % BULB_NOTES.length], 0, 0.32, 0.055, "sine");
      burstPaper(bulb);
    });
  });

  /* ================= 14. COZY CABIN ROOM (HEARTH, STOCKINGS, COCOA, FROST, TREE) ================= */
  const fireplaceScene = document.getElementById("fireplaceScene");
  const hearthFireBtn = document.getElementById("hearthFireBtn");
  const fireLevelText = document.getElementById("fireLevelText");
  const stockingKiyo = document.getElementById("stockingKiyo");
  const stockingSteph = document.getElementById("stockingSteph");
  const mantelNote = document.getElementById("mantelNote");
  const cocoaMugBtn = document.getElementById("cocoaMugBtn");
  const cocoaActionBtn = document.getElementById("cocoaActionBtn");
  const refillCocoaBtn = document.getElementById("refillCocoaBtn");
  const malloCount = document.getElementById("malloCount");

  const FIRE_LABELS = { 1: "Cozy Ember", 2: "Warm Crackling", 3: "Roaring Hearth" };
  let fireLevel = 2;
  function stokeFire() {
    fireLevel = (fireLevel % 3) + 1;
    if (fireplaceScene) fireplaceScene.dataset.fire = String(fireLevel);
    if (fireLevelText) fireLevelText.textContent = FIRE_LABELS[fireLevel];
    if (mantelNote) mantelNote.textContent = "Fire set to " + FIRE_LABELS[fireLevel].toLowerCase() + ". Stay warm, angel.";
    playNote(329.63 + fireLevel * 45, 0, 0.25, 0.045, "triangle");
  }
  if (hearthFireBtn) {
    hearthFireBtn.addEventListener("click", stokeFire);
    hearthFireBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stokeFire(); }
    });
  }

  const KIYO_STOCKING_NOTES = [
    "From Kiyo's stocking: one spare pair of warm socks and zero regrets about spamming you at 4 AM.",
    "From Kiyo's stocking: a reminder that your voice still fixes my entire mood in ten seconds.",
    "From Kiyo's stocking: still hugging my pillow wishing it were you until we meet face to face."
  ];
  const STEPH_STOCKING_NOTES = [
    "From Steph's stocking: unlimited vanilla cupcakes, warm tea, and zero driving duties in the G-Class.",
    "From Steph's stocking: a permanent pass to tell me to eat and drink water whenever you want.",
    "From Steph's stocking: one giant real hug reserved for the very first time I see you in person."
  ];
  let kIdx = 0;
  let sIdx = 0;

  function openStocking(el, list, isSteph) {
    el.classList.remove("swing");
    void el.getBoundingClientRect();
    el.classList.add("swing");
    const msg = isSteph ? list[sIdx++ % list.length] : list[kIdx++ % list.length];
    if (mantelNote) mantelNote.textContent = msg;
    playUnwrapChime();
  }
  if (stockingKiyo) {
    stockingKiyo.addEventListener("click", () => openStocking(stockingKiyo, KIYO_STOCKING_NOTES, false));
    stockingKiyo.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStocking(stockingKiyo, KIYO_STOCKING_NOTES, false); }
    });
  }
  if (stockingSteph) {
    stockingSteph.addEventListener("click", () => openStocking(stockingSteph, STEPH_STOCKING_NOTES, true));
    stockingSteph.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStocking(stockingSteph, STEPH_STOCKING_NOTES, true); }
    });
  }

  let mallos = 0;
  const COCOA_NOTES = [
    "Mug refilled and steaming. Take a tiny sip.",
    "One marshmallow in, nice and cozy.",
    "Two marshmallows, starting to look serious.",
    "Three marshmallows, officially dessert now.",
    "Four marshmallows, pure winter comfort.",
    "Five marshmallows, okay save room for shawarma.",
    "Six marshmallows! Maximum cozy reached. Now drink some water too."
  ];
  function syncCocoa() {
    if (cocoaMugBtn) cocoaMugBtn.dataset.mallos = String(mallos);
    if (malloCount) malloCount.textContent = String(mallos);
  }
  function addMarshmallow() {
    if (mallos < 6) mallos += 1;
    syncCocoa();
    if (mantelNote) mantelNote.textContent = COCOA_NOTES[mallos];
    playNote(587.33 + mallos * 40, 0, 0.2, 0.05, "sine");
  }
  if (cocoaMugBtn) {
    cocoaMugBtn.addEventListener("click", addMarshmallow);
    cocoaMugBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); addMarshmallow(); }
    });
  }
  if (cocoaActionBtn) cocoaActionBtn.addEventListener("click", addMarshmallow);
  if (refillCocoaBtn) {
    refillCocoaBtn.addEventListener("click", () => {
      mallos = 0;
      syncCocoa();
      if (mantelNote) mantelNote.textContent = COCOA_NOTES[0];
    });
  }
  syncCocoa();

  // Frosted Winter Windowpane Canvas
  const frostCanvas = document.getElementById("frostCanvas");
  const meltFrostBtn = document.getElementById("meltFrostBtn");
  const refrostBtn = document.getElementById("refrostBtn");

  if (frostCanvas) {
    const fctx = frostCanvas.getContext("2d");
    let wiping = false;
    let lastFrostPt = null;

    function coatFrost() {
      const w = frostCanvas.width;
      const h = frostCanvas.height;
      frostCanvas.classList.remove("melted");
      fctx.globalCompositeOperation = "source-over";
      fctx.clearRect(0, 0, w, h);

      const g = fctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "rgba(220, 234, 244, 0.88)");
      g.addColorStop(0.5, "rgba(235, 244, 250, 0.84)");
      g.addColorStop(1, "rgba(205, 224, 238, 0.9)");
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, w, h);

      // Subtle crystalline frost speckles
      for (let i = 0; i < 420; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const sr = 0.8 + Math.random() * 2.6;
        fctx.fillStyle = "rgba(255, 255, 255, " + (0.18 + Math.random() * 0.45).toFixed(2) + ")";
        fctx.beginPath();
        fctx.arc(sx, sy, sr, 0, Math.PI * 2);
        fctx.fill();
      }
    }

    function wipeAt(clientX, clientY) {
      const r = frostCanvas.getBoundingClientRect();
      const x = ((clientX - r.left) / Math.max(1, r.width)) * frostCanvas.width;
      const y = ((clientY - r.top) / Math.max(1, r.height)) * frostCanvas.height;
      fctx.globalCompositeOperation = "destination-out";
      const brush = 20;
      if (lastFrostPt) {
        const dist = Math.hypot(x - lastFrostPt.x, y - lastFrostPt.y);
        const steps = Math.max(1, Math.ceil(dist / 5));
        for (let i = 1; i <= steps; i++) {
          const ix = lastFrostPt.x + ((x - lastFrostPt.x) * i) / steps;
          const iy = lastFrostPt.y + ((y - lastFrostPt.y) * i) / steps;
          fctx.beginPath();
          fctx.arc(ix, iy, brush, 0, Math.PI * 2);
          fctx.fill();
        }
      } else {
        fctx.beginPath();
        fctx.arc(x, y, brush, 0, Math.PI * 2);
        fctx.fill();
      }
      lastFrostPt = { x, y };
    }

    frostCanvas.addEventListener("pointerdown", (e) => {
      if (frostCanvas.classList.contains("melted")) return;
      wiping = true;
      lastFrostPt = null;
      frostCanvas.setPointerCapture?.(e.pointerId);
      wipeAt(e.clientX, e.clientY);
    });
    frostCanvas.addEventListener("pointermove", (e) => {
      if (!wiping) return;
      wipeAt(e.clientX, e.clientY);
    });
    const endWipe = () => { wiping = false; lastFrostPt = null; };
    frostCanvas.addEventListener("pointerup", endWipe);
    frostCanvas.addEventListener("pointercancel", endWipe);

    if (meltFrostBtn) {
      meltFrostBtn.addEventListener("click", () => {
        frostCanvas.classList.add("melted");
        playUnwrapChime();
      });
    }
    if (refrostBtn) {
      refrostBtn.addEventListener("click", coatFrost);
    }

    coatFrost();
  }

  // Interactive Ornament-Hanging Pine Tree
  const ORNAMENT_NOTES = {
    cupcake: "Vanilla cupcake: because you really claimed you are a walking cupcake.",
    gummy: "Gummy bear: my favorite nickname for you.",
    gclass: "Black G-Class: strictly passenger princess rules, zero driving duties.",
    shawarma: "Warm shawarma: eat it slowwww next time.",
    pepsi: "Pepsi can: classic Steph cameo energy.",
    snowflake: "Snowflake: for the snowy morning my hands literally froze texting you.",
    star: "Golden star: saving the top spot for the day we finally close the distance."
  };

  const hungOrns = new Set(loadJson(STORAGE_TREE, []));
  const treeSvg = document.getElementById("decorateTreeSvg");
  const treeProgress = document.getElementById("treeProgress");
  const treeNote = document.getElementById("treeNote");
  const clearTreeBtn = document.getElementById("clearTreeBtn");
  const ornBtns = Array.from(document.querySelectorAll(".orn-btn[data-orn]"));

  function syncTree(celebrate) {
    ornBtns.forEach((btn) => {
      const id = btn.dataset.orn;
      btn.classList.toggle("hung", hungOrns.has(id));
    });
    document.querySelectorAll("[data-orn-slot]").forEach((slot) => {
      slot.classList.toggle("hung", hungOrns.has(slot.dataset.ornSlot));
    });
    const count = hungOrns.size;
    if (treeProgress) treeProgress.textContent = count + " / 7 hung";
    const allHung = count >= 7;
    if (treeSvg) treeSvg.classList.toggle("lit", allHung);
    if (allHung && celebrate) {
      if (treeNote) treeNote.textContent = "All seven hung, our tree is officially glowing!";
      playUnwrapChime();
      burstPaper(treeSvg);
    }
  }

  ornBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.orn;
      const adding = !hungOrns.has(id);
      if (adding) {
        hungOrns.add(id);
        playUnwrapChime();
        if (treeNote) treeNote.textContent = ORNAMENT_NOTES[id] || "";
      } else {
        hungOrns.delete(id);
        if (treeNote) treeNote.textContent = "Took the " + btn.textContent.toLowerCase() + " off for a second.";
      }
      storageSet(STORAGE_TREE, JSON.stringify(Array.from(hungOrns)));
      syncTree(adding);
    });
  });

  if (clearTreeBtn) {
    clearTreeBtn.addEventListener("click", () => {
      hungOrns.clear();
      storageSet(STORAGE_TREE, "[]");
      if (treeNote) treeNote.textContent = "Pick an ornament to hang first.";
      syncTree(false);
    });
  }
  syncTree(false);

  /* ================= 15. INITIALIZE MINIGAME ================= */
  if (window.ChristmasGame && typeof window.ChristmasGame.init === "function") {
    window.ChristmasGame.init();
  }

  /* ================= 16. SUBTLE SCROLL REVEALS ================= */
  if (!REDUCED_MOTION && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".section-head, .gift-box, .memory-card, .thermal-receipt, .scratch-wrap, .postcard-writer, .cozy-card");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    targets.forEach((el) => {
      el.classList.add("reveal-item");
      obs.observe(el);
    });
  }
})();
