const openBtn = document.getElementById("openShare");
const closeBtn = document.getElementById("closeShare");
const modal = document.getElementById("shareModal");
const overlayBg = document.getElementById("overlayBg");
const modalContent = document.getElementById("modalContent");

function openModal() {
    modal.classList.remove("hidden");
    modal.classList.add("flex");

    setTimeout(() => {
        overlayBg.classList.remove("opacity-0");
        overlayBg.classList.add("opacity-100");

        modalContent.classList.remove("opacity-0", "scale-95");
        modalContent.classList.add("opacity-100", "scale-100");
    }, 10);
}

function closeModal() {
    overlayBg.classList.remove("opacity-100");
    overlayBg.classList.add("opacity-0");

    modalContent.classList.remove("opacity-100", "scale-100");
    modalContent.classList.add("opacity-0", "scale-95");

    setTimeout(() => {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }, 300);
}

openBtn.addEventListener("click", openModal);
closeBtn.addEventListener("click", closeModal);
overlayBg.addEventListener("click", closeModal);

// WhatsApp Share
document.getElementById("whatsappShare").addEventListener("click", function() {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://wa.me/?text=${url}`, "_blank");
});

// Copy Link
document.getElementById("copyLink").addEventListener("click", function() {
    navigator.clipboard.writeText(window.location.href);
    alert("Link Copied!");
});

// Native Share (Mobile)
document.getElementById("nativeShare").addEventListener("click", async function() {
    if (navigator.share) {
        await navigator.share({
            title: document.title,
            url: window.location.href
        });
    } else {
        alert("Sharing not supported on this browser.");
    }
});