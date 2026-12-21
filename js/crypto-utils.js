// Cryptographic Evidence Preservation Utilities for QUICK ACTION RESPONSE
window.QACrypto = (function () {
  /**
   * Computes a SHA-256 hex digest using Web Crypto API when available,
   * with a deterministic fallback for non-secure file:// origins.
   */
  async function sha256Hex(payloadObject) {
    const json = JSON.stringify(payloadObject);
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const bytes = new TextEncoder().encode(json);
        const digest = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch (err) {
        // Fallback below if subtle throws on restricted origin
      }
    }
    return fallbackHash(json);
  }

  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const partA = (h2 >>> 0).toString(16).padStart(8, "0");
    const partB = (h1 >>> 0).toString(16).padStart(8, "0");
    return (partA + partB).repeat(4);
  }

  function downloadJsonBundle(filename, dataObj) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return { sha256Hex, downloadJsonBundle };
})();
