const STORAGE_KEY = "helphub_requests_v1";

const starterRequests = [
  {id:1,name:"Maya",title:"Help with a maths assignment",category:"Education",description:"I am finding a few algebra questions difficult. It would be great if someone could explain the steps to me.",status:"Open",date:"2026-12-01"},
  {id:2,name:"Samir",title:"Laptop setup assistance",category:"Technology",description:"I need a little help installing the software required for my college course and setting up my development tools.",status:"In progress",date:"2026-11-30"},
  {id:3,name:"Riya",title:"Community clean-up volunteers",category:"Community",description:"Looking for a few people to help organise a neighbourhood clean-up this weekend.",status:"Resolved",date:"2026-11-28"}
];

const requestList = document.getElementById("requestList");
const dialog = document.getElementById("requestDialog");
const form = document.getElementById("requestForm");
const toast = document.getElementById("toast");
let requests = loadRequests();

function loadRequests() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterRequests;
  } catch (error) {
    return starterRequests;
  }
}

function saveRequests() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[char]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}

function formatDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString(undefined, {
    day:"numeric", month:"short", year:"numeric"
  });
}

function renderRequests() {
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filtered = requests.filter(item => {
    const matchesSearch = [item.title, item.description, item.name, item.category]
      .join(" ").toLowerCase().includes(search);
    return matchesSearch &&
      (category === "all" || item.category === category) &&
      (status === "all" || item.status === status);
  });

  requestList.innerHTML = filtered.map(item => {
    const statusClass = item.status.toLowerCase().replace(" ", "-");
    const nextStatus = item.status === "Open" ? "In progress" :
      item.status === "In progress" ? "Resolved" : "Open";
    const actionLabel = item.status === "Resolved" ? "Reopen" :
      item.status === "Open" ? "Start" : "Resolve";

    return `
      <article class="request-card">
        <div class="card-top">
          <span class="category">${escapeHTML(item.category)}</span>
          <span class="status ${statusClass}">${escapeHTML(item.status)}</span>
        </div>
        <h3>${escapeHTML(item.title)}</h3>
        <p class="description">${escapeHTML(item.description)}</p>
        <div class="card-footer">
          <span>By <strong>${escapeHTML(item.name)}</strong> · ${formatDate(item.date)}</span>
          <div class="card-actions">
            <button class="small-btn" data-action="status" data-id="${item.id}">${actionLabel}</button>
            <button class="small-btn" data-action="delete" data-id="${item.id}" aria-label="Delete request">Delete</button>
          </div>
        </div>
      </article>`;
  }).join("");

  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("totalCount").textContent = requests.length;
  document.getElementById("openCount").textContent = requests.filter(r => r.status !== "Resolved").length;
  document.getElementById("resolvedCount").textContent = requests.filter(r => r.status === "Resolved").length;
}

function openDialog() {
  form.reset();
  document.getElementById("formError").textContent = "";
  dialog.showModal();
  document.getElementById("requesterName").focus();
}

function closeDialog() {
  dialog.close();
}

["newRequestTop","heroNewRequest","newRequestButton"].forEach(id => {
  document.getElementById(id).addEventListener("click", openDialog);
});
document.getElementById("closeDialog").addEventListener("click", closeDialog);
document.getElementById("cancelDialog").addEventListener("click", closeDialog);

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("requesterName").value.trim();
  const title = document.getElementById("requestTitle").value.trim();
  const category = document.getElementById("requestCategory").value;
  const description = document.getElementById("requestDescription").value.trim();
  const error = document.getElementById("formError");

  if (!name || !title || !category || !description) {
    error.textContent = "Please complete all fields before publishing.";
    return;
  }

  requests.unshift({
    id: Date.now(),
    name, title, category, description,
    status: "Open",
    date: new Date().toISOString().slice(0,10)
  });
  saveRequests();
  renderRequests();
  closeDialog();
  showToast("Your request has been published!");
});

requestList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = requests.find(request => request.id === id);
  if (!item) return;

  if (button.dataset.action === "delete") {
    if (!window.confirm("Are you sure you want to delete this request?")) return;
    requests = requests.filter(request => request.id !== id);
    showToast("Request deleted.");
  } else {
    item.status = item.status === "Open" ? "In progress" :
      item.status === "In progress" ? "Resolved" : "Open";
    showToast("Request status updated.");
  }
  saveRequests();
  renderRequests();
});

["searchInput","categoryFilter","statusFilter"].forEach(id => {
  document.getElementById(id).addEventListener(id === "searchInput" ? "input" : "change", renderRequests);
});

renderRequests();
