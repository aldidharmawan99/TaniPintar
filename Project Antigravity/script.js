/* App Logic - Enhanced */
const state = {
  user: null,
  currentView: 'login',
  history: [],
};

// Utils
const $ = (selector) => document.querySelector(selector);
const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(num);

// Unit conversion
function convertToHectares(value, unit) {
  return unit === 'm2' ? value / 10000 : value;
}

// ========== CHLOROPHYLL DETECTION SYSTEM ==========

// Camera state
let cameraStream = null;

// Open camera and capture photo
async function openCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: 1280, height: 720 }
    });
    cameraStream = stream;
    return stream;
  } catch (error) {
    console.error('Camera access error:', error);
    alert('Tidak dapat mengakses kamera. Pastikan Anda memberikan izin kamera dan menggunakan HTTPS.');
    return null;
  }
}

// Stop camera stream
function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
}

// Capture photo from video element
function capturePhoto(videoElement) {
  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoElement, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.9);
}

// Analyze leaf color using Green Leaf Index (GLI)
function analyzeLeafColor(imageDataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Use center region for analysis (avoid edges)
      const sampleSize = Math.min(img.width, img.height) * 0.6;
      const startX = (img.width - sampleSize) / 2;
      const startY = (img.height - sampleSize) / 2;

      canvas.width = sampleSize;
      canvas.height = sampleSize;
      ctx.drawImage(img, startX, startY, sampleSize, sampleSize, 0, 0, sampleSize, sampleSize);

      const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const pixels = imageData.data;

      let totalR = 0, totalG = 0, totalB = 0;
      let pixelCount = 0;

      // Sample every 10th pixel for performance
      for (let i = 0; i < pixels.length; i += 40) {
        totalR += pixels[i];
        totalG += pixels[i + 1];
        totalB += pixels[i + 2];
        pixelCount++;
      }

      const avgR = totalR / pixelCount;
      const avgG = totalG / pixelCount;
      const avgB = totalB / pixelCount;

      // Calculate Green Leaf Index (GLI)
      // GLI = (2*G - R - B) / (2*G + R + B)
      const gli = (2 * avgG - avgR - avgB) / (2 * avgG + avgR + avgB);

      resolve({
        gli: gli,
        avgR: avgR,
        avgG: avgG,
        avgB: avgB,
        dominantColor: `rgb(${Math.round(avgR)}, ${Math.round(avgG)}, ${Math.round(avgB)})`
      });
    };
    img.src = imageDataUrl;
  });
}

// Classify chlorophyll level based on GLI
function classifyChlorophyll(gli) {
  if (gli > 0.15) {
    return {
      status: 'Sangat Baik',
      level: 'excellent',
      color: '#059669',
      icon: '🌿',
      description: 'Daun sangat hijau dan sehat'
    };
  } else if (gli > 0.10) {
    return {
      status: 'Baik',
      level: 'good',
      color: '#10b981',
      icon: '🍃',
      description: 'Daun hijau normal'
    };
  } else if (gli > 0.05) {
    return {
      status: 'Cukup',
      level: 'fair',
      color: '#84cc16',
      icon: '🌱',
      description: 'Daun hijau muda'
    };
  } else if (gli > 0.00) {
    return {
      status: 'Kurang',
      level: 'poor',
      color: '#eab308',
      icon: '⚠️',
      description: 'Daun mulai pucat'
    };
  } else {
    return {
      status: 'Defisiensi',
      level: 'deficient',
      color: '#ef4444',
      icon: '❌',
      description: 'Daun kekuningan, perlu pemupukan segera'
    };
  }
}

// Get dosage adjustment factor based on chlorophyll status
function getDosageAdjustment(level) {
  const adjustments = {
    'excellent': { factor: 0.8, reason: 'Tanaman sangat sehat, dosis dikurangi 20%' },
    'good': { factor: 0.9, reason: 'Tanaman sehat, dosis dikurangi 10%' },
    'fair': { factor: 1.0, reason: 'Kondisi normal, dosis standar' },
    'poor': { factor: 1.2, reason: 'Tanaman kurang nutrisi, dosis ditambah 20%' },
    'deficient': { factor: 1.5, reason: 'Defisiensi berat, dosis ditambah 50%' }
  };
  return adjustments[level] || adjustments['fair'];
}

// ========== GEOLOCATION SYSTEM ==========

// Get user's current location
async function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        console.error('Geolocation error:', error);
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance; // in km
}

// Sort kiosks by distance from user location
function sortKiosksByDistance(kiosks, userLat, userLng) {
  return kiosks.map(kiosk => ({
    ...kiosk,
    distance: calculateDistance(userLat, userLng, kiosk.lat, kiosk.lng)
  })).sort((a, b) => a.distance - b.distance);
}

// ========== AUTHENTICATION & VALIDATION ==========

// Email validation
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Password validation (min 6 chars, must have uppercase, lowercase, number)
function validatePassword(password) {
  if (password.length < 6) {
    return { valid: false, message: 'Password minimal 6 karakter' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password harus mengandung huruf besar' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password harus mengandung huruf kecil' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password harus mengandung angka' };
  }
  return { valid: true, message: 'Password kuat' };
}

// Get users from localStorage
function getUsers() {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
}

// Save users to localStorage
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// Register new user
function registerUser(email, password, name) {
  const users = getUsers();

  // Check if email already exists
  if (users.find(u => u.email === email)) {
    return { success: false, message: 'Email sudah terdaftar' };
  }

  // Add new user
  users.push({
    email,
    password, // In production, this should be hashed!
    name,
    registeredAt: new Date().toISOString()
  });

  saveUsers(users);
  return { success: true, message: 'Registrasi berhasil' };
}

// Login user
function loginUser(email, password) {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    return { success: true, user: { email: user.email, name: user.name } };
  }
  return { success: false, message: 'Email atau password salah' };
}


// Render Functions
function render() {
  const app = $('#app');
  app.innerHTML = '';

  if (!state.user && state.currentView !== 'login' && state.currentView !== 'register') {
    state.currentView = 'login';
  }

  const container = document.createElement('div');
  container.className = 'app-container';
  app.appendChild(container);

  if (state.currentView === 'login') {
    renderLogin(container);
  } else if (state.currentView === 'register') {
    renderRegister(container);
  } else {
    renderHeader(container);
    const content = document.createElement('main');
    content.className = 'content';
    container.appendChild(content);

    switch (state.currentView) {
      case 'dashboard': renderDashboard(content); break;
      case 'calculate': renderCalculate(content); break;
      case 'results': renderResults(content); break;
      case 'history': renderHistory(content); break;
      case 'guide': renderGuide(content); break;
      case 'kiosks': renderKiosks(content); break;
      case 'chatbot': renderChatbot(content); break;
    }

    renderBottomNav(container);
  }
}

