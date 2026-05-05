// --- UI Utilities ---
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) { container = document.createElement('div'); container.id = 'toast-container'; document.body.appendChild(container); }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function togglePassword(inputId, iconId) {
    const input = document.getElementById(inputId), icon = document.getElementById(iconId);
    if (input.type === 'password') { input.type = 'text'; icon.classList.replace('fa-eye', 'fa-eye-slash'); }
    else { input.type = 'password'; icon.classList.replace('fa-eye-slash', 'fa-eye'); }
}

function clearError(inputId) { const g = document.getElementById(inputId)?.closest('.input-group'); if (g) g.classList.remove('error'); }
function showError(inputId, msg) { const g = document.getElementById(inputId)?.closest('.input-group'); if (g) { g.classList.add('error'); g.querySelector('.error-msg').innerText = msg; } }

function initParticles() {
    const c = document.getElementById('particles'); if (!c) return;
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div'); p.className = 'particle';
        const size = Math.random() * 6 + 2;
        p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;animation-duration:${Math.random()*10+8}s;animation-delay:${Math.random()*10}s;`;
        c.appendChild(p);
    }
}

function checkPasswordStrength(val) {
    const bar = document.getElementById('strengthBar'), label = document.getElementById('strengthLabel');
    if (!bar || !label) return;
    let score = 0;
    if (val.length >= 6) score++; if (val.length >= 10) score++;
    if (/[A-Z]/.test(val)) score++; if (/[0-9]/.test(val)) score++; if (/[^A-Za-z0-9]/.test(val)) score++;
    const levels = [{w:'0%',c:'transparent',t:''},{w:'20%',c:'#ef4444',t:'Very Weak'},{w:'40%',c:'#f59e0b',t:'Weak'},{w:'60%',c:'#eab308',t:'Fair'},{w:'80%',c:'#22c55e',t:'Strong'},{w:'100%',c:'#10b981',t:'Very Strong'}];
    const l = levels[Math.min(score, 5)];
    bar.style.width = l.w; bar.style.background = l.c; label.innerText = l.t; label.style.color = l.c;
}

// --- Auth ---
function signup(e) {
    if (e) e.preventDefault();
    const dN = document.getElementById("displayName"), d = dN ? dN.value.trim() : "";
    const u = document.getElementById("newUser").value.trim(), p = document.getElementById("newPass").value;
    const cp = document.getElementById("confirmPass"); let ok = true;
    if (dN && !d) { showError("displayName", "Display Name is required"); ok = false; }
    if (!u) { showError("newUser", "Username is required"); ok = false; }
    if (!p) { showError("newPass", "Password is required"); ok = false; }
    else if (p.length < 6) { showError("newPass", "Min 6 characters"); ok = false; }
    if (cp && cp.value !== p) { showError("confirmPass", "Passwords do not match"); ok = false; }
    if (!ok) return;
    if (d) localStorage.setItem("displayName", d);
    localStorage.setItem("username", u); localStorage.setItem("password", p);
    showToast("Account created!"); setTimeout(() => { window.location = "index.html"; }, 1500);
}

function login(e) {
    if (e) e.preventDefault();
    const u = document.getElementById("username").value.trim(), p = document.getElementById("password").value; let ok = true;
    if (!u) { showError("username", "Username is required"); ok = false; }
    if (!p) { showError("password", "Password is required"); ok = false; }
    if (!ok) return;
    if (u === localStorage.getItem("username") && p === localStorage.getItem("password")) {
        localStorage.setItem("loggedIn", "true");
        const rm = document.getElementById("rememberMe");
        if (rm && rm.checked) localStorage.setItem("rememberMe", "true"); else localStorage.removeItem("rememberMe");
        window.location = "home.html";
    } else { showToast("Invalid username or password", "error"); }
}

function logout() { localStorage.removeItem("loggedIn"); if (!localStorage.getItem("rememberMe")) { localStorage.removeItem("loggedIn"); } window.location = "index.html"; }
function checkAuth() {
    const li = localStorage.getItem("loggedIn"), pg = window.location.pathname.split('/').pop();
    if (li === "true" && (pg === "index.html" || pg === "signup.html" || pg === "")) window.location = "home.html";
    else if (li !== "true" && pg === "home.html") window.location = "index.html";
}

function changePassword() {
    const cur = document.getElementById('currentPassInput').value, nw = document.getElementById('newPassInput').value;
    if (cur !== localStorage.getItem('password')) { showToast("Current password is incorrect", "error"); return; }
    if (nw.length < 6) { showToast("New password must be 6+ chars", "error"); return; }
    localStorage.setItem('password', nw); showToast("Password updated!"); closeSettings();
}

// --- Pomodoro Timer ---
let timerInterval, timeLeft = 25 * 60, isTimerRunning = false, isBreak = false;
function updateTimerDisplay() { const d = document.getElementById('timerDisplay'); if (!d) return; d.textContent = `${Math.floor(timeLeft/60).toString().padStart(2,'0')}:${(timeLeft%60).toString().padStart(2,'0')}`; }
function startTimer() {
    if (isTimerRunning) return; isTimerRunning = true;
    document.getElementById('startBtn').style.display = 'none'; document.getElementById('pauseBtn').style.display = 'inline-flex';
    timerInterval = setInterval(() => {
        timeLeft--; updateTimerDisplay();
        if (timeLeft <= 0) { clearInterval(timerInterval); isTimerRunning = false;
            if (!isBreak) addXP(25, "Pomodoro session completed!");
            showToast(isBreak ? "Break over! Focus time." : "Pomodoro done! Take a break.");
            toggleBreak(!isBreak); document.getElementById('startBtn').style.display = 'inline-flex'; document.getElementById('pauseBtn').style.display = 'none';
        }
    }, 1000);
}
function pauseTimer() { clearInterval(timerInterval); isTimerRunning = false; document.getElementById('startBtn').style.display = 'inline-flex'; document.getElementById('pauseBtn').style.display = 'none'; }
function resetTimer() { clearInterval(timerInterval); isTimerRunning = false; timeLeft = isBreak ? 5*60 : 25*60; updateTimerDisplay(); document.getElementById('startBtn').style.display = 'inline-flex'; document.getElementById('pauseBtn').style.display = 'none'; }
function toggleBreak(f) {
    if (typeof f === 'boolean') isBreak = f; else isBreak = !isBreak;
    clearInterval(timerInterval); isTimerRunning = false; timeLeft = isBreak ? 5*60 : 25*60;
    const b = document.getElementById('breakBtn');
    if (b) { b.innerHTML = isBreak ? '<i class="fas fa-briefcase"></i> Work' : '<i class="fas fa-coffee"></i> Break'; b.style.background = isBreak ? '#f59e0b' : 'var(--primary-color)'; }
    updateTimerDisplay(); document.getElementById('startBtn').style.display = 'inline-flex'; document.getElementById('pauseBtn').style.display = 'none';
}

// --- Notes ---
function initNotes() { const n = document.getElementById('notesArea'); if (!n) return; n.value = localStorage.getItem('quickNotes') || ''; n.addEventListener('input', e => localStorage.setItem('quickNotes', e.target.value)); }

// --- To-Do List ---
let todos = [], currentFilter = 'all';
function loadTodos() {
    const s = localStorage.getItem("todos"); if (s) todos = JSON.parse(s);
    renderTodos();
    const dn = localStorage.getItem("displayName") || localStorage.getItem("username") || "User";
    const w = document.getElementById("welcomeMsg"); if (w) w.innerText = `Welcome back, ${dn} 👋`;
}
function updateProgress() {
    const pc = document.getElementById('progressContainer'), fc = document.getElementById('todoFilters');
    if (!pc) return;
    if (todos.length === 0) { pc.style.display = 'none'; if (fc) fc.style.display = 'none'; return; }
    pc.style.display = 'block'; if (fc) fc.style.display = 'flex';
    const c = todos.filter(t => t.completed).length, pct = Math.round((c / todos.length) * 100) || 0;
    document.getElementById('progressText').innerText = `${pct}% (${c}/${todos.length})`;
    document.getElementById('progressBarFill').style.width = `${pct}%`;
    if (pct === 100 && todos.length > 0) triggerConfetti();
}
function filterTodos(f) { currentFilter = f; document.querySelectorAll('.filter-btn').forEach(b => { b.classList.toggle('active', b.innerText.toLowerCase() === f); }); renderTodos(); }
function getDueInfo(dueDate) {
    if (!dueDate) return '';
    const now = new Date(), due = new Date(dueDate), diff = due - now;
    if (diff < 0) return '<span class="overdue-badge">OVERDUE</span>';
    const hrs = Math.floor(diff / 3600000);
    if (hrs < 24) return `<span class="due-soon">Due in ${hrs}h</span>`;
    return `<span class="due-soon">Due ${due.toLocaleDateString()}</span>`;
}
function renderTodos() {
    const list = document.getElementById('todoList'), es = document.getElementById('emptyState'); if (!list) return;
    list.innerHTML = '';
    let ft = currentFilter === 'all' ? todos : todos.filter(t => (t.priority || 'medium') === currentFilter);
    if (ft.length === 0) { es.style.display = 'block'; es.innerHTML = currentFilter === 'all' ? '<i class="fas fa-clipboard-list"></i><p>No tasks yet!</p>' : `<i class="fas fa-filter"></i><p>No ${currentFilter} tasks.</p>`; }
    else { es.style.display = 'none';
        ft.forEach((todo, i) => {
            const idx = todos.indexOf(todo), li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`; li.style.animationDelay = `${i * 0.05}s`;
            const pr = todo.priority || 'medium', badge = `<span class="priority-badge priority-${pr}">${pr}</span>`;
            const dueInfo = getDueInfo(todo.dueDate);
            li.innerHTML = `<div class="todo-content" onclick="toggleTodo(${idx})"><div class="check-circle">${todo.completed ? '<i class="fas fa-check"></i>' : ''}</div><span>${todo.text} ${badge}${dueInfo}</span></div><button type="button" class="delete-btn" onclick="deleteTodo(${idx})"><i class="fas fa-trash"></i></button>`;
            list.appendChild(li);
        });
    }
    updateProgress();
    checkDueNotifications();
}
function addTodo(e) {
    if (e) e.preventDefault();
    const text = document.getElementById('todoInput').value.trim(), pr = document.getElementById('todoPriority')?.value || 'medium';
    const due = document.getElementById('todoDueDate')?.value || null;
    if (text) { todos.push({ text, completed: false, priority: pr, dueDate: due }); document.getElementById('todoInput').value = ''; if (document.getElementById('todoDueDate')) document.getElementById('todoDueDate').value = ''; saveTodos(); renderTodos(); addXP(10, "Task added!"); }
}
function toggleTodo(i) { todos[i].completed = !todos[i].completed; if (todos[i].completed) addXP(10, "Task completed!"); saveTodos(); renderTodos(); }
function deleteTodo(i) { todos.splice(i, 1); saveTodos(); renderTodos(); showToast("Task deleted", "error"); }
function saveTodos() { localStorage.setItem("todos", JSON.stringify(todos)); }
function checkDueNotifications() {
    if (!("Notification" in window)) return;
    todos.forEach(t => { if (!t.completed && t.dueDate) { const diff = new Date(t.dueDate) - new Date(); if (diff > 0 && diff < 300000 && !t.notified) { if (Notification.permission === "granted") new Notification("Task Due Soon!", { body: t.text }); t.notified = true; saveTodos(); } } });
}

