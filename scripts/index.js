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

// DOM

// PWA install utility: call `setupPWAInstall(buttonOrSelector)` to register buttons
const PWAInstall = (() => {
  let deferredPrompt = null;
  const buttons = new Set();
  let initialized = false;

  function onBeforeInstallPrompt(e) {
    e.preventDefault();
    deferredPrompt = e;
    buttons.forEach((b) => {
      try {
        b.style.display = "inline-block";
      } catch (err) {}
    });
    console.log("beforeinstallprompt captured");
  }

  function onAppInstalled() {
    deferredPrompt = null;
    buttons.forEach((b) => {
      try {
        b.style.display = "none";
      } catch (err) {}
    });
    console.log("appinstalled event fired");
  }

  function init() {
    if (initialized) return;
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    initialized = true;
  }

  // Registers a button (element or selector) to trigger install prompt
  function setupPWAInstall(buttonOrSelector) {
    init();
    const btn =
      typeof buttonOrSelector === "string"
        ? document.querySelector(buttonOrSelector)
        : buttonOrSelector;
    if (!btn) return null;

    // ensure it's only registered once
    if (buttons.has(btn)) return btn;
    buttons.add(btn);

    // initial visibility
    try {
      btn.style.display = deferredPrompt ? "inline-block" : "none";
    } catch (err) {}

    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      if (!deferredPrompt) {
        console.log("Install prompt not available");
        return;
      }
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        console.log("User response to install prompt:", choice.outcome);
      } catch (err) {
        console.error("Error showing install prompt:", err);
      } finally {
        deferredPrompt = null;
        buttons.forEach((b) => {
          try {
            b.style.display = "none";
          } catch (err) {}
        });
      }
    });

    return btn;
  }

  return { setupPWAInstall };
})();

// Extended PWA install with alert fallback: always shows button, alerts if not supported
const PWAInstallWithAlert = (() => {
  let deferredPrompt = null;
  const buttons = new Set();
  let initialized = false;

  function onBeforeInstallPrompt(e) {
    e.preventDefault();
    deferredPrompt = e;
    console.log("beforeinstallprompt captured for alert mode");
  }

  function onAppInstalled() {
    deferredPrompt = null;
    console.log("appinstalled event fired");
  }

  function init() {
    if (initialized) return;
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    initialized = true;
  }

  // Registers a button to trigger install (always visible, alerts if not available)
  function setupPWAInstallWithAlert(buttonOrSelector) {
    init();
    const btn =
      typeof buttonOrSelector === "string"
        ? document.querySelector(buttonOrSelector)
        : buttonOrSelector;
    if (!btn) return null;

    if (buttons.has(btn)) return btn;
    buttons.add(btn);

    // Always show the button
    try {
      btn.style.display = "block";
    } catch (err) {}

    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      if (!deferredPrompt) {
        alert(
          "Install is not available on your browser. Please use Chrome, Edge, or a Chromium-based browser on desktop or mobile.",
        );
        console.log("Install prompt not available");
        return;
      }
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        console.log("User response to install prompt:", choice.outcome);
      } catch (err) {
        console.error("Error showing install prompt:", err);
        alert("Error initiating install. Please try again.");
      }
    });

    return btn;
  }

  return { setupPWAInstallWithAlert };
})();

// Register the default install button
PWAInstall.setupPWAInstall("#install-button");
// Also register the CTA install button
PWAInstall.setupPWAInstall("#install-now-button");
// Register the wide install button with alert mode (always visible)
PWAInstallWithAlert.setupPWAInstallWithAlert("#wide-install-button");