// Components
function renderLogin(parent) {
  parent.innerHTML = `
    <div style="padding: 2rem; display: flex; flex-direction: column; min-height: 100vh; justify-content: center; text-align: center;">
      <h1 class="text-primary mb-md" style="font-size: 2.5rem; font-weight: 700;">🌱 TaniPintar</h1>
      <p class="mb-md" style="color: var(--text-secondary); font-size: 1rem;">Platform Rekomendasi Pemupukan Profesional</p>
      
      <div class="card">
        <h3 style="font-weight: 600; margin-bottom: 1.5rem;">Masuk ke Akun Anda</h3>
        <form id="loginForm">
          <div id="loginError" style="display: none; background: #fee2e2; color: #991b1b; padding: 0.75rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: 0.875rem;"></div>
          
          <div class="input-group">
            <label class="input-label">Email</label>
            <input type="email" id="loginEmail" class="input-field" placeholder="petani@example.com" required>
            <span id="emailError" style="color: var(--error); font-size: 0.75rem; display: none; margin-top: 0.25rem;"></span>
          </div>
          
          <div class="input-group">
            <label class="input-label">Password</label>
            <input type="password" id="loginPassword" class="input-field" placeholder="Minimal 6 karakter" required>
          </div>
          
          <button type="submit" class="btn btn-primary">Masuk</button>
        </form>
        
        <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.75rem;">Belum punya akun?</p>
          <button class="btn" style="background: var(--primary-light); color: var(--primary); font-weight: 600;" onclick="navigate('register')">
            Daftar Sekarang
          </button>
        </div>
      </div>
      
      <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 1rem;">Versi 3.0 - Professional Edition</p>
    </div>
    
    <!-- PWA Install Popup (Small, Bottom-Right) -->
    <div id="installPopup" style="position: fixed; bottom: 20px; right: 20px; background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); padding: 1rem; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); max-width: 280px; display: none; z-index: 9999; animation: slideInUp 0.3s ease;">
      <button onclick="document.getElementById('installPopup').style.display='none'" style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.2); border: none; color: white; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center;">✕</button>
      <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
        <span style="font-size: 2rem;">📱</span>
        <div>
          <strong style="color: white; font-size: 0.95rem; display: block;">Install Aplikasi</strong>
          <p style="font-size: 0.75rem; color: rgba(255,255,255,0.9); margin-top: 0.25rem;">Akses lebih cepat!</p>
        </div>
      </div>
      <button id="installPopupBtn" class="btn" style="background: white; color: #f59e0b; font-weight: 600; font-size: 0.875rem; padding: 0.625rem; width: 100%;">
        📥 Install
      </button>
    </div>
  `;

  // PWA Install Prompt Handler (Popup)
  let deferredPrompt;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install popup
    const popup = $('#installPopup');
    if (popup) {
      popup.style.display = 'block';
    }
  });

  const installBtn = $('#installPopupBtn');
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
          console.log('User accepted the install prompt');
        }

        deferredPrompt = null;
        $('#installPopup').style.display = 'none';
      }
    });
  }

  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const password = $('#loginPassword').value;
    const errorDiv = $('#loginError');
    const emailError = $('#emailError');

    // Reset errors
    errorDiv.style.display = 'none';
    emailError.style.display = 'none';

    // Validate email
    if (!validateEmail(email)) {
      emailError.textContent = 'Format email tidak valid';
      emailError.style.display = 'block';
      return;
    }

    // Attempt login
    const result = loginUser(email, password);

    if (result.success) {
      state.user = result.user;
      localStorage.setItem('user', JSON.stringify(state.user));
      navigate('dashboard');
    } else {
      errorDiv.textContent = '❌ ' + result.message;
      errorDiv.style.display = 'block';
    }
  });
}

function renderRegister(parent) {
  parent.innerHTML = `
    <div style="padding: 2rem; display: flex; flex-direction: column; min-height: 100vh; justify-content: center; text-align: center;">
      <h1 class="text-primary mb-md" style="font-size: 2.5rem; font-weight: 700;">🌱 TaniPintar</h1>
      <p class="mb-md" style="color: var(--text-secondary); font-size: 1rem;">Daftar Akun Baru</p>
      
      <div class="card">
        <h3 style="font-weight: 600; margin-bottom: 1.5rem;">Buat Akun Anda</h3>
        <form id="registerForm">
          <div id="registerError" style="display: none; background: #fee2e2; color: #991b1b; padding: 0.75rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: 0.875rem;"></div>
          <div id="registerSuccess" style="display: none; background: #d1fae5; color: #065f46; padding: 0.75rem; border-radius: var(--radius-md); margin-bottom: 1rem; font-size: 0.875rem;"></div>
          
          <div class="input-group">
            <label class="input-label">Nama Lengkap</label>
            <input type="text" id="regName" class="input-field" placeholder="Nama Anda" required>
          </div>
          
          <div class="input-group">
            <label class="input-label">Email</label>
            <input type="email" id="regEmail" class="input-field" placeholder="petani@example.com" required>
            <span id="regEmailError" style="color: var(--error); font-size: 0.75rem; display: none; margin-top: 0.25rem;"></span>
          </div>
          
          <div class="input-group">
            <label class="input-label">Password</label>
            <div style="position: relative;">
              <input type="password" id="regPassword" class="input-field" placeholder="Min 6 karakter, huruf besar, kecil, angka" required style="padding-right: 3rem;">
              <button type="button" id="toggleRegPassword" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1.25rem; color: var(--text-secondary);">👁️</button>
            </div>
            <span id="regPasswordError" style="font-size: 0.75rem; display: none; margin-top: 0.25rem;"></span>
          </div>
          
          <div class="input-group">
            <label class="input-label">Konfirmasi Password</label>
            <div style="position: relative;">
              <input type="password" id="regConfirmPassword" class="input-field" placeholder="Ulangi password" required style="padding-right: 3rem;">
              <button type="button" id="toggleRegConfirmPassword" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1.25rem; color: var(--text-secondary);">👁️</button>
            </div>
            <span id="regConfirmError" style="color: var(--error); font-size: 0.75rem; display: none; margin-top: 0.25rem;"></span>
          </div>
          
          <button type="submit" class="btn btn-primary">Daftar</button>
        </form>
        
        <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border);">
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.75rem;">Sudah punya akun?</p>
          <button class="btn" style="background: var(--border); color: var(--text-main); font-weight: 600;" onclick="navigate('login')">
            Masuk
          </button>
        </div>
      </div>
    </div>
  `;

  // Real-time password validation
  $('#regPassword').addEventListener('input', (e) => {
    const validation = validatePassword(e.target.value);
    const errorSpan = $('#regPasswordError');

    if (e.target.value.length > 0) {
      errorSpan.style.display = 'block';
      if (validation.valid) {
        errorSpan.textContent = '✅ ' + validation.message;
        errorSpan.style.color = 'var(--success)';
      } else {
        errorSpan.textContent = '❌ ' + validation.message;
        errorSpan.style.color = 'var(--error)';
      }
    } else {
      errorSpan.style.display = 'none';
    }
  });

  // Toggle password visibility
  $('#toggleRegPassword').addEventListener('click', () => {
    const passwordInput = $('#regPassword');
    const toggleBtn = $('#toggleRegPassword');
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      toggleBtn.textContent = '🙈';
    } else {
      passwordInput.type = 'password';
      toggleBtn.textContent = '👁️';
    }
  });

  $('#toggleRegConfirmPassword').addEventListener('click', () => {
    const passwordInput = $('#regConfirmPassword');
    const toggleBtn = $('#toggleRegConfirmPassword');
    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      toggleBtn.textContent = '🙈';
    } else {
      passwordInput.type = 'password';
      toggleBtn.textContent = '👁️';
    }
  });

  $('#registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#regName').value.trim();
    const email = $('#regEmail').value.trim();
    const password = $('#regPassword').value;
    const confirmPassword = $('#regConfirmPassword').value;

    const errorDiv = $('#registerError');
    const successDiv = $('#registerSuccess');
    const emailError = $('#regEmailError');
    const confirmError = $('#regConfirmError');

    // Reset errors
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';
    emailError.style.display = 'none';
    confirmError.style.display = 'none';

    // Validate email
    if (!validateEmail(email)) {
      emailError.textContent = 'Format email tidak valid';
      emailError.style.display = 'block';
      return;
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      errorDiv.textContent = '❌ ' + passwordValidation.message;
      errorDiv.style.display = 'block';
      return;
    }

    // Check password match
    if (password !== confirmPassword) {
      confirmError.textContent = 'Password tidak cocok';
      confirmError.style.display = 'block';
      return;
    }

    // Register user
    const result = registerUser(email, password, name);

    if (result.success) {
      successDiv.textContent = '✅ ' + result.message + '! Silakan login.';
      successDiv.style.display = 'block';

      // Clear form
      $('#registerForm').reset();

      // Redirect to login after 2 seconds
      setTimeout(() => navigate('login'), 2000);
    } else {
      errorDiv.textContent = '❌ ' + result.message;
      errorDiv.style.display = 'block';
    }
  });
}

