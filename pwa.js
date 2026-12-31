(() => {
  const install = document.getElementById("install");
  const state = document.getElementById("offline-state");
  const standalone = window.matchMedia("(display-mode: standalone)");
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let promptEvent;
  let installed = navigator.standalone === true;

  function showInstall() {
    install.hidden = installed || standalone.matches || !(promptEvent || ios);
  }
  showInstall();
  standalone.addEventListener("change", showInstall);
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    promptEvent = event;
    showInstall();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    promptEvent = null;
    showInstall();
  });
  install.onclick = async () => {
    if (promptEvent) {
      const pending = promptEvent;
      promptEvent = null;
      showInstall();
      await pending.prompt();
    } else if (ios) {
      openPanel("添加到主屏幕");
      document.getElementById("content").textContent =
        "用 Safari 打开本页，轻点「分享」，选择「添加到主屏幕」，再点「添加」。第一次从主屏幕打开时，请保持联网，直到看到「已可离线使用」。";
    }
  };

  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  function ready() {
    if (sw.controller) state.textContent = navigator.onLine ? "已可离线使用" : "正在离线使用";
  }
  for (const event of ["online", "offline"]) window.addEventListener(event, ready);
  sw.addEventListener("controllerchange", ready);
  ready();
  sw.register("./sw.js", { updateViaCache: "none" })
    .then(registration => {
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state === "redundant" && !sw.controller)
          state.textContent = "离线准备失败，请联网后刷新";
      });
    })
    .catch(() => {
      if (!sw.controller) state.textContent = "暂时无法离线使用";
    });
})();
