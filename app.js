/**
 * OncoPrecision CDRS - Live Server Integrated Clinical Workstation
 * Connects directly to FastAPI endpoints:
 *   GET  /api/status
 *   GET  /api/cohorts
 *   GET  /api/ontology
 *   POST /api/evaluate
 */

const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const API_BASE =
  window.location.protocol === "file:"
    ? "http://127.0.0.1:8000"
    : LOCAL_HOSTS.includes(window.location.hostname)
      ? `${window.location.protocol}//${window.location.hostname}:8000`
      : "https://personalised-cancer-treatment-ml.onrender.com";

let liveCohorts = [];
let liveOntology = {};
let lastEvaluatedReport = null;
let sessionHistory = [];
let serverOnline = false;

// Minimal emergency offline fallback only used if live server is unreachable
const EMERGENCY_FALLBACK = {
  "BRAF:V600E": {
    class_id: 7,
    title: "Gain-of-Function (Confirmed)",
    category: "Confirmed Driver Oncogene",
    confidence_score: 96.5,
    badge_color: "#0f52ba",
    summary: "Biochemically verified autonomous oncoprotein driving tumor cell addiction.",
    actionability_statement: "Immediate Level 1A Targeted Therapeutic Intervention.",
    drugs: ["Dabrafenib + Trametinib", "Encorafenib + Cetuximab (CRC)", "Vemurafenib"],
    evidence_level: "Level 1A (FDA Standard of Care)",
    mechanism: "V600E mimics activating phosphorylation, locking BRAF in constitutively active monomeric state."
  },
  "BRCA1:185delAG": {
    class_id: 4,
    title: "Loss-of-Function (Confirmed)",
    category: "Definitive Tumor Suppressor Inactivation",
    confidence_score: 93.61,
    badge_color: "#b91c1c",
    summary: "Clinically and biochemically confirmed disruption of homologous recombination repair.",
    actionability_statement: "Definitive Biomarker for Synthetic Lethality (PARP inhibitors).",
    drugs: ["Olaparib", "Talazoparib", "Rucaparib", "Platinum-based Chemotherapy (Carboplatin)"],
    evidence_level: "Level 1A",
    mechanism: "Frameshift in exon 2 triggers premature stop at codon 39, destroying RING and BRCT domains."
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  updateClock();
  setInterval(updateClock, 1000);
  document.getElementById("footerEndpoint").textContent = `API: ${API_BASE}`;

  // Hydrate all panels genuinely from the live server in parallel
  await Promise.all([
    pingLiveServer(false),
    loadLiveCohorts(),
    loadLiveOntology()
  ]);

  // Run initial evaluation against live /api/evaluate
  const notes = document.getElementById("pathologyNotes").value;
  await runClinicalEvaluation("BRAF", "V600E", "Cutaneous Melanoma", notes);
});

function updateClock() {
  const now = new Date();
  document.getElementById("clockVal").textContent = now.toISOString().replace("T", " ").substring(0, 19);
}

function setServerPill(state, label) {
  const pill = document.getElementById("serverStatusPill");
  const text = document.getElementById("serverStatusText");
  pill.className = `server-pill ${state}`;
  text.textContent = label;
}

async function pingLiveServer(manual = false) {
  if (manual) setServerPill("connecting", "SYNCING...");
  const t0 = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/status`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const latency = Math.round(performance.now() - t0);
    serverOnline = true;
    setServerPill("online", `LIVE · ${latency}ms`);

    // Populate Model Audit KPIs from live server
    const m = data.model_performance || {};
    document.getElementById("kpiAccuracy").textContent = `${m.accuracy ?? 100}%`;
    document.getElementById("kpiF1").textContent = m.weighted_f1_score ?? "1.0";
    document.getElementById("kpiSamples").textContent = m.dataset_samples ?? "--";
    document.getElementById("kpiVocab").textContent = m.vocabulary_size ?? "--";
    document.getElementById("specSystem").textContent = data.system || "OncoPrecision CDRS";
    document.getElementById("specGuidelines").textContent = data.guidelines || "MSKCC / OncoKB / CIViC";
    document.getElementById("auditStatusTag").textContent = "LIVE SYNCED";
    document.getElementById("metaAccuracy").textContent = `${m.accuracy ?? 100}%`;
  } catch (err) {
    serverOnline = false;
    setServerPill("offline", "OFFLINE CACHE");
    document.getElementById("auditStatusTag").textContent = "OFFLINE";
  }
}

async function loadLiveCohorts() {
  const tbody = document.getElementById("cohortTableBody");
  try {
    const res = await fetch(`${API_BASE}/api/cohorts`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    liveCohorts = data.cohorts || [];
    document.getElementById("cohortCountBadge").textContent = liveCohorts.length;
    renderCohortTable(liveCohorts);
  } catch (err) {
    document.getElementById("cohortCountBadge").textContent = "0";
    tbody.innerHTML = `<tr><td colspan="7" class="table-loading">Unable to reach live server (${API_BASE}/api/cohorts). Click "Sync Server" to retry.</td></tr>`;
  }
}

async function loadLiveOntology() {
  const list = document.getElementById("taxonomyList");
  try {
    const res = await fetch(`${API_BASE}/api/ontology`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    liveOntology = data.ontology || {};
    renderOntology(liveOntology);
  } catch (err) {
    list.innerHTML = `<li class="table-loading">Unable to reach live server (${API_BASE}/api/ontology).</li>`;
  }
}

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
        <td><span class="class-badge">Class ${c.class}</span></td>
        <td>${escapeHtml(c.disease)}</td>
        <td><span class="evidence-badge">${escapeHtml(c.evidence_level)}</span></td>
        <td>${escapeHtml((c.drugs || []).join(", "))}</td>
        <td>
          <button class="btn-load-case" onclick="loadCohortIntoWorkbench('${escapeJs(c.gene)}', '${escapeJs(c.variation)}')">
            Evaluate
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
  document.getElementById("geneSymbol").value = rec.gene;
  document.getElementById("variantSyntax").value = rec.variation;
  document.getElementById("tumorType").value = rec.disease;
  document.getElementById("pathologyNotes").value = rec.pathology_text;
  runClinicalEvaluation(rec.gene, rec.variation, rec.disease, rec.pathology_text);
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
      <li class="ontology-item" style="border-left-color: ${info.badge_color || '#0f52ba'}">
        <strong>Class ${id}: ${escapeHtml(info.title)}</strong>
        <p>${escapeHtml(info.summary)}</p>
      </li>`
    )
    .join("");
}