// --- Quotes ---
const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
    { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" }
];
function initQuote() { const q = quotes[Math.floor(Math.random() * quotes.length)]; const qt = document.getElementById('quoteText'), qa = document.getElementById('quoteAuthor'); if (qt) { qt.innerText = `"${q.text}"`; qa.innerText = `- ${q.author}`; } }

// --- Theme & Settings ---
function setTheme(p, h) { document.documentElement.style.setProperty('--primary-color', p); document.documentElement.style.setProperty('--primary-hover', h); localStorage.setItem('themePrimary', p); localStorage.setItem('themeHover', h); showToast("Theme updated!"); }
function initTheme() { const p = localStorage.getItem('themePrimary'), h = localStorage.getItem('themeHover'); if (p && h) { document.documentElement.style.setProperty('--primary-color', p); document.documentElement.style.setProperty('--primary-hover', h); } }
function openSettings() { const m = document.getElementById('settingsModal'); if (m) { m.style.display = 'flex'; document.getElementById('editDisplayName').value = localStorage.getItem('displayName') || ''; document.getElementById('editUsername').value = localStorage.getItem('username') || ''; } }
function closeSettings() { const m = document.getElementById('settingsModal'); if (m) m.style.display = 'none'; }
function saveProfile() { const d = document.getElementById('editDisplayName').value.trim(), u = document.getElementById('editUsername').value.trim(); if (d) localStorage.setItem('displayName', d); if (u) localStorage.setItem('username', u); showToast("Profile updated!"); closeSettings(); loadTodos(); }

