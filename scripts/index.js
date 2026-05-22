// Register service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js", { scope: "./" })
      .then((registration) => {
        console.log("SW registered:", registration);
      })
      .catch((error) => {
        console.log("SW registration failed:", error);
      });
  });
}

// Detect if running in standalone mode
function isStandalonePWA() {
  return window.matchMedia("(display-mode: standalone)").matches;
}

// Optional: Hide download button if already installed
if (isStandalonePWA()) {
  const downloadBtn =
    document.querySelector(".download-btn") ||
    Array.from(document.querySelectorAll("button")).find(
      (btn) => btn.textContent.trim().toLowerCase() === "download",
    );

  downloadBtn?.style.setProperty("display", "none");
}
