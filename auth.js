document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm) {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    const eyeOffIcon = document.getElementById('eyeOffIcon');

    togglePassword.addEventListener('click', () => {
      const type = passwordInput.type === 'password' ? 'text' : 'password';
      passwordInput.type = type;
      eyeIcon.classList.toggle('hidden');
      eyeOffIcon.classList.toggle('hidden');
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sessionStorage.setItem('isLoggedIn', 'true');
      alert('Login berhasil! Selamat datang.');
      window.location.href = 'index.html';
    });
  }

  if (registerForm) {
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById(
      'toggleConfirmPassword',
    );
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const eyeIcon = document.getElementById('eyeIcon');
    const eyeOffIcon = document.getElementById('eyeOffIcon');
    const eyeIcon2 = document.getElementById('eyeIcon2');
    const eyeOffIcon2 = document.getElementById('eyeOffIcon2');
    const countrySelect = document.getElementById('country-code');
    const flagIcon = document.getElementById('flag-icon');

    if (countrySelect && flagIcon) {
      countrySelect.addEventListener('change', (e) => {
        const selectedCountry = e.target.value;
        flagIcon.src = `https://flagcdn.com/w20/${selectedCountry}.png`;
        const countryName = e.target.options[e.target.selectedIndex].text;
        flagIcon.alt = countryName;
      });
    }

    togglePassword.addEventListener('click', () => {
      const type = passwordInput.type === 'password' ? 'text' : 'password';
      passwordInput.type = type;
      eyeIcon.classList.toggle('hidden');
      eyeOffIcon.classList.toggle('hidden');
    });

    toggleConfirmPassword.addEventListener('click', () => {
      const type =
        confirmPasswordInput.type === 'password' ? 'text' : 'password';
      confirmPasswordInput.type = type;
      eyeIcon2.classList.toggle('hidden');
      eyeOffIcon2.classList.toggle('hidden');
    });

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Pendaftaran berhasil! Silakan login.');
      window.location.href = 'login.html';
    });
  }
});