// --- Live Clock ---
function startLiveClock() { const c = document.getElementById('liveClock'); if (!c) return; setInterval(() => { const n = new Date(); c.innerText = `${n.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} • ${n.toLocaleTimeString()}`; }, 1000); }

// --- Confetti ---
function triggerConfetti() {
    if (document.querySelector('.confetti-container')) return;
    const c = document.createElement('div'); c.className = 'confetti-container';
    const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    for (let i = 0; i < 50; i++) { const p = document.createElement('div'); p.className = 'confetti-piece'; p.style.cssText = `left:${Math.random()*100}%;background:${colors[Math.floor(Math.random()*colors.length)]};animation-delay:${Math.random()*1}s;animation-duration:${2+Math.random()*2}s;border-radius:${Math.random()>0.5?'50%':'0'};`; c.appendChild(p); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 4000);
}

// --- Focus Mode & Ambient Sounds ---
let focusMode = false, audioCtx = null, noiseNode = null, gainNode = null, currentSound = 'none';
function toggleFocusMode() {
    focusMode = !focusMode; const dc = document.querySelector('.home-container'), fb = document.getElementById('focusBtn'), sc = document.getElementById('soundControls');
    dc.classList.toggle('focus-mode', focusMode); fb.classList.toggle('active', focusMode);
    if (sc) sc.classList.toggle('visible', focusMode);
    if (!focusMode) playSound('none');
    showToast(focusMode ? "Focus Mode ON" : "Focus Mode OFF");
}
function playSound(type) {
    currentSound = type; document.querySelectorAll('.sound-btn').forEach(b => b.classList.toggle('active', b.textContent.toLowerCase().includes(type)));
    if (noiseNode) { noiseNode.stop(); noiseNode = null; }
    if (type === 'none' || !focusMode) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain(); gainNode.gain.value = 0.3; gainNode.connect(audioCtx.destination);
    const bufferSize = audioCtx.sampleRate * 2, buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        if (type === 'rain') data[i] = (Math.random() * 2 - 1) * 0.5;
        else if (type === 'cafe') data[i] = (Math.random() * 2 - 1) * 0.3 * (1 + 0.3 * Math.sin(i / 1000));
        else data[i] = (Math.random() * 2 - 1) * 0.2 * (1 + 0.5 * Math.sin(i / 5000));
    }
    noiseNode = audioCtx.createBufferSource(); noiseNode.buffer = buffer; noiseNode.loop = true; noiseNode.connect(gainNode); noiseNode.start();
}
function setVolume(v) { if (gainNode) gainNode.gain.value = v / 100; }

