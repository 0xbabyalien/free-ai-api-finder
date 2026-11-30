const $ = s => document.querySelector(s);
let category = "all", timer, staticMode = false, staticProviders = [];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function renderStats(s) {
  $("#total").textContent = s.total ?? 0;
  $("#free").textContent = s.free ?? 0;
  $("#tier").textContent = s.freeTier ?? 0;
  $("#last").textContent = s.lastCrawl ? new Date(s.lastCrawl).toLocaleString() : "Not yet";
  if (staticMode) {
    $("#state").textContent = "STATIC SNAPSHOT";
    $("#crawl").textContent = "↻ ACTIONS CRAWL";
    $("#crawl").disabled = false;
  } else {
    $("#state").textContent = s.crawlActive ? "CRAWL RUNNING" : "SYSTEM READY";
    $("#crawl").disabled = s.crawlActive;
    $("#crawl").textContent = s.crawlActive ? "◌ CRAWLING..." : "↻ RUN CRAWLER";
  }
}

function renderCards(list) {
  if (!list.length) {
    $("#cards").innerHTML = '<div class="empty">No matching records. Run the crawler to discover public sources.</div>';
    return;
  }
  $("#cards").innerHTML = list.map(p => `<article class="card">
    <div class="cardtop"><h3>${esc(p.name)}</h3><span class="status ${esc(p.pricing_status)}">${esc(String(p.pricing_status || "unknown").replace("_"," ").toUpperCase())}</span></div>
    <p>${esc(p.description)}</p><div class="chips"><span class="chip">${esc(p.category)}</span><span class="chip">confidence ${Math.round((p.confidence || 0)*100)}%</span>${(p.compatibility || []).slice(0,2).map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>
    <div class="bottom"><span>${esc(p.source_name)}</span><a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">OPEN SOURCE ↗</a></div></article>`).join("");
}

function filterStaticProviders() {
  const q = $("#q").value.trim().toLowerCase();
  const pricing = $("#pricing").value;
  const filtered = staticProviders.filter(p => {
    if (category !== "all" && p.category !== category) return false;
    if (pricing !== "all" && p.pricing_status !== pricing) return false;
    if (q) {
      const hay = `${p.name || ""} ${p.description || ""} ${p.source_name || ""} ${(p.compatibility || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  renderCards(filtered.slice(0, 100));
}

async function stats() {
  if (!staticMode) {
    try {
      const res = await fetch("./api/stats");
      if (!res.ok) throw new Error("No backend");
      const s = await res.json();
      renderStats(s);
      return;
    } catch {
      staticMode = true;
    }
  }
  const s = await (await fetch("./data/stats.json")).json();
  renderStats(s);
}

async function providers() {
  if (staticMode) {
    if (!staticProviders.length) {
      const data = await (await fetch("./data/providers.json")).json();
      staticProviders = data.providers || [];
    }
    filterStaticProviders();
    return;
  }
  const params = new URLSearchParams({ q: $("#q").value, category, pricing: $("#pricing").value, limit: "100" });
  const data = await (await fetch(`./api/providers?${params}`)).json();
  renderCards(data.providers || []);
}

$("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(providers, 250); });
$("#pricing").addEventListener("change", providers);
$("#tabs").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  category = b.dataset.cat; document.querySelectorAll("[data-cat]").forEach(x => x.classList.toggle("active", x === b)); providers();
});
$("#crawl").addEventListener("click", async () => {
  if (staticMode) {
    window.open("https://github.com/0xbabyalien/free-ai-api-finder/actions", "_blank", "noopener,noreferrer");
    return;
  }
  const r = await fetch("./api/crawl", { method: "POST" });
  if (!r.ok) { const d = await r.json(); alert(d.error || "Could not start crawl"); }
  await refresh();
});

async function refresh(){ await stats(); await providers(); }
refresh();
setInterval(() => { if (!staticMode) refresh(); }, 8000);
