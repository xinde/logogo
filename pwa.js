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
        "用 Safari 打开本页，轻点「分享」，选择「添加到主屏幕」，再点「添加」。第一次从主屏幕打开时，请保持联网，让应用下载离线资源。";
    }
  };

  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  const update = document.getElementById("update");
  const notice = document.getElementById("update-message");
  const refresh = document.getElementById("refresh");
  const later = document.getElementById("later");
  let applying = false;
  let activatedElsewhere = false;
  let controller = sw.controller;
  let timeout;

  function retry(text) {
    applying = false;
    refresh.disabled = later.disabled = false;
    notice.textContent = text;
  }

  function reloadEditor() {
    clearTimeout(timeout);
    try {
      sessionStorage.setItem(updateDraftKey, JSON.stringify({
        code: input.value,
        start: input.selectionStart,
        end: input.selectionEnd,
        scrollTop: input.scrollTop,
        scrollLeft: input.scrollLeft,
      }));
    } catch {
      retry("无法暂存代码，请先保存作品");
      return;
    }
    location.reload();
  }

  later.onclick = () => { update.hidden = true; };
  sw.addEventListener("controllerchange", () => {
    if (!sw.controller || sw.controller === controller) return;
    state.textContent = "";
    if (controller) {
      activatedElsewhere = true;
      if (applying) reloadEditor();
      else update.hidden = false;
    }
    controller = sw.controller;
  });
  sw.register("./sw.js", { updateViaCache: "none" })
    .then(registration => {
      function watchInstall() {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && sw.controller) update.hidden = false;
          if (worker.state === "redundant" && !sw.controller)
            state.textContent = "离线准备失败，请联网后刷新";
        });
      }
      registration.addEventListener("updatefound", watchInstall);
      watchInstall();
      if (registration.waiting && sw.controller) update.hidden = false;

      refresh.onclick = () => {
        const worker = registration.waiting;
        if (!worker && activatedElsewhere) return reloadEditor();
        if (!worker) return retry("新版正在准备，请稍后重试");
        applying = true;
        refresh.disabled = later.disabled = true;
        notice.textContent = "正在更新…";
        timeout = setTimeout(() => retry("更新超时，请重试"), 15000);
        worker.postMessage({ type: "APPLY_UPDATE" });
      };

      function checkForUpdate() {
        if (document.hidden || applying) return;
        if (registration.waiting || activatedElsewhere) {
          update.hidden = false;
          return;
        }
        if (!navigator.onLine || registration.installing) return;
        registration.update().catch(() => {});
      }
      window.addEventListener("online", checkForUpdate);
      document.addEventListener("visibilitychange", checkForUpdate);
      setInterval(checkForUpdate, 30 * 60 * 1000);
    })
    .catch(() => {
      if (!sw.controller) state.textContent = "暂时无法离线使用";
    });
})();