// --- Habit Tracker ---
let habits = [];
function loadHabits() { const s = localStorage.getItem('habits'); if (s) habits = JSON.parse(s); renderHabits(); }
function saveHabits() { localStorage.setItem('habits', JSON.stringify(habits)); }
function getWeekDates() {
    const today = new Date(), day = today.getDay(), diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(diff + i); return d.toISOString().split('T')[0]; });
}
function addHabit(e) {
    if (e) e.preventDefault(); const input = document.getElementById('habitInput'), name = input.value.trim();
    if (name) { habits.push({ name, completedDays: {} }); input.value = ''; saveHabits(); renderHabits(); showToast("Habit added!"); }
}
function toggleHabitDay(hIdx, date) {
    const h = habits[hIdx]; if (h.completedDays[date]) { delete h.completedDays[date]; } else { h.completedDays[date] = true; addXP(5, "Habit streak!"); }
    saveHabits(); renderHabits();
}
function deleteHabit(i) { habits.splice(i, 1); saveHabits(); renderHabits(); showToast("Habit removed", "error"); }
function getStreak(habit) {
    let streak = 0; const today = new Date();
    for (let i = 0; i < 30; i++) { const d = new Date(today); d.setDate(d.getDate() - i); if (habit.completedDays[d.toISOString().split('T')[0]]) streak++; else break; }
    return streak;
}
function renderHabits() {
    const grid = document.getElementById('habitGrid'); if (!grid) return;
    grid.innerHTML = ''; const week = getWeekDates();
    habits.forEach((h, hIdx) => {
        const row = document.createElement('div'); row.className = 'habit-row';
        let days = ''; week.forEach(date => { const done = h.completedDays[date]; days += `<div class="habit-day ${done ? 'done' : ''}" onclick="toggleHabitDay(${hIdx},'${date}')">${done ? '✓' : ''}</div>`; });
        row.innerHTML = `<span class="habit-name" title="${h.name}">${h.name}</span><div class="habit-days">${days}</div><span class="habit-streak">🔥${getStreak(h)}</span><button class="habit-delete" onclick="deleteHabit(${hIdx})"><i class="fas fa-times"></i></button>`;
        grid.appendChild(row);
    });
}