function renderHeader(parent) {
  const userName = state.user.name || state.user.email.split('@')[0];

  const header = document.createElement('header');
  header.className = 'header flex justify-between items-center';
  header.innerHTML = `
    <div>
      <h2 class="text-primary font-bold" style="font-size: 1.25rem;">TaniPintar</h2>
      <p style="font-size: 0.75rem; color: var(--text-secondary);">Halo, ${userName}</p>
    </div>
    <button class="btn" style="padding: 0.5rem 1rem; width: auto; background: var(--primary-light); color: var(--primary); border: none;" onclick="logout()">Keluar</button>
  `;
  parent.appendChild(header);
}

function renderBottomNav(parent) {
  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';

  const items = [
    { id: 'dashboard', icon: '🏠', label: 'Home' },
    { id: 'calculate', icon: '🧮', label: 'Hitung' },
    { id: 'chatbot', icon: '💬', label: 'Pak Tani' },
    { id: 'kiosks', icon: '🏪', label: 'Kios' },
    { id: 'guide', icon: '📖', label: 'Panduan' },
  ];

  items.forEach(item => {
    const btn = document.createElement('button');
    btn.className = `nav-item ${state.currentView === item.id ? 'active' : ''}`;
    btn.innerHTML = `<span class="nav-icon">${item.icon}</span><span>${item.label}</span>`;
    btn.onclick = () => navigate(item.id);
    nav.appendChild(btn);
  });
  parent.appendChild(nav);
}

// Views
function renderDashboard(parent) {
  // Display 8 fertilizer prices in grid
  const priceGrid = FERTILIZERS.slice(0, 8).map(f => `
    <div style="background: white; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border);">
      <div style="font-size: 0.875rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.25rem;">${f.name}</div>
      <div style="font-size: 1.125rem; font-weight: 700; color: var(--primary);">Rp ${formatNumber(f.price)}/kg</div>
    </div>
  `).join('');

  parent.innerHTML = `
    <div class="card" style="background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%); color: white; border: none;">
      <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem;">Selamat Datang! 👋</h2>
      <p style="opacity: 0.9; margin-bottom: 1.5rem;">Mulai hitung kebutuhan pupuk untuk tanaman Anda</p>
      <button class="btn" style="background: white; color: var(--primary); font-weight: 600;" onclick="navigate('calculate')">Hitung Sekarang →</button>
    </div>
    
    <!-- Real-time Location Card -->
    <div class="card" style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 2px solid #0ea5e9;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span style="font-size: 2rem;">📍</span>
          <div>
            <strong style="color: #0c4a6e; font-size: 1.125rem;">Lokasi Anda</strong>
            <p style="font-size: 0.75rem; color: #075985; margin-top: 0.25rem;">Real-time GPS</p>
          </div>
        </div>
        <button id="refreshLocationBtn" class="btn" style="padding: 0.5rem 1rem; background: #0ea5e9; color: white; font-size: 0.875rem; width: auto;">
          🔄 Perbarui
        </button>
      </div>
      
      <div id="locationInfo" style="background: white; padding: 1rem; border-radius: var(--radius-md); font-size: 0.875rem;">
        <p style="text-align: center; color: var(--text-secondary);">Klik "Perbarui" untuk mendapatkan lokasi Anda</p>
      </div>
    </div>

    <h3 class="mb-md" style="font-weight: 600;">Harga Pupuk Hari Ini</h3>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
      ${priceGrid}
    </div>
  `;

  // Location refresh handler
  $('#refreshLocationBtn').addEventListener('click', async () => {
    const btn = $('#refreshLocationBtn');
    const infoDiv = $('#locationInfo');

    btn.disabled = true;
    btn.innerHTML = '🔄 Mencari...';
    infoDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">📡 Mendapatkan lokasi GPS...</p>';

    try {
      const location = await getUserLocation();

      // Store location in state
      state.userLocation = {
        ...location,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('userLocation', JSON.stringify(state.userLocation));

      // Get address from coordinates (reverse geocoding - simplified)
      const address = `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`;
      const updateTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      infoDiv.innerHTML = `
        <div style="margin-bottom: 0.75rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="color: var(--text-secondary);">Koordinat:</span>
            <strong style="color: var(--text-main);">${address}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="color: var(--text-secondary);">Latitude:</span>
            <strong style="color: var(--text-main);">${location.lat.toFixed(6)}°</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">Longitude:</span>
            <strong style="color: var(--text-main);">${location.lng.toFixed(6)}°</strong>
          </div>
        </div>
        <div style="padding-top: 0.75rem; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 0.75rem; color: var(--text-secondary);">⏰ Diperbarui: ${updateTime}</span>
          <a href="https://www.google.com/maps?q=${location.lat},${location.lng}" target="_blank" style="font-size: 0.75rem; color: #0ea5e9; text-decoration: none; font-weight: 600;">
            Lihat di Maps →
          </a>
        </div>
      `;

      btn.innerHTML = '✅ Berhasil';
      btn.style.background = 'var(--success)';

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = '🔄 Perbarui';
        btn.style.background = '';
      }, 2000);

    } catch (error) {
      infoDiv.innerHTML = `
        <p style="text-align: center; color: var(--error);">
          ❌ Gagal mendapatkan lokasi<br>
          <span style="font-size: 0.75rem;">Pastikan GPS aktif dan izin lokasi diberikan</span>
        </p>
      `;

      btn.innerHTML = '🔄 Coba Lagi';
      btn.disabled = false;
    }
  });

  // Auto-load last known location
  const savedLocation = localStorage.getItem('userLocation');
  if (savedLocation) {
    const loc = JSON.parse(savedLocation);
    const updateTime = new Date(loc.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const address = `${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)}`;

    $('#locationInfo').innerHTML = `
      <div style="margin-bottom: 0.75rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-secondary);">Koordinat:</span>
          <strong style="color: var(--text-main);">${address}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="color: var(--text-secondary);">Latitude:</span>
          <strong style="color: var(--text-main);">${loc.lat.toFixed(6)}°</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-secondary);">Longitude:</span>
          <strong style="color: var(--text-main);">${loc.lng.toFixed(6)}°</strong>
        </div>
      </div>
      <div style="padding-top: 0.75rem; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 0.75rem; color: var(--text-secondary);">⏰ Terakhir: ${updateTime}</span>
        <a href="https://www.google.com/maps?q=${loc.lat},${loc.lng}" target="_blank" style="font-size: 0.75rem; color: #0ea5e9; text-decoration: none; font-weight: 600;">
          Lihat di Maps →
        </a>
      </div>
    `;
  }
}

