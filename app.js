const RANKS = [{ name: 'Bronz', icon: '🥉', color: '#cd7f32' }, { name: 'Gümüş', icon: '🥈', color: '#c0c0c0' }, { name: 'Altın', icon: '🥇', color: '#ffd700' }, { name: 'Platin', icon: '💠', color: '#e5e4e2' }, { name: 'Elmas', icon: '💎', color: '#b9f2ff' }, { name: 'Master', icon: '👑', color: '#ffa500' }, { name: 'Efsane', icon: '🔥', color: '#ff4500' }, { name: 'Mythic', icon: '💫', color: '#9b59b6' }, { name: 'Immortal', icon: '⚡', color: '#00f5a0' }, { name: 'Supreme', icon: '🌟', color: '#ffd700' }];
const DAILY_GOAL = 300;
const QUOTES = ["Her soru seni hedefe bir adım daha yaklaştırır. 💪", "Bugün çalıştığın konular yarın hayat kurtaracak. 🩺", "TUS bir maraton, her gün bir adım at. 🏃", "Disiplin, motivasyondan güçlüdür. 🔥", "Başarı, küçük çabaların tekrarıdır. ⭐", "Bugünün fedakarlığı yarının zaferidir. 🏆", "Sen bu yolda yalnız değilsin, devam et! 🤝", "Her sayfa seni Dr. olmaya yaklaştırıyor. 📚", "Zor olan doğru olandır. Vazgeçme! 💎", "Hayalindeki uzmanlık seni bekliyor. 🌟", "Bugün yorulabilirsin ama yarın gurur duyacaksın. 🎯", "Konsantrasyonun en güçlü silahındır. 🧠", "Bir gün değil, her gün çalış. 📖", "TUS geçici, Dr. unvanı kalıcıdır. 👨‍⚕️", "Başarıya giden yolda her dakika değerlidir. ⏳", "Kendine inan, sen yapabilirsin! 🚀", "Tekrar, başarının anasıdır. 🔄", "Hedefe odaklan, gerisini bırak. 🎯", "Zorluklar seni güçlendirir. 💪", "Her konu bir tuğla, binayı sen inşa ediyorsun. 🏗️", "Sabır ve azim, başarının anahtarıdır. 🔑", "Bugün çalışmazsan yarın pişman olursun. ⚡", "Hayallerin için çalışmaya devam et! 🌈", "Başarı tesadüf değil, emek ister. 💼", "Güçlü ol, odaklan ve devam et. 🦁", "Bilgi güçtür, her gün daha güçlü ol. 📚", "Yarınlar için bugün ter dök. 🏋️", "Bu yolun sonu uzmanlık ve başarıdır. 🎓", "Azimle çalışan, mutlaka kazanır. 🏅", "Hedefin büyükse, çaban da büyük olmalı. 🌠"];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const CIRC = 2 * Math.PI * 95;

let S = { level: 0, levelXp: 0, dailyXp: 0, dailyDate: null, history: {}, tasks: [], archivedTasks: {}, coins: 0, customRewards: [], streak: 0, streakEarnedToday: false, totalMinutes: 0, pomodoroEnabled: false, pomodoroCount: 0, soundEnabled: true, restDays: 0, restDayActivatedAt: null, restDayHistory: [], timerRunning: false, timerStartedAt: null, timerPausedElapsed: 0, isPomodoroBreak: false, pomoTarget: 1500, sessionStartTime: null, pendingDaySummary: null };
let timerInterval = null, restInterval = null;
let calYear = new Date().getFullYear(), calMonth = new Date().getMonth();

// Utility
function dateKey(d) { const dt = d || new Date(); return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0') }
function today() { return dateKey() }
function parseKey(k) { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]) }
function daysBetween(a, b) { return Math.floor((parseKey(b) - parseKey(a)) / 864e5) }
function save() { localStorage.setItem('mp2', JSON.stringify(S)) }
function getRequiredXp(lv) { return (lv + 1) * 200 }
function getMultiplier() { return Math.min(1 + S.streak * 0.01, 2.0) }
function formatTime(m) { if (m < 60) return m + 'dk'; const h = Math.floor(m / 60), r = m % 60; return r > 0 ? h + 's ' + r + 'dk' : h + 's' }