// --- Gamification ---
function getGameData() { return JSON.parse(localStorage.getItem('gameData') || '{"xp":0,"achievements":[]}'); }
function saveGameData(d) { localStorage.setItem('gameData', JSON.stringify(d)); }
function getLevel(xp) { const levels = [0, 100, 250, 500, 1000, 2000, 4000]; let lvl = 1; for (let i = 1; i < levels.length; i++) { if (xp >= levels[i]) lvl = i + 1; } const next = levels[lvl] || levels[levels.length - 1] * 2; const prev = levels[lvl - 1] || 0; return { level: lvl, next, prev }; }
function addXP(amount, reason) {
    const d = getGameData(); d.xp += amount; saveGameData(d); updateXPDisplay();
    if (reason) showToast(`+${amount} XP — ${reason}`);
}
function updateXPDisplay() {
    const d = getGameData(), l = getLevel(d.xp);
    const badge = document.getElementById('levelBadge'), fill = document.getElementById('xpBarFill'), text = document.getElementById('xpText');
    if (!badge) return;
    badge.innerText = `Lvl ${l.level}`; text.innerText = `${d.xp} XP`;
    const pct = Math.min(((d.xp - l.prev) / (l.next - l.prev)) * 100, 100);
    fill.style.width = `${pct}%`;
}

// --- Data Export / Import ---
function exportData() {
    const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); data[k] = localStorage.getItem(k); }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dashboard-backup.json'; a.click();
    showToast("Data exported!");
}
function importData(e) {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) { try { const data = JSON.parse(ev.target.result); Object.keys(data).forEach(k => localStorage.setItem(k, data[k])); showToast("Data imported! Reloading..."); setTimeout(() => location.reload(), 1000); } catch { showToast("Invalid file", "error"); } };
    reader.readAsText(file);
}
function clearAllData() { if (confirm("This will delete ALL your data. Are you sure?")) { localStorage.clear(); showToast("All data cleared! Reloading..."); setTimeout(() => location.reload(), 1000); } }

// --- View Switching ---
function switchView(viewId, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`view-${viewId}`).classList.add('active');
    if (btn) btn.classList.add('active');
    if(viewId === 'analytics') renderAnalytics();
}

