// Buttons & Popup 
const demoVdoShowBtn = document.getElementById("demo-vdo-show-btn");
const demoVdoPopup = document.getElementById("demo-vdo-popup");
const demoVdoHideBtn = document.getElementById("demo-vdo-hide-btn");

// Show Popup when click on demoVdoShowBtn :
demoVdoShowBtn.addEventListener("click", () => {
    demoVdoPopup.classList.remove("hidden")
})

// Hide Popup when click on demoVdoHideBtn :
demoVdoHideBtn.addEventListener("click", () => {
    demoVdoPopup.classList.add("hidden")
})