function load() {
    const r = localStorage.getItem('mp2'); if (!r) return;
    try {
        const d = JSON.parse(r);
        if (d.coins && typeof d.coins === 'object') d.coins = (d.coins.s || 0) + (d.coins.c || 0) + (d.coins.k || 0);
        if (!d.archivedTasks) d.archivedTasks = {};
        if (!d.customRewards) d.customRewards = [];
        if (d.timerRunning === undefined) { d.timerRunning = false; d.timerStartedAt = null; d.timerPausedElapsed = 0 }
        if (d.isPomodoroBreak === undefined) d.isPomodoroBreak = false;
        if (!d.pomoTarget) d.pomoTarget = 1500;
        if (!d.pendingDaySummary) d.pendingDaySummary = null;
        Object.assign(S, d);
    } catch (e) { }
}

// Sound
let audioCtx = null;
function ctx() { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); return audioCtx }
function playSound(t) {
    if (!S.soundEnabled) return; const c = ctx();
    if (t === 'ding') { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 800; g.gain.setValueAtTime(0.3, c.currentTime); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.5); o.start(); o.stop(c.currentTime + 0.5) }
    else if (t === 'levelup') { [523, 659, 784, 1047].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = f; g.gain.setValueAtTime(0.2, c.currentTime + i * 0.15); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + i * 0.15 + 0.3); o.start(c.currentTime + i * 0.15); o.stop(c.currentTime + i * 0.15 + 0.3) }) }
    else if (t === 'tierup') { [440, 554, 659, 880, 1047, 1319].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.25, c.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + i * 0.12 + 0.4); o.start(c.currentTime + i * 0.12); o.stop(c.currentTime + i * 0.12 + 0.4) }) }
    else if (t === 'complete') { [600, 900].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = f; g.gain.setValueAtTime(0.25, c.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + i * 0.12 + 0.25); o.start(c.currentTime + i * 0.12); o.stop(c.currentTime + i * 0.12 + 0.25) }) }
    else if (t === 'coin') { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.setValueAtTime(1200, c.currentTime); o.frequency.exponentialRampToValueAtTime(2400, c.currentTime + 0.1); g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.3); o.start(); o.stop(c.currentTime + 0.3) }
}
function toggleSound() { S.soundEnabled = !S.soundEnabled; const el = document.getElementById('soundToggle'); el.innerText = S.soundEnabled ? '🔊' : '🔇'; el.classList.toggle('active', S.soundEnabled); save() }

// Toast & Confetti
function showToast(t) { const e = document.querySelector('.toast'); if (e) e.remove(); const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000) }
function spawnConfetti() { const colors = ['#00f5a0', '#00d9f5', '#f59e0b', '#a78bfa', '#f87171', '#fbbf24', '#34d399']; for (let i = 0; i < 60; i++) { const el = document.createElement('div'); el.className = 'confetti'; el.style.left = Math.random() * 100 + 'vw'; el.style.background = colors[Math.floor(Math.random() * colors.length)]; el.style.width = (Math.random() * 8 + 5) + 'px'; el.style.height = (Math.random() * 8 + 5) + 'px'; el.style.animationDuration = (Math.random() * 2 + 1.5) + 's'; el.style.animationDelay = (Math.random() * 0.5) + 's'; document.body.appendChild(el); setTimeout(() => el.remove(), 4000) } }

// Rank
function getRank(lv) { return RANKS[Math.min(Math.floor(lv / 5), 9)] }
function getStars(lv) { if (lv >= 50) return 5; return (lv % 5) + 1 }
function renderRank() {
    const lv = Math.min(S.level, 50), r = getRank(lv), s = getStars(lv);
    const stars = '★'.repeat(s) + '☆'.repeat(5 - s);
    document.getElementById('rankDisplay').innerHTML = `<div class="rank-icon">${r.icon}</div><div class="rank-name" style="color:${r.color}">${r.name}</div><div class="rank-stars" style="color:${r.color}">${stars}</div><div style="font-size:0.8rem;color:#64748b;margin-top:4px">Level ${lv}${lv >= 50 ? ' (MAX)' : ''}</div>`;
}

