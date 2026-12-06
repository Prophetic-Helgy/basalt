(function () {
  "use strict";

  if (window.__bchatLoaded) return;
  window.__bchatLoaded = true;

  /* ------------------------------------------------------------------ */
  /* Small utilities                                                     */
  /* ------------------------------------------------------------------ */

  var DB_NAME = "basalt-chat";
  var DB_VERSION = 1;
  var DB_STORE = "chats";
  var LOCAL_KEY = "basalt.chats.v1";
  var ACTIVE_KEY = "basalt.activeChat";

  var ICONS = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M8 3h8l-1.5 6 3 3v2H6.5v-2l3-3L8 3Z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5h.1a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 4 15 8-15 8 2.5-8L5 4Z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 18 5-5 3.5 3.5L16 13l4 4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/></svg>',
    retry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>',
    branch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10M18 11v1a4 4 0 0 1-4 4H8"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M7 13H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h2v10Zm10 0h-2a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h2v10Z"/></svg>',
    rename: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>',
    duplicate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>'
  };

  function $(id) {
    return document.getElementById(id);
  }

  function uid() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (e) { /* ignore */ }
    var bytes = new Uint8Array(16);
    try { crypto.getRandomValues(bytes); } catch (e) { for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256); }
    return Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }

  function newSessionId() {
    var bytes = new Uint8Array(12);
    try { crypto.getRandomValues(bytes); } catch (e) { for (var i = 0; i < 12; i++) bytes[i] = Math.floor(Math.random() * 256); }
    return Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* quota or disabled */ }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
  }

  function formatTime(ts) {
    if (!ts) return "";
    try {
      return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(new Date(ts));
    } catch (e) { return ""; }
  }

  function formatDate(ts) {
    if (!ts) return "";
    try {
      return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(ts));
    } catch (e) { return ""; }
  }

  function shortRowTime(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    var now = new Date();
    if (d.toDateString() === now.toDateString()) return formatTime(ts);
    var yesterday = new Date(now.getTime() - 86400000);
    if (d.toDateString() === yesterday.toDateString()) return "вчера";
    try {
      return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short" }).format(d);
    } catch (e) { return ""; }
  }

  function previewText(chat) {
    var last = chat.messages && chat.messages.length ? chat.messages[chat.messages.length - 1] : null;
    if (!last) return "Пустой чат";
    if (last.error) return "Ошибка";
    var text = (last.content || "").replace(/\s+/g, " ").trim();
    if (!text && last.reasoning) text = "Думает…";
    if (!text && last.images && last.images.length) text = "Изображение";
    if (!text) text = "Пустое сообщение";
    return text.length > 58 ? text.slice(0, 58) + "…" : text;
  }

  function deriveTitle(text, images) {
    var clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) return images && images.length ? "Изображения" : "Новый чат";
    var words = clean.split(" ");
    var title = words.slice(0, 6).join(" ");
    if (title.length > 52) title = title.slice(0, 52).trim();
    if (words.length > 6) title += "…";
    return title || "Новый чат";
  }

  function sanitizeFilename(name) {
    return String(name || "chat").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 90) || "chat";
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* ------------------------------------------------------------------ */
  /* Minimal, safe Markdown                                              */
  /* ------------------------------------------------------------------ */

  function inlineMarkdown(text) {
    var tokens = [];
    var s = String(text == null ? "" : text);

    function token(html) {
      tokens.push(html);
      return "\u0001T" + (tokens.length - 1) + "\u0001";
    }

    s = s.replace(/`([^`\n]+)`/g, function (_, code) {
      return token("<code>" + escapeHtml(code) + "</code>");
    });
    s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/[^\s)]+)\)/g, function (_, alt, url) {
      return token('<img src="' + escapeAttr(url) + '" alt="' + escapeAttr(alt) + '" loading="lazy">');
    });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (_, label, url) {
      return token('<a href="' + escapeAttr(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(label) + '</a>');
    });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, function (_, prefix, url) {
      return prefix + token('<a href="' + escapeAttr(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(url) + '</a>');
    });

    s = escapeHtml(s);
    s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    s = s.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
    s = s.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");

    s = s.replace(/\u0001T(\d+)\u0001/g, function (_, index) {
      return tokens[Number(index)] || "";
    });

    return s;
  }

  function renderMd(source) {
    var text = String(source == null ? "" : source).replace(/\r\n?/g, "\n");
    var out = [];
    var lines = text.split("\n");
    var i = 0;

    function flushParagraph(buffer) {
      if (!buffer.length) return;
      var body = buffer.map(function (line, index) {
        return index === 0 ? inlineMarkdown(line) : (index === buffer.length - 1 ? inlineMarkdown(line) : inlineMarkdown(line));
      }).join("<br>");
      out.push("<p>" + body + "</p>");
      buffer.length = 0;
    }

    while (i < lines.length) {
      var line = lines[i];

      if (/^\s*```/.test(line)) {
        var lang = line.replace(/^\s*```\s*/, "").trim();
        var code = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          code.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        out.push(
          '<div class="bchat-code"><div class="bchat-code-head"><span>' +
          escapeHtml(lang || "code") +
          '</span><button type="button" data-copy-code="1">копировать</button></div><pre><code>' +
          escapeHtml(code.join("\n")) +
          "</code></pre></div>"
        );
        continue;
      }

      if (!line.trim()) {
        i++;
        continue;
      }

      var heading = line.match(/^(#{1,6})\s+(.+)$/);
      if (heading) {
        var level = heading[1].length;
        out.push("<h" + level + ">" + inlineMarkdown(heading[2].trim()) + "</h" + level + ">");
        i++;
        continue;
      }

      if (/^\s*(?:---|\*\*\*|___)\s*$/.test(line)) {
        out.push("<hr>");
        i++;
        continue;
      }

      if (/^\s*>/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        out.push("<blockquote>" + quote.map(function (q) { return inlineMarkdown(q); }).join("<br>") + "</blockquote>");
        continue;
      }

      var ul = /^\s*[-*+]\s+(.+)$/;
      var ol = /^\s*\d+[.)]\s+(.+)$/;
      if (ul.test(line) || ol.test(line)) {
        var ordered = ol.test(line);
        var tag = ordered ? "ol" : "ul";
        var items = [];
        while (i < lines.length) {
          var m = lines[i].match(ordered ? ol : ul);
          if (!m) break;
          items.push("<li>" + inlineMarkdown(m[1]) + "</li>");
          i++;
        }
        out.push("<" + tag + ">" + items.join("") + "</" + tag + ">");
        continue;
      }

      if (line.indexOf("|") >= 0 && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
        var headerCells = line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|");
        var table = ["<table><thead><tr>"];
        headerCells.forEach(function (cell) { table.push("<th>" + inlineMarkdown(cell.trim()) + "</th>"); });
        table.push("</tr></thead><tbody>");
        i += 2;
        while (i < lines.length && lines[i].indexOf("|") >= 0 && lines[i].trim()) {
          var cells = lines[i].replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|");
          table.push("<tr>");
          cells.forEach(function (cell) { table.push("<td>" + inlineMarkdown(cell.trim()) + "</td>"); });
          table.push("</tr>");
          i++;
        }
        table.push("</tbody></table>");
        out.push(table.join(""));
        continue;
      }

      var paragraph = [line];
      i++;
      while (i < lines.length && lines[i].trim() &&
             !/^\s*```/.test(lines[i]) &&
             !/^(#{1,6})\s+/.test(lines[i]) &&
             !/^\s*>/.test(lines[i]) &&
             !/^\s*[-*+]\s+/.test(lines[i]) &&
             !/^\s*\d+[.)]\s+/.test(lines[i]) &&
             !/^\s*(?:---|\*\*\*|___)\s*$/.test(lines[i])) {
        paragraph.push(lines[i]);
        i++;
      }
      flushParagraph(paragraph);
    }

    return out.join("");
  }

  /* ------------------------------------------------------------------ */
  /* IndexedDB / localStorage persistence                                */
  /* ------------------------------------------------------------------ */

  var dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      var request;
      try {
        request = indexedDB.open(DB_NAME, DB_VERSION);
      } catch (e) {
        resolve(null);
        return;
      }
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, { keyPath: "id" });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { resolve(null); };
      request.onblocked = function () { resolve(null); };
    });
    return dbPromise;
  }

  function idbGetAll() {
    return openDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(DB_STORE, "readonly");
          var request = tx.objectStore(DB_STORE).getAll();
          request.onsuccess = function () { resolve(request.result || []); };
          request.onerror = function () { resolve([]); };
        } catch (e) {
          resolve([]);
        }
      });
    });
  }

  function idbPut(chat) {
    return openDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).put(chat);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
          tx.onabort = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function idbDelete(id) {
    return openDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).delete(id);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
          tx.onabort = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function readLocalChats() {
    try {
      var raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalChats() {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(state.chats));
      return true;
    } catch (e) {
      return false;
    }
  }

  var pendingSaves = Object.create(null);

  function saveSoon(chat) {
    if (!chat || !chat.id) return;
    if (pendingSaves[chat.id]) clearTimeout(pendingSaves[chat.id]);
    pendingSaves[chat.id] = setTimeout(function () {
      delete pendingSaves[chat.id];
      saveNow(chat);
    }, 650);
  }

  function saveNow(chat) {
    if (!chat || !chat.id) return Promise.resolve();
    if (pendingSaves[chat.id]) {
      clearTimeout(pendingSaves[chat.id]);
      delete pendingSaves[chat.id];
    }
    var copy;
    try { copy = JSON.parse(JSON.stringify(chat)); } catch (e) { copy = chat; }
    return idbPut(copy).then(function (ok) {
      if (!ok) writeLocalChats();
    });
  }

  function deleteChatStorage(id) {
    if (pendingSaves[id]) {
      clearTimeout(pendingSaves[id]);
      delete pendingSaves[id];
    }
    return idbDelete(id).then(function (ok) {
      if (!ok) writeLocalChats();
    });
  }

  function loadAllChats() {
    return idbGetAll().then(function (rows) {
      if (rows && rows.length) return rows;
      return readLocalChats();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Application state                                                   */
  /* ------------------------------------------------------------------ */

  var state = {
    chats: [],
    activeId: null,
    query: "",
    archivedView: false,
    models: [],
    model: "Qwen4-35B-A3B",
    status: "loading",
    statusText: "Проверка сервера…",
    generating: null,
    queue: [],
    attachments: [],
    autoScroll: true,
    slashOpen: false,
    slashIndex: 0,
    slashItems: []
  };

  function normalizeMessage(message) {
    if (!message || (message.role !== "user" && message.role !== "assistant")) return null;
    var msg = {
      id: message.id || uid(),
      role: message.role,
      content: typeof message.content === "string" ? message.content : "",
      reasoning: typeof message.reasoning === "string" ? message.reasoning : "",
      createdAt: message.createdAt || Date.now(),
      model: message.model || "",
      images: Array.isArray(message.images) ? message.images.filter(function (img) {
        return img && typeof img.dataUrl === "string";
      }).map(function (img) {
        return { name: String(img.name || "изображение"), dataUrl: img.dataUrl };
      }) : [],
      stats: message.stats || null,
      timings: message.timings || null,
      error: message.error || null,
      interrupted: !!message.interrupted,
      finishReason: message.finishReason || null,
      streaming: false
    };
    if (message.streaming) {
      msg.interrupted = true;
      if (!msg.content && !msg.reasoning && !msg.error) msg.error = "Генерация прервана при закрытии приложения.";
    }
    return msg;
  }

  function normalizeChat(chat) {
    if (!chat || typeof chat !== "object") return null;
    var now = Date.now();
    var normalized = {
      id: chat.id || uid(),
      title: String(chat.title || "Новый чат").trim() || "Новый чат",
      createdAt: chat.createdAt || now,
      updatedAt: chat.updatedAt || chat.createdAt || now,
      pinned: !!chat.pinned,
      archived: !!chat.archived,
      archivedAt: chat.archived ? (chat.archivedAt || chat.createdAt || now) : null,
      unread: !!chat.unread,
      sessionId: chat.sessionId || newSessionId(),
      model: chat.model || state.model,
      settings: {
        system: chat.settings && typeof chat.settings.system === "string" ? chat.settings.system : "",
        temperature: chat.settings && typeof chat.settings.temperature === "number" ? chat.settings.temperature : null,
        maxTokens: chat.settings && typeof chat.settings.maxTokens === "number" ? chat.settings.maxTokens : null
      },
      messages: Array.isArray(chat.messages) ? chat.messages.map(normalizeMessage).filter(Boolean) : []
    };
    return normalized;
  }

  function findChat(id) {
    for (var i = 0; i < state.chats.length; i++) {
      if (state.chats[i].id === id) return state.chats[i];
    }
    return null;
  }

  function activeChat() {
    return state.activeId ? findChat(state.activeId) : null;
  }

  function sortedChats() {
    var query = state.query.trim().toLowerCase();
    var list = state.chats.filter(function (chat) {
      return state.archivedView ? chat.archived : !chat.archived;
    });
    if (query) {
      list = list.filter(function (chat) {
        if (chat.title.toLowerCase().indexOf(query) >= 0) return true;
        return chat.messages.some(function (msg) {
          return (msg.content || "").toLowerCase().indexOf(query) >= 0 ||
                 (msg.reasoning || "").toLowerCase().indexOf(query) >= 0;
        });
      });
    }
    list.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }

  function archivedCount() {
    return state.chats.filter(function (chat) { return chat.archived; }).length;
  }

  function pruneArchived() {
    var cutoff = Date.now() - 7 * 86400000;
    var removed = state.chats.filter(function (chat) {
      return chat.archived && chat.archivedAt && chat.archivedAt < cutoff;
    });
    if (!removed.length) return 0;
    state.chats = state.chats.filter(function (chat) {
      return !(chat.archived && chat.archivedAt && chat.archivedAt < cutoff);
    });
    removed.forEach(function (chat) { deleteChatStorage(chat.id); });
    return removed.length;
  }

  /* ------------------------------------------------------------------ */
  /* DOM                                                                 */
  /* ------------------------------------------------------------------ */

  var root = document.createElement("div");
  root.id = "bchat-root";
  root.innerHTML = [
    '<aside class="bchat-sidebar" aria-label="История чатов">',
      '<div class="bchat-brand">',
        '<img src="web/mark.svg" alt="" width="30" height="30">',
        '<span class="bchat-wordmark">Basalt</span>',
        '<span class="bchat-version">chat</span>',
      '</div>',
      '<button class="bchat-new" id="bchat-new" type="button" aria-label="Новый чат">' + ICONS.plus + '<span>Новый чат</span></button>',
      '<div class="bchat-search" id="bchat-search-wrap">',
        ICONS.search,
        '<input id="bchat-search" type="search" placeholder="Поиск по чатам" autocomplete="off" spellcheck="false" aria-label="Поиск по чатам">',
        '<button class="bchat-clear" id="bchat-search-clear" type="button" aria-label="Очистить поиск">' + ICONS.x + '</button>',
      '</div>',
      '<div class="bchat-list-head"><span id="bchat-list-label">Чаты</span><button id="bchat-archive-toggle" type="button">Архив</button></div>',
      '<div class="bchat-list" id="bchat-list" role="list"></div>',
      '<div class="bchat-side-foot">',
        '<button class="bchat-model" id="bchat-model-btn" type="button" title="Модель и статус сервера">',
          '<span class="bchat-status-dot" id="bchat-status-dot"></span>',
          '<span class="bchat-model-name" id="bchat-model-name">Qwen4-35B-A3B</span>',
        '</button>',
        '<button class="bchat-side-link" id="bchat-dashboard-btn" type="button">' + ICONS.dashboard + '<span>Дашборд Basalt</span></button>',
      '</div>',
    '</aside>',
    '<div class="bchat-backdrop" id="bchat-backdrop"></div>',
    '<main class="bchat-main">',
      '<header class="bchat-top">',
        '<button class="bchat-menu-btn" id="bchat-menu-btn" type="button" aria-label="Открыть историю чатов">' + ICONS.menu + '</button>',
        '<div class="bchat-title-wrap"><h1 class="bchat-title" id="bchat-title">Новый чат</h1><div class="bchat-subtitle" id="bchat-subtitle">Начните диалог</div></div>',
        '<div class="bchat-actions">',
          '<button class="bchat-icon-btn" id="bchat-export-btn" type="button" title="Экспорт чата" aria-label="Экспорт чата">' + ICONS.download + '</button>',
          '<button class="bchat-icon-btn" id="bchat-settings-btn" type="button" title="Настройки чата" aria-label="Настройки чата">' + ICONS.settings + '</button>',
          '<button class="bchat-icon-btn" id="bchat-more-btn" type="button" title="Действия с чатом" aria-label="Действия с чатом">' + ICONS.more + '</button>',
        '</div>',
      '</header>',
      '<div class="bchat-scroll" id="bchat-scroll">',
        '<div class="bchat-thread" id="bchat-thread"></div>',
        '<div class="bchat-empty" id="bchat-empty">',
          '<img class="bchat-empty-logo" src="web/mark.svg" alt="Basalt">',
          '<h2 class="bchat-empty-title">С чего начнём?</h2>',
          '<p class="bchat-empty-copy">Qwen4-35B-A3B работает локально на этой машине. Спросите что угодно — ответ появится здесь, без интернета и облака.</p>',
          '<div class="bchat-suggestions">',
            '<button class="bchat-suggestion" type="button" data-prompt="Объясни простыми словами, как работает MoE-модель.">Как работает MoE</button>',
            '<button class="bchat-suggestion" type="button" data-prompt="Составь план локального запуска большой языковой модели на RTX 5090.">План локального запуска</button>',
            '<button class="bchat-suggestion" type="button" data-prompt="Сравни vLLM, SGLang и Basalt для локального инференса.">Сравнить движки</button>',
            '<button class="bchat-suggestion" type="button" data-prompt="Помоги разобраться с ошибкой в моём коде.">Разобрать ошибку</button>',
          '</div>',
        '</div>',
      '</div>',
      '<button class="bchat-scroll-bottom" id="bchat-scroll-bottom" type="button" aria-label="К последнему сообщению" hidden>' + ICONS.down + '</button>',
      '<div class="bchat-composer-wrap">',
        '<div class="bchat-composer">',
          '<div class="bchat-attach-strip" id="bchat-attach-strip"></div>',
          '<div class="bchat-form" id="bchat-form">',
            '<textarea class="bchat-input" id="bchat-input" rows="1" placeholder="Сообщение для Qwen4…" aria-label="Сообщение"></textarea>',
            '<div class="bchat-composer-bar">',
              '<button class="bchat-tool-btn" id="bchat-attach-btn" type="button" title="Прикрепить изображения" aria-label="Прикрепить изображения">' + ICONS.image + '</button>',
              '<span class="bchat-hint"><kbd>Enter</kbd> отправить · <kbd>Shift+Enter</kbd> перенос</span>',
              '<button class="bchat-stop" id="bchat-stop" type="button" hidden>' + ICONS.stop + '<span>Стоп</span></button>',
              '<button class="bchat-send" id="bchat-send" type="button" title="Отправить" aria-label="Отправить">' + ICONS.send + '</button>',
            '</div>',
          '</div>',
          '<div class="bchat-composer-foot"><span id="bchat-foot-status">Готово</span><span id="bchat-queue-status"></span></div>',
        '</div>',
      '</div>',
    '</main>',
    '<div class="bchat-slash" id="bchat-slash" role="listbox" aria-label="Команды"></div>',
    '<div class="bchat-menu" id="bchat-menu" popover></div>',
    '<div class="bchat-toast" id="bchat-toast" role="status" aria-live="polite"></div>',
    '<dialog class="bchat-dialog" id="bchat-dialog"></dialog>',
    '<input id="bchat-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden>'
  ].join("");
  document.body.appendChild(root);

  var returnButton = document.createElement("button");
  returnButton.id = "bchat-return";
  returnButton.type = "button";
  returnButton.innerHTML = ICONS.back + '<span>Назад в чат</span>';
  document.body.appendChild(returnButton);

  var refs = {
    root: root,
    newButton: $("bchat-new"),
    searchWrap: $("bchat-search-wrap"),
    search: $("bchat-search"),
    searchClear: $("bchat-search-clear"),
    listLabel: $("bchat-list-label"),
    archiveToggle: $("bchat-archive-toggle"),
    list: $("bchat-list"),
    modelButton: $("bchat-model-btn"),
    modelName: $("bchat-model-name"),
    statusDot: $("bchat-status-dot"),
    dashboardButton: $("bchat-dashboard-btn"),
    backdrop: $("bchat-backdrop"),
    menuButton: $("bchat-menu-btn"),
    title: $("bchat-title"),
    subtitle: $("bchat-subtitle"),
    exportButton: $("bchat-export-btn"),
    settingsButton: $("bchat-settings-btn"),
    moreButton: $("bchat-more-btn"),
    scroll: $("bchat-scroll"),
    thread: $("bchat-thread"),
    empty: $("bchat-empty"),
    scrollBottom: $("bchat-scroll-bottom"),
    attachStrip: $("bchat-attach-strip"),
    form: $("bchat-form"),
    input: $("bchat-input"),
    attachButton: $("bchat-attach-btn"),
    stopButton: $("bchat-stop"),
    sendButton: $("bchat-send"),
    footStatus: $("bchat-foot-status"),
    queueStatus: $("bchat-queue-status"),
    slash: $("bchat-slash"),
    menu: $("bchat-menu"),
    toast: $("bchat-toast"),
    dialog: $("bchat-dialog"),
    file: $("bchat-file")
  };

  /* ------------------------------------------------------------------ */
  /* Toast, dialogs and popover menus                                    */
  /* ------------------------------------------------------------------ */

  var toastTimer = 0;

  function toast(message, isError) {
    refs.toast.textContent = message;
    refs.toast.classList.toggle("is-error", !!isError);
    refs.toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      refs.toast.classList.remove("is-visible");
    }, 3200);
  }

  var dialogResolve = null;

  function collectDialogValues(dialog) {
    var values = {};
    dialog.querySelectorAll("[data-field]").forEach(function (field) {
      values[field.getAttribute("data-field")] = field.type === "checkbox" ? field.checked : field.value;
    });
    return values;
  }

  refs.dialog.addEventListener("close", function () {
    if (!dialogResolve) return;
    var resolve = dialogResolve;
    dialogResolve = null;
    resolve({
      ok: refs.dialog.returnValue === "ok",
      values: collectDialogValues(refs.dialog)
    });
  });

  function openDialog(options) {
    if (dialogResolve) {
      var previous = dialogResolve;
      dialogResolve = null;
      try { refs.dialog.close(); } catch (e) { /* ignore */ }
      previous({ ok: false, values: collectDialogValues(refs.dialog) });
    }

    return new Promise(function (resolve) {
      dialogResolve = resolve;
      refs.dialog.returnValue = "";

      var cancelButton = options.cancel === false ? "" :
        '<button class="bchat-dialog-btn" type="button" data-dialog-cancel="1">' + escapeHtml(options.cancel || "Отмена") + "</button>";
      var confirmClass = "bchat-dialog-btn " + (options.danger ? "bchat-danger" : "bchat-primary");

      refs.dialog.innerHTML =
        '<div class="bchat-dialog-body">' +
          '<h2 class="bchat-dialog-title">' + escapeHtml(options.title || "Basalt") + "</h2>" +
          (options.message ? '<p class="bchat-dialog-copy">' + escapeHtml(options.message) + "</p>" : "") +
          (options.html || "") +
          '<div class="bchat-dialog-actions">' +
            cancelButton +
            '<button class="' + confirmClass + '" type="button" data-dialog-confirm="1">' + escapeHtml(options.confirm || "OK") + "</button>" +
          "</div>" +
        "</div>";

      var confirm = refs.dialog.querySelector("[data-dialog-confirm]");
      var cancel = refs.dialog.querySelector("[data-dialog-cancel]");

      function submit() {
        var values = collectDialogValues(refs.dialog);
        if (options.validate) {
          var problem = options.validate(values);
          if (problem) {
            toast(problem, true);
            return;
          }
        }
        if (options.onConfirm && options.onConfirm(values) === false) return;
        refs.dialog.returnValue = "ok";
        refs.dialog.close();
      }

      confirm.addEventListener("click", submit);
      if (cancel) cancel.addEventListener("click", function () {
        refs.dialog.returnValue = "";
        refs.dialog.close();
      });

      refs.dialog.querySelectorAll("input, textarea").forEach(function (field) {
        field.addEventListener("keydown", function (event) {
          if (event.key === "Enter" && !event.shiftKey && field.tagName === "INPUT") {
            event.preventDefault();
            submit();
          }
        });
      });

      refs.dialog.showModal();

      var focusField = refs.dialog.querySelector("[autofocus], input, textarea, select");
      if (focusField) {
        setTimeout(function () {
          try {
            focusField.focus();
            if (focusField.select) focusField.select();
          } catch (e) { /* ignore */ }
        }, 0);
      }
      if (options.onMount) options.onMount(refs.dialog);
    });
  }

  function closeMenu() {
    try {
      if (refs.menu.matches(":popover-open")) refs.menu.hidePopover();
    } catch (e) { /* ignore */ }
  }

  function openMenu(anchor, items) {
    closeMenu();
    refs.menu.innerHTML = items.map(function (item) {
      if (item.separator) return '<div class="bchat-menu-sep"></div>';
      return '<button type="button" class="bchat-menu-btn-item' + (item.danger ? " is-danger" : "") + '" data-menu-item="' + escapeAttr(item.label) + '">' +
        (item.icon || "") + "<span>" + escapeHtml(item.label) + "</span></button>";
    }).join("");

    var buttons = refs.menu.querySelectorAll("[data-menu-item]");
    buttons.forEach(function (button, index) {
      var item = items.filter(function (candidate) { return !candidate.separator; })[index];
      button.addEventListener("click", function () {
        closeMenu();
        if (item && item.action) item.action();
      });
    });

    try {
      refs.menu.showPopover();
    } catch (e) {
      toast("Меню недоступно в этом окне", true);
      return;
    }

    var rect = anchor.getBoundingClientRect();
    var width = refs.menu.offsetWidth || 190;
    var height = refs.menu.offsetHeight || 180;
    var left = rect.right - width;
    if (left < 8) left = 8;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
    var top = rect.bottom + 5;
    if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 5);
    refs.menu.style.left = left + "px";
    refs.menu.style.top = top + "px";
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  function renderSidebar() {
    var list = sortedChats();
    var count = archivedCount();
    refs.list.innerHTML = "";

    refs.listLabel.textContent = state.archivedView ? "Архив" : "Чаты";
    refs.archiveToggle.textContent = state.archivedView ? "Активные" : (count ? "Архив (" + count + ")" : "Архив");

    if (!list.length) {
      var empty = document.createElement("div");
      empty.className = "bchat-empty-list";
      if (state.query.trim()) empty.textContent = "Ничего не найдено.";
      else if (state.archivedView) empty.textContent = "Архив пуст. Сюда попадают чаты, которые вы убрали из списка.";
      else empty.textContent = "Пока нет чатов. Начните новый диалог.";
      refs.list.appendChild(empty);
      return;
    }

    list.forEach(function (chat) {
      var row = document.createElement("div");
      row.className = "bchat-row" + (chat.id === state.activeId ? " is-active" : "") + (chat.archived ? " is-archived" : "");
      row.setAttribute("role", "listitem");

      var open = document.createElement("button");
      open.type = "button";
      open.className = "bchat-open";
      open.innerHTML =
        '<span class="bchat-row-top">' +
          (chat.pinned ? '<span class="bchat-pin">' + ICONS.pin + "</span>" : "") +
          '<span class="bchat-row-title">' + escapeHtml(chat.title) + "</span>" +
        "</span>" +
        '<span class="bchat-row-meta">' +
          (chat.unread ? '<span class="bchat-dot"></span>' : "") +
          '<span>' + escapeHtml(shortRowTime(chat.updatedAt)) + "</span>" +
          '<span class="bchat-row-preview">' + escapeHtml(previewText(chat)) + "</span>" +
        "</span>";
      open.addEventListener("click", function () {
        setActive(chat.id);
      });
      row.appendChild(open);

      var more = document.createElement("button");
      more.type = "button";
      more.className = "bchat-more";
      more.innerHTML = ICONS.more;
      more.setAttribute("aria-label", "Действия с чатом");
      more.addEventListener("click", function (event) {
        event.stopPropagation();
        openMenu(more, chatMenuItems(chat));
      });
      row.appendChild(more);
      refs.list.appendChild(row);
    });
  }

  function renderTitle() {
    var chat = activeChat();
    refs.title.textContent = chat ? chat.title : "Новый чат";
    if (!chat) {
      refs.subtitle.textContent = "Начните диалог";
    } else if (state.generating && state.generating.chatId === chat.id) {
      refs.subtitle.textContent = "Генерирует · " + (chat.model || state.model);
    } else {
      refs.subtitle.textContent = chat.messages.length + " сообщений · " + (chat.model || state.model);
    }
    refs.exportButton.disabled = !chat;
    refs.settingsButton.disabled = !chat;
    refs.moreButton.disabled = !chat;
  }

  function renderEmptyState() {
    var chat = activeChat();
    var isEmpty = !chat || !chat.messages.length;
    refs.empty.hidden = !isEmpty;
    if (!chat) refs.thread.innerHTML = "";
  }

  function createMessageElement(message, isLastAssistant) {
    var el = document.createElement("article");
    el.className = "bchat-msg " + message.role + (message.streaming ? " streaming" : "");
    el.dataset.mid = message.id;

    var who = message.role === "user" ? "Вы" : "Basalt";
    el.innerHTML =
      '<div class="bchat-msg-head"><span class="bchat-msg-who">' + who + "</span>" +
      '<span class="bchat-msg-time">' + escapeHtml(formatTime(message.createdAt)) + "</span></div>";

    if (message.role === "user") {
      var bubble = document.createElement("div");
      bubble.className = "bchat-bubble";
      bubble.textContent = message.content;
      el.appendChild(bubble);

      if (message.images && message.images.length) {
        var photos = document.createElement("div");
        photos.className = "bchat-photo-strip";
        message.images.forEach(function (image) {
          var frame = document.createElement("div");
          frame.className = "bchat-photo";
          var img = document.createElement("img");
          img.src = image.dataUrl;
          img.alt = image.name || "изображение";
          img.loading = "lazy";
          frame.appendChild(img);
          photos.appendChild(frame);
        });
        el.appendChild(photos);
      }
    } else {
      var reasoning = document.createElement("details");
      reasoning.className = "bchat-reasoning";
      reasoning.hidden = !message.reasoning;
      reasoning.innerHTML = "<summary>Размышление</summary><div class=\"bchat-reasoning-text\"></div>";
      reasoning.querySelector(".bchat-reasoning-text").textContent = message.reasoning || "";
      if (message.streaming && message.reasoning) reasoning.open = true;
      el.appendChild(reasoning);

      var body = document.createElement("div");
      body.className = "bchat-md";
      body.innerHTML = message.content ? renderMd(message.content) : (message.streaming ? '<span class="bchat-thinking">Думает…</span>' : "");
      el.appendChild(body);

      var error = document.createElement("div");
      error.className = "bchat-msg-error";
      error.hidden = !message.error;
      error.textContent = message.error || "";
      el.appendChild(error);

      var stats = document.createElement("div");
      stats.className = "bchat-msg-stats";
      stats.hidden = !message.stats && !message.timings;
      stats.innerHTML = formatStats(message);
      el.appendChild(stats);
    }

    var actions = document.createElement("div");
    actions.className = "bchat-msg-actions";
    var buttons = [];
    buttons.push(actionButton("copy", "Копировать", ICONS.copy, message.id));
    if (message.role === "assistant") {
      if (isLastAssistant) buttons.push(actionButton("retry", "Повторить", ICONS.retry, message.id));
      buttons.push(actionButton("branch", "Ветка", ICONS.branch, message.id));
    }
    buttons.push(actionButton("quote", "Цитировать", ICONS.quote, message.id));
    actions.innerHTML = buttons.join("");
    el.appendChild(actions);
    return el;
  }

  function actionButton(action, label, icon, messageId) {
    return '<button type="button" class="bchat-msg-action" data-act="' + action + '" data-mid="' + escapeAttr(messageId) + '">' +
      icon + "<span>" + escapeHtml(label) + "</span></button>";
  }

  function formatStats(message) {
    var bits = [];
    var usage = message.stats || {};
    var timings = message.timings || {};
    var completion = typeof usage.completion_tokens === "number" ? usage.completion_tokens : null;
    var prompt = typeof usage.prompt_tokens === "number" ? usage.prompt_tokens : null;
    if (completion !== null) bits.push("↑ " + completion + " ток.");
    if (prompt !== null) bits.push("вход " + prompt);
    var tps = null;
    Object.keys(timings).forEach(function (key) {
      if (tps !== null) return;
      if (/tokens?_?per_?s|tok_?s|per_second|predicted_per/i.test(key) && typeof timings[key] === "number") {
        tps = timings[key];
      }
    });
    if (tps !== null && isFinite(tps)) bits.push(tps.toFixed(1) + " tok/s");
    if (typeof timings.ttft_ms === "number") bits.push("TTFT " + Math.round(timings.ttft_ms) + " мс");
    if (!bits.length && message.content) bits.push(message.content.length + " симв.");
    return bits.map(function (bit) {
      return '<span class="' + (/tok\/s|TTFT/.test(bit) ? "bchat-stats-ok" : "") + '">' + escapeHtml(bit) + "</span>";
    }).join("");
  }

  function updateAssistantElement(el, message) {
    el.classList.toggle("streaming", !!message.streaming);
    var reasoning = el.querySelector(".bchat-reasoning");
    if (reasoning) {
      reasoning.hidden = !message.reasoning;
      reasoning.querySelector(".bchat-reasoning-text").textContent = message.reasoning || "";
      if (message.reasoning && message.streaming) reasoning.open = true;
    }
    var body = el.querySelector(".bchat-md");
    if (body) {
      body.innerHTML = message.content ? renderMd(message.content) :
        (message.streaming ? '<span class="bchat-thinking">Думает…</span>' : "");
    }
    var error = el.querySelector(".bchat-msg-error");
    if (error) {
      error.hidden = !message.error;
      error.textContent = message.error || "";
    }
    var stats = el.querySelector(".bchat-msg-stats");
    if (stats) {
      stats.hidden = !message.stats && !message.timings;
      stats.innerHTML = formatStats(message);
    }
  }

  function renderThread(chat) {
    refs.thread.innerHTML = "";
    if (!chat || !chat.messages.length) {
      renderEmptyState();
      return;
    }
    refs.empty.hidden = true;

    var lastAssistantId = null;
    for (var i = chat.messages.length - 1; i >= 0; i--) {
      if (chat.messages[i].role === "assistant") {
        lastAssistantId = chat.messages[i].id;
        break;
      }
    }

    var fragment = document.createDocumentFragment();
    chat.messages.forEach(function (message) {
      fragment.appendChild(createMessageElement(message, message.id === lastAssistantId));
    });
    refs.thread.appendChild(fragment);
  }

  function renderAttachments() {
    refs.attachStrip.innerHTML = "";
    state.attachments.forEach(function (attachment, index) {
      var frame = document.createElement("div");
      frame.className = "bchat-photo";
      var img = document.createElement("img");
      img.src = attachment.dataUrl;
      img.alt = attachment.name || "изображение";
      frame.appendChild(img);
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "bchat-photo-remove";
      remove.innerHTML = ICONS.x;
      remove.setAttribute("aria-label", "Убрать изображение");
      remove.addEventListener("click", function () {
        state.attachments.splice(index, 1);
        renderAttachments();
        updateComposerState();
      });
      frame.appendChild(remove);
      refs.attachStrip.appendChild(frame);
    });
  }

  function updateComposerState() {
    refs.sendButton.disabled = !refs.input.value.trim() && !state.attachments.length;
    refs.stopButton.hidden = !state.generating;
    if (state.generating) {
      var chat = findChat(state.generating.chatId);
      refs.footStatus.textContent = "Генерирует" + (chat ? " · " + chat.title : "") + "…";
    } else if (state.status === "error") {
      refs.footStatus.textContent = state.statusText || "Сервер не отвечает";
    } else {
      refs.footStatus.textContent = "Готово · " + state.model;
    }
    refs.queueStatus.textContent = state.queue.length ? "В очереди: " + state.queue.length : "";
    refs.modelName.textContent = state.model || "Qwen4-35B-A3B";
    refs.statusDot.className = "bchat-status-dot " + (state.status === "ready" ? "is-loaded" : state.status === "error" ? "is-error" : "is-loading");
    refs.modelButton.title = state.status === "ready" ? "Модель загружена: " + state.model : state.statusText;
  }

  function renderAll() {
    renderSidebar();
    renderTitle();
    renderThread(activeChat());
    renderAttachments();
    updateComposerState();
    updateScrollButton();
    updateSlashMenu();
  }

  function autoGrowInput() {
    refs.input.style.height = "auto";
    refs.input.style.height = Math.min(refs.input.scrollHeight, 230) + "px";
  }

  function scrollToBottom(force) {
    var scroller = refs.scroll;
    var nearBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 120;
    if (force || nearBottom) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }

  function updateScrollButton() {
    var scroller = refs.scroll;
    var far = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > 180;
    refs.scrollBottom.hidden = !far;
  }

  function closeSidebar() {
    refs.root.classList.remove("bchat-sidebar-open");
  }

  function openSidebar() {
    refs.root.classList.add("bchat-sidebar-open");
  }

  function setActive(id) {
    state.activeId = id || null;
    storageSet(ACTIVE_KEY, state.activeId || "");
    var chat = id ? findChat(id) : null;
    if (chat && chat.unread) {
      chat.unread = false;
      saveSoon(chat);
    }
    closeMenu();
    closeSidebar();
    renderAll();
    if (chat) {
      setTimeout(function () {
        scrollToBottom(true);
        refs.input.focus();
      }, 30);
    }
  }

  function createChat() {
    var chat = {
      id: uid(),
      title: "Новый чат",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      pinned: false,
      archived: false,
      archivedAt: null,
      unread: false,
      sessionId: newSessionId(),
      model: state.model,
      settings: { system: "", temperature: null, maxTokens: null },
      messages: []
    };
    state.chats.push(chat);
    saveNow(chat);
    return chat;
  }

  function newChat() {
    var active = activeChat();
    if (active && !active.messages.length && !active.archived) {
      setActive(active.id);
      refs.input.focus();
      return active;
    }
    var chat = createChat();
    setActive(chat.id);
    return chat;
  }

  function ensureChat() {
    var chat = activeChat();
    if (chat) return chat;
    chat = createChat();
    state.activeId = chat.id;
    storageSet(ACTIVE_KEY, chat.id);
    renderAll();
    return chat;
  }

  function chatMenuItems(chat) {
    return [
      { label: "Переименовать", icon: ICONS.rename, action: function () { renameChat(chat.id); } },
      { label: chat.pinned ? "Открепить" : "Закрепить", icon: ICONS.pin, action: function () { togglePin(chat.id); } },
      { label: "Дублировать", icon: ICONS.duplicate, action: function () { duplicateChat(chat.id); } },
      { separator: true },
      { label: "Экспорт Markdown", icon: ICONS.download, action: function () { exportChat(chat.id, "md"); } },
      { label: "Экспорт JSON", icon: ICONS.download, action: function () { exportChat(chat.id, "json"); } },
      { separator: true },
      { label: chat.archived ? "Вернуть из архива" : "В архив", icon: ICONS.archive, action: function () { archiveChat(chat.id); } },
      { label: "Удалить", icon: ICONS.trash, danger: true, action: function () { deleteChat(chat.id); } }
    ];
  }

  function renameChat(id) {
    var chat = findChat(id);
    if (!chat) return;
    openDialog({
      title: "Переименовать чат",
      html: '<input class="bchat-dialog-input" data-field="title" maxlength="120" value="' + escapeAttr(chat.title) + '" autofocus>',
      confirm: "Сохранить",
      onMount: function (dialog) {
        var input = dialog.querySelector("[data-field=title]");
        if (input) input.select();
      },
      validate: function (values) {
        return values.title.trim() ? null : "Название не может быть пустым.";
      }
    }).then(function (result) {
      if (!result.ok) return;
      chat.title = result.values.title.trim().slice(0, 120);
      chat.updatedAt = Date.now();
      saveNow(chat);
      renderSidebar();
      renderTitle();
      toast("Чат переименован");
    });
  }

  function togglePin(id) {
    var chat = findChat(id);
    if (!chat) return;
    chat.pinned = !chat.pinned;
    saveNow(chat);
    renderSidebar();
    toast(chat.pinned ? "Чат закреплён" : "Чат откреплён");
  }

  function duplicateChat(id) {
    var source = findChat(id);
    if (!source) return;
    var now = Date.now();
    var copy = {
      id: uid(),
      title: source.title + " (копия)",
      createdAt: now,
      updatedAt: now,
      pinned: false,
      archived: false,
      archivedAt: null,
      unread: false,
      sessionId: newSessionId(),
      model: source.model,
      settings: {
        system: source.settings.system,
        temperature: source.settings.temperature,
        maxTokens: source.settings.maxTokens
      },
      messages: source.messages.map(function (message) {
        return {
          id: uid(),
          role: message.role,
          content: message.content,
          reasoning: message.reasoning,
          createdAt: message.createdAt,
          model: message.model,
          images: message.images.map(function (image) { return { name: image.name, dataUrl: image.dataUrl }; }),
          stats: message.stats,
          timings: message.timings,
          error: message.error,
          interrupted: message.interrupted,
          finishReason: message.finishReason,
          streaming: false
        };
      })
    };
    state.chats.push(copy);
    saveNow(copy);
    setActive(copy.id);
    toast("Создана копия чата");
  }

  function archiveChat(id) {
    var chat = findChat(id);
    if (!chat) return;
    chat.archived = !chat.archived;
    chat.archivedAt = chat.archived ? Date.now() : null;
    saveNow(chat);
    if (chat.archived && state.activeId === chat.id) {
      state.activeId = null;
      storageSet(ACTIVE_KEY, "");
    }
    renderAll();
    toast(chat.archived ? "Чат в архиве (хранится 7 дней)" : "Чат возвращён из архива");
  }

  function deleteChat(id) {
    var chat = findChat(id);
    if (!chat) return;
    openDialog({
      title: "Удалить чат?",
      message: "«" + chat.title + "» и все сообщения будут удалены без возможности восстановления.",
      confirm: "Удалить",
      danger: true
    }).then(function (result) {
      if (!result.ok) return;
      state.chats = state.chats.filter(function (item) { return item.id !== id; });
      if (state.activeId === id) {
        state.activeId = null;
        storageSet(ACTIVE_KEY, "");
      }
      deleteChatStorage(id);
      renderAll();
      toast("Чат удалён");
    });
  }

  function clearChat() {
    var chat = activeChat();
    if (!chat) return;
    if (!chat.messages.length) {
      toast("Чат уже пуст");
      return;
    }
    openDialog({
      title: "Очистить чат?",
      message: "Все сообщения в «" + chat.title + "» будут удалены, сам чат останется.",
      confirm: "Очистить",
      danger: true
    }).then(function (result) {
      if (!result.ok) return;
      chat.messages = [];
      chat.updatedAt = Date.now();
      saveNow(chat);
      renderAll();
      toast("Чат очищен");
    });
  }

  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
  }

  function exportChat(id, format) {
    var chat = id ? findChat(id) : activeChat();
    if (!chat) {
      toast("Сначала выберите или создайте чат", true);
      return;
    }
    if (!chat.messages.length) {
      toast("В чате пока нет сообщений", true);
      return;
    }
    var base = sanitizeFilename(chat.title);
    if (format === "json") {
      downloadText(base + ".json", JSON.stringify({
        exportedAt: new Date().toISOString(),
        application: "Basalt",
        chat: chat
      }, null, 2), "application/json;charset=utf-8");
      toast("Экспорт JSON готов");
      return;
    }

    var lines = ["# " + chat.title, "", "_Экспорт Basalt · " + formatDate(Date.now()) + " · модель: " + (chat.model || state.model) + "_", ""];
    chat.messages.forEach(function (message) {
      lines.push("---", "");
      lines.push("**" + (message.role === "user" ? "Вы" : "Basalt") + "** · " + formatDate(message.createdAt));
      lines.push("");
      if (message.content) lines.push(message.content);
      if (message.images && message.images.length) {
        lines.push("", "_Изображения: " + message.images.map(function (image) { return image.name; }).join(", ") + "_");
      }
      if (message.reasoning) {
        lines.push("", "> **Размышление**", "", message.reasoning.split("\n").map(function (line) { return "> " + line; }).join("\n"));
      }
      if (message.error) lines.push("", "> ⚠ " + message.error);
      lines.push("");
    });
    downloadText(base + ".md", lines.join("\n"), "text/markdown;charset=utf-8");
    toast("Экспорт Markdown готов");
  }

  function branchFromMessage(messageId) {
    var chat = activeChat();
    if (!chat) return;
    var index = chat.messages.findIndex(function (message) { return message.id === messageId; });
    if (index < 0) return;
    var now = Date.now();
    var branch = {
      id: uid(),
      title: chat.title + " — ветка",
      createdAt: now,
      updatedAt: now,
      pinned: false,
      archived: false,
      archivedAt: null,
      unread: false,
      sessionId: newSessionId(),
      model: chat.model,
      settings: {
        system: chat.settings.system,
        temperature: chat.settings.temperature,
        maxTokens: chat.settings.maxTokens
      },
      messages: chat.messages.slice(0, index + 1).map(function (message) {
        return {
          id: uid(),
          role: message.role,
          content: message.content,
          reasoning: message.reasoning,
          createdAt: message.createdAt,
          model: message.model,
          images: message.images.map(function (image) { return { name: image.name, dataUrl: image.dataUrl }; }),
          stats: message.stats,
          timings: message.timings,
          error: message.error,
          interrupted: message.interrupted,
          finishReason: message.finishReason,
          streaming: false
        };
      })
    };
    state.chats.push(branch);
    saveNow(branch);
    setActive(branch.id);
    toast("Создана ветка чата");
  }

  function copyText(text) {
    if (!text) {
      toast("Нечего копировать");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("Скопировано");
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      toast("Скопировано");
    } catch (e) {
      toast("Не удалось скопировать", true);
    }
  }

  function quoteMessage(messageId) {
    var chat = activeChat();
    if (!chat) return;
    var message = chat.messages.find(function (item) { return item.id === messageId; });
    if (!message) return;
    var quoted = (message.content || (message.images.length ? "[изображение]" : "")).split("\n").map(function (line) {
      return "> " + line;
    }).join("\n");
    refs.input.value = (refs.input.value ? refs.input.value.replace(/\s*$/, "") + "\n\n" : "") + quoted + "\n\n";
    autoGrowInput();
    refs.input.focus();
    var end = refs.input.value.length;
    refs.input.setSelectionRange(end, end);
    updateComposerState();
  }

  /* ------------------------------------------------------------------ */
  /* Chat settings, help and dashboard                                   */
  /* ------------------------------------------------------------------ */

  function modelChoices() {
    var choices = state.models.map(function (model) { return model.id; });
    if (state.model && choices.indexOf(state.model) < 0) choices.unshift(state.model);
    if (!choices.length) choices.push("Qwen4-35B-A3B");
    return choices;
  }

  function openSettings() {
    var chat = activeChat();
    if (!chat) {
      toast("Сначала создайте или выберите чат", true);
      return;
    }
    var models = modelChoices();
    var options = models.map(function (id) {
      return '<option value="' + escapeAttr(id) + '"' + (id === (chat.model || state.model) ? " selected" : "") + ">" + escapeHtml(id) + "</option>";
    }).join("");
    var temperature = chat.settings.temperature;
    var maxTokens = chat.settings.maxTokens;

    openDialog({
      title: "Настройки чата",
      html:
        '<div class="bchat-form-grid">' +
          '<label class="bchat-field"><span>Модель</span><select data-field="model">' + options + "</select></label>" +
          '<label class="bchat-field"><span>Системная инструкция</span><textarea data-field="system" placeholder="Необязательно. Задайте роль или правила для этого чата.">' + escapeHtml(chat.settings.system || "") + "</textarea></label>" +
          '<label class="bchat-field"><span>Температура (0–2, пусто — по умолчанию)</span><input data-field="temperature" type="number" min="0" max="2" step="0.1" placeholder="например 0.7" value="' + (temperature === null ? "" : escapeAttr(String(temperature))) + '"></label>' +
          '<label class="bchat-field"><span>Лимит ответа в токенах (пусто — без лимита)</span><input data-field="maxTokens" type="number" min="1" step="1" placeholder="например 4096" value="' + (maxTokens === null ? "" : escapeAttr(String(maxTokens))) + '"></label>' +
        "</div>",
      confirm: "Сохранить",
      validate: function (values) {
        if (values.temperature !== "" && (isNaN(Number(values.temperature)) || Number(values.temperature) < 0 || Number(values.temperature) > 2)) {
          return "Температура должна быть числом от 0 до 2.";
        }
        if (values.maxTokens !== "" && (!isFinite(Number(values.maxTokens)) || Number(values.maxTokens) < 1)) {
          return "Лимит токенов должен быть положительным числом.";
        }
        return null;
      }
    }).then(function (result) {
      if (!result.ok) return;
      chat.model = result.values.model || chat.model || state.model;
      chat.settings.system = String(result.values.system || "").trim();
      chat.settings.temperature = result.values.temperature === "" ? null : Number(result.values.temperature);
      chat.settings.maxTokens = result.values.maxTokens === "" ? null : Math.round(Number(result.values.maxTokens));
      chat.updatedAt = Date.now();
      saveNow(chat);
      renderTitle();
      updateComposerState();
      toast("Настройки чата сохранены");
    });
  }

  function showHelp() {
    openDialog({
      title: "Клавиши и команды",
      html:
        '<ul class="bchat-help-list">' +
          "<li><span>Новый чат</span><kbd>Ctrl + N</kbd></li>" +
          "<li><span>Поиск по истории</span><kbd>Ctrl + K</kbd></li>" +
          "<li><span>Переключить чат 1–9</span><kbd>Ctrl + 1…9</kbd></li>" +
          "<li><span>Отправить сообщение</span><kbd>Enter</kbd></li>" +
          "<li><span>Перенос строки</span><kbd>Shift + Enter</kbd></li>" +
          "<li><span>Открыть дашборд</span><kbd>/dashboard</kbd></li>" +
          "<li><span>Команды в поле ввода</span><kbd>/</kbd></li>" +
        "</ul>",
      confirm: "Понятно",
      cancel: false
    });
  }

  function showDashboard() {
    closeMenu();
    closeSidebar();
    document.body.classList.remove("bchat-on");
    document.body.classList.add("bchat-dashboard");
  }

  function showChat() {
    document.body.classList.remove("bchat-dashboard");
    document.body.classList.add("bchat-on");
    renderAll();
  }

  /* ------------------------------------------------------------------ */
  /* Basalt API                                                          */
  /* ------------------------------------------------------------------ */

  function apiKey() {
    try {
      return sessionStorage.getItem("basalt.key") || localStorage.getItem("basalt.key") || "";
    } catch (e) {
      return "";
    }
  }

  function authHeaders(extra) {
    var headers = Object.assign({}, extra || {});
    var key = apiKey();
    if (key) {
      headers.Authorization = "Bearer " + key;
      headers["x-api-key"] = key;
    }
    return headers;
  }

  function fetchWithKey(url, options, alreadyRetried) {
    var requestOptions = Object.assign({}, options || {});
    requestOptions.headers = authHeaders(requestOptions.headers || {});
    return fetch(url, requestOptions).then(function (response) {
      if (response.status !== 401 || alreadyRetried) return response;
      return askApiKey().then(function (key) {
        if (!key) return response;
        var retryOptions = Object.assign({}, options || {});
        retryOptions.headers = authHeaders(retryOptions.headers || {});
        return fetch(url, retryOptions);
      });
    });
  }

  function askApiKey() {
    return openDialog({
      title: "API-ключ Basalt",
      message: "Сервер запросил ключ доступа. Введите ключ из конфигурации Basalt.",
      html: '<input class="bchat-dialog-input" data-field="key" type="password" autocomplete="off" placeholder="API key" autofocus>',
      confirm: "Подключиться",
      validate: function (values) { return values.key.trim() ? null : "Введите ключ."; }
    }).then(function (result) {
      if (!result.ok) return "";
      var key = result.values.key.trim();
      try { sessionStorage.setItem("basalt.key", key); } catch (e) { /* ignore */ }
      return key;
    });
  }

  function responseError(response) {
    return response.text().then(function (text) {
      var message = "HTTP " + response.status;
      try {
        var parsed = JSON.parse(text);
        if (parsed && parsed.error) message = parsed.error.message || parsed.error || message;
        else if (parsed && parsed.message) message = parsed.message;
      } catch (e) {
        if (text) message = text.slice(0, 240);
      }
      var error = new Error(String(message));
      error.status = response.status;
      return error;
    });
  }

  function friendlyError(error) {
    if (error && error.status === 401) {
      return "Сервер требует API-ключ. Введите его, чтобы продолжить.";
    }
    if (error && error.status) {
      return "Basalt ответил ошибкой " + error.status + ": " + (error.message || "без описания");
    }
    if (error && /failed to fetch|networkerror|load failed|network request failed/i.test(error.message || "")) {
      return "Сервер Basalt не отвечает. Проверьте, что модель загружена, и посмотрите serve.log рядом с приложением.";
    }
    return (error && error.message) || "Не удалось получить ответ.";
  }

  var statusPolling = false;

  function refreshServerStatus() {
    if (statusPolling) return;
    statusPolling = true;
    fetch("/v1/models", { headers: authHeaders() }).then(function (response) {
      if (response.status === 401) {
        state.status = "error";
        state.statusText = "Требуется API-ключ";
        updateComposerState();
        return null;
      }
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    }).then(function (data) {
      if (!data) return;
      var raw = data.data || data.models || [];
      var models = raw.map(function (item) {
        if (typeof item === "string") return { id: item };
        return { id: item.id || item.name || String(item) };
      }).filter(function (item) { return !!item.id; });
      state.models = models;
      if (models.length) {
        state.model = models[0].id;
        state.status = "ready";
        state.statusText = "Модель загружена";
      } else {
        state.status = "loading";
        state.statusText = "Модель загружается…";
      }
      updateComposerState();
      renderTitle();
    }).catch(function () {
      fetch("/health", { headers: authHeaders() }).then(function (response) {
        if (response.ok) {
          state.status = "loading";
          state.statusText = "Сервер запущен, модель загружается…";
        } else {
          state.status = "error";
          state.statusText = "Сервер не отвечает";
        }
      }).catch(function () {
        state.status = "error";
        state.statusText = "Сервер не отвечает";
      }).finally(function () {
        updateComposerState();
      });
    }).finally(function () {
      statusPolling = false;
    });
  }

  function openModelMenu() {
    var items = [];
    if (state.models.length) {
      state.models.forEach(function (model) {
        items.push({
          label: model.id,
          icon: model.id === state.model ? ICONS.check : "",
          action: function () {
            state.model = model.id;
            var chat = activeChat();
            if (chat) {
              chat.model = model.id;
              chat.updatedAt = Date.now();
              saveNow(chat);
              renderTitle();
            }
            updateComposerState();
            toast("Модель: " + model.id);
          }
        });
      });
    } else {
      items.push({ label: "Модель ещё не загружена", icon: "", action: function () { toast("Подождите загрузки модели"); } });
    }
    items.push({ separator: true });
    items.push({
      label: "Проверить статус",
      icon: ICONS.retry,
      action: function () { refreshServerStatus(); }
    });
    openMenu(refs.modelButton, items);
  }

  /* ------------------------------------------------------------------ */
  /* Generation                                                          */
  /* ------------------------------------------------------------------ */

  function findMessageElement(messageId) {
    var nodes = refs.thread.querySelectorAll("[data-mid]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute("data-mid") === messageId) return nodes[i];
    }
    return null;
  }

  function addAssistantMessage(chat) {
    var message = {
      id: uid(),
      role: "assistant",
      content: "",
      reasoning: "",
      createdAt: Date.now(),
      model: chat.model || state.model,
      images: [],
      stats: null,
      timings: null,
      error: null,
      interrupted: false,
      finishReason: null,
      streaming: true
    };
    chat.messages.push(message);
    chat.updatedAt = Date.now();
    return message;
  }

  function buildMessages(chat, assistantId) {
    var messages = [];
    if (chat.settings.system && chat.settings.system.trim()) {
      messages.push({ role: "system", content: chat.settings.system.trim() });
    }
    chat.messages.forEach(function (message) {
      if (message.id === assistantId) return;
      if (message.role === "assistant") {
        if (message.content) messages.push({ role: "assistant", content: message.content });
        return;
      }
      if (message.images && message.images.length) {
        var content = [];
        if (message.content) content.push({ type: "text", text: message.content });
        message.images.forEach(function (image) {
          content.push({ type: "image_url", image_url: { url: image.dataUrl } });
        });
        messages.push({ role: "user", content: content });
      } else if (message.content) {
        messages.push({ role: "user", content: message.content });
      }
    });
    return messages;
  }

  var streamPaintTimer = 0;

  function scheduleStreamPaint(chatId, messageId) {
    if (streamPaintTimer) return;
    streamPaintTimer = setTimeout(function () {
      streamPaintTimer = 0;
      if (state.activeId !== chatId) return;
      var chat = findChat(chatId);
      if (!chat) return;
      var message = chat.messages.find(function (item) { return item.id === messageId; });
      var element = findMessageElement(messageId);
      if (!message || !element) return;
      var scroller = refs.scroll;
      var nearBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 100;
      updateAssistantElement(element, message);
      if (nearBottom) scroller.scrollTop = scroller.scrollHeight;
      updateScrollButton();
    }, 80);
  }

  function applyChunk(chat, message, object) {
    var dirty = false;
    if (Array.isArray(object.choices) && object.choices.length) {
      var choice = object.choices[0];
      var delta = choice.delta || {};
      if (typeof delta.reasoning_content === "string" && delta.reasoning_content) {
        message.reasoning += delta.reasoning_content;
        dirty = true;
      }
      if (typeof delta.content === "string" && delta.content) {
        message.content += delta.content;
        dirty = true;
      }
      if (choice.finish_reason) message.finishReason = choice.finish_reason;
    }
    if (object.usage) {
      message.stats = Object.assign({}, message.stats || {}, object.usage);
      dirty = true;
    }
    if (object.timings) {
      message.timings = object.timings;
      dirty = true;
    }
    if (dirty) {
      chat.updatedAt = Date.now();
      scheduleStreamPaint(chat.id, message.id);
      saveSoon(chat);
    }
  }

  function streamCompletion(chat, assistant, controller) {
    var payloadMessages = buildMessages(chat, assistant.id);
    var body = {
      model: chat.model || state.model,
      messages: payloadMessages,
      stream: true,
      stream_options: { include_usage: true },
      session_id: chat.sessionId
    };
    if (chat.settings.temperature !== null) body.temperature = chat.settings.temperature;
    if (chat.settings.maxTokens !== null) body.max_tokens = chat.settings.maxTokens;

    return fetchWithKey("/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) return responseError(response).then(function (error) { throw error; });
      if (!response.body) {
        return response.text().then(function (text) {
          try {
            var parsed = JSON.parse(text);
            var choice = parsed.choices && parsed.choices[0];
            if (choice && choice.message && choice.message.content) assistant.content = choice.message.content;
            if (parsed.usage) assistant.stats = parsed.usage;
            if (parsed.timings) assistant.timings = parsed.timings;
          } catch (e) {
            if (text) assistant.content = text;
          }
        });
      }

      var reader = response.body.getReader();
      var decoder = new TextDecoder();
      var buffer = "";
      var finished = false;

      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) {
            buffer += decoder.decode();
            if (buffer && buffer.indexOf("data:") >= 0) parseBufferedLine(buffer);
            return null;
          }
          buffer += decoder.decode(chunk.value, { stream: true });
          var newline;
          while ((newline = buffer.indexOf("\n")) >= 0) {
            var line = buffer.slice(0, newline);
            buffer = buffer.slice(newline + 1);
            line = line.replace(/\r$/, "").trim();
            if (!line || line.indexOf("data:") !== 0) continue;
            var data = line.slice(5).trim();
            if (data === "[DONE]") {
              finished = true;
              continue;
            }
            if (!data) continue;
            try {
              applyChunk(chat, assistant, JSON.parse(data));
            } catch (e) {
              /* A partial or non-JSON line is not fatal. */
            }
          }
          if (finished) return null;
          return pump();
        });
      }

      function parseBufferedLine(line) {
        line = line.replace(/\r$/, "").trim();
        if (line.indexOf("data:") !== 0) return;
        var data = line.slice(5).trim();
        if (data === "[DONE]" || !data) return;
        try { applyChunk(chat, assistant, JSON.parse(data)); } catch (e) { /* ignore */ }
      }

      return pump();
    }).catch(function (error) {
      if (error && error.name === "AbortError") {
        assistant.interrupted = true;
        if (!assistant.content && !assistant.reasoning) assistant.error = "Генерация остановлена.";
      } else {
        assistant.error = friendlyError(error);
      }
    }).finally(function () {
      assistant.streaming = false;
      chat.updatedAt = Date.now();
      if (!assistant.content && !assistant.reasoning && !assistant.error) {
        assistant.error = "Модель не вернула ответ.";
      }
      saveNow(chat);

      if (state.generating && state.generating.messageId === assistant.id) {
        state.generating = null;
      }
      if (state.activeId !== chat.id) {
        chat.unread = true;
        saveSoon(chat);
      } else {
        var element = findMessageElement(assistant.id);
        if (element) updateAssistantElement(element, assistant);
        renderTitle();
      }
      updateComposerState();
      renderSidebar();
      setTimeout(drainQueue, 140);
    });
  }

  function runTurn(chat, assistant) {
    var controller = new AbortController();
    state.generating = {
      chatId: chat.id,
      messageId: assistant.id,
      controller: controller,
      title: chat.title
    };
    assistant.streaming = true;
    updateComposerState();
    renderTitle();
    if (state.activeId === chat.id) {
      var element = findMessageElement(assistant.id);
      if (element) element.classList.add("streaming");
    }
    streamCompletion(chat, assistant, controller);
  }

  function sendMessageToChat(chat, text, images) {
    if (!chat) return;
    var clean = (text || "").replace(/\s+$/, "");
    var imageList = (images || []).map(function (image) { return { name: image.name, dataUrl: image.dataUrl }; });
    if (!clean && !imageList.length) return;

    if (!chat.messages.length && chat.title === "Новый чат") {
      chat.title = deriveTitle(clean, imageList);
    }
    chat.messages.push({
      id: uid(),
      role: "user",
      content: clean,
      reasoning: "",
      createdAt: Date.now(),
      model: chat.model || state.model,
      images: imageList,
      stats: null,
      timings: null,
      error: null,
      interrupted: false,
      finishReason: null,
      streaming: false
    });

    var assistant = addAssistantMessage(chat);
    chat.unread = false;
    if (state.activeId === chat.id) {
      renderSidebar();
      renderTitle();
      renderThread(chat);
      scrollToBottom(true);
    } else {
      renderSidebar();
    }
    saveNow(chat);
    runTurn(chat, assistant);
  }

  function stopGeneration() {
    if (!state.generating) return;
    try { state.generating.controller.abort(); } catch (e) { /* ignore */ }
    toast("Останавливаю генерацию…");
  }

  function retryFromMessage(messageId) {
    var chat = activeChat();
    if (!chat) return;
    if (state.generating) {
      toast("Сначала остановите текущую генерацию", true);
      return;
    }
    var index = chat.messages.findIndex(function (message) { return message.id === messageId; });
    if (index < 0 || chat.messages[index].role !== "assistant") return;
    chat.messages = chat.messages.slice(0, index);
    var assistant = addAssistantMessage(chat);
    saveNow(chat);
    renderThread(chat);
    scrollToBottom(true);
    runTurn(chat, assistant);
  }

  function drainQueue() {
    if (state.generating || !state.queue.length) return;
    var item = state.queue.shift();
    updateComposerState();
    var chat = findChat(item.chatId);
    if (!chat) {
      drainQueue();
      return;
    }
    sendMessageToChat(chat, item.text, item.images);
  }

  function submitComposer() {
    if (state.slashOpen) {
      chooseSlashItem(state.slashIndex);
      return;
    }
    var text = refs.input.value;
    var images = state.attachments.slice();
    if (!text.trim() && !images.length) return;

    var chat = ensureChat();
    refs.input.value = "";
    state.attachments = [];
    renderAttachments();
    autoGrowInput();
    updateComposerState();

    if (state.generating) {
      state.queue.push({ chatId: chat.id, text: text, images: images });
      updateComposerState();
      toast("Сообщение поставлено в очередь");
      return;
    }
    sendMessageToChat(chat, text, images);
  }

  /* ------------------------------------------------------------------ */
  /* Image attachments                                                   */
  /* ------------------------------------------------------------------ */

  function fileToImage(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) {
        reject(new Error("Это не изображение."));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error("Изображение больше 8 МБ."));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Не удалось прочитать файл.")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("Не удалось открыть изображение.")); };
        img.onload = function () {
          try {
            var max = 1600;
            var scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
            var width = Math.max(1, Math.round((img.width || 1) * scale));
            var height = Math.max(1, Math.round((img.height || 1) * scale));
            var canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            var ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            var dataUrl = canvas.toDataURL("image/webp", 0.86);
            if (!dataUrl || dataUrl.indexOf("data:image") !== 0) dataUrl = reader.result;
            resolve({ name: file.name || "изображение", dataUrl: dataUrl });
          } catch (e) {
            reject(new Error("Не удалось обработать изображение."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function addImages(fileList) {
    var files = Array.prototype.slice.call(fileList || []).filter(function (file) {
      return file && /^image\//.test(file.type);
    });
    if (!files.length) return;
    var room = 4 - state.attachments.length;
    if (room <= 0) {
      toast("Можно прикрепить не больше 4 изображений", true);
      return;
    }
    files = files.slice(0, room);
    files.forEach(function (file) {
      fileToImage(file).then(function (image) {
        if (state.attachments.length >= 4) {
          toast("Можно прикрепить не больше 4 изображений", true);
          return;
        }
        state.attachments.push(image);
        renderAttachments();
        updateComposerState();
      }).catch(function (error) {
        toast(error.message || "Не удалось добавить изображение", true);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Slash commands                                                      */
  /* ------------------------------------------------------------------ */

  function requireChat() {
    var chat = activeChat();
    if (!chat) {
      toast("Сначала создайте или выберите чат", true);
      return null;
    }
    return chat;
  }

  function lastAssistantMessage(chat) {
    if (!chat) return null;
    for (var i = chat.messages.length - 1; i >= 0; i--) {
      if (chat.messages[i].role === "assistant") return chat.messages[i];
    }
    return null;
  }

  var SLASH_COMMANDS = [
    { command: "/new", label: "Новый чат", hint: "Ctrl+N", action: function () { newChat(); } },
    { command: "/settings", label: "Настройки текущего чата", hint: "", action: function () { openSettings(); } },
    { command: "/model", label: "Выбрать модель", hint: "", action: function () { openModelMenu(); } },
    { command: "/rename", label: "Переименовать чат", hint: "", action: function () { if (requireChat()) renameChat(state.activeId); } },
    { command: "/pin", label: "Закрепить или открепить", hint: "", action: function () { if (requireChat()) togglePin(state.activeId); } },
    { command: "/clear", label: "Очистить сообщения", hint: "", action: function () { clearChat(); } },
    { command: "/delete", label: "Удалить текущий чат", hint: "", action: function () { if (requireChat()) deleteChat(state.activeId); } },
    { command: "/export", label: "Экспорт в Markdown", hint: "", action: function () { exportChat(state.activeId, "md"); } },
    { command: "/json", label: "Экспорт в JSON", hint: "", action: function () { exportChat(state.activeId, "json"); } },
    { command: "/retry", label: "Повторить последний ответ", hint: "", action: function () {
      var chat = requireChat();
      var last = lastAssistantMessage(chat);
      if (last) retryFromMessage(last.id);
      else toast("В чате ещё нет ответа Basalt", true);
    } },
    { command: "/branch", label: "Сделать ветку от последнего ответа", hint: "", action: function () {
      var chat = requireChat();
      var last = lastAssistantMessage(chat);
      if (last) branchFromMessage(last.id);
      else toast("В чате ещё нет ответа Basalt", true);
    } },
    { command: "/copy", label: "Скопировать последний ответ", hint: "", action: function () {
      var chat = requireChat();
      var last = lastAssistantMessage(chat);
      copyText(last ? (last.content || last.reasoning || "") : "");
    } },
    { command: "/attach", label: "Прикрепить изображение", hint: "", action: function () { refs.file.click(); } },
    { command: "/stop", label: "Остановить генерацию", hint: "Esc", action: function () {
      if (state.generating) stopGeneration();
      else toast("Сейчас ничего не генерируется");
    } },
    { command: "/dashboard", label: "Открыть дашборд Basalt", hint: "", action: function () { showDashboard(); } },
    { command: "/help", label: "Клавиши и команды", hint: "?", action: function () { showHelp(); } }
  ];

  function closeSlashMenu() {
    state.slashOpen = false;
    state.slashIndex = 0;
    if (refs.slash) {
      refs.slash.classList.remove("is-open");
      refs.slash.innerHTML = "";
    }
  }

  function positionSlashMenu() {
    var rect = refs.form.getBoundingClientRect();
    var width = Math.max(210, Math.min(348, rect.width, window.innerWidth - 28));
    var left = Math.max(14, Math.min(rect.left, window.innerWidth - width - 14));
    refs.slash.style.width = width + "px";
    refs.slash.style.left = left + "px";
    refs.slash.style.top = "auto";
    refs.slash.style.bottom = Math.max(14, window.innerHeight - rect.top + 8) + "px";
  }

  function renderSlashMenu() {
    if (!state.slashItems.length) {
      closeSlashMenu();
      return;
    }
    state.slashOpen = true;
    refs.slash.innerHTML = state.slashItems.map(function (item, index) {
      return '<button type="button" class="bchat-slash-item' + (index === state.slashIndex ? " is-selected" : "") +
        '" data-slash-index="' + index + '" role="option" aria-selected="' + (index === state.slashIndex) + '">' +
        '<span class="bchat-slash-cmd">' + escapeHtml(item.command) + "</span>" +
        '<span class="bchat-slash-label">' + escapeHtml(item.label) + "</span>" +
        (item.hint ? '<span class="bchat-slash-hint">' + escapeHtml(item.hint) + "</span>" : "") +
        "</button>";
    }).join("");
    refs.slash.classList.add("is-open");
    positionSlashMenu();
  }

  function updateSlashMenu() {
    var value = refs.input.value;
    var slashMode = value.charAt(0) === "/" && !/[\s]/.test(value.slice(1));
    if (!slashMode) {
      closeSlashMenu();
      return;
    }
    var query = value.slice(1).toLowerCase();
    var items = SLASH_COMMANDS.filter(function (item) {
      return item.command.slice(1).toLowerCase().indexOf(query) === 0 ||
             item.label.toLowerCase().indexOf(query) >= 0;
    });
    state.slashItems = items;
    if (!items.length) {
      closeSlashMenu();
      return;
    }
    if (state.slashIndex >= items.length) state.slashIndex = 0;
    renderSlashMenu();
  }

  function updateSlashSelection() {
    var buttons = refs.slash.querySelectorAll("[data-slash-index]");
    buttons.forEach(function (button, index) {
      var selected = index === state.slashIndex;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-selected", String(selected));
      if (selected && button.scrollIntoView) button.scrollIntoView({ block: "nearest" });
    });
  }

  function chooseSlashItem(index) {
    var item = state.slashItems[index];
    if (!item) {
      closeSlashMenu();
      return;
    }
    closeSlashMenu();
    refs.input.value = "";
    autoGrowInput();
    updateComposerState();
    item.action();
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  function renderExportMenu() {
    if (!requireChat()) return;
    openMenu(refs.exportButton, [
      { label: "Markdown (.md)", icon: ICONS.download, action: function () { exportChat(state.activeId, "md"); } },
      { label: "JSON (.json)", icon: ICONS.download, action: function () { exportChat(state.activeId, "json"); } }
    ]);
  }

  refs.newButton.addEventListener("click", function () { newChat(); });

  refs.archiveToggle.addEventListener("click", function () {
    state.archivedView = !state.archivedView;
    state.query = "";
    refs.search.value = "";
    refs.searchWrap.classList.remove("has-value");
    renderSidebar();
  });

  refs.search.addEventListener("input", function () {
    state.query = refs.search.value;
    refs.searchWrap.classList.toggle("has-value", !!state.query);
    renderSidebar();
  });

  refs.searchClear.addEventListener("click", function () {
    refs.search.value = "";
    state.query = "";
    refs.searchWrap.classList.remove("has-value");
    renderSidebar();
    refs.search.focus();
  });

  refs.modelButton.addEventListener("click", function () { openModelMenu(); });
  refs.dashboardButton.addEventListener("click", function () { showDashboard(); });
  returnButton.addEventListener("click", function () { showChat(); });
  refs.menuButton.addEventListener("click", function () {
    if (refs.root.classList.contains("bchat-sidebar-open")) closeSidebar();
    else openSidebar();
  });
  refs.backdrop.addEventListener("click", closeSidebar);
  refs.exportButton.addEventListener("click", renderExportMenu);
  refs.settingsButton.addEventListener("click", openSettings);
  refs.moreButton.addEventListener("click", function () {
    var chat = activeChat();
    if (chat) openMenu(refs.moreButton, chatMenuItems(chat));
  });

  refs.menu.addEventListener("click", function (event) {
    if (event.target === refs.menu) closeMenu();
  });

  refs.input.addEventListener("input", function () {
    autoGrowInput();
    updateComposerState();
    updateSlashMenu();
  });

  refs.input.addEventListener("keydown", function (event) {
    if (event.isComposing || event.keyCode === 229) return;

    if (state.slashOpen) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        state.slashIndex = (state.slashIndex + 1) % state.slashItems.length;
        updateSlashSelection();
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        state.slashIndex = (state.slashIndex - 1 + state.slashItems.length) % state.slashItems.length;
        updateSlashSelection();
        return;
      }
      if (event.key === "Enter" || (event.key === "Tab" && !event.shiftKey)) {
        event.preventDefault();
        chooseSlashItem(state.slashIndex);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeSlashMenu();
        return;
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitComposer();
    } else if (event.key === "Escape") {
      closeMenu();
      closeSlashMenu();
      closeSidebar();
    }
  });

  refs.sendButton.addEventListener("click", submitComposer);
  refs.stopButton.addEventListener("click", stopGeneration);
  refs.attachButton.addEventListener("click", function () { refs.file.click(); });

  refs.file.addEventListener("change", function () {
    addImages(refs.file.files);
    refs.file.value = "";
  });

  refs.input.addEventListener("paste", function (event) {
    var items = event.clipboardData && event.clipboardData.items;
    if (!items) return;
    var files = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === "file") {
        var file = items[i].getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length) {
      event.preventDefault();
      addImages(files);
    }
  });

  ["dragenter", "dragover"].forEach(function (name) {
    refs.form.addEventListener(name, function (event) {
      if (event.dataTransfer) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    });
  });

  refs.form.addEventListener("drop", function (event) {
    if (!event.dataTransfer) return;
    event.preventDefault();
    addImages(event.dataTransfer.files);
  });

  refs.scroll.addEventListener("scroll", updateScrollButton);
  refs.scrollBottom.addEventListener("click", function () { scrollToBottom(true); });

  refs.thread.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var codeButton = target.closest("[data-copy-code]");
    if (codeButton) {
      var block = codeButton.closest(".bchat-code");
      var code = block ? block.querySelector("code") : null;
      if (code) copyText(code.textContent);
      return;
    }

    var suggestion = target.closest("[data-prompt]");
    if (suggestion) {
      refs.input.value = suggestion.getAttribute("data-prompt") || "";
      autoGrowInput();
      updateComposerState();
      refs.input.focus();
      return;
    }

    var action = target.closest("[data-act]");
    if (!action) return;
    var messageId = action.getAttribute("data-mid");
    var chat = activeChat();
    var message = chat && chat.messages.find(function (item) { return item.id === messageId; });
    if (!message) return;
    var act = action.getAttribute("data-act");

    if (act === "copy") {
      copyText(message.content || message.reasoning || "");
    } else if (act === "retry") {
      retryFromMessage(messageId);
    } else if (act === "branch") {
      branchFromMessage(messageId);
    } else if (act === "quote") {
      quoteMessage(messageId);
    }
  });

  refs.slash.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var button = target.closest("[data-slash-index]");
    if (!button) return;
    chooseSlashItem(Number(button.getAttribute("data-slash-index")));
  });

  document.addEventListener("keydown", function (event) {
    var modifier = event.ctrlKey || event.metaKey;
    if (!modifier) return;
    var key = String(event.key || "").toLowerCase();

    if (key === "n") {
      event.preventDefault();
      newChat();
      return;
    }
    if (key === "k") {
      event.preventDefault();
      openSidebar();
      refs.search.focus();
      refs.search.select();
      return;
    }
    if (/^[1-9]$/.test(key)) {
      var list = sortedChats();
      var index = Number(key) - 1;
      if (list[index]) {
        event.preventDefault();
        setActive(list[index].id);
      }
    }
  });

  window.addEventListener("resize", function () {
    if (state.slashOpen) positionSlashMenu();
  });

  function persistBeforeUnload() {
    var anyDirty = false;
    state.chats.forEach(function (chat) {
      var dirty = false;
      chat.messages.forEach(function (message) {
        if (message.streaming) {
          message.streaming = false;
          message.interrupted = true;
          if (!message.content && !message.reasoning && !message.error) message.error = "Генерация прервана при закрытии чата.";
          dirty = true;
        }
      });
      if (dirty) {
        anyDirty = true;
        saveNow(chat);
      }
    });
    if (anyDirty) writeLocalChats();
  }

  window.addEventListener("beforeunload", persistBeforeUnload);

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */

  function init() {
    document.body.classList.add("bchat-on");
    loadAllChats().then(function (rows) {
      state.chats = (rows || []).map(normalizeChat).filter(Boolean);
      var pruned = pruneArchived();
      var stored = storageGet(ACTIVE_KEY);
      var candidate = stored ? findChat(stored) : null;
      if (candidate && candidate.archived) candidate = null;
      if (!candidate) {
        var available = state.chats.filter(function (chat) { return !chat.archived; });
        available.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
        candidate = available[0] || null;
      }
      state.activeId = candidate ? candidate.id : null;
      storageSet(ACTIVE_KEY, state.activeId || "");
      renderAll();
      refreshServerStatus();
      setInterval(refreshServerStatus, 20000);
      if (pruned) toast("Удалены старые архивные чаты: " + pruned);
    }).catch(function () {
      renderAll();
      toast("Не удалось загрузить историю чатов", true);
    });
  }

  init();
})();




