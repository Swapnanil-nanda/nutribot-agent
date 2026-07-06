"use strict";

const QUICK_REPLIES = [
    "Give me a 1500-calorie vegetarian meal plan",
    "Best Indian foods for weight loss",
    "High-protein breakfast ideas",
    "Healthy Indian snacks under 150 kcal",
    "How much water should I drink daily?"
];

let chatContext = {};
let familyMemberCount = 0;
let chartsInit = false;
let isSending = false;

function toast(msg, type = 'success') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast-item ${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const icon = document.querySelector('.dark-mode-toggle i');
    const isDark = document.body.classList.contains('dark-mode');
    icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    localStorage.setItem('darkMode', isDark ? 'enabled' : 'disabled');
}

(function () {
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        const icon = document.querySelector('.dark-mode-toggle i');
        if (icon) icon.className = 'bi bi-sun-fill';
    }
})();

function renderQuickReplies() {
    const el = document.getElementById('quickReplies');
    if (!el) return;
    el.innerHTML = QUICK_REPLIES
        .map(r => `<span class="quick-reply-chip" onclick="sendQuick('${r.replace(/'/g, "\\'")}')">${r}</span>`)
        .join('');
}

function sendQuick(text) {
    document.getElementById('chatInput').value = text;
    sendMessage();
}

function formatTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function addMessage(content, type, withTime = true) {
    const messagesDiv = document.getElementById('chatMessages');
    const id = 'msg-' + Date.now() + Math.random().toString(36).slice(2);
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.id = id;
    div.innerHTML = `
        <div class="message-content">${content}</div>
        ${withTime ? `<div class="message-time">${formatTime()}</div>` : ''}
    `;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return id;
}

function addTypingIndicator() {
    return addMessage(
        '<div class="typing-indicator"><span></span><span></span><span></span></div>',
        'bot',
        false
    );
}

async function sendMessage() {
    if (isSending) return;
    const input = document.getElementById('chatInput');
    const btn = document.getElementById('sendBtn');
    const message = input.value.trim();
    if (!message) return;

    isSending = true;
    btn.disabled = true;
    addMessage(escapeHtml(message), 'user');
    input.value = '';

    const typingId = addTypingIndicator();

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, context: chatContext })
        });
        const data = await res.json();
        document.getElementById(typingId)?.remove();

        if (data.error) {
            addMessage(`⚠️ ${escapeHtml(data.error)}`, 'bot');
            toast(data.error, 'error');
        } else {
            addMessage(nl2br(escapeHtml(data.response || '')), 'bot');
        }
    } catch (err) {
        document.getElementById(typingId)?.remove();
        addMessage('Sorry, I encountered a network error. Please check your connection and try again.', 'bot');
        toast('Network error', 'error');
        console.error('Chat error:', err);
    } finally {
        isSending = false;
        btn.disabled = false;
        input.focus();
    }
}