// XP
function addXp(raw, applyMult = true) {
    if (S.level >= 50) { S.levelXp = 0; updateUI(); save(); return }
    const mult = applyMult ? getMultiplier() : 1;
    let amount = Math.round(raw * mult);
    if (S.streakEarnedToday) amount = Math.round(amount * 1.2);
    S.levelXp += amount; S.dailyXp += amount;
    if (S.dailyXp >= DAILY_GOAL && !S.streakEarnedToday) {
        S.streakEarnedToday = true;
        showToast('✅ Günlük hedef! Streak korundu! Bundan sonra +%20 bonus XP!'); playSound('complete');
    }
    while (S.levelXp >= getRequiredXp(S.level) && S.level < 50) {
        const oldTier = Math.floor(S.level / 5);
        S.levelXp -= getRequiredXp(S.level); S.level++; S.restDays++;
        const newTier = Math.floor(Math.min(S.level, 50) / 5);
        showLevelUp(newTier > oldTier);
    }
    if (S.level >= 50) S.levelXp = 0;
    updateUI(); save(); updateAnalysis();
}
function addCoins(m) { S.coins += m * 3; save() }
function addManualXp() { const v = parseInt(document.getElementById('manualXpInput').value); if (!v || v < 1) return; addXp(v, false); addCoins(v); document.getElementById('manualXpInput').value = ''; showToast('📝 +' + v + ' Manuel XP') }

// Timer (persistent)
function getElapsedSeconds() {
    let s = S.timerPausedElapsed || 0;
    if (S.timerRunning && S.timerStartedAt) s += (Date.now() - S.timerStartedAt) / 1000;
    return Math.floor(s);
}
function updateTimerDisplay() {
    const sec = getElapsedSeconds(), m = Math.floor(sec / 60), s = sec % 60;
    document.getElementById('timerDisplay').innerText = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    const el = document.getElementById('timerProgress');
    let p = S.pomodoroEnabled ? sec / S.pomoTarget : Math.min(sec / 3600, 1);
    el.style.strokeDashoffset = CIRC * (1 - p);
}
function startTimerTick() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        updateTimerDisplay();
        const sec = getElapsedSeconds();
        if (S.pomodoroEnabled && sec >= S.pomoTarget) {
            clearInterval(timerInterval); timerInterval = null; playSound('complete');
            if (!S.isPomodoroBreak) { recordSession(Math.floor(S.pomoTarget / 60)); S.pomodoroCount++; showToast('🍅 Pomodoro tamamlandı!'); S.isPomodoroBreak = true; S.pomoTarget = (S.pomodoroCount % 4 === 0) ? 900 : 300 }
            else { showToast('⚡ Mola bitti!'); S.isPomodoroBreak = false; S.pomoTarget = 1500 }
            S.timerPausedElapsed = 0; S.timerStartedAt = Date.now(); save(); updatePomoInfo(); startTimerTick();
        }
    }, 1000);
}
function startTimer() {
    if (S.timerRunning) return;
    if (!S.sessionStartTime) S.sessionStartTime = Date.now();
    S.timerStartedAt = Date.now(); S.timerRunning = true; save();
    const ml = document.getElementById('timerMode');
    if (S.pomodoroEnabled) { ml.innerText = S.isPomodoroBreak ? 'MOLA' : 'ÇALIŞMA'; ml.className = 'mode-label ' + (S.isPomodoroBreak ? 'mode-break' : 'mode-work') }
    else { ml.innerText = 'ÇALIŞIYOR'; ml.className = 'mode-label mode-work' }
    startTimerTick();
}
function pauseTimer() {
    if (!S.timerRunning) return;
    S.timerPausedElapsed += (Date.now() - S.timerStartedAt) / 1000;
    S.timerStartedAt = null; S.timerRunning = false;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
    save(); document.getElementById('timerMode').innerText = 'DURAKLATILDI';
}
function stopTimer() {
    const sec = getElapsedSeconds();
    if (!S.pomodoroEnabled) { const min = Math.floor(sec / 60); if (min >= 1) recordSession(min) }
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
    S.timerRunning = false; S.timerStartedAt = null; S.timerPausedElapsed = 0;
    S.isPomodoroBreak = false; S.pomoTarget = 1500; S.sessionStartTime = null;
    save(); updateTimerDisplay();
    document.getElementById('timerMode').innerText = 'HAZIR';
    document.getElementById('timerMode').className = 'mode-label mode-work';
    updatePomoInfo();
}
function recordSession(minutes) {
    const end = new Date(), day = today();
    const startStr = S.sessionStartTime ? new Date(S.sessionStartTime).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '--:--';
    if (!S.history[day]) S.history[day] = [];
    S.history[day].push({ start: startStr, end: end.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), min: minutes });
    S.sessionStartTime = Date.now(); S.totalMinutes += minutes;
    addXp(minutes); addCoins(minutes); renderHistory(); renderCalendar(); save();
}
function togglePomodoro() { S.pomodoroEnabled = !S.pomodoroEnabled; document.getElementById('pomoToggle').classList.toggle('active', S.pomodoroEnabled); document.getElementById('pomoInfo').style.display = S.pomodoroEnabled ? 'flex' : 'none'; if (!S.pomodoroEnabled) { S.isPomodoroBreak = false; S.pomoTarget = 1500 } updatePomoInfo(); save() }
function updatePomoInfo() { document.getElementById('pomoCount').innerText = S.pomodoroCount % 4; document.getElementById('pomoModeText').innerHTML = S.isPomodoroBreak ? `☕ Mola: ${(S.pomodoroCount % 4 === 0) ? 15 : 5}dk` : '⏳ Çalışma: 25dk' }

