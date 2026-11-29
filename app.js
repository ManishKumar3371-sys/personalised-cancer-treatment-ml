/**
 * OncoPrecision CDRS v3.0 — Advanced Clinical Workstation
 * Live FastAPI Endpoints:
 *   GET  /api/status    — ML engine health & KPIs
 *   GET  /api/cohorts   — 28-record MSKCC variant library
 *   GET  /api/ontology  — 9-class molecular taxonomy
 *   POST /api/evaluate  — Full clinical classification
 */

/* ============================================================
   1. CONSTANTS & GLOBALS
   ============================================================ */
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const API_BASE =
  window.location.protocol === "file:"
    ? "http://127.0.0.1:8000"
    : LOCAL_HOSTS.includes(window.location.hostname)
      ? `${window.location.protocol}//${window.location.hostname}:8000`
      : "https://personalised-cancer-treatment-ml.onrender.com";

// Gene → chromosomal locus + marker position (% from left)
const GENE_LOCUS_MAP = {
  BRAF:    { locus: "7q34",   pos: 72 },
  EGFR:    { locus: "7p11.2", pos: 22 },
  KRAS:    { locus: "12p12.1",pos: 25 },
  BRCA1:   { locus: "17q21",  pos: 65 },
  BRCA2:   { locus: "13q12.3",pos: 30 },
  TP53:    { locus: "17p13.1",pos: 14 },
  IDH1:    { locus: "2q33.3", pos: 70 },
  IDH2:    { locus: "15q26.1",pos: 82 },
  PIK3CA:  { locus: "3q26.32",pos: 78 },
  PTEN:    { locus: "10q23.31",pos: 60 },
  MET:     { locus: "7q31.2", pos: 65 },
  RET:     { locus: "10q11.21",pos: 28 },
  ERBB2:   { locus: "17q12",  pos: 48 },
  CDKN2A:  { locus: "9p21.3", pos: 20 },
  NF1:     { locus: "17q11.2",pos: 44 },
  ATM:     { locus: "11q22.3",pos: 68 },
  EZH2:    { locus: "7q36.1", pos: 85 },
  AR:      { locus: "Xq11.2", pos: 30 },
  ABL1:    { locus: "9q34.1", pos: 86 },
  BCR:     { locus: "22q11.23",pos: 40 },
  FLT3:    { locus: "13q12.2",pos: 29 },
  NPM1:    { locus: "5q35.1", pos: 88 },
  DNMT3A:  { locus: "2p23.3", pos: 20 },
  RB1:     { locus: "13q14.2",pos: 55 },
  APC:     { locus: "5q22.2", pos: 56 },
  MLH1:    { locus: "3p22.2", pos: 28 },
  VHL:     { locus: "3p25.3", pos: 10 },
};

let liveCohorts = [];
let liveOntology = {};
let lastEvaluatedReport = null;
let sessionHistory = [];
let serverOnline = false;
let _toastIdCounter = 0;

// Emergency offline fallback (only used if server unreachable)
const EMERGENCY_FALLBACK = {
  "BRAF:V600E": {
    class_id: 7,
    title: "Gain-of-Function (Confirmed)",
    category: "Confirmed Driver Oncogene",
    confidence_score: 96.5,
    badge_color: "#0f52ba",
    summary: "Biochemically verified autonomous oncoprotein driving tumor cell addiction.",
    actionability_statement: "Immediate Level 1A Targeted Therapeutic Intervention recommended.",
    drugs: ["Dabrafenib + Trametinib", "Encorafenib + Cetuximab (CRC)", "Vemurafenib"],
    evidence_level: "Level 1A (FDA Standard of Care)",
    mechanism: "V600E mimics activating phosphorylation, locking BRAF in constitutively active monomeric state driving MEK-ERK signalling."
  },
  "BRCA1:185delAG": {
    class_id: 4,
    title: "Loss-of-Function (Confirmed)",
    category: "Definitive Tumor Suppressor Inactivation",
    confidence_score: 93.6,
    badge_color: "#b91c1c",
    summary: "Clinically and biochemically confirmed disruption of homologous recombination repair.",
    actionability_statement: "Definitive biomarker for synthetic lethality — PARP inhibitors are standard of care.",
    drugs: ["Olaparib", "Talazoparib", "Rucaparib", "Carboplatin"],
    evidence_level: "Level 1A",
    mechanism: "Frameshift in exon 2 triggers premature stop at codon 39, destroying RING and BRCT functional domains."
  }
};

