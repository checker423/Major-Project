// ========== UTILS.JS ==========
const Utils = {
  // Format date
  formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  },
  timeAgo(date) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  },

  // Copy to clipboard
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    }
  },

  // Debounce
  debounce(fn, delay) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  },

  // Throttle
  throttle(fn, limit) {
    let last = 0;
    return (...args) => {
      const now = Date.now();
      if (now - last >= limit) { last = now; fn(...args); }
    };
  },

  // Generate random ID
  genId(len = 8) {
    return Math.random().toString(36).substring(2, 2 + len);
  },

  // Generate random string
  randomString(len, charset) {
    let result = '';
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    for (let i = 0; i < len; i++) result += charset[arr[i] % charset.length];
    return result;
  },

  // Format bytes
  formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  },

  // Escape HTML
  escapeHtml(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  },

  // Validate URL
  isValidUrl(str) {
    try { new URL(str); return true; } catch { return false; }
  },

  // Sleep
  sleep(ms) { return new Promise(r => setTimeout(r, ms)); },

  // Animate number
  animateNumber(el, from, to, duration = 1000) {
    const start = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  // Parse URL info
  parseUrl(urlStr) {
    try {
      const url = new URL(urlStr);
      return {
        protocol: url.protocol,
        hostname: url.hostname,
        pathname: url.pathname,
        params: url.search,
        hash: url.hash,
        isHttps: url.protocol === 'https:',
        domain: url.hostname.replace(/^www\./, ''),
        tld: url.hostname.split('.').pop(),
        subdomains: url.hostname.split('.').slice(0, -2)
      };
    } catch { return null; }
  }
};

window.Utils = Utils;
