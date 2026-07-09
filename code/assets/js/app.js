// ========== APP.JS — Main Initialization ==========
document.addEventListener('DOMContentLoaded', () => {
  // Init core systems
  Theme.init();
  UI.init();
  NotifSystem.init();

  // Global search
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    const tools = [
      { name: 'Password Checker', url: '../toolkit/password-checker.html', icon: '🔐' },
      { name: 'Password Generator', url: '../toolkit/password-generator.html', icon: '🎲' },
      { name: 'Algo Password Generator', url: '../toolkit/algo-password.html', icon: '🧠' },
      { name: 'Hash Generator', url: '../toolkit/hash-generator.html', icon: '#️⃣' },
      { name: 'QR Generator', url: '../toolkit/qr-generator.html', icon: '📱' },
      { name: 'URL Scanner', url: '../pages/url-scanner.html', icon: '🔍' },
      { name: 'Dashboard', url: '../pages/dashboard.html', icon: '🛡️' },
      { name: 'Settings', url: '../pages/settings.html', icon: '⚙️' },
    ];

    let dropdown = null;
    searchInput.addEventListener('input', Utils.debounce((e) => {
      const q = e.target.value.toLowerCase().trim();
      dropdown?.remove();
      if (!q) return;
      const matches = tools.filter(t => t.name.toLowerCase().includes(q));
      if (!matches.length) return;
      dropdown = document.createElement('div');
      dropdown.style.cssText = 'position:absolute;top:100%;left:0;right:0;background:var(--bg-card);border:1px solid var(--border-color);border-radius:var(--radius-md);z-index:500;padding:6px;margin-top:4px;box-shadow:var(--shadow-card);backdrop-filter:blur(20px)';
      matches.forEach(t => {
        const item = document.createElement('a');
        item.href = t.url;
        item.style.cssText = 'display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:var(--radius-sm);color:var(--text-primary);text-decoration:none;font-size:0.875rem;transition:background 0.15s';
        item.onmouseover = () => item.style.background = 'var(--bg-glass-hover)';
        item.onmouseout = () => item.style.background = '';
        item.innerHTML = `<span>${t.icon}</span><span>${t.name}</span>`;
        dropdown.appendChild(item);
      });
      const wrapper = searchInput.closest('.navbar-search');
      if (wrapper) { wrapper.style.position = 'relative'; wrapper.appendChild(dropdown); }
    }, 200));

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.navbar-search')) dropdown?.remove();
    });
  }

  // Animate stat numbers on dashboard
  document.querySelectorAll('[data-animate-num]').forEach(el => {
    const target = parseInt(el.dataset.animateNum);
    if (!isNaN(target)) Utils.animateNumber(el, 0, target, 1200);
  });

  // Animate progress bars
  document.querySelectorAll('.progress-bar-fill[data-width]').forEach(el => {
    setTimeout(() => { el.style.width = el.dataset.width; }, 300);
  });

  // Fade-in page content
  document.querySelector('.page-content')?.classList.add('animate-fadeInUp');
});