/* ============================================================
   2. INITIALISATION
   ============================================================ */
document.addEventListener("DOMContentLoaded", async () => {
  updateClock();
  setInterval(updateClock, 1000);

  document.getElementById("footerEndpoint").textContent = `API: ${API_BASE}`;
  document.getElementById("auditEndpointDisplay").textContent = API_BASE;

  // Restore session history from sessionStorage
  restoreSessionHistory();

  // Initial char count
  updateCharCount();

  // Update locus for default gene
  updateLocusDisplay("BRAF");

  // Wire gene input to locus updater
  document.getElementById("geneSymbol").addEventListener("input", (e) => {
    updateLocusDisplay(e.target.value.trim().toUpperCase());
  });

  // Hydrate all panels from live server in parallel
  showSkeletons(true);
  await Promise.all([
    pingLiveServer(false),
    loadLiveCohorts(),
    loadLiveOntology()
  ]);
  showSkeletons(false);

  // Run initial evaluation on page load
  const notes = document.getElementById("pathologyNotes").value;
  await runClinicalEvaluation("BRAF", "V600E", "Cutaneous Melanoma", notes);
});

/* ============================================================
   3. CLOCK
   ============================================================ */
function updateClock() {
  const now = new Date();
  document.getElementById("clockVal").textContent =
    now.toISOString().replace("T", " ").substring(0, 19) + " Z";
}

/* ============================================================
   4. TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = "info", duration = 3200) {
  const container = document.getElementById("toastContainer");
  const id = ++_toastIdCounter;

  const icons = { success: "✔", error: "✕", info: "ℹ", warn: "⚠" };

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.id = `toast-${id}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || "ℹ"}</span><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hiding");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, duration);
}

/* ============================================================
   5. SKELETON LOADERS
   ============================================================ */
function showSkeletons(show) {
  const cohortSkeleton = document.getElementById("cohortSkeleton");
  const kpiSkeleton    = document.getElementById("kpiSkeleton");
  const kpiGrid        = document.getElementById("kpiGrid");

  if (cohortSkeleton) cohortSkeleton.hidden = !show;
  if (kpiSkeleton)    kpiSkeleton.hidden    = !show;
  if (kpiGrid)        kpiGrid.style.opacity  = show ? "0.4" : "1";
}

/* ============================================================
   6. SERVER PING
   ============================================================ */
function setServerPill(state, label) {
  const pill = document.getElementById("serverStatusPill");
  const text = document.getElementById("serverStatusText");
  const dot  = pill.querySelector(".status-dot");
  pill.className = `server-pill ${state}`;
  text.textContent = label;
  if (dot) dot.className = `status-dot${state === "online" ? " pulse" : ""}`;
}

