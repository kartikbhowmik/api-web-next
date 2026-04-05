function validateFile(input) {
  const file = input.files[0];
  const error = document.getElementById("fileError");
  error.classList.add("hidden");

  if (!file) return;

  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ];

  const maxSize = 2 * 1024 * 1024; // 2MB

  if (!allowedTypes.includes(file.type)) {
    error.textContent = "Invalid file type!";
    error.classList.remove("hidden");
    input.value = "";
    return;
  }

  if (file.size > maxSize) {
    error.textContent = "File size exceeds 2MB!";
    error.classList.remove("hidden");
    input.value = "";
    return;
  }
}