function renderCalculate(parent) {
  const cropOptions = CROPS.map(c => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('');

  parent.innerHTML = `
    <h2 class="mb-md" style="font-weight: 700;">Kalkulator Dosis Pupuk</h2>
    <div class="card">
      <form id="calcForm">
        <div class="input-group">
          <label class="input-label">Jenis Tanaman</label>
          <select class="input-field" name="crop" required>
            <option value="">-- Pilih Tanaman --</option>
            ${cropOptions}
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Umur Tanaman (Hari)</label>
          <input type="number" class="input-field" name="age" placeholder="Contoh: 15" min="1" required>
        </div>
        <div class="input-group">
          <label class="input-label">Luas Lahan</label>
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 0.5rem;">
            <input type="number" step="0.01" class="input-field" name="area" placeholder="Contoh: 1.5" min="0.01" required>
            <select class="input-field" name="unit" required>
              <option value="ha">Hektar</option>
              <option value="m2">m²</option>
            </select>
          </div>
        </div>
        
        <!-- Chlorophyll Detection Section -->
        <div class="input-group" style="border-top: 2px solid var(--border-light); padding-top: 1rem; margin-top: 1rem;">
          <label class="input-label">📸 Analisis Kondisi Daun (Opsional)</label>
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
            Scan daun untuk penyesuaian dosis otomatis berdasarkan kondisi tanaman
          </p>
          <button type="button" class="btn" id="scanLeafBtn" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; margin-bottom: 0.5rem;">
            📷 Scan Daun Sekarang
          </button>
          <div id="chlorophyllResult" style="display: none;"></div>
        </div>
        
        <button type="submit" class="btn btn-primary">Hitung Rekomendasi</button>
      </form>
    </div>
    
    <!-- Camera Modal -->
    <div id="cameraModal" class="camera-modal hidden">
      <div class="camera-container">
        <div class="camera-header">
          <h3 style="color: white; font-weight: 600;">Scan Daun Tanaman</h3>
          <button class="camera-close" onclick="closeCameraModal()">✕</button>
        </div>
        <div class="camera-top-controls">
          <div class="camera-instructions">
            <p>📌 Arahkan kamera ke daun yang sehat</p>
            <p>💡 Pastikan pencahayaan cukup</p>
          </div>
          <button class="btn capture-btn-top" onclick="captureLeafPhoto()">📸 Ambil Foto</button>
        </div>
        <video id="cameraVideo" class="camera-preview" autoplay playsinline></video>
        <div class="camera-bottom-controls">
          <button class="btn btn-cancel" onclick="closeCameraModal()">Batal</button>
        </div>
      </div>
    </div>
  `;

  // Scan leaf button handler
  $('#scanLeafBtn').addEventListener('click', async () => {
    const modal = $('#cameraModal');
    const video = $('#cameraVideo');

    modal.classList.remove('hidden');
    const stream = await openCamera();
    if (stream) {
      video.srcObject = stream;
    }
  });

  // Form submit handler
  $('#calcForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const areaValue = parseFloat(formData.get('area'));
    const unit = formData.get('unit');

    const data = {
      crop: formData.get('crop'),
      age: parseInt(formData.get('age')),
      area: areaValue,
      unit: unit,
      areaInHa: convertToHectares(areaValue, unit),
      date: new Date().toISOString(),
      chlorophyllData: state.currentChlorophyllData || null
    };
    calculateAndShow(data);
  });
}

// Close camera modal
function closeCameraModal() {
  stopCamera();
  $('#cameraModal').classList.add('hidden');
}

// Capture and analyze leaf photo
async function captureLeafPhoto() {
  const video = $('#cameraVideo');
  const photoDataUrl = capturePhoto(video);

  closeCameraModal();

  // Show loading
  const resultDiv = $('#chlorophyllResult');
  resultDiv.style.display = 'block';
  resultDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">🔄 Menganalisis...</p>';

  // Analyze
  const colorData = await analyzeLeafColor(photoDataUrl);
  const classification = classifyChlorophyll(colorData.gli);
  const adjustment = getDosageAdjustment(classification.level);

  // Store in state
  state.currentChlorophyllData = {
    gli: colorData.gli,
    classification: classification,
    adjustment: adjustment,
    photoUrl: photoDataUrl,
    timestamp: new Date().toISOString()
  };

  // Display result
  resultDiv.innerHTML = `
    <div style="border: 2px solid ${classification.color}; border-radius: var(--radius-md); padding: 1rem; background: ${classification.color}15;">
      <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
        <img src="${photoDataUrl}" style="width: 80px; height: 80px; border-radius: var(--radius-md); object-fit: cover;">
        <div style="flex: 1;">
          <div style="font-size: 1.5rem;">${classification.icon}</div>
          <strong style="color: ${classification.color}; font-size: 1.125rem;">${classification.status}</strong>
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">${classification.description}</p>
        </div>
      </div>
      <div style="background: white; padding: 0.75rem; border-radius: var(--radius-sm); font-size: 0.875rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Indeks Hijau (GLI):</span>
          <strong>${colorData.gli.toFixed(3)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Penyesuaian Dosis:</span>
          <strong style="color: ${classification.color};">${adjustment.factor === 1 ? 'Standar' : (adjustment.factor < 1 ? '-' : '+') + Math.abs((1 - adjustment.factor) * 100).toFixed(0) + '%'}</strong>
        </div>
        <div style="color: var(--text-secondary); font-size: 0.8125rem; margin-top: 0.5rem;">
          💡 ${adjustment.reason}
        </div>
      </div>
      <button class="btn" style="background: var(--border); color: var(--text-main); margin-top: 0.75rem; padding: 0.5rem; font-size: 0.875rem;" onclick="clearChlorophyllData()">
        🔄 Scan Ulang
      </button>
    </div>
  `;
}

// Clear chlorophyll data
function clearChlorophyllData() {
  state.currentChlorophyllData = null;
  const resultDiv = $('#chlorophyllResult');
  resultDiv.style.display = 'none';
  resultDiv.innerHTML = '';
}