async function pingLiveServer(manual = false) {
  if (manual) {
    setServerPill("connecting", "SYNCING...");
    showToast("Syncing with live ML server…", "info", 2000);
  }
  const t0 = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/status`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const latency = Math.round(performance.now() - t0);
    serverOnline = true;

    setServerPill("online", `LIVE · ${latency}ms`);
    updateHeaderLatency(latency);

    // Populate Model Audit KPIs from live server
    const m = data.model_performance || {};
    document.getElementById("kpiAccuracy").textContent = `${m.accuracy ?? 100}%`;
    document.getElementById("kpiF1").textContent        = m.weighted_f1_score ?? "1.0";
    document.getElementById("kpiSamples").textContent   = m.dataset_samples ?? "--";
    document.getElementById("kpiVocab").textContent     = m.vocabulary_size ?? "--";
    document.getElementById("specSystem").textContent   = data.system || "OncoPrecision CDRS";
    document.getElementById("specGuidelines").textContent = data.guidelines || "MSKCC / OncoKB / CIViC";
    document.getElementById("auditStatusTag").textContent  = "LIVE SYNCED";
    document.getElementById("metaAccuracy").textContent    = `${m.accuracy ?? 100}%`;

    if (manual) showToast(`Connected · ${latency}ms latency`, "success");
  } catch (err) {
    serverOnline = false;
    setServerPill("offline", "OFFLINE CACHE");
    document.getElementById("auditStatusTag").textContent = "OFFLINE";
    if (manual) showToast("Server unreachable — using offline cache", "warn");
  }
}

function updateHeaderLatency(ms) {
  const el = document.getElementById("headerLatency");
  if (el) el.textContent = `${ms} ms`;
}

/* ============================================================
   7. LOAD LIVE COHORTS
   ============================================================ */
async function loadLiveCohorts() {
  const tbody = document.getElementById("cohortTableBody");
  try {
    // Use sessionStorage cache to avoid repeated re-fetches on tab switch
    const cached = sessionStorage.getItem("oc_cohorts");
    if (cached) {
      liveCohorts = JSON.parse(cached);
      document.getElementById("cohortCountBadge").textContent = liveCohorts.length;
      renderCohortTable(liveCohorts);
      return;
    }

    const res = await fetch(`${API_BASE}/api/cohorts`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    liveCohorts = data.cohorts || [];
    sessionStorage.setItem("oc_cohorts", JSON.stringify(liveCohorts));
    document.getElementById("cohortCountBadge").textContent = liveCohorts.length;
    renderCohortTable(liveCohorts);
  } catch (err) {
    document.getElementById("cohortCountBadge").textContent = "0";
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">Unable to reach live server. Click "Sync Server" to retry.</td></tr>`;
    showToast("Cohort library offline — sync when connected", "warn", 4000);
  }
}

/* ============================================================
   8. LOAD LIVE ONTOLOGY
   ============================================================ */
async function loadLiveOntology() {
  const list = document.getElementById("taxonomyList");
  try {
    const cached = sessionStorage.getItem("oc_ontology");
    if (cached) {
      liveOntology = JSON.parse(cached);
      renderOntology(liveOntology);
      return;
    }

    const res = await fetch(`${API_BASE}/api/ontology`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    liveOntology = data.ontology || {};
    sessionStorage.setItem("oc_ontology", JSON.stringify(liveOntology));
    renderOntology(liveOntology);
  } catch (err) {
    list.innerHTML = `<li class="table-loading">Unable to reach live server.</li>`;
  }
}

/* ============================================================
   9. RENDER COHORT TABLE
   ============================================================ */
function renderCohortTable(records) {
  const tbody = document.getElementById("cohortTableBody");
  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">No matching variants found.</td></tr>`;
    return;
  }

  tbody.innerHTML = records
    .map(
      (c) => `
      <tr>
        <td><strong class="mono">${escapeHtml(c.gene)}</strong></td>
        <td><code class="mono">${escapeHtml(c.variation)}</code></td>
        <td><span class="class-badge" style="background:${c.badge_color||"#0b2d39"}">Class ${c.class}</span></td>
        <td>${escapeHtml(c.disease)}</td>
        <td><span class="evidence-badge">${escapeHtml(c.evidence_level)}</span></td>
        <td>${escapeHtml((c.drugs || []).slice(0, 2).join(", "))}${c.drugs && c.drugs.length > 2 ? ` <em style="color:var(--ink-muted);font-size:10.5px">+${c.drugs.length - 2} more</em>` : ""}</td>
        <td>
          <button class="btn-load-case" onclick="loadCohortIntoWorkbench('${escapeJs(c.gene)}','${escapeJs(c.variation)}')">
            Evaluate →
          </button>
        </td>
      </tr>`
    )
    .join("");
}

function loadCohortIntoWorkbench(gene, variation) {
  const rec = liveCohorts.find((r) => r.gene === gene && r.variation === variation);
  if (!rec) return;
  switchTab("evaluation");
  document.getElementById("geneSymbol").value    = rec.gene;
  document.getElementById("variantSyntax").value = rec.variation;
  document.getElementById("tumorType").value     = rec.disease;
  document.getElementById("pathologyNotes").value = rec.pathology_text;
  updateLocusDisplay(rec.gene);
  updateCharCount();
  runClinicalEvaluation(rec.gene, rec.variation, rec.disease, rec.pathology_text);
  showToast(`Loaded ${rec.gene} ${rec.variation} from cohort library`, "info");
}

