// Loads the real, frozen detection engine from public/engine.js (the same file
// visitors' browsers run), so the benchmark always tests exactly what is live.
const fs = require("fs"), path = require("path"), vm = require("vm");
module.exports = function loadEngine(lang = "de") {
  const src = fs.readFileSync(path.join(__dirname, "..", "public", "engine.js"), "utf8");
  const ctx = { console, Intl, Date, Math, JSON, RegExp, Object, Array, String, Number, Error, performance,
    navigator: { language: lang === "de" ? "de-DE" : "en-US" },
    localStorage: { getItem: () => lang, setItem() {}, removeItem() {} }, window: {} };
  vm.createContext(ctx);
  vm.runInContext(src + "\n;globalThis.__E = ChatEcht;", ctx);
  const E = ctx.__E; E.setLang(lang);
  return E;
};