function calculateAndShow(data) {
  const rules = RECOMMENDATION_RULES[data.crop] || RECOMMENDATION_RULES._default;
  let matchedRule = rules.find(r => data.age <= r.maxAge) || rules[rules.length - 1];

  const cropInfo = CROPS.find(c => c.id === data.crop);

  // Get chlorophyll adjustment factor
  const chlorophyllFactor = data.chlorophyllData?.adjustment?.factor || 1.0;

  const result = {
    ...data,
    ...matchedRule,
    cropInfo,
    recommendations: matchedRule.fertilizers.map(f => {
      const baseDose = f.dose * data.areaInHa;
      const adjustedDose = baseDose * chlorophyllFactor; // Apply chlorophyll adjustment
      const perHole = f.perHole || 0;
      const refToken = FERTILIZERS.find(fz => fz.id === f.id);
      return {
        ...refToken,
        totalDose: adjustedDose,
        baseDose: baseDose,
        perHole,
        dosePerHa: f.dose,
        chlorophyllAdjusted: chlorophyllFactor !== 1.0
      };
    })
  };

  state.history.push(result);
  localStorage.setItem('history', JSON.stringify(state.history));

  state.lastResult = result;
  navigate('results');
}

function renderResults(parent) {
  if (!state.lastResult) { navigate('calculate'); return; }
  const r = state.lastResult;

  let recsHtml = r.recommendations.map(item => `
    <div class="fertilizer-item">
      <div class="fertilizer-header">
        <div>
          <strong style="font-size: 1.125rem;">${item.name}</strong>
          <div style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">${item.type}</div>
        </div>
        <div class="text-primary font-bold" style="font-size: 1.5rem;">
          ${formatNumber(item.totalDose.toFixed(1))} kg
        </div>
      </div>
      <div class="fertilizer-details">
        <div class="detail-item">
          <span class="detail-label">Dosis per Hektar:</span>
          <span class="detail-value">${formatNumber(item.dosePerHa)} kg/ha</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Dosis per Lubang Tanam:</span>
          <span class="detail-value">${item.perHole} gram</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Estimasi Harga:</span>
          <span class="detail-value">Rp ${formatNumber((item.totalDose * item.price).toFixed(0))}</span>
        </div>
      </div>
    </div>
  `).join('');

  const totalCost = r.recommendations.reduce((sum, item) => sum + (item.totalDose * item.price), 0);

  // Calculate harvest yield prediction
  const yieldPerHa = r.cropInfo.yieldPerHa || 0;
  const estimatedYield = yieldPerHa * r.areaInHa;

  parent.innerHTML = `
    <h2 class="mb-md" style="font-weight: 700;">Hasil Rekomendasi</h2>
    <div class="card">
      <div class="flex items-center gap-md mb-md" style="padding-bottom: 1rem; border-bottom: 2px solid var(--border);">
        <span style="font-size: 3rem;">${r.cropInfo.emoji}</span>
        <div style="flex: 1;">
          <h3 class="text-primary" style="font-size: 1.25rem; font-weight: 700;">${r.cropInfo.name}</h3>
          <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">Umur ${r.age} hari • ${r.stage}</p>
          <p style="font-size: 0.875rem; color: var(--text-secondary);">Luas: ${r.area} ${r.unit === 'ha' ? 'Hektar' : 'm²'} (${r.areaInHa.toFixed(2)} ha)</p>
        </div>
      </div>
      
      ${yieldPerHa > 0 ? `
      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 1rem; border-radius: var(--radius-md); border: 2px solid #fbbf24; margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
          <span style="font-size: 2rem;">🌾</span>
          <div style="flex: 1;">
            <strong style="color: #78350f; font-size: 1.125rem;">Potensi Hasil Panen</strong>
            <p style="font-size: 0.875rem; color: #92400e; margin-top: 0.25rem;">Dengan pemupukan yang tepat</p>
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 0.75rem; border-radius: var(--radius-sm); margin-top: 0.75rem;">
          <span style="color: var(--text-secondary); font-weight: 500;">Estimasi Hasil:</span>
          <strong style="color: #f59e0b; font-size: 1.75rem;">${estimatedYield.toFixed(2)} ton</strong>
        </div>
        <p style="font-size: 0.75rem; color: #92400e; margin-top: 0.5rem; text-align: center;">
          💡 Berdasarkan potensi ${yieldPerHa} ton/ha untuk ${r.cropInfo.name}
        </p>
      </div>
      ` : ''}

      <div class="mb-md">
        <h4 style="font-weight: 600; margin-bottom: 1rem; font-size: 1.125rem;">Pupuk yang Dibutuhkan</h4>
        ${recsHtml}
      </div>

      <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); padding: 1rem; border-radius: var(--radius-md); border: 1px solid #bbf7d0;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="color: var(--text-main);">Total Estimasi Biaya:</strong>
          <strong style="color: var(--primary); font-size: 1.5rem;">Rp ${formatNumber(totalCost.toFixed(0))}</strong>
        </div>
      </div>

      <div style="background: var(--primary-light); padding: 1rem; border-radius: var(--radius-md); margin-top: 1rem;">
        <strong>💡 Tips Cara Pemupukan</strong>
        <p style="font-size: 0.875rem; margin-top: 0.5rem; line-height: 1.6;">
          • Taburkan pupuk secara merata berjarak 5-10cm dari batang tanaman<br>
          • Lakukan pemupukan pada pagi hari (06:00-09:00) atau sore hari (16:00-18:00)<br>
          • Pastikan tanah dalam kondisi lembab sebelum pemupukan<br>
          • Tutup kembali pupuk dengan tanah setelah ditaburkan
        </p>
      </div>
    </div>
    
    <button class="btn btn-primary" onclick="navigate('dashboard')">Selesai</button>
  `;
}