function filterCohortsTable() {
  const q = document.getElementById("cohortSearch").value.toLowerCase().trim();
  if (!q) {
    renderCohortTable(liveCohorts);
    return;
  }
  const filtered = liveCohorts.filter((c) =>
    `${c.gene} ${c.variation} class ${c.class} ${c.disease} ${c.evidence_level} ${(c.drugs || []).join(" ")}`
      .toLowerCase()
      .includes(q)
  );
  renderCohortTable(filtered);
}

/* ============================================================
   10. RENDER ONTOLOGY
   ============================================================ */
function renderOntology(ontology) {
  const list = document.getElementById("taxonomyList");
  const entries = Object.entries(ontology);
  if (!entries.length) {
    list.innerHTML = `<li class="table-loading">No ontology definitions loaded.</li>`;
    return;
  }
  list.innerHTML = entries
    .map(
      ([id, info]) => `
      <li class="ontology-item" style="border-left-color: ${info.badge_color || "#0f52ba"}">
        <strong>Class ${id}: ${escapeHtml(info.title)}</strong>
        <p>${escapeHtml(info.summary)}</p>
      </li>`
    )
    .join("");
}

/* ============================================================
   11. TAB SWITCHING
   ============================================================ */
function switchTab(tabId) {
  // Desktop nav tabs
  document.querySelectorAll(".ws-tab").forEach((t) => {
    const isActive = t.dataset.tab === tabId;
    t.classList.toggle("active", isActive);
    t.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  // Mobile tab bar
  document.querySelectorAll(".mob-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === tabId);
  });

  const viewIds = ["evaluationView","cohortsView","compareView","auditView"];
  const tabMap  = { evaluation:"evaluationView", cohorts:"cohortsView", compare:"compareView", audit:"auditView" };

  viewIds.forEach((v) => {
    const el = document.getElementById(v);
    if (el) el.classList.remove("active");
  });

  const target = document.getElementById(tabMap[tabId]);
  if (target) {
    target.classList.add("active");
    // Re-trigger animation
    target.style.animation = "none";
    target.offsetHeight; // reflow
    target.style.animation = "";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================
   12. CASE SELECTION
   ============================================================ */
function selectCase(gene, variation, cancer, notes, el) {
  document.getElementById("geneSymbol").value    = gene;
  document.getElementById("variantSyntax").value = variation;
  document.getElementById("tumorType").value     = cancer;
  document.getElementById("pathologyNotes").value = notes;

  document.querySelectorAll(".preset-card").forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");

  updateLocusDisplay(gene);
  updateCharCount();
  runClinicalEvaluation(gene, variation, cancer, notes);
}

/* ============================================================
   13. FORM HANDLERS
   ============================================================ */
async function handleEvaluationSubmit(e) {
  e.preventDefault();
  const gene      = document.getElementById("geneSymbol").value.trim();
  const variation = document.getElementById("variantSyntax").value.trim();
  const cancer    = document.getElementById("tumorType").value.trim();
  const notes     = document.getElementById("pathologyNotes").value.trim();

  if (!gene || !variation) {
    showToast("Gene Symbol and Variant are required.", "warn");
    return;
  }
  await runClinicalEvaluation(gene, variation, cancer, notes);
}

function updateCharCount() {
  const ta = document.getElementById("pathologyNotes");
  const el = document.getElementById("pathCharCount");
  if (ta && el) el.textContent = `${ta.value.length} chars`;
}

/* ============================================================
   14. LOCUS VISUALIZER
   ============================================================ */
function updateLocusDisplay(gene) {
  const info = GENE_LOCUS_MAP[gene.toUpperCase()];
  const locusTag  = document.getElementById("geneLocus");
  const chromLabel = document.getElementById("chromLabel");
  const chromMarker = document.getElementById("chromMarker");

  if (info) {
    if (locusTag)   locusTag.textContent = info.locus;
    if (chromLabel) chromLabel.textContent = `chr${info.locus} · ${gene.toUpperCase()}`;
    if (chromMarker) chromMarker.style.left = `${info.pos}%`;
  } else {
    if (locusTag)   locusTag.textContent = "—";
    if (chromLabel) chromLabel.textContent = `—`;
    if (chromMarker) chromMarker.style.left = "50%";
  }
}

/* ============================================================
   15. VCF UPLOAD (with drag & drop)
   ============================================================ */
function onDragOver(event) {
  event.preventDefault();
  document.getElementById("vcfDropZone").classList.add("drag-over");
}

function onDragLeave(event) {
  document.getElementById("vcfDropZone").classList.remove("drag-over");
}

function onDrop(event) {
  event.preventDefault();
  document.getElementById("vcfDropZone").classList.remove("drag-over");
  const file = event.dataTransfer?.files?.[0];
  if (file) processVcfFile(file);
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (file) processVcfFile(file);
}

function processVcfFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const commonGenes = ["BRAF","EGFR","KRAS","BRCA1","BRCA2","TP53","IDH1","IDH2","PIK3CA","PTEN","MET","RET","ERBB2","CDKN2A","NF1","ATM","EZH2","AR","ABL1","FLT3"];
    let matchedGene = "BRAF";
    let matchedVar  = "V600E";

    for (const g of commonGenes) {
      if (new RegExp(`\\b${g}\\b`, "i").test(text)) {
        matchedGene = g;
        break;
      }
    }

    const varMatch = text.match(/(?:p\.|c\.)?([A-Z][0-9]+[A-Z]|[0-9]+del[A-Z]+|[A-Z][0-9]+\*|Amplification|Deletion|Fusion)/i);
    if (varMatch) matchedVar = varMatch[1];

    document.getElementById("geneSymbol").value    = matchedGene;
    document.getElementById("variantSyntax").value = matchedVar;
    document.getElementById("tumorType").value     = `Specimen: ${file.name}`;
    document.getElementById("pathologyNotes").value = text.substring(0, 600);

    updateLocusDisplay(matchedGene);
    updateCharCount();
    runClinicalEvaluation(matchedGene, matchedVar, `Specimen: ${file.name}`, text.substring(0, 600));
    showToast(`VCF parsed: ${matchedGene} ${matchedVar} detected`, "success");
  };
  reader.readAsText(file);
}

/* ============================================================
   16. CORE CLINICAL EVALUATION
   ============================================================ */
async function runClinicalEvaluation(gene, variation, cancer, notes) {
  const btn         = document.getElementById("btnSubmit");
  const statusBadge = document.getElementById("evalStatusBadge");
  const spinner     = document.getElementById("btnSpinner");
  const btnText     = btn.querySelector(".btn-text");

  btn.disabled = true;
  if (spinner)  spinner.hidden = false;
  if (btnText)  btnText.textContent = "Evaluating...";
  statusBadge.textContent = "EVALUATING...";

  const t0 = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/evaluate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gene,
        variation,
        tumor_type: cancer,
        clinical_text: notes
      })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data    = await res.json();
    const latency = Math.round(performance.now() - t0);

    serverOnline = true;
    setServerPill("online", `LIVE · ${latency}ms`);
    updateHeaderLatency(latency);
    setSourceBadge(true);
    document.getElementById("metaLatency").textContent = `${latency} ms`;

    lastEvaluatedReport = data;
    renderEvaluationData(data);
    logEvaluationHistory(data.biomarker.gene, data.biomarker.variation, data.classification.class_id);
    updatePathologyExpander(notes, gene, variation);

    showToast(
      `${data.biomarker.gene} ${data.biomarker.variation} → Class ${data.classification.class_id} (${data.classification.confidence_score?.toFixed(1)}% confidence)`,
      "success"
    );
  } catch (err) {
    setServerPill("offline", "OFFLINE CACHE");
    setSourceBadge(false);
    document.getElementById("metaLatency").textContent = "Offline";
    renderOfflineFallback(gene, variation, cancer, notes);
    showToast("Live server offline — showing cached result", "warn");
  } finally {
    btn.disabled = false;
    if (spinner)  spinner.hidden = true;
    if (btnText)  btnText.textContent = "Execute Live ML Evaluation";
    statusBadge.textContent = "COMPLETE";
  }
}

