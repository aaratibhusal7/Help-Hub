// Requests page enhancements: the main request logic is shared in script.js.
document.querySelectorAll(".topbar nav a").forEach(link => {
  if (link.getAttribute("href") === "requests.html") link.classList.add("active-nav");
});
