const AuthManager = {
  USERS_KEY: 'oms_users',
  SESSION_KEY: 'oms_session',

  init() {
    this.checkAuth();
    this.setupEventListeners();
  },

  checkAuth() {
    const session = Storage.get(this.SESSION_KEY);
    if (session && session.loggedIn) {
      window.location.href = 'orders.html';
    }
  },

  setupEventListeners() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');

    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }

    if (showRegisterLink) {
      showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleForms('register');
      });
    }

    if (showLoginLink) {
      showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleForms('login');
      });
    }
  },

  toggleForms(formType) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (formType === 'register') {
      loginForm.classList.remove('active');
      registerForm.classList.add('active');
      this.clearFormErrors();
    } else {
      registerForm.classList.remove('active');
      loginForm.classList.add('active');
      this.clearFormErrors();
    }
  },

  clearFormErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
      el.textContent = '';
    });
  },

  showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
      errorElement.textContent = message;
    }
  },

  setButtonLoading(button, loading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoader = button.querySelector('.btn-loader');

    if (loading) {
      button.disabled = true;
      btnText.style.display = 'none';
      btnLoader.style.display = 'inline-flex';
    } else {
      button.disabled = false;
      btnText.style.display = 'inline';
      btnLoader.style.display = 'none';
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    this.clearFormErrors();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!this.validateLoginForm(email, password)) {
      return;
    }

    const submitBtn = e.target.querySelector('button[type="submit"]');
    this.setButtonLoading(submitBtn, true);

    setTimeout(() => {
      const users = Storage.get(this.USERS_KEY) || [];
      const user = users.find(u => u.email === email && u.password === password);

      this.setButtonLoading(submitBtn, false);

      if (user) {
        Storage.set(this.SESSION_KEY, {
          loggedIn: true,
          userId: user.id,
          email: user.email,
          name: user.name
        });

        Toast.success('Login Successful', `Welcome back, ${user.name}!`);

        setTimeout(() => {
          window.location.href = 'orders.html';
        }, 1000);
      } else {
        Toast.error('Login Failed', 'Invalid email or password');
        this.showError('loginPasswordError', 'Invalid credentials');
      }
    }, 800);
  },

  validateLoginForm(email, password) {
    let isValid = true;

    if (!email) {
      this.showError('loginEmailError', 'Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      this.showError('loginEmailError', 'Invalid email format');
      isValid = false;
    }

    if (!password) {
      this.showError('loginPasswordError', 'Password is required');
      isValid = false;
    }

    return isValid;
  },

  async handleRegister(e) {
    e.preventDefault();
    this.clearFormErrors();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (!this.validateRegisterForm(name, email, password, confirmPassword)) {
      return;
    }

    const submitBtn = e.target.querySelector('button[type="submit"]');
    this.setButtonLoading(submitBtn, true);

    setTimeout(() => {
      const users = Storage.get(this.USERS_KEY) || [];

      if (users.some(u => u.email === email)) {
        this.setButtonLoading(submitBtn, false);
        Toast.error('Registration Failed', 'Email already exists');
        this.showError('registerEmailError', 'Email already registered');
        return;
      }

      const newUser = {
        id: 'USER-' + Date.now(),
        name: sanitizeInput(name),
        email: email,
        password: password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      Storage.set(this.USERS_KEY, users);

      this.setButtonLoading(submitBtn, false);

      Toast.success('Registration Successful', 'Your account has been created!');

      e.target.reset();
      this.clearFormErrors();

      setTimeout(() => {
        this.toggleForms('login');
        document.getElementById('loginEmail').value = email;
      }, 1000);
    }, 800);
  },

  validateRegisterForm(name, email, password, confirmPassword) {
    let isValid = true;

    if (!name) {
      this.showError('registerNameError', 'Name is required');
      isValid = false;
    } else if (name.length < 2) {
      this.showError('registerNameError', 'Name must be at least 2 characters');
      isValid = false;
    }

    if (!email) {
      this.showError('registerEmailError', 'Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      this.showError('registerEmailError', 'Invalid email format');
      isValid = false;
    }

    if (!password) {
      this.showError('registerPasswordError', 'Password is required');
      isValid = false;
    } else if (password.length < 6) {
      this.showError('registerPasswordError', 'Password must be at least 6 characters');
      isValid = false;
    }

    if (!confirmPassword) {
      this.showError('registerConfirmPasswordError', 'Please confirm your password');
      isValid = false;
    } else if (password !== confirmPassword) {
      this.showError('registerConfirmPasswordError', 'Passwords do not match');
      isValid = false;
    }

    return isValid;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AuthManager.init();
});