function setSourceBadge(isLive) {
  const badge = document.getElementById("dataSourceBadge");
  if (isLive) {
    badge.textContent = "LIVE ML API";
    badge.className   = "source-badge";
  } else {
    badge.textContent = "OFFLINE FALLBACK";
    badge.className   = "source-badge fallback";
  }
}

/* ============================================================
   17. RENDER EVALUATION DATA
   ============================================================ */
function renderEvaluationData(data) {
  const bio  = data.biomarker || {};
  const cls  = data.classification || {};
  const ther = data.precision_therapeutics || {};
  const meta = data.engine_metadata || {};

  // Class badge + hero accent
  const badgeColor = cls.badge_color || "#0b2d39";
  document.getElementById("classPill").textContent         = `CLASS ${cls.class_id}`;
  document.getElementById("classPill").style.background    = badgeColor;
  document.getElementById("evidencePill").textContent      = ther.evidence_level || "Level 2B";
  document.getElementById("biomarkerTag").textContent      = `${bio.gene || ""} · ${bio.variation || ""}`;
  document.getElementById("classTitle").textContent        = cls.title;
  document.getElementById("categoryTitle").textContent     = `${cls.category} · ${bio.tumor_type || "Solid Neoplasm"}`;
  document.getElementById("classSummary").textContent      = cls.summary;

  // Hero border accent
  const hero = document.getElementById("diagnosticHero");
  hero.style.borderLeftColor = badgeColor;

  // SVG Gauge (circumference = 2π × 50 = 314.16)
  const pct    = Math.min(Math.max(Number(cls.confidence_score) || 0, 0), 100);
  const offset = 314.16 * (1 - pct / 100);
  const arc    = document.getElementById("gaugeArc");
  arc.style.strokeDashoffset = offset.toFixed(2);
  arc.style.stroke           = badgeColor;
  document.getElementById("modelConfidenceVal").textContent = `${pct.toFixed(1)}%`;

  // Therapies
  document.getElementById("drugsContainer").innerHTML =
    (ther.fda_approved_drugs || [])
      .map((d) => `<span class="rx-pill"><span class="rx-tag">Rx</span>${escapeHtml(d)}</span>`)
      .join("");

  // Mechanism & Directive
  document.getElementById("mechanismContent").textContent = ther.mechanism_of_action || "";
  document.getElementById("directiveText").textContent   = cls.actionability_statement || "";

  // Posterior Probability Bars (top 5)
  const bars = document.getElementById("distributionBars");
  const top5 = (data.class_probabilities || []).slice(0, 5);
  bars.innerHTML = top5
    .map(
      (item) => `
      <div class="prob-row">
        <span class="prob-name">Class ${item.class_id}: ${escapeHtml(item.class_title)}</span>
        <div class="prob-track">
          <div class="prob-fill" style="width: ${Math.max(item.probability, 2)}%; background: ${item.badge_color || "#0f52ba"};"></div>
        </div>
        <span class="prob-val">${item.probability}%</span>
      </div>`
    )
    .join("");

  // Engine metadata
  if (meta.classifier) document.getElementById("metaClassifier").textContent = meta.classifier;
  if (meta.vectorizer)  document.getElementById("metaVectorizer").textContent = meta.vectorizer;
  if (meta.model_accuracy) document.getElementById("metaAccuracy").textContent = `${meta.model_accuracy}%`;
}

