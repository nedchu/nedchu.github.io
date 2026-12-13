(function () {
  "use strict";

  var wrapper = document.getElementById("search-wrapper");
  if (!wrapper) return;

  var modal = document.getElementById("search-modal");
  var input = document.getElementById("search-query");
  var output = document.getElementById("search-results");
  var closeButton = document.getElementById("close-search-button");
  var showButtons = [
    document.getElementById("search-button"),
    document.getElementById("search-button-mobile"),
  ].filter(Boolean);
  var entries = null;
  var loading = null;
  var visible = false;
  var previouslyFocused = null;
  var requestVersion = 0;

  var shortcutHint = document.getElementById("search-shortcut-hint");
  if (shortcutHint && !/Mac|iPhone|iPad/.test(navigator.platform)) {
    shortcutHint.textContent = "Ctrl K";
  }

  function isEditable(element) {
    if (!element) return false;
    return (
      element.tagName === "INPUT" ||
      element.tagName === "TEXTAREA" ||
      element.isContentEditable
    );
  }

  function show() {
    if (visible) return;
    loadIndex();
    previouslyFocused = document.activeElement;
    visible = true;
    document.body.style.overflow = "hidden";
    wrapper.style.visibility = "visible";
    input.focus();
  }

  function hide() {
    if (!visible) return;
    visible = false;
    document.body.style.overflow = "";
    wrapper.style.visibility = "hidden";
    input.value = "";
    output.replaceChildren();
    if (
      previouslyFocused &&
      typeof previouslyFocused.focus === "function" &&
      document.contains(previouslyFocused)
    ) {
      previouslyFocused.focus();
    } else if (document.activeElement) {
      document.activeElement.blur();
    }
    previouslyFocused = null;
  }

  function loadIndex() {
    if (entries || loading) return loading;
    var baseURL = wrapper.getAttribute("data-url").replace(/\/?$/, "/");
    loading = fetch(baseURL + "index.json")
      .then(function (response) {
        if (!response.ok) throw new Error("Search index request failed");
        return response.json();
      })
      .then(function (data) {
        entries = data;
        render(input.value);
      })
      .catch(function () {
        entries = [];
      })
      .finally(function () {
        loading = null;
      });
    return loading;
  }

  function plainText(value) {
    var documentNode = new DOMParser().parseFromString(value || "", "text/html");
    return documentNode.body.textContent || "";
  }

  function search(term) {
    var normalized = term.trim().toLocaleLowerCase();
    if (!normalized) return [];

    return entries
      .map(function (entry) {
        var title = (entry.title || "").toLocaleLowerCase();
        var section = (entry.section || "").toLocaleLowerCase();
        var body = plainText(entry.summary || entry.content || "").toLocaleLowerCase();
        var score = title.startsWith(normalized) ? 3 : title.includes(normalized) ? 2 : 0;
        if (section.includes(normalized)) score += 1;
        if (body.includes(normalized)) score += 1;
        return score ? { entry: entry, score: score } : null;
      })
      .filter(Boolean)
      .sort(function (left, right) {
        return (
          right.score - left.score ||
          left.entry.title.localeCompare(right.entry.title)
        );
      })
      .slice(0, 12);
  }

  function addResult(list, item) {
    var link = document.createElement("a");
    link.href = item.externalUrl || item.permalink;
    link.className =
      "flex items-center px-3 py-2 rounded-md appearance-none bg-neutral-100 dark:bg-neutral-700 focus:bg-primary-100 hover:bg-primary-100 dark:hover:bg-primary-900 dark:focus:bg-primary-900 focus:outline-dotted focus:outline-transparent focus:outline-2";
    if (item.externalUrl) {
      link.target = "_blank";
      link.rel = "noopener";
    }

    var content = document.createElement("div");
    content.className = "grow";

    var title = document.createElement("div");
    title.className = "-mb-1 text-lg font-bold";
    title.textContent = item.title;

    var meta = document.createElement("div");
    meta.className = "text-sm text-neutral-500 dark:text-neutral-400";
    meta.textContent = item.section || "";

    content.append(title, meta);

    var summary = plainText(item.summary).trim();
    if (summary) {
      var description = document.createElement("div");
      description.className = "text-sm italic";
      description.textContent = summary.slice(0, 180);
      content.append(description);
    }

    var arrow = document.createElement("div");
    arrow.className = "ml-2 text-neutral-500";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    link.append(content, arrow);
    var row = document.createElement("li");
    row.className = "mb-2";
    row.append(link);
    list.append(row);
  }

  function render(term) {
    if (!entries || !visible) return;
    var version = ++requestVersion;
    var results = search(term);
    if (version !== requestVersion) return;
    var list = document.createDocumentFragment();
    results.forEach(function (result) {
      addResult(list, result.entry);
    });
    output.replaceChildren(list);
  }

  showButtons.forEach(function (button) {
    button.addEventListener("click", show);
  });
  closeButton.addEventListener("click", hide);
  wrapper.addEventListener("click", function (event) {
    if (event.target === wrapper) hide();
  });
  modal.addEventListener("click", function (event) {
    event.stopPropagation();
  });
  modal.querySelector("form").addEventListener("submit", function (event) {
    event.preventDefault();
  });
  input.addEventListener("input", function () {
    render(input.value);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "/" && !visible && !isEditable(document.activeElement)) {
      event.preventDefault();
      show();
      return;
    }
    if (
      event.key &&
      event.key.toLowerCase() === "k" &&
      (event.metaKey || event.ctrlKey)
    ) {
      event.preventDefault();
      visible ? hide() : show();
      return;
    }
    if (event.key === "Escape") {
      hide();
      return;
    }
    if (!visible) return;

    var focusable = modal.querySelectorAll(
      'a[href], button, input, [tabindex="0"]'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.key === "Tab") {
      if (!modal.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    var links = Array.from(output.querySelectorAll("a"));
    if (!links.length) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      var current = links.indexOf(document.activeElement);
      if (document.activeElement === input) {
        (event.key === "ArrowDown" ? links[0] : links[links.length - 1]).focus();
      } else {
        var direction = event.key === "ArrowDown" ? 1 : -1;
        var next = current + direction;
        if (next < 0 || next >= links.length) input.focus();
        else links[next].focus();
      }
    } else if (event.key === "Enter" && document.activeElement === input) {
      event.preventDefault();
      links[0].focus();
    }
  });
})();
