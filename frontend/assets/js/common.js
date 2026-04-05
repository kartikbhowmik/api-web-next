// Navber toggle for mobile :
const btn = document.getElementById("menu-btn");
const menu = document.getElementById("mobile-menu");

btn.addEventListener("click", () => {
    menu.classList.toggle("hidden");
});
/////////////////////////////

// Footer Year 
document.getElementById("year").textContent = new Date().getFullYear();
//////////////////

// Scroll to top button 
const scrollTopBtn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", () => {
if (window.scrollY > 600) {
    scrollTopBtn.classList.remove("hidden");
    scrollTopBtn.classList.add("flex");
} else {
    scrollTopBtn.classList.add("hidden");
    scrollTopBtn.classList.remove("flex");
}
});

scrollTopBtn.addEventListener("click", () => {
window.scrollTo({
    top: 0,
    behavior: "smooth",
});
});
////////////////