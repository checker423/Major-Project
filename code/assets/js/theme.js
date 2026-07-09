// ========== THEME.JS ==========
const Theme = {
  init() {
    const settings = Storage.getSettings();
    this.apply(settings.theme || 'dark');
  },

  apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    Storage.saveSettings({ ...Storage.getSettings(), theme });
    // Update toggle buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  },

  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    this.apply(current === 'dark' ? 'light' : 'dark');
  },

  current() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }
};

window.Theme = Theme;
