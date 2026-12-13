/* Cite 按钮：点击把 data-bibtex 里的 BibTeX 直接写入剪贴板，不再展开预览。 */
(function () {
  var live;
  var script = document.currentScript;
  var labels = {
    copied: script?.dataset.copied || "Copied",
    failed: script?.dataset.copyFailed || "Copy failed",
    copiedAnnouncement:
      script?.dataset.copyAnnouncement || "BibTeX copied to clipboard",
    failedAnnouncement:
      script?.dataset.copyFailedAnnouncement || "Could not copy BibTeX",
  };

  // 复制结果对屏幕阅读器也要有反馈：按钮文字变了，但不能指望它被播报。
  function announce(message) {
    if (!live) {
      live = document.createElement("div");
      live.className = "sr-only";
      live.setAttribute("aria-live", "polite");
      document.body.appendChild(live);
    }
    live.textContent = "";
    setTimeout(function () {
      live.textContent = message;
    }, 30);
  }

  // 旧浏览器或非安全上下文：clipboard API 不可用时退回 execCommand。
  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard
        .writeText(text)
        .then(function () {
          return true;
        })
        .catch(function () {
          return legacyCopy(text);
        });
    }
    return Promise.resolve(legacyCopy(text));
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-bibtex]");
    if (!button) return;
    event.preventDefault();

    var label = button.textContent;
    copy(button.getAttribute("data-bibtex") || "").then(function (copied) {
      button.textContent = copied ? labels.copied : labels.failed;
      announce(
        copied ? labels.copiedAnnouncement : labels.failedAnnouncement,
      );
      setTimeout(function () {
        button.textContent = label;
      }, 1500);
    });
  });
})();
