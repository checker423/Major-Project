// ========== DASHBOARD.JS ==========
const Dashboard = {
  async init() {
    this.loadStats();
    this.loadActivity();
    this.drawSecurityGauge();
    this.setThreatLevel();
  },

  loadStats() {
    const stats = Storage.getStats();
    // Count all toolkit tools in the app
    const totalTools = 5; // Password Generator, Password Checker, Algo Password, Hash Generator, QR Generator
    const el = (id, val) => {
      const e = document.getElementById(id);
      if (e) { e.dataset.animateNum = val; Utils.animateNumber(e, 0, val, 1200); }
    };
    el('stat-scans', stats.scans);
    el('stat-threats', stats.threats);
    el('stat-tools', totalTools);
    el('stat-reports', stats.reports);
  },

  loadActivity() {
    const history = Storage.getScanHistory().slice(0, 5);
    const notifs = Storage.getNotifications().slice(0, 3);
    const el = document.getElementById('activity-list');
    if (!el) return;
    if (history.length === 0 && notifs.length === 0) {
      el.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><h3>No activity yet</h3><p>Start using the toolkit to see activity here.</p></div>';
      return;
    }
    const colors = { safe: 'green', warning: 'yellow', danger: 'red', success: 'green', info: 'blue', threat: 'red' };
    const items = [
      ...history.map(h => ({ type: h.result, title: `URL Scanned`, desc: h.url, time: h.timestamp, dot: colors[h.result] })),
      ...notifs.map(n => ({ type: n.type, title: n.title, desc: n.desc, time: n.timestamp, dot: colors[n.type] || 'blue' }))
    ].sort((a, b) => b.time - a.time).slice(0, 8);

    el.innerHTML = items.map(item => `
      <div class="activity-item animate-fadeInUp">
        <div class="activity-dot ${item.dot}"></div>
        <div class="activity-content">
          <div class="activity-title">${Utils.escapeHtml(item.title)}</div>
          <div class="activity-desc">${Utils.escapeHtml(item.desc?.substring(0, 60) || '')}</div>
        </div>
        <div class="activity-time">${Utils.timeAgo(item.time)}</div>
      </div>`).join('');
  },

  drawSecurityGauge() {
    const svg = document.getElementById('security-gauge');
    if (!svg) return;
    const history = Storage.getScanHistory();
    
    let score = 0;
    let color = '#94a3b8'; // Muted grey for 0/No Data
    let grade = 'No Data';

    if (history.length > 0) {
      const totalScore = history.reduce((sum, item) => sum + (item.score || 0), 0);
      score = Math.round(totalScore / history.length);
      color = score >= 70 ? '#00ff41' : score >= 40 ? '#ffd700' : '#ff4757';
      grade = score >= 90 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : 'Poor';
    }

    const r = 70, cx = 90, cy = 90, stroke = 14;
    const circumference = Math.PI * r;
    const offset = circumference - (score / 100) * circumference;
    
    svg.innerHTML = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="${stroke}" stroke-dasharray="${circumference}" stroke-linecap="round" transform="rotate(-180 ${cx} ${cy})"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
        stroke-linecap="round" transform="rotate(-180 ${cx} ${cy})"
        style="transition:stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1);filter:drop-shadow(0 0 8px ${color})"/>
      <text x="${cx}" y="${cy - 12}" text-anchor="middle" class="gauge-text-score" fill="${color}" font-size="2.4rem" font-weight="800" font-family="JetBrains Mono,monospace">${score}</text>
      <text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#94a3b8" font-size="0.75rem" font-family="Inter,sans-serif">Security Score</text>
    `;

    const el = document.getElementById('score-grade');
    if (el) {
      el.textContent = grade;
      el.style.color = color;
      
      let rgb = '148,163,184'; // Default grey
      if (color === '#00ff41') rgb = '0,255,65';
      if (color === '#ffd700') rgb = '255,215,0';
      if (color === '#ff4757') rgb = '255,71,87';
      
      el.style.borderColor = `rgba(${rgb}, 0.25)`;
      el.style.backgroundColor = `rgba(${rgb}, 0.1)`;
    }
  },

  setThreatLevel() {
    const history = Storage.getScanHistory();
    let level = 0;
    if (history.length > 0) {
      const threats = history.filter(h => h.result === 'danger').length;
      level = Math.min((threats / history.length) * 100, 100);
    }
    const indicator = document.getElementById('threat-indicator');
    if (indicator) indicator.style.left = `${level}%`;
    const label = document.getElementById('threat-label');
    if (label) {
      if (history.length === 0) {
        label.textContent = 'No Data';
        label.style.color = '#94a3b8';
      } else {
        label.textContent = level < 20 ? 'Low' : level < 60 ? 'Medium' : 'High';
        label.style.color = level < 20 ? '#00ff41' : level < 60 ? '#ffd700' : '#ff4757';
      }
    }
  }
};

window.Dashboard = Dashboard;
