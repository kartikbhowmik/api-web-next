lucide.createIcons();

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const texts = document.querySelectorAll(".sidebar-text");
  const icon = document.getElementById("toggleIcon");

  const isCollapsed = sidebar.classList.toggle("w-20");
  sidebar.classList.toggle("w-64");

  texts.forEach((el) => el.classList.toggle("hidden"));

  // Change icon direction
  icon.setAttribute(
    "data-lucide",
    isCollapsed ? "chevrons-right" : "chevrons-left",
  );
  lucide.createIcons();
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");

  sidebar.classList.toggle("-translate-x-full");
  overlay.classList.toggle("hidden");
}

function toggleDropdown() {
  document.getElementById("dropdown").classList.toggle("hidden");
}

function toggleNotify() {
  document.getElementById("notifyPanel").classList.toggle("hidden");
}

// Active link highlight
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", function () {
    document
      .querySelectorAll(".nav-link")
      .forEach((l) => l.classList.remove("bg-gray-800"));
    this.classList.add("bg-gray-800");
  });
});