function renderHistory(parent) {
  parent.innerHTML = `<h2 class="mb-md" style="font-weight: 700;">Riwayat Pemupukan</h2>`;

  if (state.history.length === 0) {
    parent.innerHTML += `<div class="card text-center"><p>Belum ada riwayat pemupukan.</p></div>`;
    return;
  }

  const list = state.history.slice().reverse().map((h, idx) => {
    const crop = CROPS.find(c => c.id === h.crop) || h.cropInfo;
    const date = new Date(h.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    const fertNames = h.recommendations.map(r => r.name).join(', ');
    const totalDose = h.recommendations.reduce((sum, r) => sum + r.totalDose, 0);

    return `
      <div class="card history-card" onclick="showHistoryDetail(${state.history.length - 1 - idx})">
        <div style="display: flex; align-items: start; gap: 1rem;">
          <div style="font-size: 2.5rem;">${crop.emoji}</div>
          <div style="flex: 1;">
            <div style="font-weight: 700; font-size: 1.125rem; margin-bottom: 0.25rem;">${crop.name}</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
              📅 ${date} • ${h.age} hari • ${h.area} ${h.unit === 'ha' ? 'Ha' : 'm²'}
            </div>
            <div style="font-size: 0.875rem; color: var(--text-main); margin-bottom: 0.25rem;">
              <strong>Pupuk:</strong> ${fertNames}
            </div>
            <div style="font-size: 0.875rem; color: var(--text-main);">
              <strong>Total Dosis:</strong> ${formatNumber(totalDose.toFixed(1))} kg
            </div>
          </div>
          <div class="text-primary font-bold" style="font-size: 1.25rem;">
            ${h.recommendations.length} jenis
          </div>
        </div>
      </div>
    `;
  }).join('');

  parent.innerHTML += list;
}

function showHistoryDetail(index) {
  state.lastResult = state.history[index];
  navigate('results');
}

function renderKiosks(parent) {
  const ITEMS_PER_PAGE = 10;
  const MAX_DISTANCE_KM = 15;
  let currentPage = 1;
  let filteredKiosks = [...KIOSKS];

  const renderKioskList = (kiosks, page = 1) => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const pageKiosks = kiosks.slice(startIndex, endIndex);

    if (pageKiosks.length === 0) {
      return '<div class="card"><p style="text-align: center; color: var(--text-secondary);">Tidak ada kios ditemukan</p></div>';
    }

    return pageKiosks.map(k => `
      <div class="card" style="padding: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
          <strong style="font-size: 1.125rem; color: var(--text-main);">${k.name}</strong>
          <span style="background: var(--primary-light); color: var(--primary); padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 600;">TOKO</span>
        </div>
        ${k.distance !== undefined ? `<p style="font-size: 0.875rem; color: var(--primary); font-weight: 600; margin-bottom: 0.5rem;">📍 ${k.distance.toFixed(1)} km dari lokasi Anda</p>` : ''}
        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">📍 ${k.address}</p>
        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.75rem;">📞 ${k.phone}</p>
        <a href="https://www.google.com/maps?q=${k.lat},${k.lng}" target="_blank" class="btn" style="background: var(--primary); color: white; padding: 0.5rem; font-size: 0.875rem; text-decoration: none; display: block; text-align: center;">
          Lihat di Google Maps
        </a>
      </div>
    `).join('');
  };

  const renderPagination = (totalItems, currentPage) => {
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    if (totalPages <= 1) return '';

    let pages = '';
    for (let i = 1; i <= totalPages; i++) {
      const isActive = i === currentPage;
      pages += `
        <button class="page-btn" data-page="${i}" style="
          padding: 0.5rem 0.75rem;
          background: ${isActive ? 'var(--primary)' : 'white'};
          color: ${isActive ? 'white' : 'var(--text-main)'};
          border: 1px solid ${isActive ? 'var(--primary)' : 'var(--border)'};
          border-radius: var(--radius-sm);
          cursor: pointer;
          font-weight: ${isActive ? '600' : '400'};
          min-width: 40px;
        ">${i}</button>
      `;
    }

    return `
      <div style="display: flex; justify-content: center; gap: 0.5rem; margin-top: 1.5rem; flex-wrap: wrap;">
        ${pages}
      </div>
      <p style="text-align: center; font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.75rem;">
        Halaman ${currentPage} dari ${totalPages} (${totalItems} kios)
      </p>
    `;
  };

  // Google Maps Integration
  const initGoogleMap = async () => {
    const mapDiv = document.getElementById('googleMap');
    if (!mapDiv) return;

    try {
      const userLocation = await getUserLocation();
      const map = new google.maps.Map(mapDiv, {
        center: { lat: userLocation.lat, lng: userLocation.lng },
        zoom: 12,
        mapTypeId: google.maps.MapTypeId.ROADMAP
      });

      // User marker
      new google.maps.Marker({
        position: { lat: userLocation.lat, lng: userLocation.lng },
        map: map,
        title: "Lokasi Anda",
        icon: {
          url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          scaledSize: new google.maps.Size(40, 40)
        }
      });

      // Kiosk markers (filtered)
      filteredKiosks.forEach(kiosk => {
        const marker = new google.maps.Marker({
          position: { lat: kiosk.lat, lng: kiosk.lng },
          map: map,
          title: kiosk.name,
          icon: {
            url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png"
          }
        });

        // Info window
        const infoWindow = new google.maps.InfoWindow({
          content: `<div style="padding:5px;"><strong>${kiosk.name}</strong><br>${kiosk.address}<br>Jarak: ${kiosk.distance.toFixed(1)} km</div>`
        });

        marker.addListener("click", () => {
          infoWindow.open(map, marker);
        });
      });

    } catch (error) {
      mapDiv.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--error);">❌ Gagal memuat peta: ${error.message}</div>`;
    }
  };

  parent.innerHTML = `
    <h2 class="mb-md" style="font-weight: 700;">Kios Pertanian Terdekat</h2>
    <p style="margin-bottom: 1rem; color: var(--text-secondary);">Temukan toko pupuk dan sarana pertanian di sekitar Anda.</p>
    
    <div class="card" style="background: linear-gradient(135deg, var(--primary-lighter) 0%, white 100%); border: 2px solid var(--primary-light);">
      <button id="findNearbyBtn" class="btn btn-primary" style="margin-bottom: 0.5rem;">
        📍 Perbarui Lokasi & Peta
      </button>
      <p style="font-size: 0.875rem; color: var(--text-secondary); text-align: center;">
        Aktifkan lokasi untuk melihat kios dalam radius 15 km di Google Maps
      </p>
      <div id="locationStatus" style="margin-top: 0.75rem; padding: 0.75rem; background: white; border-radius: var(--radius-md); font-size: 0.875rem; display: none;"></div>
    </div>
    
    <!-- Google Maps Container -->
    <div id="googleMap" style="width: 100%; height: 300px; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid var(--border); background: #eee;"></div>
    
    <div id="kiosksList">
      ${renderKioskList(filteredKiosks, currentPage)}
    </div>
    
    <div id="pagination">
      ${renderPagination(filteredKiosks.length, currentPage)}
    </div>
  `;

  // Pagination handler
  const updatePagination = () => {
    $('#kiosksList').innerHTML = renderKioskList(filteredKiosks, currentPage);
    $('#pagination').innerHTML = renderPagination(filteredKiosks.length, currentPage);

    // Re-attach pagination listeners
    document.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        currentPage = parseInt(e.target.dataset.page);
        updatePagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  };

  // Initial pagination listeners
  document.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      currentPage = parseInt(e.target.dataset.page);
      updatePagination();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Load Map if Google Maps script is present
  if (typeof google === 'object' && typeof google.maps === 'object') {
    initGoogleMap();
  } else {
    document.getElementById('googleMap').innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;text-align:center;padding:1rem;color:var(--text-secondary);">⚠️ Google Maps API belum dimuat.<br>Mohon tambahkan API Key di index.html</div>';
  }

  // Find nearby button handler
  $('#findNearbyBtn').addEventListener('click', async () => {
    const btn = $('#findNearbyBtn');
    const statusDiv = $('#locationStatus');

    btn.disabled = true;
    btn.innerHTML = '🔄 Mencari lokasi...';
    statusDiv.style.display = 'block';
    statusDiv.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">📡 Mendapatkan lokasi GPS...</p>';

    try {
      const userLocation = await getUserLocation();

      // Clear previous markers (if any)
      // Note: In a full implementation we'd track markers to clear them

      // Initialize map centered on user
      const mapDiv = document.getElementById('googleMap');
      const map = new google.maps.Map(mapDiv, {
        center: userLocation,
        zoom: 13
      });

      // User marker
      new google.maps.Marker({
        position: userLocation,
        map: map,
        title: "Lokasi Anda",
        icon: {
          url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          scaledSize: new google.maps.Size(40, 40)
        }
      });

      // Places Service Search
      const service = new google.maps.places.PlacesService(map);
      const request = {
        location: userLocation,
        radius: '15000', // 15 km
        keyword: 'toko pertanian pupuk' // Keywords to find agri stores
      };

      service.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {

          // Map Google Places results to our Kiosk format
          filteredKiosks = results.map(place => ({
            id: place.place_id,
            name: place.name,
            address: place.vicinity,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
            distance: calculateDistance(
              userLocation.lat,
              userLocation.lng,
              place.geometry.location.lat(),
              place.geometry.location.lng()
            ),
            rating: place.rating || 0,
            openNow: place.opening_hours ? place.opening_hours.open_now : null
          })).filter(k => k.distance <= 15) // Double check distance
            .sort((a, b) => a.distance - b.distance);

          // Update Status
          statusDiv.innerHTML = `
            <p style="text-align: center; color: var(--success); font-weight: 600;">
              ✅ Ditemukan ${filteredKiosks.length} kios pertanian asli di sekitar Anda
            </p>
          `;

          // Render Markers
          filteredKiosks.forEach(kiosk => {
            const marker = new google.maps.Marker({
              position: { lat: kiosk.lat, lng: kiosk.lng },
              map: map,
              title: kiosk.name,
              icon: { url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png" }
            });

            const infoWindow = new google.maps.InfoWindow({
              content: `
                <div style="padding:5px; max-width:200px;">
                  <strong>${kiosk.name}</strong><br>
                  <span style="font-size:12px;">${kiosk.address}</span><br>
                  <span style="font-size:12px;">⭐ ${kiosk.rating || '-'} | Jarak: ${kiosk.distance.toFixed(1)} km</span>
                </div>
              `
            });

            marker.addListener("click", () => {
              infoWindow.open(map, marker);
            });
          });

          // Update List
          currentPage = 1;
          updatePagination();

        } else {
          // No results found
          statusDiv.innerHTML = `
            <p style="text-align: center; color: var(--error);">
              ❌ Tidak ditemukan kios pertanian dalam radius 15 km.<br>
              <span style="font-size:12px">Google Maps Status: ${status}</span>
            </p>
          `;
          filteredKiosks = [];
          updatePagination();
        }
      });

      btn.innerHTML = '✅ Peta Diperbarui';
      btn.style.background = 'var(--success)';

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = '📍 Perbarui Lokasi & Peta';
        btn.style.background = '';
      }, 2000);

    } catch (error) {
      statusDiv.innerHTML = `
        <p style="text-align: center; color: var(--error);">
          ❌ Gagal mendapatkan lokasi: ${error.message || 'Izin ditolak'}<br>
          <span style="font-size: 0.75rem;">Pastikan GPS aktif dan izin lokasi diberikan</span>
        </p>
      `;

      btn.innerHTML = '📍 Coba Lagi';
      btn.disabled = false;
    }
  });
}