async function submitMealPlan(e) {
    e.preventDefault();
    const resultDiv = document.getElementById('mealPlanResult');
    resultDiv.innerHTML = '<div class="spinner"></div>';

    const formData = {
        age:       document.getElementById('mealAge').value,
        weight:    document.getElementById('mealWeight').value,
        height:    document.getElementById('mealHeight').value,
        activity:  document.getElementById('mealActivity').value,
        diet_type: document.getElementById('mealDietType').value,
        goal:      document.getElementById('mealGoal').value,
        meals:     document.getElementById('mealCount').value
    };

    try {
        const res  = await fetch('/api/meal-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const data = await res.json();

        if (data.error) {
            resultDiv.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error)}</div>`;
            toast(data.error, 'error');
        } else {
            resultDiv.innerHTML = `
                <div class="result-box success">
                    <h6><i class="bi bi-check-circle-fill text-success"></i> Your Personalised Meal Plan</h6>
                    <hr>
                    ${nl2br(escapeHtml(data.meal_plan || ''))}
                </div>`;
            toast('Meal plan generated!');
        }
    } catch (err) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Network error. Please try again.</div>';
        toast('Network error', 'error');
        console.error('Meal plan error:', err);
    }
}

async function submitBMI(e) {
    e.preventDefault();
    const resultDiv = document.getElementById('bmiResult');
    resultDiv.innerHTML = '<div class="spinner"></div>';

    const formData = {
        age:    document.getElementById('bmiAge').value,
        gender: document.getElementById('bmiGender').value,
        weight: document.getElementById('bmiWeight').value,
        height: document.getElementById('bmiHeight').value
    };

    try {
        const res  = await fetch('/api/bmi-analysis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const data = await res.json();

        if (data.error) {
            resultDiv.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error)}</div>`;
            toast(data.error, 'error');
            return;
        }

        const colours = {
            'Underweight': '#2196F3',
            'Normal weight': '#4CAF50',
            'Overweight': '#FF9800',
            'Obese': '#f44336'
        };
        const colour = colours[data.category] || '#4CAF50';
        const pct = Math.min(100, Math.max(0, ((data.bmi - 15) / 20) * 100));

        resultDiv.innerHTML = `
            <div class="bmi-result">
                <div class="bmi-value" style="color:${colour};">${data.bmi}</div>
                <span class="bmi-badge" style="background:${colour}20; color:${colour};">${data.category}</span>
                <div class="bmi-scale">
                    <div class="bmi-marker" style="left:${pct}%;"></div>
                </div>
                <small class="text-muted d-block mb-3">Scale: Underweight — Normal — Overweight — Obese</small>
                <div class="result-box info">${nl2br(escapeHtml(data.analysis || ''))}</div>
            </div>`;
        toast('BMI analysis ready!');
    } catch (err) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Network error. Please try again.</div>';
        toast('Network error', 'error');
        console.error('BMI error:', err);
    }
}

function addFamilyMember() {
    familyMemberCount++;
    const id = familyMemberCount;
    const membersDiv = document.getElementById('familyMembers');
    const card = document.createElement('div');
    card.className = 'family-member-card';
    card.id = `member-${id}`;
    card.innerHTML = `
        <div class="row align-items-center g-2">
            <div class="col-md-3">
                <input type="text" class="form-control" placeholder="Name" id="fname-${id}">
            </div>
            <div class="col-md-2">
                <input type="number" class="form-control" placeholder="Age" id="fage-${id}" min="1" max="120">
            </div>
            <div class="col-md-3">
                <select class="form-select" id="frelation-${id}">
                    <option value="Self">Self</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            <div class="col-md-3">
                <select class="form-select" id="fdiet-${id}">
                    <option value="Balanced">Balanced</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="High Protein">High Protein</option>
                </select>
            </div>
            <div class="col-md-1 d-flex justify-content-end">
                <button class="remove-member-btn" onclick="removeFamilyMember(${id})" aria-label="Remove">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>
        </div>`;
    membersDiv.appendChild(card);
    toggleGenerateBtn();
}

function removeFamilyMember(id) {
    document.getElementById(`member-${id}`)?.remove();
    toggleGenerateBtn();
}

function toggleGenerateBtn() {
    const btn = document.getElementById('generateFamilyBtn');
    const count = document.querySelectorAll('.family-member-card').length;
    btn.style.display = count > 0 ? 'inline-block' : 'none';
}

