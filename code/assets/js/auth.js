// ========== AUTH.JS — Authentication Guard ==========
(function() {
  const isAuth = sessionStorage.getItem('ThreadGuard_Auth') === 'true';
  const path = window.location.pathname;
  const isLoginPage = path.endsWith('login.html');

  if (!isAuth && !isLoginPage) {
    let rootPath = '';
    if (path.includes('/pages/') || path.includes('/toolkit/')) {
      rootPath = '../';
    } else {
      rootPath = './';
    }
    window.location.href = rootPath + 'login.html';
  } else if (isAuth && isLoginPage) {
    window.location.href = './pages/dashboard.html';
  }
})();

const Auth = {
  check() {
    return sessionStorage.getItem('ThreadGuard_Auth') === 'true';
  },
  login() {
    sessionStorage.setItem('ThreadGuard_Auth', 'true');
  },
  logout() {
    sessionStorage.removeItem('ThreadGuard_Auth');
    let path = window.location.pathname;
    let rootPath = '';
    if (path.includes('/pages/') || path.includes('/toolkit/')) {
      rootPath = '../';
    } else {
      rootPath = './';
    }
    window.location.href = rootPath + 'login.html';
  },
  getPasskey() {
    return localStorage.getItem('ThreadGuard_Passkey') || '1234';
  },
  setPasskey(newPasskey) {
    if (!newPasskey || newPasskey.trim().length < 4) {
      throw new Error('Passkey must be at least 4 characters long.');
    }
    localStorage.setItem('ThreadGuard_Passkey', newPasskey.trim());
  }
};

window.Auth = Auth;
