// Handles the signed-in account controls on the HelpHub dashboard.
const currentUser = (() => {
  try {
    return JSON.parse(localStorage.getItem("helphub_current_user"));
  } catch (error) {
    return null;
  }
})();

const loginLink = document.getElementById("loginNav");
const registerLink = document.getElementById("registerNav");
const welcomeUser = document.getElementById("welcomeUser");
const logoutButton = document.getElementById("logoutButton");

if (currentUser) {
  loginLink.hidden = true;
  registerLink.hidden = true;
  welcomeUser.hidden = false;
  welcomeUser.textContent = `Hi, ${currentUser.name}`;
  logoutButton.hidden = false;
}

if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    // Clear the active session and redirect away from the dashboard.
    localStorage.removeItem("helphub_current_user");
    window.location.replace("login.html");
  });
}