function renderGuide(parent) {
  parent.innerHTML = `
    <h2 class="mb-md" style="font-weight: 700;">Panduan Aplikasi</h2>
    
    <div class="card">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.75rem;">📖 Tentang TaniPintar</h3>
      <p style="font-size: 0.875rem; line-height: 1.6; color: var(--text-secondary);">
        TaniPintar adalah aplikasi rekomendasi pemupukan yang membantu petani menentukan jenis pupuk, dosis, dan cara pemupukan yang tepat berdasarkan jenis tanaman dan umur tanaman.
      </p>
    </div>

    <div class="card">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.75rem;">🧮 Cara Menggunakan Kalkulator</h3>
      <ol style="font-size: 0.875rem; line-height: 1.8; color: var(--text-secondary); padding-left: 1.25rem;">
        <li>Pilih jenis tanaman dari daftar yang tersedia (50+ jenis tanaman)</li>
        <li>Masukkan umur tanaman dalam satuan hari</li>
        <li>Masukkan luas lahan (bisa dalam Hektar atau m²)</li>
        <li>Klik tombol "Hitung Rekomendasi"</li>
        <li>Lihat hasil rekomendasi lengkap dengan dosis total dan dosis per lubang tanam</li>
      </ol>
    </div>

    <div class="card">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.75rem;">📊 Memahami Hasil Rekomendasi</h3>
      <p style="font-size: 0.875rem; line-height: 1.6; color: var(--text-secondary); margin-bottom: 0.5rem;">
        Hasil rekomendasi menampilkan:
      </p>
      <ul style="font-size: 0.875rem; line-height: 1.8; color: var(--text-secondary); padding-left: 1.25rem;">
        <li><strong>Jenis Pupuk:</strong> Pupuk yang direkomendasikan untuk fase pertumbuhan tanaman</li>
        <li><strong>Dosis Total:</strong> Total pupuk yang dibutuhkan untuk seluruh lahan</li>
        <li><strong>Dosis per Hektar:</strong> Standar dosis pupuk per hektar</li>
        <li><strong>Dosis per Lubang:</strong> Takaran pupuk untuk setiap lubang tanam (dalam gram)</li>
        <li><strong>Estimasi Biaya:</strong> Perkiraan biaya berdasarkan harga pupuk terkini</li>
      </ul>
    </div>

    <div class="card">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.75rem;">📝 Riwayat Pemupukan</h3>
      <p style="font-size: 0.875rem; line-height: 1.6; color: var(--text-secondary);">
        Semua perhitungan Anda akan tersimpan otomatis di menu Riwayat. Anda dapat melihat kembali detail pemupukan sebelumnya dengan mengklik item riwayat.
      </p>
    </div>

    <div class="card">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.75rem;">💡 Tips Pemupukan</h3>
      <ul style="font-size: 0.875rem; line-height: 1.8; color: var(--text-secondary); padding-left: 1.25rem;">
        <li>Lakukan pemupukan pada pagi atau sore hari untuk hasil optimal</li>
        <li>Pastikan tanah dalam kondisi lembab sebelum pemupukan</li>
        <li>Jangan menaburkan pupuk terlalu dekat dengan batang tanaman</li>
        <li>Tutup kembali pupuk dengan tanah setelah ditaburkan</li>
        <li>Ikuti jadwal pemupukan sesuai fase pertumbuhan tanaman</li>
      </ul>
    </div>

    <div class="card" style="background: var(--primary-light); border: 1px solid var(--primary);">
      <h3 style="color: var(--primary); font-weight: 600; margin-bottom: 0.5rem;">ℹ️ Informasi Versi</h3>
      <p style="font-size: 0.875rem; color: var(--text-main);">
        <strong>TaniPintar v2.0 Professional</strong><br>
        50+ Jenis Tanaman • 12 Jenis Pupuk • Kalkulator Dosis Akurat
      </p>
    </div>
  `;
}