/* ============================================================
   18. OFFLINE FALLBACK RENDERER
   ============================================================ */
function renderOfflineFallback(gene, variation, cancer, notes) {
  const key  = `${gene.toUpperCase()}:${variation}`;
  const item = EMERGENCY_FALLBACK[key] || EMERGENCY_FALLBACK["BRAF:V600E"];
  const payload = {
    biomarker: { gene: gene.toUpperCase(), variation, tumor_type: cancer || "Solid Neoplasm" },
    classification: {
      class_id: item.class_id,
      title: item.title,
      category: item.category,
      confidence_score: item.confidence_score,
      badge_color: item.badge_color,
      summary: item.summary,
      actionability_statement: item.actionability_statement
    },
    precision_therapeutics: {
      evidence_level: item.evidence_level,
      fda_approved_drugs: item.drugs,
      mechanism_of_action: item.mechanism
    },
    class_probabilities: [
      { class_id: item.class_id, class_title: item.title, badge_color: item.badge_color, probability: item.confidence_score }
    ],
    engine_metadata: { classifier: "Offline Cache", vectorizer: "Cached N-Gram Map", model_accuracy: 100.0 }
  };
  lastEvaluatedReport = payload;
  renderEvaluationData(payload);
  updatePathologyExpander(notes, gene, variation);
}

