const state = {
  counts: { organic: 8, recyclable: 1, reject: 1 },
  waterSaved: 120,
  autoTimer: null
};

const clientSelect = document.getElementById("clientSelect");
const belt = document.getElementById("belt");
const hud = document.getElementById("hud");
const simBar = document.getElementById("simBar");
const btnAuto = document.getElementById("btnAuto");

clientSelect.addEventListener("change", () => {
  const opt = clientSelect.options[clientSelect.selectedIndex];
  document.getElementById("batchWeight").textContent = `${opt.dataset.weight} kg`;
});

document.getElementById("btnScan").addEventListener("click", () => {
  const opt = clientSelect.options[clientSelect.selectedIndex];
  state.counts = { organic: 1, recyclable: 0, reject: 0 };

  document.getElementById("activeClient").textContent = opt.value;
  document.getElementById("washBin").textContent = opt.dataset.bin;
  hud.textContent = `Lote iniciado: ${opt.dataset.bin} (${opt.value})`;
  updateUI();
});

function sortItem(name, type) {
  const el = document.createElement("div");
  el.className = `item ${type}`;
  el.textContent = name;
  belt.appendChild(el);

  const dest = type === "organic" ? "Orgânico" : type === "recyclable" ? "Reciclável" : "Rejeito";
  hud.textContent = `YOLO: ${name} (97%) → ${dest}`;

  requestAnimationFrame(() => (el.style.left = "72%"));

  setTimeout(() => {
    state.counts[type]++;
    updateUI();
    el.remove();
  }, 900);
}

simBar.addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (btn) sortItem(btn.dataset.name, btn.dataset.type);
});

btnAuto.addEventListener("click", () => {
  if (state.autoTimer) {
    clearInterval(state.autoTimer);
    state.autoTimer = null;
    btnAuto.textContent = "▶️ Auto";
    return;
  }
  btnAuto.textContent = "⏸️ Pausar";
  state.autoTimer = setInterval(() => {
    const chips = simBar.querySelectorAll(".chip");
    const rand = chips[Math.floor(Math.random() * chips.length)];
    sortItem(rand.dataset.name, rand.dataset.type);
  }, 1100);
});

document.getElementById("btnWash").addEventListener("click", () => {
  state.waterSaved += 18;
  document.getElementById("waterSaved").textContent = `${state.waterSaved} L`;
  hud.textContent = `Bombona ${document.getElementById("washBin").textContent} higienizada com reúso!`;
});

function updateUI() {
  const { organic, recyclable, reject } = state.counts;
  const total = organic + recyclable + reject || 1;

  document.getElementById("count-organic").textContent = organic;
  document.getElementById("count-recyclable").textContent = recyclable;
  document.getElementById("count-reject").textContent = reject;

  const pOrg = Math.round((organic / total) * 100);
  const pRec = Math.round((recyclable / total) * 100);
  const pRej = Math.max(0, 100 - pOrg - pRec);

  document.getElementById("purityPct").textContent = `${pOrg}%`;
  document.getElementById("barOrganic").style.width = `${pOrg}%`;
  document.getElementById("barRecyclable").style.width = `${pRec}%`;
  document.getElementById("barReject").style.width = `${pRej}%`;

  const cycle = document.getElementById("washCycle");
  const dirty = 100 - pOrg;
  cycle.className = "cycle";

  if (dirty <= 15) {
    cycle.classList.add("light");
    cycle.textContent = "LEVE (25s)";
  } else if (dirty <= 30) {
    cycle.classList.add("medium");
    cycle.textContent = "MÉDIO (45s)";
  } else {
    cycle.classList.add("heavy");
    cycle.textContent = "PESADO (70s)";
  }
}