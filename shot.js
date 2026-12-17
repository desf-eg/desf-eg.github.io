// Screenshot a URL in headless Chrome over CDP after the page has settled.
const { spawn } = require("child_process");
const fs = require("fs");
const [url, out, w = "390", h = "844", dpr = "2", full = "1"] = process.argv.slice(2);
const PORT = 9334 + Math.floor(Math.random() * 200);
const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
  `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/cdpprof${PORT}`, `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  let list;
  for (let i = 0; i < 40; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.length) break; } catch (e) {}
    await sleep(250);
  }
  const t = list.find(x => x.type === "page");
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const p = new Map();
  const send = (m, params = {}) => new Promise(res => { const i = ++id; p.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params })); });
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m.result); p.delete(m.id); } });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: +dpr, mobile: +w < 700 });
  await send("Page.navigate", { url });
  await sleep(3000);
  await send("Runtime.evaluate", { expression: "window.scrollTo(0,document.body.scrollHeight);window.scrollTo(0,0);" });
  await sleep(800);
  const info = await send("Runtime.evaluate", { expression: "JSON.stringify([].slice.call(document.images).map(function(i){return [i.currentSrc.split('/').pop(), i.complete, i.naturalWidth, Math.round(i.getBoundingClientRect().width)]}))", returnByValue: true });
  console.log(info.result.value);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full === "1" });
  fs.writeFileSync(out, Buffer.from(shot.data, "base64"));
  ws.close(); chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