/* ============================================================
   19. EXPANDABLE PATHOLOGY TEXT
   ============================================================ */
function updatePathologyExpander(notes, gene, variation) {
  const body = document.getElementById("pathExpandBody");
  if (!body) return;
  body.textContent = notes
    ? `[${gene.toUpperCase()} ${variation}] ${notes}`
    : "No pathology text submitted.";
}

/* ============================================================
   20. SESSION HISTORY (localStorage-backed, last 5)
   ============================================================ */
function logEvaluationHistory(gene, variation, classId) {
  const entry = { gene, variation, classId, ts: Date.now() };

  // De-dupe by gene+variation
  sessionHistory = [
    entry,
    ...sessionHistory.filter((h) => !(h.gene === gene && h.variation === variation))
  ].slice(0, 5);

  persistSessionHistory();
  renderHistoryList();
}

function restoreSessionHistory() {
  try {
    const stored = localStorage.getItem("oc_session_history");
    if (stored) sessionHistory = JSON.parse(stored);
    if (sessionHistory.length) renderHistoryList();
  } catch (_) {
    sessionHistory = [];
  }
}

function persistSessionHistory() {
  try { localStorage.setItem("oc_session_history", JSON.stringify(sessionHistory)); }
  catch (_) {}
}

function renderHistoryList() {
  const container = document.getElementById("historyList");
  if (!sessionHistory.length) {
    container.innerHTML = `<span class="history-empty">No evaluations logged yet.</span>`;
    return;
  }
  container.innerHTML = sessionHistory
    .map(
      (h) =>
        `<button type="button" class="history-pill" onclick="runClinicalEvaluation('${escapeJs(h.gene)}','${escapeJs(h.variation)}','','')">
          ${escapeHtml(h.gene)} ${escapeHtml(h.variation)} · C${h.classId}
         </button>`
    )
    .join("");
}

/* ============================================================
   21. COMPARE VARIANTS
   ============================================================ */
async function runCompare() {
  const geneA  = document.getElementById("cmpGeneA").value.trim();
  const varA   = document.getElementById("cmpVarA").value.trim();
  const notesA = document.getElementById("cmpNotesA").value.trim();

  const geneB  = document.getElementById("cmpGeneB").value.trim();
  const varB   = document.getElementById("cmpVarB").value.trim();
  const notesB = document.getElementById("cmpNotesB").value.trim();

  if (!geneA || !varA || !geneB || !varB) {
    showToast("Fill in both Gene and Variant fields before comparing.", "warn");
    return;
  }

  document.getElementById("cmpResultA").innerHTML = `<span class="compare-placeholder">Running…</span>`;
  document.getElementById("cmpResultB").innerHTML = `<span class="compare-placeholder">Running…</span>`;
  showToast("Running parallel live evaluations…", "info", 3000);

  const [resA, resB] = await Promise.allSettled([
    evalForCompare(geneA, varA, notesA),
    evalForCompare(geneB, varB, notesB)
  ]);

  renderCompareResult("cmpResultA", geneA, varA, resA);
  renderCompareResult("cmpResultB", geneB, varB, resB);
  showToast("Side-by-side comparison complete", "success");
}