// Global actions
function navigate(view) {
  state.currentView = view;
  render();
  window.scrollTo(0, 0);
}

function logout() {
  state.user = null;
  localStorage.removeItem('user');
  state.currentView = 'login';
  render();
}

// ========== PAK TANI AI CHATBOT (FULL API MODE) ==========

// AI Response Generator (Full OpenAI API)
async function getPakTaniResponse(userMessage) {
  const message = userMessage.toLowerCase();

  // Simple local greeting
  if (message.match(/^(halo|hai|hi|hello|pagi|siang|sore|malam)$/)) {
    return "Halo! Saya Pak Tani, asisten virtual Anda. Ada yang bisa saya bantu seputar pertanian? 🌱";
  }

  // Direct call to OpenAI
  try {
    const aiResponse = await getOpenAIResponse(userMessage);
    return aiResponse;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return "Maaf, saya sedang mengalami gangguan koneksi ke OpenAI. Mohon periksa API Key dan internet Anda! 🙏";
  }
}

// OpenAI API Integration
// OpenAI API Integration
async function getOpenAIResponse(userMessage) {
  const API_URL = '/.netlify/functions/ai';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: userMessage
      })
    });

    if (!response.ok) {
      const err = await response.json();
      console.error(err);
      throw new Error('API request failed');
    }

    const data = await response.json();
    return data.choices[0].message.content;

  } catch (error) {
    throw error;
  }
}


// Quick replies
const QUICK_REPLIES = [
  "Cara pemupukan yang benar?",
  "Meningkatkan hasil panen",
  "Pupuk untuk cabai",
  "Kapan waktu pemupukan?",
  "Daun tanaman kuning",
  "Kios pupuk terdekat"
];

function renderChatbot(parent) {
  // Initialize chat history from localStorage
  if (!state.chatHistory) {
    state.chatHistory = [
      {
        sender: 'bot',
        message: 'Halo! Saya Pak Tani, asisten virtual Anda. 👨‍🌾\n\nSaya siap membantu dengan:\n• Rekomendasi pemupukan\n• Tips meningkatkan hasil panen\n• Solusi masalah tanaman\n• Informasi kios terdekat\n\nAda yang bisa saya bantu?',
        timestamp: new Date().toISOString()
      }
    ];
  }

  const renderMessages = () => {
    return state.chatHistory.map(chat => {
      const time = new Date(chat.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      const isBot = chat.sender === 'bot';

      return `
        <div style="display: flex; justify-content: ${isBot ? 'flex-start' : 'flex-end'}; margin-bottom: 1rem;">
          <div style="max-width: 75%; background: ${isBot ? '#f0f9ff' : 'var(--primary)'}; color: ${isBot ? 'var(--text-main)' : 'white'}; padding: 0.75rem 1rem; border-radius: ${isBot ? '0.75rem 0.75rem 0.75rem 0.25rem' : '0.75rem 0.75rem 0.25rem 0.75rem'}; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            ${isBot ? '<strong style="color: var(--primary); font-size: 0.875rem;">👨‍🌾 Pak Tani</strong><br>' : ''}
            <p style="margin: 0.25rem 0 0 0; white-space: pre-wrap; line-height: 1.5;">${chat.message}</p>
            <span style="font-size: 0.75rem; opacity: 0.7; margin-top: 0.25rem; display: block;">${time}</span>
          </div>
        </div>
      `;
    }).join('');
  };

  const renderQuickReplies = () => {
    return QUICK_REPLIES.map(reply => `
      <button class="quick-reply-btn" style="background: white; border: 1px solid var(--primary); color: var(--primary); padding: 0.5rem 0.75rem; border-radius: 1rem; font-size: 0.875rem; margin: 0.25rem; cursor: pointer; white-space: nowrap;">
        ${reply}
      </button>
    `).join('');
  };

  parent.innerHTML = `
    <div style="display: flex; flex-direction: column; height: calc(100vh - 140px);">
      <div style="background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%); color: white; padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1rem;">
        <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem;">💬 Pak Tani AI</h2>
        <p style="font-size: 0.875rem; opacity: 0.9;">Asisten Cerdas Pertanian Anda</p>
      </div>
      
      <div id="chatMessages" style="flex: 1; overflow-y: auto; padding: 1rem; background: white; border-radius: var(--radius-md); margin-bottom: 1rem;">
        ${renderMessages()}
      </div>
      
      <div style="background: #f0f9ff; padding: 0.75rem; border-radius: var(--radius-md); margin-bottom: 0.75rem; overflow-x: auto; white-space: nowrap;">
        <p style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.5rem;">💡 Pertanyaan Cepat:</p>
        ${renderQuickReplies()}
      </div>
      
      <div style="display: flex; gap: 0.5rem;">
        <input type="text" id="chatInput" placeholder="Ketik pertanyaan Anda..." style="flex: 1; padding: 0.75rem; border: 2px solid var(--border); border-radius: var(--radius-md); font-size: 1rem;" />
        <button id="sendBtn" class="btn btn-primary" style="padding: 0.75rem 1.5rem; width: auto;">
          Kirim
        </button>
      </div>
    </div>
  `;

  const chatMessages = $('#chatMessages');
  const chatInput = $('#chatInput');
  const sendBtn = $('#sendBtn');

  // Auto scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Send message function (async for AI API)
  const sendMessage = async () => {
    const message = chatInput.value.trim();
    if (!message) return;

    // Add user message
    state.chatHistory.push({
      sender: 'user',
      message: message,
      timestamp: new Date().toISOString()
    });

    // Clear input
    chatInput.value = '';

    // Show typing indicator
    state.chatHistory.push({
      sender: 'bot',
      message: '💭 Pak Tani sedang berpikir...',
      timestamp: new Date().toISOString()
    });

    // Re-render
    chatMessages.innerHTML = renderMessages();
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Get AI response (with delay for better UX)
    setTimeout(async () => {
      // Remove typing indicator
      state.chatHistory.pop();

      // Add bot response (await for async)
      const response = await getPakTaniResponse(message);
      state.chatHistory.push({
        sender: 'bot',
        message: response,
        timestamp: new Date().toISOString()
      });

      // Save to localStorage
      localStorage.setItem('chatHistory', JSON.stringify(state.chatHistory));

      // Re-render
      chatMessages.innerHTML = renderMessages();
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 800);
  };

  // Event listeners
  sendBtn.addEventListener('click', sendMessage);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // Quick reply buttons
  document.querySelectorAll('.quick-reply-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      chatInput.value = btn.textContent.trim();
      sendMessage();
    });
  });

  // Load chat history from localStorage
  const savedHistory = localStorage.getItem('chatHistory');
  if (savedHistory) {
    state.chatHistory = JSON.parse(savedHistory);
    chatMessages.innerHTML = renderMessages();
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

// Init
(function init() {
  const savedUser = localStorage.getItem('user');
  const savedHistory = localStorage.getItem('history');
  if (savedUser) state.user = JSON.parse(savedUser);
  if (savedHistory) state.history = JSON.parse(savedHistory);

  if (state.user) {
    state.currentView = 'dashboard';
  }

  render();
})();
