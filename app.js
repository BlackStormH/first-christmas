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
  const footerMusicBtn = document.getElementById("footerMusicBtn");

  function syncMusicButtons() {
    const on = Boolean(window.ChristmasMusic && window.ChristmasMusic.isPlaying());
    const label = "Music: " + (on ? "On" : "Off");
    if (topMusicBtn) {
      topMusicBtn.setAttribute("aria-pressed", String(on));
      topMusicBtn.textContent = label;
    }
    if (footerMusicBtn) footerMusicBtn.textContent = label;
  }

  function toggleMusic() {
    if (!window.ChristmasMusic) return;
    window.ChristmasMusic.toggle();
    syncMusicButtons();
  }

  if (topMusicBtn) topMusicBtn.addEventListener("click", toggleMusic);
  if (footerMusicBtn) footerMusicBtn.addEventListener("click", toggleMusic);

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
    if (topSnowBtn) {
      topSnowBtn.setAttribute("aria-pressed", String(snowEnabled));
      topSnowBtn.textContent = label;
    }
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
  if (topSnowBtn) topSnowBtn.addEventListener("click", toggleSnow);
  if (footerSnowBtn) footerSnowBtn.addEventListener("click", toggleSnow);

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

  /* ================= 6. WINTER SCRAPBOOK — 11 PHOTOS + FILTERS + LIGHTBOX ================= */
  const PHOTOS = [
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

  /* ================= 9. INITIALIZE MINIGAME ================= */
  if (window.ChristmasGame && typeof window.ChristmasGame.init === "function") {
    window.ChristmasGame.init();
  }

  /* ================= 10. SUBTLE SCROLL REVEALS ================= */
  if (!REDUCED_MOTION && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".section-head, .gift-box, .memory-card, .thermal-receipt");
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