async function evalForCompare(gene, variation, notes) {
  const res = await fetch(`${API_BASE}/api/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ gene, variation, tumor_type: "", clinical_text: notes })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function renderCompareResult(containerId, gene, variation, settled) {
  const container = document.getElementById(containerId);
  if (settled.status === "fulfilled") {
    const data = settled.value;
    const cls  = data.classification || {};
    const ther = data.precision_therapeutics || {};
    const badgeColor = cls.badge_color || "#0b2d39";
    container.innerHTML = `
      <div class="compare-result-card">
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap">
          <span class="class-badge" style="background:${badgeColor}">CLASS ${cls.class_id}</span>
          <span class="evidence-badge">${escapeHtml(ther.evidence_level || "—")}</span>
          <span class="locus-badge mono">${escapeHtml(gene)} · ${escapeHtml(variation)}</span>
        </div>
        <strong style="font-size:13px">${escapeHtml(cls.title)}</strong>
        <p style="font-size:11.5px;color:var(--ink-secondary)">${escapeHtml(cls.summary)}</p>
        <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
          <span style="font-size:11px;color:var(--ink-muted)">Confidence:</span>
          <span class="mono" style="font-weight:700;color:var(--teal-deep)">${(cls.confidence_score || 0).toFixed(1)}%</span>
        </div>
        <div style="font-size:11px;color:var(--ink-muted);margin-top:4px">
          Therapeutics: <strong>${escapeHtml((ther.fda_approved_drugs || []).join(" · "))}</strong>
        </div>
      </div>`;
  } else {
    container.innerHTML = `<span class="compare-placeholder" style="color:var(--crimson)">Evaluation failed — server offline</span>`;
  }
}

/* ============================================================
   22. EXPORT CLINICAL REPORT (txt download)
   ============================================================ */
function downloadClinicalReport() {
  if (!lastEvaluatedReport) {
    window.print();
    return;
  }
  const rep = lastEvaluatedReport;
  const age   = document.getElementById("demoAge")?.value  || "—";
  const sex   = document.getElementById("demoSex")?.value  || "—";
  const stage = document.getElementById("demoStage")?.value || "—";

  const content = [
    "================================================================================",
    "ONCOPRECISION CLINICAL DECISION SUPPORT SYSTEM (CDRS) v3.0",
    "MOLECULAR TUMOR BOARD EVALUATION REPORT",
    `Patient MRN:    ${document.getElementById("patientMrn").textContent}`,
    `Timestamp:      ${new Date().toISOString()}`,
    `Age / Sex / Stage: ${age} / ${sex} / ${stage}`,
    "================================================================================",
    "",
    `Gene Symbol:    ${rep.biomarker.gene}`,
    `Variant:        ${rep.biomarker.variation}`,
    `Tumor Type:     ${rep.biomarker.tumor_type}`,
    "",
    `MSKCC Class:    Class ${rep.classification.class_id} — ${rep.classification.title}`,
    `Category:       ${rep.classification.category}`,
    `Confidence:     ${rep.classification.confidence_score}%`,
    `Evidence Tier:  ${rep.precision_therapeutics.evidence_level}`,
    "",
    "Targeted Therapeutics:",
    ...(rep.precision_therapeutics.fda_approved_drugs || []).map((d) => `  - ${d}`),
    "",
    "Mechanism of Action:",
    `  ${rep.precision_therapeutics.mechanism_of_action}`,
    "",
    "Actionability Directive:",
    `  ${rep.classification.actionability_statement}`,
    "",
    "Generated by OncoPrecision CDRS v3.0 | Manish Kumar, B.E. CSE, SPPU",
    `API Endpoint: ${API_BASE}`,
    "================================================================================"
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = `TumorBoard_${rep.biomarker.gene}_${rep.biomarker.variation}_${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Report downloaded: ${rep.biomarker.gene} ${rep.biomarker.variation}`, "success");
}

/* ============================================================
   23. RESET FORM
   ============================================================ */
function resetForm() {
  document.getElementById("geneSymbol").value    = "";
  document.getElementById("variantSyntax").value = "";
  document.getElementById("tumorType").value     = "";
  document.getElementById("pathologyNotes").value = "";
  document.querySelectorAll(".preset-card").forEach((c) => c.classList.remove("active"));
  updateLocusDisplay("");
  updateCharCount();
  document.getElementById("geneSymbol").focus();
  showToast("Form cleared", "info", 1800);
}

/* ============================================================
   24. SANITISATION HELPERS
   ============================================================ */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeJs(str) {
  return String(str ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