// Rewards
function redeem(t, cost) {
    if (S.coins < cost) { showToast('❌ Yeterli coin yok!'); return }
    S.coins -= cost; playSound('coin');
    const n = { cig: '🚬 Sigara', tea: '🍵 Çay', coffee: '☕ Kahve' };
    document.getElementById('rewardMessage').innerHTML = `<div class="reward-message">🎉 ${n[t] || t} Molası!</div>`;
    updateUI(); save(); setTimeout(() => document.getElementById('rewardMessage').innerHTML = '', 3000);
}
function addCustomReward() {
    const emoji = document.getElementById('rewardEmoji').value.trim() || '🎁';
    const name = document.getElementById('rewardName').value.trim();
    const cost = parseInt(document.getElementById('rewardCost').value);
    if (!name || !cost || cost < 1) return;
    S.customRewards.push({ emoji, name, cost });
    document.getElementById('rewardEmoji').value = ''; document.getElementById('rewardName').value = ''; document.getElementById('rewardCost').value = '';
    renderCustomRewards(); save();
}
function redeemCustom(i) {
    const r = S.customRewards[i]; if (!r) return;
    if (S.coins < r.cost) { showToast('❌ Yeterli coin yok!'); return }
    S.coins -= r.cost; playSound('coin');
    document.getElementById('rewardMessage').innerHTML = `<div class="reward-message">🎉 ${r.emoji} ${r.name}!</div>`;
    updateUI(); save(); setTimeout(() => document.getElementById('rewardMessage').innerHTML = '', 3000);
}
function deleteCustomReward(i) { S.customRewards.splice(i, 1); renderCustomRewards(); save() }
function renderCustomRewards() {
    const el = document.getElementById('customRewardsList');
    el.innerHTML = S.customRewards.map((r, i) => `<div class="reward-item"><span style="font-size:2rem">${r.emoji}</span><div class="reward-info"><div class="reward-name">${r.name}</div><div class="reward-cost">${r.cost} Coin</div></div><button class="btn btn-primary btn-sm" onclick="redeemCustom(${i})">Al</button><button class="btn btn-danger btn-sm btn-icon" onclick="deleteCustomReward(${i})">✕</button></div>`).join('');
}

