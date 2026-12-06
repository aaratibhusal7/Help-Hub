// Demo authentication for the HelpHub frontend.
// Accounts are stored in this browser only. Do not use this approach for real passwords.
const USERS_KEY = "helphub_users_v1";
const SESSION_KEY = "helphub_current_user";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function showAuthError(message) {
  const error = document.getElementById("authError");
  if (error) error.textContent = message;
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
      showAuthError("Please complete all fields.");
      return;
    }
    if (password.length < 6) {
      showAuthError("Your password must contain at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      showAuthError("The passwords do not match. Please try again.");
      return;
    }

    const users = getUsers();
    if (users.some(user => user.email === email)) {
      showAuthError("An account with this email already exists. Please log in.");
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name, email }));
    window.location.href = "index.html";
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const user = getUsers().find(account => account.email === email && account.password === password);

    if (!user) {
      showAuthError("Incorrect email or password. Please try again or register.");
      return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
    window.location.href = "index.html";
  });
}