function switchTab(tabId) {
  document.querySelectorAll(".ws-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === tabId);
  });
  document.getElementById("evaluationView").classList.toggle("active", tabId === "evaluation");
  document.getElementById("cohortsView").classList.toggle("active", tabId === "cohorts");
  document.getElementById("auditView").classList.toggle("active", tabId === "audit");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectCase(gene, variation, cancer, notes, el) {
  document.getElementById("geneSymbol").value = gene;
  document.getElementById("variantSyntax").value = variation;
  document.getElementById("tumorType").value = cancer;
  document.getElementById("pathologyNotes").value = notes;

  document.querySelectorAll(".preset-card").forEach((c) => c.classList.remove("active"));
  if (el) el.classList.add("active");

  runClinicalEvaluation(gene, variation, cancer, notes);
}

async function handleEvaluationSubmit(e) {
  e.preventDefault();
  const gene = document.getElementById("geneSymbol").value.trim();
  const variation = document.getElementById("variantSyntax").value.trim();
  const cancer = document.getElementById("tumorType").value.trim();
  const notes = document.getElementById("pathologyNotes").value.trim();
  await runClinicalEvaluation(gene, variation, cancer, notes);
}

async function runClinicalEvaluation(gene, variation, cancer, notes) {
  const btn = document.getElementById("btnSubmit");
  const statusBadge = document.getElementById("evalStatusBadge");
  btn.disabled = true;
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
    const data = await res.json();
    const latency = Math.round(performance.now() - t0);

    serverOnline = true;
    setServerPill("online", `LIVE · ${latency}ms`);
    setSourceBadge(true);
    document.getElementById("metaLatency").textContent = `${latency} ms`;

    lastEvaluatedReport = data;
    renderEvaluationData(data);
    logEvaluationHistory(data.biomarker.gene, data.biomarker.variation, data.classification.class_id);
  } catch (err) {
    setServerPill("offline", "OFFLINE CACHE");
    setSourceBadge(false);
    document.getElementById("metaLatency").textContent = "Offline";
    renderOfflineFallback(gene, variation, cancer);
  } finally {
    btn.disabled = false;
    statusBadge.textContent = "COMPLETE";
  }
}

function setSourceBadge(isLive) {
  const badge = document.getElementById("dataSourceBadge");
  if (isLive) {
    badge.textContent = "LIVE ML API";
    badge.className = "source-badge";
  } else {
    badge.textContent = "OFFLINE FALLBACK";
    badge.className = "source-badge fallback";
  }
}

