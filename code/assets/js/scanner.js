// ========== SCANNER.JS ==========
const Scanner = {
  suspiciousWords: [],
  commonTLDs: ['com','net','org','gov','edu','io','co','uk','us','ca'],
  suspiciousTLDs: ['xyz','ru','tk','ml','ga','cf','pw','top','click','link','online','site','website','space','club','info'],

  async init() {
    try {
      const res = await fetch('../data/suspicious-words.json');
      const data = await res.json();
      this.suspiciousWords = data.words || [];
    } catch { this.suspiciousWords = ['login','account','verify','secure','bank','paypal']; }
    this.setupUI();
    this.loadHistory();
  },

  setupUI() {
    const btn = document.getElementById('scan-btn');
    const input = document.getElementById('scan-url');
    if (btn) btn.addEventListener('click', () => this.startScan());
    if (input) {
      input.addEventListener('keydown', e => { if (e.key === 'Enter') this.startScan(); });
    }
    document.getElementById('clear-history-btn')?.addEventListener('click', () => {
      Storage.clearScanHistory();
      this.loadHistory();
      NotifSystem.info('Scan history cleared.');
    });
  },

  async startScan() {
    const input = document.getElementById('scan-url');
    if (!input) return;
    const url = input.value.trim();
    if (!url) { NotifSystem.warning('Please enter a URL to scan.'); return; }

    let fullUrl = url;
    if (!fullUrl.startsWith('http')) fullUrl = 'https://' + fullUrl;

    if (!Utils.isValidUrl(fullUrl)) {
      NotifSystem.error('Invalid URL format. Please check and try again.');
      return;
    }

    this.showProgress();
    Storage.incrementStat('scans');

    await Utils.sleep(600);
    this.updateStep(0, 'done'); this.updateStep(1, 'active');
    await Utils.sleep(700);
    this.updateStep(1, 'done'); this.updateStep(2, 'active');
    await Utils.sleep(600);
    this.updateStep(2, 'done'); this.updateStep(3, 'active');
    await Utils.sleep(500);
    this.updateStep(3, 'done');
    await Utils.sleep(300);

    const result = this.analyzeUrl(fullUrl);
    Storage.addScanHistory({ url: fullUrl, result: result.verdict, score: result.score });

    if (result.verdict === 'danger') {
      Storage.incrementStat('threats');
      // Save to Reports as a real security event
      NotifSystem.saveReport('threat', '🚨 Dangerous URL Detected', fullUrl);
      NotifSystem.show('Dangerous URL detected! See Reports for details.', 'threat');
    } else if (result.verdict === 'warning') {
      // Save to Reports as a warning event
      NotifSystem.saveReport('warning', '⚠️ Suspicious URL Scanned', `Score: ${result.score}/100 — ${fullUrl}`);
    } else {
      // Save to Reports as a safe scan record
      NotifSystem.saveReport('success', '✅ URL Scanned — Safe', `Score: ${result.score}/100 — ${fullUrl}`);
    }

    this.showResults(fullUrl, result);
    this.loadHistory();
  },

  analyzeUrl(urlStr) {
    const info = Utils.parseUrl(urlStr);
    const checks = [];
    let score = 100;
    let flags = [];

    // HTTPS check
    checks.push({ label: 'HTTPS Secure Connection', val: info.isHttps ? 'Yes' : 'No', pass: info.isHttps });
    if (!info.isHttps) { score -= 25; flags.push('No HTTPS encryption'); }

    // Suspicious words
    const lowerUrl = urlStr.toLowerCase();
    const foundWords = this.suspiciousWords.filter(w => lowerUrl.includes(w));
    checks.push({ label: 'Suspicious Keywords', val: foundWords.length > 0 ? foundWords.slice(0,3).join(', ') : 'None found', pass: foundWords.length === 0 });
    if (foundWords.length > 0) { score -= Math.min(foundWords.length * 10, 35); flags.push(`Contains suspicious words: ${foundWords.slice(0,3).join(', ')}`); }

    // TLD check
    const tld = info.tld?.toLowerCase();
    const suspTLD = this.suspiciousTLDs.includes(tld);
    checks.push({ label: 'Domain TLD', val: `.${tld}`, pass: !suspTLD });
    if (suspTLD) { score -= 20; flags.push(`Suspicious TLD: .${tld}`); }

    // URL length
    const longUrl = urlStr.length > 100;
    checks.push({ label: 'URL Length', val: `${urlStr.length} chars`, pass: !longUrl });
    if (longUrl) { score -= 10; flags.push('Unusually long URL'); }

    // IP address
    const isIP = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(info.hostname);
    checks.push({ label: 'IP Address Used', val: isIP ? 'Yes (suspicious)' : 'No', pass: !isIP });
    if (isIP) { score -= 20; flags.push('URL uses IP address instead of domain'); }

    // Multiple subdomains
    const subCount = info.subdomains?.length || 0;
    checks.push({ label: 'Subdomains', val: `${subCount}`, pass: subCount <= 1 });
    if (subCount > 2) { score -= 15; flags.push('Excessive subdomains'); }

    // Special chars
    const specialChars = (urlStr.match(/[@%~]/g) || []).length;
    checks.push({ label: 'Special Characters', val: specialChars > 0 ? `${specialChars} found` : 'None', pass: specialChars === 0 });
    if (specialChars > 0) { score -= 10; flags.push('Special characters in URL'); }

    score = Math.max(0, score);
    const verdict = score >= 70 ? 'safe' : score >= 40 ? 'warning' : 'danger';

    return { score, verdict, checks, flags, info };
  },

  showProgress() {
    document.getElementById('scan-initial')?.classList.add('hidden');
    document.getElementById('scan-results')?.classList.add('hidden');
    const prog = document.getElementById('scan-progress');
    if (prog) {
      prog.classList.remove('hidden');
      prog.querySelectorAll('.scan-step').forEach((el, i) => {
        el.className = 'scan-step' + (i === 0 ? ' active' : '');
      });
    }
  },

  updateStep(index, state) {
    const steps = document.querySelectorAll('.scan-step');
    if (steps[index]) {
      steps[index].className = `scan-step ${state}`;
      const icon = steps[index].querySelector('.scan-step-icon');
      if (icon) icon.textContent = state === 'done' ? '✅' : state === 'active' ? '⏳' : '⬜';
    }
  },

  showResults(url, result) {
    document.getElementById('scan-progress')?.classList.add('hidden');
    const resEl = document.getElementById('scan-results');
    if (!resEl) return;
    resEl.classList.remove('hidden');

    const icons = { safe: '✅', warning: '⚠️', danger: '🚨' };
    const labels = { safe: 'Safe URL (Level 1)', warning: 'Suspicious URL (Level 2)', danger: 'Dangerous URL (Level 3)' };
    const colors = { safe: '#00ff41', warning: '#ffd700', danger: '#ff4757' };

    resEl.querySelector('#result-header').className = `scan-result-header ${result.verdict}`;
    resEl.querySelector('#result-icon').textContent = icons[result.verdict];
    resEl.querySelector('#result-verdict').textContent = labels[result.verdict];
    resEl.querySelector('#result-verdict').style.color = colors[result.verdict];
    resEl.querySelector('#result-url').textContent = url;
    resEl.querySelector('#result-score').textContent = result.score;
    resEl.querySelector('#result-score').style.color = colors[result.verdict];

    const checksEl = resEl.querySelector('#result-checks');
    checksEl.innerHTML = result.checks.map(c => `
      <div class="scan-check ${c.pass ? 'pass' : 'fail'}">
        <span class="scan-check-icon">${c.pass ? '✅' : '❌'}</span>
        <span class="scan-check-label">${c.label}</span>
        <span class="scan-check-val">${c.val}</span>
      </div>
    `).join('');

    const flagsEl = resEl.querySelector('#result-flags');
    if (result.flags.length > 0) {
      flagsEl.innerHTML = result.flags.map(f => `<div class="scan-check fail"><span class="scan-check-icon">⚠️</span><span>${f}</span></div>`).join('');
    } else {
      flagsEl.innerHTML = '<div class="scan-check pass"><span class="scan-check-icon">✅</span><span>No threats detected</span></div>';
    }

    resEl.querySelector('#scan-new-btn')?.addEventListener('click', () => {
      resEl.classList.add('hidden');
      document.getElementById('scan-initial')?.classList.remove('hidden');
      document.getElementById('scan-url').value = '';
    });
  },

  loadHistory() {
    const history = Storage.getScanHistory().slice(0, 10);
    const el = document.getElementById('scan-history-list');
    if (!el) return;
    if (history.length === 0) {
      el.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📋</div><h3>No scans yet</h3><p>Your scan history will appear here</p></div>';
      return;
    }
    const colors = { safe: '#00ff41', warning: '#ffd700', danger: '#ff4757' };
    el.innerHTML = history.map(h => `
      <div class="history-item">
        <div class="history-dot" style="background:${colors[h.result]}"></div>
        <span class="history-url">${Utils.escapeHtml(h.url)}</span>
        <span class="history-verdict badge badge-${h.result === 'safe' ? 'green' : h.result === 'warning' ? 'yellow' : 'red'}">${h.result}</span>
        <span class="history-time">${Utils.timeAgo(h.timestamp)}</span>
      </div>
    `).join('');
  }
};

window.Scanner = Scanner;