// --- 3D Tilt Effect ---
function initTiltEffect() {
    document.querySelectorAll('.tilt-widget').forEach(widget => {
        widget.addEventListener('mousemove', e => {
            const rect = widget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            widget.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        widget.addEventListener('mouseleave', () => {
            widget.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
    });
}

// --- Expense Tracker ---
let expenses = [];
function loadExpenses() {
    const s = localStorage.getItem('expenses');
    if (s) expenses = JSON.parse(s);
    renderExpenses();
}
function saveExpenses() { localStorage.setItem('expenses', JSON.stringify(expenses)); }
function addExpense(e) {
    if(e) e.preventDefault();
    const amt = parseFloat(document.getElementById('expAmount').value);
    const desc = document.getElementById('expDesc').value.trim();
    const cat = document.getElementById('expCategory').value;
    if(amt && desc) {
        expenses.unshift({ id: Date.now(), amount: amt, description: desc, category: cat, date: new Date().toISOString() });
        document.getElementById('expAmount').value = '';
        document.getElementById('expDesc').value = '';
        saveExpenses(); renderExpenses(); showToast("Expense added!"); addXP(5, "Tracked expense");
    }
}
function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    saveExpenses(); renderExpenses(); showToast("Expense deleted", "error");
}
function renderExpenses() {
    const list = document.getElementById('expenseList');
    if(!list) return;
    list.innerHTML = '';
    let total = 0;
    const catTotals = { Food: 0, Transport: 0, Entertainment: 0, Bills: 0, Other: 0 };
    
    expenses.forEach(exp => {
        total += exp.amount;
        if(catTotals[exp.category] !== undefined) catTotals[exp.category] += exp.amount;
        const li = document.createElement('li');
        li.className = 'expense-item';
        li.innerHTML = `
            <div class="exp-info">
                <span class="exp-desc">${exp.description}</span>
                <span class="exp-cat">${exp.category} • ${new Date(exp.date).toLocaleDateString()}</span>
            </div>
            <div style="display:flex;align-items:center;gap:15px;">
                <span class="exp-amt">$${exp.amount.toFixed(2)}</span>
                <button class="delete-btn" onclick="deleteExpense(${exp.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        list.appendChild(li);
    });
    
    document.getElementById('totalExpenseAmount').innerText = `$${total.toFixed(2)}`;
    renderExpenseChart(catTotals, total);
}
function renderExpenseChart(catTotals, total) {
    const chart = document.getElementById('expenseChart');
    if(!chart) return;
    chart.innerHTML = '';
    if(total === 0) return;
    
    const colors = { Food: '#f59e0b', Transport: '#3b82f6', Entertainment: '#8b5cf6', Bills: '#ef4444', Other: '#10b981' };
    
    Object.keys(catTotals).forEach(cat => {
        const pct = (catTotals[cat] / total) * 100;
        const container = document.createElement('div');
        container.className = 'chart-bar-container';
        container.innerHTML = `
            <div class="chart-bar" style="height: ${pct}%; background: ${colors[cat]};" title="${cat}: $${catTotals[cat].toFixed(2)}"></div>
            <div class="chart-label">${cat.substring(0,3)}</div>
        `;
        chart.appendChild(container);
    });
}

// --- Analytics Heatmap ---
function renderAnalytics() {
    const statTasks = document.getElementById('statTasks');
    const statPomo = document.getElementById('statPomo');
    const statStreak = document.getElementById('statStreak');
    const grid = document.getElementById('heatmapGrid');
    if(!statTasks || !grid) return;
    
    const d = getGameData();
    const completedTasksCount = todos.filter(t => t.completed).length;
    statTasks.innerText = completedTasksCount;
    statPomo.innerText = Math.floor(d.xp / 25); // Rough estimate for now
    
    let maxStreak = 0;
    habits.forEach(h => { const s = getStreak(h); if(s > maxStreak) maxStreak = s; });
    statStreak.innerText = maxStreak;
    
    // Generate dummy/real heatmap data for the past 28 days
    grid.innerHTML = '';
    const today = new Date();
    for(let i = 27; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        
        // Count activity for this day (habits done + random factor for demo)
        let activityLvl = 0;
        habits.forEach(h => { if(h.completedDays[dateStr]) activityLvl++; });
        if(i === 0 && completedTasksCount > 0) activityLvl += 2; // Add today's tasks
        
        // Cap level at 4
        activityLvl = Math.min(activityLvl, 4);
        
        const cell = document.createElement('div');
        cell.className = `heatmap-day lvl-${activityLvl}`;
        cell.title = `${d.toLocaleDateString()}: Activity level ${activityLvl}`;
        grid.appendChild(cell);
    }
}

// --- Dark / Light Mode ---
function toggleThemeMode() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('themeMode', newTheme);
    const icon = document.getElementById('themeIcon');
    const label = document.getElementById('themeLabel');
    if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    if (label) label.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}
function initThemeMode() {
    const saved = localStorage.getItem('themeMode') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    const icon = document.getElementById('themeIcon');
    const label = document.getElementById('themeLabel');
    if (icon) icon.className = saved === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    if (label) label.textContent = saved === 'light' ? 'Light Mode' : 'Dark Mode';
}

// --- Task Search ---
function searchTasks(query) {
    const items = document.querySelectorAll('.todo-item');
    const q = query.toLowerCase().trim();
    items.forEach(item => {
        const text = item.querySelector('span')?.textContent.toLowerCase() || '';
        item.style.display = (!q || text.includes(q)) ? '' : 'none';
    });
}

// --- Daily Goal ---
function loadGoal() {
    const goal = localStorage.getItem('dailyGoal');
    if (goal) {
        document.getElementById('goalText').textContent = goal;
        updateGoalProgress();
    }
}
function editGoal() {
    const form = document.getElementById('goalEditForm');
    const isVisible = form.style.display !== 'none';
    form.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) document.getElementById('goalInput').value = localStorage.getItem('dailyGoal') || '';
}
function saveGoal() {
    const val = document.getElementById('goalInput').value.trim();
    if (!val) return;
    localStorage.setItem('dailyGoal', val);
    document.getElementById('goalText').textContent = val;
    document.getElementById('goalEditForm').style.display = 'none';
    updateGoalProgress();
    showToast('Goal saved! 🎯');
}
function updateGoalProgress() {
    const goal = localStorage.getItem('dailyGoal');
    if (!goal) return;
    const row = document.getElementById('goalProgressRow');
    const fill = document.getElementById('goalBarFill');
    const pct = document.getElementById('goalPct');
    if (!row) return;
    const total = todos.length, done = todos.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    row.style.display = total > 0 ? 'flex' : 'none';
    fill.style.width = `${percent}%`;
    pct.textContent = `${percent}%`;
}

// --- Water Intake Tracker ---
function loadWater() {
    const today = new Date().toISOString().split('T')[0];
    const data = JSON.parse(localStorage.getItem('waterData') || '{}');
    if (data.date !== today) { data.date = today; data.count = 0; saveWaterData(data); }
    renderWater(data.count);
}
function getWaterData() {
    const today = new Date().toISOString().split('T')[0];
    const data = JSON.parse(localStorage.getItem('waterData') || '{}');
    return data.date === today ? data : { date: today, count: 0 };
}
function saveWaterData(data) { localStorage.setItem('waterData', JSON.stringify(data)); }
function addWater() {
    const data = getWaterData();
    if (data.count >= 8) { showToast('🎉 Daily goal reached!'); return; }
    data.count++;
    saveWaterData(data);
    renderWater(data.count);
    if (data.count === 8) { showToast('🎉 You drank 8 glasses today!'); addXP(20, 'Hydration goal reached!'); }
    else showToast(`💧 Glass ${data.count}/8 added!`);
}
function resetWater() {
    const data = getWaterData();
    data.count = 0;
    saveWaterData(data);
    renderWater(0);
    showToast('Water tracker reset', 'error');
}
function renderWater(count) {
    const container = document.getElementById('waterGlasses');
    const miniCount = document.getElementById('waterMiniCount');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        const glass = document.createElement('div');
        glass.className = `water-glass${i < count ? ' filled' : ''}`;
        glass.title = `Glass ${i + 1}`;
        glass.onclick = () => { if (i < count) return; addWater(); };
        container.appendChild(glass);
    }
    if (miniCount) miniCount.textContent = count;
}

// --- Countdown Timer ---
let countdownInterval = null;
function startCountdown(e) {
    if (e) e.preventDefault();
    const label = document.getElementById('countdownLabel').value.trim() || 'Event';
    const target = document.getElementById('countdownTarget').value;
    if (!target) { showToast('Please set a target date/time', 'error'); return; }
    const targetDate = new Date(target);
    localStorage.setItem('countdown', JSON.stringify({ label, target }));
    if (countdownInterval) clearInterval(countdownInterval);
    runCountdown(targetDate, label);
    showToast(`⏰ Countdown started for "${label}"!`);
}
function runCountdown(targetDate, label) {
    const display = document.getElementById('countdownDisplay');
    const labelEl = document.getElementById('countdownLabel');
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
        const now = new Date();
        const diff = targetDate - now;
        if (diff <= 0) {
            clearInterval(countdownInterval);
            if (display) { display.textContent = '00:00:00'; display.style.color = '#ef4444'; }
            showToast(`⏰ "${label}" countdown finished!`);
            return;
        }
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        if (display) display.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        if (labelEl) labelEl.placeholder = label;
    }, 1000);
}
function initCountdown() {
    const saved = localStorage.getItem('countdown');
    if (!saved) return;
    const { label, target } = JSON.parse(saved);
    const targetDate = new Date(target);
    if (targetDate > new Date()) runCountdown(targetDate, label);
}

// --- Sticky Notes Board ---
const stickyColors = ['#fef08a','#86efac','#93c5fd','#f9a8d4','#fdba74','#c4b5fd'];
let stickyNotes = [];
function loadStickyNotes() {
    const s = localStorage.getItem('stickyNotes');
    if (s) stickyNotes = JSON.parse(s);
    renderStickyNotes();
}
function saveStickyNotes() { localStorage.setItem('stickyNotes', JSON.stringify(stickyNotes)); }
function addStickyNote() {
    const color = stickyColors[Math.floor(Math.random() * stickyColors.length)];
    stickyNotes.unshift({ id: Date.now(), text: '', color, created: new Date().toLocaleString() });
    saveStickyNotes();
    renderStickyNotes();
    addXP(2, 'Note created!');
}
function deleteStickyNote(id) {
    stickyNotes = stickyNotes.filter(n => n.id !== id);
    saveStickyNotes();
    renderStickyNotes();
}
function updateStickyNote(id, text) {
    const note = stickyNotes.find(n => n.id === id);
    if (note) { note.text = text; saveStickyNotes(); }
}
function renderStickyNotes() {
    const board = document.getElementById('stickyBoard');
    if (!board) return;
    board.innerHTML = '';
    if (stickyNotes.length === 0) {
        board.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px;"><i class="fas fa-sticky-note" style="font-size:40px;margin-bottom:10px;display:block;"></i>No notes yet. Click "+ New Note" to add one!</div>';
        return;
    }
    stickyNotes.forEach(note => {
        const div = document.createElement('div');
        div.className = 'sticky-note';
        div.style.background = note.color;
        div.innerHTML = `
            <div class="sticky-note-header">
                <button class="sticky-note-delete" onclick="deleteStickyNote(${note.id})" title="Delete"><i class="fas fa-times"></i></button>
            </div>
            <textarea placeholder="Write your note..." oninput="updateStickyNote(${note.id}, this.value)">${note.text}</textarea>
            <div class="sticky-note-timestamp">${note.created}</div>
        `;
        board.appendChild(div);
    });
}

// --- Share Progress ---
function shareProgress() {
    const modal = document.getElementById('shareModal');
    const statsEl = document.getElementById('shareStats');
    if (!modal || !statsEl) return;
    const d = getGameData();
    const completedTasks = todos.filter(t => t.completed).length;
    let maxStreak = 0;
    habits.forEach(h => { const s = getStreak(h); if (s > maxStreak) maxStreak = s; });
    const water = getWaterData().count;
    statsEl.innerHTML = `
        <div class="share-stat-item"><div class="share-stat-value">${completedTasks}</div><div class="share-stat-label">Tasks Done</div></div>
        <div class="share-stat-item"><div class="share-stat-value">Lvl ${getLevel(d.xp).level}</div><div class="share-stat-label">Level</div></div>
        <div class="share-stat-item"><div class="share-stat-value">${maxStreak}🔥</div><div class="share-stat-label">Habit Streak</div></div>
        <div class="share-stat-item"><div class="share-stat-value">${water}💧</div><div class="share-stat-label">Water Today</div></div>
    `;
    modal.style.display = 'flex';
}
function copyShareCard() {
    const d = getGameData();
    const completedTasks = todos.filter(t => t.completed).length;
    let maxStreak = 0;
    habits.forEach(h => { const s = getStreak(h); if (s > maxStreak) maxStreak = s; });
    const water = getWaterData().count;
    const text = `⚡ TaskerX Progress Report\n✅ Tasks Done: ${completedTasks}\n🏆 Level: ${getLevel(d.xp).level} (${d.xp} XP)\n🔥 Habit Streak: ${maxStreak} days\n💧 Water: ${water}/8 glasses\n🚀 Keep pushing!`;
    navigator.clipboard.writeText(text).then(() => showToast('Progress copied to clipboard!')).catch(() => showToast('Copy failed', 'error'));
}

// --- Request Notification Permission ---
function requestNotifications() { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); }

// --- Initialize ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); initThemeMode(); initParticles(); checkAuth();
    document.querySelectorAll('input').forEach(input => input.addEventListener('input', e => clearError(e.target.id)));
    if (document.getElementById('todoList')) {
        loadTodos(); updateTimerDisplay(); initNotes(); initQuote(); startLiveClock();
        loadHabits(); loadExpenses(); updateXPDisplay(); requestNotifications();
        loadWater(); loadGoal(); initCountdown(); loadStickyNotes();
        initTiltEffect();
        updateGoalProgress();
    }
    // Update statXP in analytics on load
    const statXPEl = document.getElementById('statXP');
    if (statXPEl) { const d = getGameData(); statXPEl.innerText = d.xp; }
});

// --- PWA Service Worker Registration ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW registered', reg))
            .catch(err => console.error('SW failed', err));
    });
}