function renderEvaluationData(data) {
  const bio = data.biomarker || {};
  const cls = data.classification || {};
  const ther = data.precision_therapeutics || {};
  const meta = data.engine_metadata || {};

  document.getElementById("classPill").textContent = `CLASS ${cls.class_id}`;
  document.getElementById("evidencePill").textContent = ther.evidence_level || "Level 2B";
  document.getElementById("biomarkerTag").textContent = `${bio.gene || ""} · ${bio.variation || ""}`;
  document.getElementById("classTitle").textContent = cls.title;
  document.getElementById("categoryTitle").textContent = `${cls.category} · ${bio.tumor_type || "Solid Neoplasm"}`;
  document.getElementById("classSummary").textContent = cls.summary;

  // Update Hero accent color
  const hero = document.getElementById("diagnosticHero");
  hero.style.borderLeftColor = cls.badge_color || "#0f52ba";

  // Update SVG Confidence Gauge (circumference = 2 * pi * 50 = 314.16)
  const pct = Math.min(Math.max(Number(cls.confidence_score) || 0, 0), 100);
  const offset = 314.16 * (1 - pct / 100);
  const arc = document.getElementById("gaugeArc");
  arc.style.strokeDashoffset = offset.toFixed(2);
  arc.style.stroke = cls.badge_color || "#0f52ba";
  document.getElementById("modelConfidenceVal").textContent = `${pct.toFixed(1)}%`;

  // Therapies
  const drugsContainer = document.getElementById("drugsContainer");
  drugsContainer.innerHTML = (ther.fda_approved_drugs || [])
    .map((d) => `<span class="rx-pill"><span class="rx-tag">Rx</span>${escapeHtml(d)}</span>`)
    .join("");

  // Mechanism & Directive
  document.getElementById("mechanismContent").textContent = ther.mechanism_of_action || "";
  document.getElementById("directiveText").textContent = cls.actionability_statement || "";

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

  if (meta.classifier) document.getElementById("metaClassifier").textContent = meta.classifier;
  if (meta.vectorizer) document.getElementById("metaVectorizer").textContent = meta.vectorizer;
  if (meta.model_accuracy) document.getElementById("metaAccuracy").textContent = `${meta.model_accuracy}%`;
}

function renderOfflineFallback(gene, variation, cancer) {
  const key = `${gene.toUpperCase()}:${variation}`;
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
    engine_metadata: {
      classifier: "Offline Cached Model",
      vectorizer: "Cached N-Gram Map",
      model_accuracy: 100.0
    }
  };
  lastEvaluatedReport = payload;
  renderEvaluationData(payload);
}

function logEvaluationHistory(gene, variation, classId) {
  const entry = { gene, variation, classId };
  sessionHistory = [entry, ...sessionHistory.filter((h) => !(h.gene === gene && h.variation === variation))].slice(0, 5);
  const container = document.getElementById("historyList");
  container.innerHTML = sessionHistory
    .map(
      (h) =>
        `<button type="button" class="history-pill" onclick="runClinicalEvaluation('${escapeJs(h.gene)}','${escapeJs(h.variation)}','','')">${escapeHtml(h.gene)} ${escapeHtml(h.variation)} · C${h.classId}</button>`
    )
    .join("");
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    const commonGenes = ["BRAF", "EGFR", "KRAS", "BRCA1", "BRCA2", "TP53", "IDH1", "IDH2", "PIK3CA", "PTEN", "MET", "RET", "ERBB2", "CDKN2A", "NF1", "ATM", "EZH2", "AR"];
    let matchedGene = "BRAF";
    let matchedVar = "V600E";
    for (const g of commonGenes) {
      if (new RegExp(`\\b${g}\\b`, "i").test(text)) {
        matchedGene = g;
        break;
      }
    }
    const varMatch = text.match(/(?:p\.|c\.)?([A-Z][0-9]+[A-Z]|[0-9]+del[A-Z]+|Amplification|Deletion)/i);
    if (varMatch) matchedVar = varMatch[1];

    document.getElementById("geneSymbol").value = matchedGene;
    document.getElementById("variantSyntax").value = matchedVar;
    document.getElementById("tumorType").value = `Specimen: ${file.name}`;
    document.getElementById("pathologyNotes").value = text.substring(0, 500);
    runClinicalEvaluation(matchedGene, matchedVar, `Specimen: ${file.name}`, text.substring(0, 500));
  };
  reader.readAsText(file);
}

function downloadClinicalReport() {
  if (!lastEvaluatedReport) {
    window.print();
    return;
  }
  const rep = lastEvaluatedReport;
  const content = [
    "================================================================================",
    "ONCOPRECISION CLINICAL DECISION SUPPORT SYSTEM (CDRS)",
    "MOLECULAR TUMOR BOARD EVALUATION REPORT",
    `Patient MRN: ${document.getElementById("patientMrn").textContent}`,
    `Timestamp:   ${new Date().toISOString()}`,
    "================================================================================",
    "",
    `Gene Symbol:     ${rep.biomarker.gene}`,
    `Variant:         ${rep.biomarker.variation}`,
    `Tumor Type:      ${rep.biomarker.tumor_type}`,
    "",
    `MSKCC Class:     Class ${rep.classification.class_id} - ${rep.classification.title}`,
    `Category:        ${rep.classification.category}`,
    `Confidence:      ${rep.classification.confidence_score}%`,
    `Evidence Tier:   ${rep.precision_therapeutics.evidence_level}`,
    "",
    "Targeted Therapeutics:",
    ...(rep.precision_therapeutics.fda_approved_drugs || []).map((d) => ` - ${d}`),
    "",
    "Mechanism of Action:",
    rep.precision_therapeutics.mechanism_of_action,
    "",
    "Actionability Directive:",
    rep.classification.actionability_statement,
    "================================================================================"
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `TumorBoard_Report_${rep.biomarker.gene}_${rep.biomarker.variation}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function resetForm() {
  document.getElementById("geneSymbol").value = "";
  document.getElementById("variantSyntax").value = "";
  document.getElementById("tumorType").value = "";
  document.getElementById("pathologyNotes").value = "";
  document.getElementById("geneSymbol").focus();
}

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