// Tasks
function addTask() { const t = document.getElementById('taskText').value.trim(), x = parseInt(document.getElementById('taskXp').value), p = document.getElementById('taskPriority').value; if (!t || !x) return; S.tasks.push({ text: t, xp: x, priority: p, done: false }); document.getElementById('taskText').value = ''; document.getElementById('taskXp').value = ''; renderTasks(); save() }
function completeTask(i) { if (S.tasks[i].done) return; S.tasks[i].done = true; addXp(S.tasks[i].xp); playSound('ding'); showToast('✅ +' + S.tasks[i].xp + ' XP'); renderTasks(); save() }
function deleteTask(i) { S.tasks.splice(i, 1); renderTasks(); save() }
function renderTasks() { const d = document.getElementById('taskList'); const po = { high: 0, medium: 1, low: 2 }; const sorted = S.tasks.map((t, i) => ({ ...t, idx: i })).sort((a, b) => { if (a.done !== b.done) return a.done ? 1 : -1; return (po[a.priority] || 1) - (po[b.priority] || 1) }); d.innerHTML = sorted.map(t => `<div class="task-item ${t.done ? 'done' : ''}"><div class="task-check ${t.done ? 'checked' : ''}" onclick="completeTask(${t.idx})">${t.done ? '✓' : ''}</div><span class="task-text">${t.text}</span><span class="task-priority priority-${t.priority || 'medium'}">${t.priority === 'high' ? 'Yüksek' : t.priority === 'low' ? 'Düşük' : 'Orta'}</span><span class="task-xp">+${t.xp}</span><button class="btn btn-danger btn-icon btn-sm" onclick="deleteTask(${t.idx})">✕</button></div>`).join('') }

