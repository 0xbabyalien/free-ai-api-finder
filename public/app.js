const $ = s => document.querySelector(s);
let category = "all", timer;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function stats() {
  const s = await (await fetch("/api/stats")).json();
  $("#total").textContent = s.total;
  $("#free").textContent = s.free;
  $("#tier").textContent = s.freeTier;
  $("#last").textContent = s.lastCrawl ? new Date(s.lastCrawl).toLocaleString() : "Not yet";
  $("#state").textContent = s.crawlActive ? "CRAWL RUNNING" : "SYSTEM READY";
  $("#crawl").disabled = s.crawlActive;
  $("#crawl").textContent = s.crawlActive ? "◌ CRAWLING..." : "↻ RUN CRAWLER";
}
async function providers() {
  const params = new URLSearchParams({ q: $("#q").value, category, pricing: $("#pricing").value, limit: "100" });
  const data = await (await fetch(`/api/providers?${params}`)).json();
  if (!data.providers.length) { $("#cards").innerHTML = '<div class="empty">No matching records. Run the crawler to discover public sources.</div>'; return; }
  $("#cards").innerHTML = data.providers.map(p => `<article class="card">
    <div class="cardtop"><h3>${esc(p.name)}</h3><span class="status ${esc(p.pricing_status)}">${esc(p.pricing_status.replace("_"," ").toUpperCase())}</span></div>
    <p>${esc(p.description)}</p><div class="chips"><span class="chip">${esc(p.category)}</span><span class="chip">confidence ${Math.round(p.confidence*100)}%</span>${p.compatibility.slice(0,2).map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>
    <div class="bottom"><span>${esc(p.source_name)}</span><a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">OPEN SOURCE ↗</a></div></article>`).join("");
}
$("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(providers, 250); });
$("#pricing").addEventListener("change", providers);
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  category = b.dataset.cat; document.querySelectorAll("[data-cat]").forEach(x => x.classList.toggle("active", x === b)); providers();
});
$("#crawl").addEventListener("click", async () => {
  const r = await fetch("/api/crawl", { method: "POST" });
  if (!r.ok) { const d = await r.json(); alert(d.error || "Could not start crawl"); }
  await refresh();
});
async function refresh(){ await Promise.all([stats(), providers()]); }
refresh(); setInterval(refresh, 8000);