async function generateFamilyPlan() {
    const members = [];
    document.querySelectorAll('.family-member-card').forEach(card => {
        const id = card.id.split('-')[1];
        members.push({
            name:     document.getElementById(`fname-${id}`)?.value || 'Member',
            age:      document.getElementById(`fage-${id}`)?.value,
            relation: document.getElementById(`frelation-${id}`)?.value,
            diet:     document.getElementById(`fdiet-${id}`)?.value
        });
    });

    const resultDiv = document.getElementById('familyPlanResult');
    resultDiv.innerHTML = '<div class="spinner"></div>';

    try {
        const res  = await fetch('/api/family-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ members })
        });
        const data = await res.json();

        if (data.error) {
            resultDiv.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error)}</div>`;
            toast(data.error, 'error');
        } else {
            resultDiv.innerHTML = `
                <div class="result-box success">
                    <h6><i class="bi bi-people-fill text-success"></i> Family Nutrition Plan (${data.member_count} members)</h6>
                    <hr>
                    ${nl2br(escapeHtml(data.family_plan || ''))}
                </div>`;
            toast('Family plan ready!');
        }
    } catch (err) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Network error. Please try again.</div>';
        toast('Network error', 'error');
        console.error('Family plan error:', err);
    }
}

async function analyzeNutrition() {
    const foods = document.getElementById('foodItems').value.trim();
    const resultDiv = document.getElementById('nutritionAnalysis');

    if (!foods) {
        resultDiv.innerHTML = '<div class="alert alert-warning">Please enter food items to analyse.</div>';
        return;
    }

    resultDiv.innerHTML = '<div class="spinner"></div>';

    try {
        const res  = await fetch('/api/nutrition-analysis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ foods })
        });
        const data = await res.json();

        if (data.error) {
            resultDiv.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error)}</div>`;
            toast(data.error, 'error');
        } else {
            resultDiv.innerHTML = `
                <div class="result-box info">
                    <h6><i class="bi bi-clipboard-data text-info"></i> Nutritional Analysis</h6>
                    <hr>
                    ${nl2br(escapeHtml(data.analysis || ''))}
                </div>`;
            toast('Analysis complete!');
        }
    } catch (err) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Network error. Please try again.</div>';
        toast('Network error', 'error');
        console.error('Analysis error:', err);
    }
}

function initCharts() {
    if (chartsInit) return;
    chartsInit = true;

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#e2e8f0' : '#1f2937';

    const nutritionCtx = document.getElementById('nutritionChart');
    if (nutritionCtx) {
        new Chart(nutritionCtx, {
            type: 'doughnut',
            data: {
                labels: ['Protein', 'Carbohydrates', 'Fats', 'Fiber'],
                datasets: [{
                    data: [25, 45, 20, 10],
                    backgroundColor: ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0'],
                    borderWidth: 2,
                    borderColor: isDark ? '#1a1d27' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom', labels: { color: textColor, padding: 16, font: { family: 'Poppins' } } },
                    tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } }
                }
            }
        });
    }

    const progressCtx = document.getElementById('progressChart');
    if (progressCtx) {
        new Chart(progressCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Calories',
                    data: [1820, 2010, 1890, 2100, 1850, 1980, 1950],
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76,175,80,.12)',
                    tension: 0.45,
                    fill: true,
                    pointBackgroundColor: '#4CAF50',
                    pointRadius: 5
                }, {
                    label: 'Goal',
                    data: Array(7).fill(2000),
                    borderColor: '#2196F3',
                    borderDash: [6, 4],
                    pointRadius: 0,
                    tension: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { labels: { color: textColor, font: { family: 'Poppins' } } } },
                scales: {
                    x: { ticks: { color: textColor }, grid: { color: isDark ? '#2d3143' : '#e5e7eb' } },
                    y: { ticks: { color: textColor }, grid: { color: isDark ? '#2d3143' : '#e5e7eb' } }
                }
            }
        });
    }
}

function escapeHtml(str) {
    const map = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
    return String(str).replace(/[&<>"']/g, c => map[c]);
}

function nl2br(str) {
    return str.replace(/\n/g, '<br>');
}

function setActiveNav() {
    document.querySelectorAll('[data-bs-toggle="pill"]').forEach(btn => {
        btn.addEventListener('shown.bs.tab', () => {
            document.querySelectorAll('.navbar .nav-link[href]').forEach(link => {
                const target = link.getAttribute('href')?.replace('#','');
                link.classList.toggle('active-nav', target === btn.getAttribute('data-bs-target')?.replace('#',''));
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderQuickReplies();
    setActiveNav();

    document.getElementById('chatInput')?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });

    document.getElementById('mealPlanForm')?.addEventListener('submit', submitMealPlan);
    document.getElementById('bmiForm')?.addEventListener('submit', submitBMI);
    document.getElementById('dashboard-tab')?.addEventListener('shown.bs.tab', initCharts);
});