// Rest Day
function isRestDayActive() { if (!S.restDayActivatedAt) return false; return Date.now() - S.restDayActivatedAt < 864e5 }
function activateRestDay() { if (S.restDays < 1) { showToast('❌ Hak yok!'); return } if (isRestDayActive()) { showToast('⚠️ Zaten aktif!'); return } S.restDays--; S.restDayActivatedAt = Date.now(); S.restDayHistory.push(new Date().toLocaleString('tr-TR')); save(); renderRestDay(); showToast('🛏️ 24 saat streak koruması aktif!') }
function renderRestDay() { const el = document.getElementById('restDayContent'); const active = isRestDayActive(); let h = `<div class="stat-row"><span class="stat-label">Mevcut Hak</span><span class="stat-value" style="color:#a78bfa">${S.restDays}</span></div>`; if (active) h += `<div class="rest-timer" id="restDayCountdown">--:--:--</div><div style="text-align:center;font-size:0.8rem;color:#a78bfa;margin-bottom:12px">🛡️ Streak koruması aktif</div>`; else h += `<div style="text-align:center;margin:16px 0"><button class="btn btn-purple" onclick="activateRestDay()">🛏️ Dinlenme Günü Kullan</button></div>`; if (S.restDayHistory.length > 0) { h += `<div style="margin-top:12px;font-size:0.75rem;color:#64748b;font-weight:600;margin-bottom:8px">Kullanım Geçmişi</div>`; S.restDayHistory.slice(-5).reverse().forEach(d => h += `<div class="rest-history-item">🛏️ ${d}</div>`) } el.innerHTML = h; document.getElementById('restBadgeCount').innerText = S.restDays }
function startRestTimer() { if (restInterval) clearInterval(restInterval); restInterval = setInterval(() => { if (!isRestDayActive()) { clearInterval(restInterval); restInterval = null; S.restDayActivatedAt = null; save(); renderRestDay(); return } const rem = 864e5 - (Date.now() - S.restDayActivatedAt); const h = Math.floor(rem / 36e5), m = Math.floor((rem % 36e5) / 6e4), s = Math.floor((rem % 6e4) / 1e3); const el = document.getElementById('restDayCountdown'); if (el) el.innerText = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') }, 1000) }

// Calendar
function getMinForDay(k) { return (S.history[k] || []).reduce((a, b) => a + b.min, 0) }
function calLevel(m) { if (m === 0) return 0; if (m <= 30) return 1; if (m <= 60) return 2; if (m <= 120) return 3; return 4 }
function renderCalendar() {
    document.getElementById('calTitle').innerText = MONTHS[calMonth] + ' ' + calYear;
    const first = new Date(calYear, calMonth, 1), days = new Date(calYear, calMonth + 1, 0).getDate();
    let dow = (first.getDay() + 6) % 7;
    let h = DAYS.map(d => `<div class="cal-day-label">${d}</div>`).join('');
    for (let i = 0; i < dow; i++)h += `<div class="cal-cell cal-empty"></div>`;
    for (let d = 1; d <= days; d++) {
        const k = calYear + '-' + String(calMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const m = getMinForDay(k), lv = calLevel(m);
        h += `<div class="cal-cell cal-${lv}" onclick="showCalDay('${k}')">${d}</div>`;
    }
    document.getElementById('calGrid').innerHTML = h;
}
function calPrev() { calMonth--; if (calMonth < 0) { calMonth = 11; calYear-- } renderCalendar() }
function calNext() { calMonth++; if (calMonth > 11) { calMonth = 0; calYear++ } renderCalendar() }
function showCalDay(k) {
    const sessions = S.history[k] || []; const total = sessions.reduce((a, b) => a + b.min, 0);
    const p = k.split('-'); const title = parseInt(p[2]) + ' ' + MONTHS[parseInt(p[1]) - 1] + ' ' + p[0];
    document.getElementById('calModalTitle').innerText = '📅 ' + title;
    let body = '<div class="modal-total">' + formatTime(total) + '</div>';
    if (sessions.length === 0) body += '<div style="text-align:center;color:#64748b;padding:12px">Kayıt yok</div>';
    else sessions.forEach(s => body += `<div class="modal-session"><span style="color:#94a3b8">${s.start} — ${s.end}</span><span style="font-weight:700;color:#00f5a0">${s.min} dk</span></div>`);
    document.getElementById('calModalBody').innerHTML = body;
    document.getElementById('calModal').style.display = 'flex';
}
function closeCalModal() { document.getElementById('calModal').style.display = 'none' }

// History
function renderHistory() {
    const sel = document.getElementById('historySelect'), cv = sel.value; sel.innerHTML = '';
    const allDays = Object.keys(S.history).sort().reverse();
    const td = today(); if (!allDays.includes(td)) allDays.unshift(td);
    allDays.forEach(d => { const o = document.createElement('option'); o.value = d; o.text = d; sel.appendChild(o) });
    if (cv && [...sel.options].some(o => o.value === cv)) sel.value = cv;
    else sel.value = td;
    const day = sel.value; const list = S.history[day] || [];
    document.getElementById('historyList').innerHTML = list.length === 0 ? '<div style="text-align:center;color:#475569;padding:20px">Kayıt yok</div>' : list.map(s => `<div class="history-item"><span style="color:#94a3b8">${s.start} — ${s.end}</span><span style="font-weight:700;color:#00f5a0">${s.min} dk</span></div>`).join('');
    updateAnalysis();
}

// Analysis
function updateAnalysis() {
    const ss = S.history[today()] || []; const todayMin = ss.reduce((a, b) => a + b.min, 0);
    const allDays = Object.keys(S.history); const totalSessions = allDays.reduce((a, d) => a + S.history[d].length, 0);
    const avgMin = allDays.length ? Math.round(S.totalMinutes / allDays.length) : 0;
    let bestMin = 0; allDays.forEach(d => { const m = S.history[d].reduce((a, b) => a + b.min, 0); if (m > bestMin) bestMin = m });
    document.getElementById('analysisGrid').innerHTML = `<div class="analysis-item"><div class="analysis-value" style="color:#00f5a0">${formatTime(todayMin)}</div><div class="analysis-label">Bugün</div></div><div class="analysis-item"><div class="analysis-value" style="color:#00d9f5">${ss.length}</div><div class="analysis-label">Bugün Seans</div></div><div class="analysis-item"><div class="analysis-value" style="color:#f59e0b">${formatTime(S.totalMinutes)}</div><div class="analysis-label">Toplam</div></div><div class="analysis-item"><div class="analysis-value" style="color:#a78bfa">${totalSessions}</div><div class="analysis-label">Toplam Seans</div></div><div class="analysis-item"><div class="analysis-value" style="color:#fb7185">${formatTime(avgMin)}</div><div class="analysis-label">Ort./Gün</div></div><div class="analysis-item"><div class="analysis-value" style="color:#34d399">${bestMin > 0 ? formatTime(bestMin) : '-'}</div><div class="analysis-label">En İyi Gün</div></div>`;
}

// Level Up
function showLevelUp(isTierUp) {
    const r = getRank(Math.min(S.level, 50));
    document.getElementById('newLevelDisplay').innerText = Math.min(S.level, 50);
    document.getElementById('lvlUpIcon').innerText = r.icon;
    document.getElementById('lvlUpTier').innerHTML = isTierUp ? `<span style="color:${r.color}">🎖️ ${r.name} rütbesine yükseldin!</span>` : '';
    document.getElementById('levelUpOverlay').style.display = 'flex';
    if (isTierUp) { spawnConfetti(); playSound('tierup') } else playSound('levelup');
    setTimeout(closeLevelUp, 3500);
}
function closeLevelUp() { document.getElementById('levelUpOverlay').style.display = 'none' }

// Daily Reset & Task Summary
function checkDailyReset() {
    const now = today(); if (!S.dailyDate) { S.dailyDate = now; save(); return }
    if (S.dailyDate === now) return;
    const gap = daysBetween(S.dailyDate, now);
    // Archive tasks
    if (S.tasks.length > 0) {
        S.pendingDaySummary = { date: S.dailyDate, tasks: [...S.tasks] };
        S.archivedTasks[S.dailyDate] = [...S.tasks];
    }
    S.tasks = [];
    // Streak
    if (gap === 1) { if (S.streakEarnedToday || isRestDayActive()) S.streak++; else S.streak = 0 }
    else if (gap > 1) S.streak = 0;
    S.streakEarnedToday = false; S.dailyXp = 0; S.pomodoroCount = 0; S.dailyDate = now; save();
}
function showDaySummary() {
    if (!S.pendingDaySummary) return;
    const { date, tasks } = S.pendingDaySummary;
    const done = tasks.filter(t => t.done), notDone = tasks.filter(t => !t.done);
    const totalXp = done.reduce((a, t) => a + t.xp, 0);
    let h = `<div style="text-align:center;font-size:0.85rem;color:#64748b;margin-bottom:12px">📆 ${date}</div>`;
    if (done.length > 0) {
        h += `<div style="font-size:0.8rem;color:#00f5a0;font-weight:700;margin:8px 0">✅ Tamamlanan (${done.length})</div>`;
        done.forEach(t => h += `<div class="summary-task"><span class="icon">✅</span><span style="flex:1">${t.text}</span><span style="color:#00f5a0;font-weight:700">+${t.xp} XP</span></div>`);
    }
    if (notDone.length > 0) {
        h += `<div style="font-size:0.8rem;color:#f87171;font-weight:700;margin:8px 0">❌ Tamamlanmayan (${notDone.length})</div>`;
        notDone.forEach(t => h += `<div class="summary-task"><span class="icon">❌</span><span style="flex:1">${t.text}</span><span style="color:#64748b;font-weight:700">${t.xp} XP</span></div>`);
    }
    h += `<div class="modal-total">Toplam: +${totalXp} XP</div>`;
    document.getElementById('daySummaryBody').innerHTML = h;
    document.getElementById('daySummaryModal').style.display = 'flex';
}
function closeDaySummary() { document.getElementById('daySummaryModal').style.display = 'none'; S.pendingDaySummary = null; save() }

// Motivation Quote
function showMotivationQuote() {
    const d = new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    document.getElementById('motivationQuote').innerText = '💡 "' + QUOTES[doy % QUOTES.length] + '"';
}

// Export/Import
function exportData() { const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'motivation-pro-backup-' + today() + '.json'; a.click(); URL.revokeObjectURL(url); showToast('📤 Yedek indirildi!') }
function importData(e) { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = function (ev) { try { const data = JSON.parse(ev.target.result); if (data.coins && typeof data.coins === 'object') data.coins = (data.coins.s || 0) + (data.coins.c || 0) + (data.coins.k || 0); Object.assign(S, data); save(); fullRender(); showToast('📥 Veriler geri yüklendi!') } catch (err) { showToast('❌ Dosya okunamadı!') } }; reader.readAsText(file); e.target.value = '' }

// UI Update
function updateUI() {
    renderRank();
    const req = getRequiredXp(S.level);
    document.getElementById('levelXpDisplay').innerText = S.levelXp;
    document.getElementById('levelXpMax').innerText = req;
    document.getElementById('dailyXpDisplay').innerText = S.dailyXp;
    document.getElementById('levelBar').style.width = (S.level >= 50 ? 100 : S.levelXp / req * 100) + '%';
    document.getElementById('dailyBar').style.width = Math.min(S.dailyXp / DAILY_GOAL * 100, 100) + '%';
    document.getElementById('coinDisplay').innerText = S.coins;
    document.getElementById('streakCount').innerText = S.streak;
    document.getElementById('restBadgeCount').innerText = S.restDays;
    document.getElementById('streakEarnedMsg').innerHTML = S.streakEarnedToday ? '<div class="streak-earned">✅ Bugünkü streak korundu! (+%20 bonus aktif)</div>' : '';
}
function fullRender() { updateUI(); renderTasks(); renderHistory(); updateAnalysis(); updatePomoInfo(); renderRestDay(); renderCalendar(); renderCustomRewards(); showMotivationQuote() }

// Init
function init() {
    load(); checkDailyReset(); fullRender();
    if (S.pomodoroEnabled) { document.getElementById('pomoToggle').classList.add('active'); document.getElementById('pomoInfo').style.display = 'flex' }
    if (!S.soundEnabled) { document.getElementById('soundToggle').innerText = '🔇'; document.getElementById('soundToggle').classList.remove('active') }
    if (isRestDayActive()) startRestTimer();
    // Resume timer
    if (S.timerRunning && S.timerStartedAt) {
        const sec = getElapsedSeconds();
        if (S.pomodoroEnabled && sec >= S.pomoTarget) {
            if (!S.isPomodoroBreak) { recordSession(Math.floor(S.pomoTarget / 60)); S.pomodoroCount++; showToast('🍅 Pomodoro (arka planda) tamamlandı!') }
            S.timerPausedElapsed = 0; S.timerStartedAt = null; S.timerRunning = false;
            S.isPomodoroBreak = !S.isPomodoroBreak;
            S.pomoTarget = S.isPomodoroBreak ? ((S.pomodoroCount % 4 === 0) ? 900 : 300) : 1500;
            save(); updateTimerDisplay();
        } else {
            updateTimerDisplay(); startTimerTick();
            const ml = document.getElementById('timerMode');
            if (S.pomodoroEnabled) { ml.innerText = S.isPomodoroBreak ? 'MOLA' : 'ÇALIŞMA'; ml.className = 'mode-label ' + (S.isPomodoroBreak ? 'mode-break' : 'mode-work') }
            else { ml.innerText = 'ÇALIŞIYOR'; ml.className = 'mode-label mode-work' }
        }
    } else if (S.timerPausedElapsed > 0) {
        updateTimerDisplay(); document.getElementById('timerMode').innerText = 'DURAKLATILDI';
    }
    // Day summary notification
    if (S.pendingDaySummary) setTimeout(showDaySummary, 500);
    // Keyboard shortcuts
    ['taskText', 'taskXp'].forEach(id => document.getElementById(id).addEventListener('keypress', e => { if (e.key === 'Enter') addTask() }));
    document.getElementById('manualXpInput').addEventListener('keypress', e => { if (e.key === 'Enter') addManualXp() });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
}
init();
