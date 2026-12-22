/**
 * Sixers Hoops engagement helpers
 * - Pick streaks + visit streaks (Firestore users/{uid})
 * - Shareable weekly leaderboard cards (canvas)
 * - On This Day Sixers history
 */
(function (global) {
  'use strict';

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function yesterdayISO() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysBetween(a, b) {
    const da = new Date(a + 'T12:00:00');
    const db = new Date(b + 'T12:00:00');
    return Math.round((db - da) / 86400000);
  }

  /**
   * Update pick streak after a successful daily submission.
   * Rules: consecutive calendar days with at least one pick submission.
   */
  async function updatePickStreak(db, uid, pickDate) {
    if (!db || !uid || !pickDate) return null;
    const ref = db.collection('users').doc(uid);
    const snap = await ref.get();
    const data = snap.exists ? snap.data() : {};
    const last = data.lastPickDate || null;
    let streak = Number(data.pickStreak) || 0;
    let best = Number(data.bestPickStreak) || 0;

    if (last === pickDate) {
      // already counted this day
    } else if (last && daysBetween(last, pickDate) === 1) {
      streak += 1;
    } else {
      streak = 1;
    }
    if (streak > best) best = streak;

    const payload = {
      lastPickDate: pickDate,
      pickStreak: streak,
      bestPickStreak: best,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    if (snap.exists) await ref.set(payload, { merge: true });
    else await ref.set(payload, { merge: true });

    return { pickStreak: streak, bestPickStreak: best };
  }

  /**
   * Update site-visit / login streak (once per calendar day).
   */
  async function updateVisitStreak(db, uid) {
    if (!db || !uid) return null;
    const today = todayISO();
    const ref = db.collection('users').doc(uid);
    const snap = await ref.get();
    const data = snap.exists ? snap.data() : {};
    const last = data.lastVisitDate || null;
    if (last === today) {
      return {
        visitStreak: Number(data.visitStreak) || 1,
        bestVisitStreak: Number(data.bestVisitStreak) || 1
      };
    }
    let streak = Number(data.visitStreak) || 0;
    let best = Number(data.bestVisitStreak) || 0;
    if (last && daysBetween(last, today) === 1) streak += 1;
    else streak = 1;
    if (streak > best) best = streak;

    await ref.set({
      lastVisitDate: today,
      visitStreak: streak,
      bestVisitStreak: best,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    return { visitStreak: streak, bestVisitStreak: best };
  }

  function streakBadgeLabel(n) {
    n = Number(n) || 0;
    if (n >= 30) return n + '-day legend';
    if (n >= 14) return n + '-day heater';
    if (n >= 7) return n + '-day streak';
    if (n >= 3) return n + '-day streak';
    if (n >= 1) return 'Day ' + n;
    return '';
  }

  /**
   * Draw a shareable weekly leaderboard card to a canvas and trigger download/share.
   * rows: [{ rank, username, correct, total, accuracy }]
   */
  function buildWeeklyShareCard(opts) {
    const rows = (opts && opts.rows) || [];
    const weekLabel = (opts && opts.weekLabel) || 'Weekly Leaderboard';
    const title = (opts && opts.title) || 'Pick\'em Leaderboard';
    const site = (opts && opts.site) || 'SixersHoops';
    const cls = (document.documentElement.className || '');
    const dark = /dark-mode|navy-mode/.test(cls);
    const BG = dark ? '#111318' : '#ffffff';
    const INK = dark ? '#ffffff' : '#0b1220';
    const RULE = dark ? '#2e323c' : '#dfe5ee';
    const W = 1200, M = 60, RH = 80;
    const topN = Math.min(rows.length, 10);
    const H = 300 + 58 + Math.max(topN, 1) * RH + 190;

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');
    function txt(s, x, y, size, weight, color, align, max, space) {
      g.font = weight + ' ' + size + 'px Lexend, system-ui, sans-serif';
      g.fillStyle = color; g.textAlign = align || 'left';
      if ('letterSpacing' in g) g.letterSpacing = (space || 0) + 'px';
      s = String(s);
      if (max && g.measureText(s).width > max) {
        while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1);
        s += '…';
      }
      g.fillText(s, x, y);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
    }
    function rule(x1, y, x2) { g.fillStyle = RULE; g.fillRect(x1, y, x2 - x1, 2); }
    function box(x, y, w, h) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, 18); else g.rect(x, y, w, h); }

    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    txt(site, W / 2, 56, 24, 700, INK, 'center');
    txt(title, W / 2, 124, 54, 800, INK, 'center', W - M * 2, -1);
    txt(weekLabel, W / 2, 166, 22, 600, '#006BB6', 'center', W - M * 2);

    let y = 220;
    txt('TOP ' + topN, M, y + 22, 18, 700, INK, 'left', null, 2);
    rule(M + 110, y + 15, W - M);
    y += 48;
    const th = 58 + Math.max(topN, 1) * RH;
    g.save(); box(M, y, W - M * 2, th); g.clip();
    rule(M, y + 58, W - M);
    g.fillStyle = INK; g.fillRect(M, y + 57, W - M * 2, 2);
    txt('RANK', M + 28, y + 36, 16, 700, INK, 'left', null, 2);
    txt('PLAYER', M + 150, y + 36, 16, 700, INK, 'left', null, 2);
    txt('CORRECT', W - M - 200, y + 36, 16, 700, INK, 'right', null, 2);
    txt('ACCURACY', W - M - 28, y + 36, 16, 700, INK, 'right', null, 2);
    for (let i = 0; i < topN; i++) {
      const r = rows[i], ry = y + 58 + i * RH, cy = ry + RH / 2;
      if (i) rule(M, ry, W - M);
      g.beginPath(); g.arc(M + 62, cy, 24, 0, 7);
      g.fillStyle = i < 3 ? '#006BB6' : (dark ? '#1b2a45' : '#eaf1fb'); g.fill();
      txt(r.rank || i + 1, M + 62, cy + 8, 22, 800, i < 3 ? '#ffffff' : INK, 'center');
      txt(String(r.username || 'Player'), M + 150, cy + 10, 28, 700, INK, 'left', 520);
      txt((r.correct != null ? r.correct : '-') + ' / ' + (r.total != null ? r.total : '-'), W - M - 200, cy + 9, 24, 700, INK, 'right');
      txt(r.accuracy != null ? r.accuracy + '%' : '', W - M - 28, cy + 9, 24, 700, INK, 'right');
    }
    g.restore();
    box(M, y, W - M * 2, th); g.strokeStyle = RULE; g.lineWidth = 2; g.stroke();
    y += th + 48;
    rule(W / 2 - 40, y, W / 2 + 40);
    txt('sixershoops.com/pickem', W / 2, y + 55, 26, 700, INK, 'center');
    txt('Make your picks and compete with Sixers fans', W / 2, y + 92, 18, 500, INK, 'center');
    return canvas;
  }

  async function shareWeeklyCard(opts) {
    try { await Promise.all(['500','600','700','800'].map(function (w) { return document.fonts.load(w + ' 30px Lexend'); })); } catch (e) {}
    const canvas = buildWeeklyShareCard(opts);
    const fileName = 'sixershoops-week-' + String((opts && opts.weekLabel) || 'lb').replace(/\s+/g, '-').toLowerCase() + '.png';

    return new Promise(function (resolve) {
      canvas.toBlob(async function (blob) {
        if (!blob) {
          resolve({ ok: false, error: 'Could not create image' });
          return;
        }
        try {
          if (navigator.share && navigator.canShare) {
            const file = new File([blob], fileName, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: 'Sixers Hoops Weekly Leaderboard',
                text: (opts && opts.weekLabel) || 'Weekly Pick\'em leaderboard'
              });
              resolve({ ok: true, shared: true });
              return;
            }
          }
        } catch (e) {
          // fall through to download
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        resolve({ ok: true, downloaded: true });
      }, 'image/png');
    });
  }

  function buildProfileCard(opts) {
    const rows = (opts && opts.rows) || [];
    const badges = (opts && opts.badges) || [];
    const dark = /dark-mode|navy-mode/.test(document.documentElement.className || '');
    const BG = dark ? '#111318' : '#ffffff', INK = dark ? '#ffffff' : '#0b1220', RULE = dark ? '#2e323c' : '#dfe5ee';
    const W = 1200, M = 60, RH = 80;
    const H = 300 + 58 + rows.length * RH + (badges.length ? 130 : 0) + 190;
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d');
    function txt(s, x, y, size, weight, color, align, max, space) {
      g.font = weight + ' ' + size + 'px Lexend, system-ui, sans-serif'; g.fillStyle = color; g.textAlign = align || 'left';
      if ('letterSpacing' in g) g.letterSpacing = (space || 0) + 'px';
      s = String(s);
      if (max && g.measureText(s).width > max) { while (s.length > 1 && g.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; }
      g.fillText(s, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px';
    }
    function rule(x1, y, x2, c) { g.fillStyle = c || RULE; g.fillRect(x1, y, x2 - x1, 2); }
    function box(x, y, w, h) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, 18); else g.rect(x, y, w, h); }
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    txt('SixersHoops', W / 2, 56, 24, 700, INK, 'center');
    txt(opts.username || 'Fan', W / 2, 124, 54, 800, INK, 'center', W - M * 2, -1);
    txt(opts.joined ? 'Joined ' + opts.joined : 'Sixers fan', W / 2, 166, 22, 600, '#006BB6', 'center');
    let y = 220;
    txt('PROFILE', M, y + 22, 18, 700, INK, 'left', null, 2); rule(M + 120, y + 15, W - M); y += 48;
    const th = 58 + rows.length * RH;
    g.save(); box(M, y, W - M * 2, th); g.clip();
    rule(M, y + 57, W - M, INK);
    txt('STAT', M + 28, y + 36, 16, 700, INK, 'left', null, 2); txt('TOTAL', W - M - 28, y + 36, 16, 700, INK, 'right', null, 2);
    rows.forEach(function (r, i) {
      const ry = y + 58 + i * RH; if (i) rule(M, ry, W - M);
      txt(r[0], M + 28, ry + RH / 2 + 9, 26, 700, INK, 'left');
      txt(r[1], W - M - 28, ry + RH / 2 + 9, 28, 800, INK, 'right');
    });
    g.restore(); box(M, y, W - M * 2, th); g.strokeStyle = RULE; g.lineWidth = 2; g.stroke();
    y += th + 48;
    if (badges.length) {
      txt('BADGES', M, y + 22, 18, 700, INK, 'left', null, 2); rule(M + 110, y + 15, W - M);
      txt(badges.join('   ·   '), M, y + 78, 24, 700, INK, 'left', W - M * 2); y += 130;
    }
    rule(W / 2 - 40, y, W / 2 + 40);
    txt('sixershoops.com', W / 2, y + 55, 26, 700, INK, 'center');
    return canvas;
  }

  async function shareProfileCard(opts) {
    try { await Promise.all(['500', '600', '700', '800'].map(function (w) { return document.fonts.load(w + ' 30px Lexend'); })); } catch (err) {}
    const canvas = buildProfileCard(opts || {});
    const fileName = 'sixershoops-' + String((opts && opts.username) || 'profile').toLowerCase().replace(/\W+/g, '-') + '.png';
    return new Promise(function (resolve) {
      canvas.toBlob(async function (blob) {
        if (!blob) { resolve({ ok: false }); return; }
        try {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'SixersHoops profile' }); resolve({ ok: true }); return;
          }
        } catch (err) {}
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName;
        document.body.appendChild(a); a.click(); a.remove(); resolve({ ok: true, downloaded: true });
      }, 'image/png');
    });
  }

  /**
   * Curated Sixers "On this day" moments keyed by MM-DD.
   * Keep entries short for feed cards.
   */
  const ON_THIS_DAY = {
    '01-15': { year: 1965, title: 'Wilt arrives in Philly', text: 'The Warriors trade Wilt Chamberlain to the 76ers in one of the biggest deals in NBA history.' },
    '01-17': { year: 1977, title: 'Dr. J era rising', text: 'Julius Erving continues to redefine the game in Philadelphia after his arrival from the ABA.' },
    '02-11': { year: 2001, title: 'Iverson All-Star MVP', text: 'Allen Iverson earns All-Star Game MVP as the East edges the West in Washington.' },
    '03-02': { year: 1962, title: 'Wilt\'s 100-point night', text: 'While still with the Warriors, Wilt Chamberlain scores 100 points in Hershey — a record forever tied to Philly basketball lore.' },
    '04-05': { year: 1967, title: 'Chamberlain board monster', text: 'Wilt Chamberlain hauls in 41 rebounds — an NBA record that still stands.' },
    '04-16': { year: 1970, title: 'Playoff basketball in Philly', text: 'The Sixers\' postseason history is filled with nights that defined eras — from Wilt to AI to Embiid.' },
    '04-24': { year: 1967, title: '1967 NBA Champions', text: 'The 76ers defeat the Warriors to win the NBA championship, ending Boston\'s dynasty run.' },
    '05-07': { year: 1983, title: 'Fo-Fo-Fo run begins', text: 'Moses Malone\'s Sixers begin a dominant playoff path that ends with a Finals sweep.' },
    '05-31': { year: 1983, title: '1983 NBA Champions', text: 'Philadelphia sweeps the Lakers for the title. Malone is Finals MVP.' },
    '06-06': { year: 2001, title: 'Iverson steps over Tyronn Lue', text: 'Game 1 of the Finals — AI drops 48 and the step-over becomes an all-time Sixers moment.' },
    '06-15': { year: 2001, title: 'Finals battle ends', text: 'The Lakers close out the 2001 Finals; Iverson\'s run still defines a generation of Sixers fans.' },
    '06-26': { year: 2014, title: 'The Process draft years', text: 'Philadelphia\'s draft-night pivots reshape the franchise for the Embiid era.' },
    '08-06': { year: 1963, title: 'Nationals become the 76ers', text: 'The franchise renames to the 76ers, honoring 1776 and a new home in Philadelphia.' },
    '09-15': { year: 1982, title: 'Moses Malone acquired', text: 'Houston trades Moses Malone to Philly. He delivers a title the following season.' },
    '09-23': { year: 2016, title: 'Training complex opens', text: 'The Sixers open their modern training facility — a symbol of the franchise\'s rebuild era.' },
    '10-09': { year: 1996, title: 'Iverson drafted No. 1', text: 'Allen Iverson is selected first overall — the start of a cultural and basketball revolution in Philly.' },
    '10-22': { year: 1976, title: 'Dr. J\'s NBA debut season', text: 'Julius Erving\'s first NBA season in Philadelphia begins a new era of high-flying basketball.' },
    '11-01': { year: 1996, title: 'AI\'s rookie season tip', text: 'Allen Iverson begins his legendary Sixers career that would include an MVP and a Finals run.' },
    '12-03': { year: 1965, title: 'Franchise tragedy in Boston', text: 'Co-owner Ike Richman suffers a fatal heart attack courtside at Boston Garden.' },
    '12-13': { year: 2008, title: 'Cheeks dismissed', text: 'After a slow start, Maurice Cheeks is fired; Tony DiLeo takes over as interim coach.' }
  };

  function getOnThisDay(dateObj) {
    const d = dateObj || new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const key = mm + '-' + dd;
    const entry = ON_THIS_DAY[key];
    if (entry) return Object.assign({ key: key, mmdd: key }, entry);
    // Fallback rotating generic card so the module always has something to show
    const generics = [
      { year: '—', title: 'Sixers history runs deep', text: 'From Syracuse to Philly, from Wilt to AI to today — every day is a chance to add a new chapter.' },
      { year: '1776', title: 'Named for independence', text: 'The 76ers name honors the year the Declaration of Independence was signed in Philadelphia.' },
      { year: '1967 & 1983', title: 'Championship DNA', text: 'Title teams led by Wilt and later Moses + Dr. J still set the standard for Sixers basketball.' }
    ];
    const idx = (d.getDate() + d.getMonth()) % generics.length;
    return Object.assign({ key: key, mmdd: key }, generics[idx]);
  }

  function renderOnThisDayCard(container) {
    if (!container) return;
    const entry = getOnThisDay(new Date());
    container.innerHTML =
      '<div class="otd-card">' +
        '<div class="otd-eyebrow">On this day · ' + entry.mmdd.replace('-', '/') + '</div>' +
        '<h3 class="otd-title">' + escapeHtml(entry.title) + (entry.year && entry.year !== '—' ? ' <span class="otd-year">(' + entry.year + ')</span>' : '') + '</h3>' +
        '<p class="otd-text">' + escapeHtml(entry.text) + '</p>' +
        '<a class="otd-link" href="/pickem">Make today\'s picks →</a>' +
      '</div>';
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  global.SixersEngagement = {
    todayISO: todayISO,
    updatePickStreak: updatePickStreak,
    updateVisitStreak: updateVisitStreak,
    streakBadgeLabel: streakBadgeLabel,
    shareWeeklyCard: shareWeeklyCard,
    buildWeeklyShareCard: buildWeeklyShareCard,
    shareProfileCard: shareProfileCard,
    buildProfileCard: buildProfileCard,
    getOnThisDay: getOnThisDay,
    renderOnThisDayCard: renderOnThisDayCard,
    ON_THIS_DAY: ON_THIS_DAY
  };
})(typeof window !== 'undefined' ? window : globalThis);
