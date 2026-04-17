// Simple polling-based live reload for static http.server
// Watches specified assets for Last-Modified changes and reloads the page.
(function () {
  const intervalMs = 2000;
  const targets = ["index.html", "styles.css", "script.js", "live-reload.js"];
  const lastSeen = new Map();

  async function head(url) {
    try {
      const res = await fetch(url, { method: "HEAD", cache: "no-store" });
      if (!res.ok) return null;
      return res.headers.get("last-modified") || res.headers.get("etag") || Date.now().toString();
    } catch (e) {
      console.warn("live-reload: head failed", url, e);
      return null;
    }
  }

  async function init() {
    for (const t of targets) {
      const v = await head(t + "?t=" + Date.now());
      if (v) lastSeen.set(t, v);
    }
    setInterval(check, intervalMs);
  }

  async function check() {
    for (const t of targets) {
      const v = await head(t + "?t=" + Date.now());
      if (!v) continue;
      const prev = lastSeen.get(t);
      if (prev && v !== prev) {
        console.log("live-reload: change detected in", t, "-> reloading");
        window.location.reload();
        return;
      }
      lastSeen.set(t, v);
    }
  }

  init();
})();
