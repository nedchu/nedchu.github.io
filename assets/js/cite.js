/* 论文资源：固定标签原位展开 BibTeX/摘要，并支持复制 BibTeX。 */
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
    var toggle = event.target.closest("[data-pub-toggle]");
    if (toggle) {
      var panel = document.getElementById(
        toggle.getAttribute("aria-controls") || "",
      );
      if (!panel) return;
      var opening = panel.hidden;
      panel.hidden = !panel.hidden;
      toggle.setAttribute("aria-expanded", String(!panel.hidden));

      if (opening) {
        var entry = toggle.closest(".pub-entry");
        var siblings = entry
          ? entry.querySelectorAll("[data-pub-toggle]")
          : [];
        siblings.forEach(function (sibling) {
          if (sibling === toggle) return;
          var siblingPanel = document.getElementById(
            sibling.getAttribute("aria-controls") || "",
          );
          if (!siblingPanel || siblingPanel.hidden) return;
          siblingPanel.hidden = true;
          sibling.setAttribute("aria-expanded", "false");
        });
      }

      if (opening && toggle.hasAttribute("data-copy-on-open")) {
        var source = panel.querySelector("code") || panel;
        var label = toggle.querySelector(".pub-toggle-label");
        var originalLabel = label ? label.dataset.label || label.textContent : "";
        copy(source.textContent || "").then(function (copied) {
          if (toggle.copyResetTimer) clearTimeout(toggle.copyResetTimer);
          toggle.setAttribute(
            "data-copy-state",
            copied ? "success" : "failure",
          );
          if (label) {
            label.textContent = copied ? labels.copied : labels.failed;
          }
          toggle.copyResetTimer = setTimeout(function () {
            toggle.removeAttribute("data-copy-state");
            if (label) label.textContent = originalLabel;
            toggle.copyResetTimer = null;
          }, 1500);
          announce(
            copied ? labels.copiedAnnouncement : labels.failedAnnouncement,
          );
        });
      }
      return;
    }
  });
})();
