// QUICK ACTION Platform Controller — End-to-End Connected Road-Safety Ecosystem
(function () {
  let state = window.QAData.loadState();
  let activeView = "overview";
  let mapFilter = "all";
  let selectedMapNodeId = null;
  let selectedIncidentId = state.incidents[0] ? state.incidents[0].id : null;
  let selectedVerifyId = state.verifications[0] ? state.verifications[0].id : null;

  const VIEW_META = {
    overview: {
      title: "Command Overview",
      subtitle: "End-to-end connected driver-to-civic road safety intelligence"
    },
    vehicles: {
      title: "1. Vehicle Owner & Hardware Portal",
      subtitle: "Register Indian RTO vehicles, ICE contacts & pair AI dashcam/IMU units"
    },
    ai: {
      title: "2. QUICK ACTION AI — Hazard & Crash Vision",
      subtitle: "Edge computer vision + IMU shockwave detection routing directly to Response or Civic"
    },
    response: {
      title: "3. QUICK ACTION RESPONSE — Emergency & Evidence Vault",
      subtitle: "112 / 108 coordination, ICE alerts & tamper-evident SHA-256 preservation"
    },
    civic: {
      title: "4. QUICK ACTION CIVIC — Agency Routing & Repair SLAs",
      subtitle: "Automated eligibility triage to BBMP, GCC, NHAI & BMC with repair tracking"
    },
    verification: {
      title: "5. Verification Loop — Before vs. After Audit",
      subtitle: "Crowdsourced pass-by confirmation to prevent paper-only repair closures"
    },
    differentiation: {
      title: "Market Fit & Patent Prior-Art Matrix",
      subtitle: "How the unified 5-stage QUICK ACTION ecosystem differentiates from siloed tools"
    }
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function nowIST() {
    const d = new Date();
    return d.toISOString().replace("T", " ").slice(0, 19) + " IST";
  }

  function nextId(prefix, list, key = "id") {
    let max = 100;
    list.forEach((item) => {
      const m = String(item[key] || "").match(/(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return `${prefix}-${max + 1}`;
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  function pushFeed(stage, text) {
    state.feed.unshift({
      time: nowIST().slice(11),
      stage,
      text
    });
    if (state.feed.length > 25) state.feed.pop();
  }

  function commitAndRender() {
    window.QAData.saveState(state);
    renderAll();
  }

  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    activeView = viewName;

    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    document.getElementById("pageTitle").textContent = VIEW_META[viewName].title;
    document.getElementById("pageSubtitle").textContent = VIEW_META[viewName].subtitle;

    // Close mobile sidebar if open
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
  }

  function renderPipelineAndBadges() {
    document.getElementById("pipeVehiclesCount").textContent = `${state.vehicles.length} Vehicles Paired`;
    document.getElementById("pipeAiCount").textContent = `${state.detections.length} Detections`;

    const activeIncidents = state.incidents.filter((i) => i.status !== "Resolved").length;
    document.getElementById("pipeResponseCount").textContent = `${activeIncidents} Active Incidents`;
    document.getElementById("navResponseBadge").textContent = activeIncidents;

    const openTickets = state.civicTickets.filter((t) => t.status !== "Verified Closed").length;
    document.getElementById("pipeCivicCount").textContent = `${openTickets} Open Tickets`;
    document.getElementById("navCivicBadge").textContent = openTickets;

    const pendingVerify = state.verifications.filter((v) => v.status === "Pending Audit").length;
    const closedVerify = state.verifications.filter((v) => v.status === "Verified Closed").length;
    document.getElementById("pipeVerifyCount").textContent = `${closedVerify} Verified`;
    document.getElementById("navVerifyBadge").textContent = pendingVerify;
  }

  function renderOverview() {
    const kpiEl = document.getElementById("overviewKpis");
    const verifiedCount = state.civicTickets.filter((t) => t.status === "Verified Closed").length;
    const openCivic = state.civicTickets.filter((t) => t.status !== "Verified Closed").length;

    kpiEl.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Connected Fleet &amp; Owners</div>
        <div class="kpi-value" style="color:var(--cyan)">${state.vehicles.length}</div>
        <div class="kpi-sub">100% GPS + Edge AI Telemetry Online</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">AI Road &amp; Crash Detections</div>
        <div class="kpi-value" style="color:var(--purple)">${state.detections.length}</div>
        <div class="kpi-sub">Avg Vision Confidence: 93%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Active Emergency &amp; Vault</div>
        <div class="kpi-value" style="color:var(--red)">${state.incidents.length}</div>
        <div class="kpi-sub">112 / 108 / ICE SHA-256 Protected</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Civic Repairs Verified</div>
        <div class="kpi-value" style="color:var(--green)">${verifiedCount} / ${verifiedCount + openCivic}</div>
        <div class="kpi-sub">Closed-loop pass-by IRI audited</div>
      </div>
    `;

    const mapCanvas = document.getElementById("corridorMapCanvas");
    window.QACanvas.drawCorridorMap(mapCanvas, state, mapFilter, selectedMapNodeId);

    const feedEl = document.getElementById("overviewFeed");
    feedEl.innerHTML = state.feed
      .map((item) => {
        const tagClass =
          item.stage === "RESPONSE"
            ? "tag-red"
            : item.stage === "CIVIC"
            ? "tag-amber"
            : item.stage === "VERIFY"
            ? "tag-green"
            : "tag-cyan";
        return `
          <div class="list-card">
            <div class="list-row">
              <span class="tag ${tagClass}">${escapeHtml(item.stage)}</span>
              <span class="mono muted">${escapeHtml(item.time)}</span>
            </div>
            <div style="font-size:13px">${escapeHtml(item.text)}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderVehicles() {
    document.getElementById("vehicleTableCount").textContent = `${state.vehicles.length} Active Units`;
    const tbody = document.getElementById("vehiclesTableBody");
    tbody.innerHTML = state.vehicles
      .map(
        (v) => `
        <tr>
          <td class="mono"><strong>${escapeHtml(v.plate)}</strong></td>
          <td>${escapeHtml(v.owner)}<div class="muted">${escapeHtml(v.phone)}</div></td>
          <td>${escapeHtml(v.model)}</td>
          <td>${escapeHtml(v.device)}<div class="muted mono">${escapeHtml(v.firmware)}</div></td>
          <td>${escapeHtml(v.city)}</td>
          <td class="muted">${escapeHtml(v.ice)}</td>
          <td><span class="tag tag-green">${escapeHtml(v.status)}</span></td>
        </tr>
      `
      )
      .join("");

    const healthEl = document.getElementById("deviceHealthList");
    healthEl.innerHTML = state.vehicles
      .map(
        (v) => `
        <div class="list-card">
          <div class="list-row">
            <strong>${escapeHtml(v.plate)} · ${escapeHtml(v.device)}</strong>
            <span class="tag tag-cyan">${escapeHtml(v.signal)}</span>
          </div>
          <div class="muted">Owner: ${escapeHtml(v.owner)} · Tamper-Evident Ring Buffer Ready</div>
        </div>
      `
      )
      .join("");

    // Sync AI vehicle dropdown
    const aiVehicleSelect = document.getElementById("aiVehicleSelect");
    const prevVal = aiVehicleSelect.value;
    aiVehicleSelect.innerHTML = state.vehicles
      .map((v) => `<option value="${escapeHtml(v.plate)}">${escapeHtml(v.plate)} (${escapeHtml(v.owner)})</option>`)
      .join("");
    if (prevVal && state.vehicles.some((v) => v.plate === prevVal)) {
      aiVehicleSelect.value = prevVal;
    }
    window.QACanvas.setVehiclePlate(aiVehicleSelect.value);
  }

  function renderAIView() {
    const list = document.getElementById("aiDetectionsList");
    list.innerHTML = state.detections
      .map((d) => {
        const isCrash = d.kind === "accident";
        return `
          <div class="list-card">
            <div class="list-row">
              <span class="tag ${isCrash ? "tag-red" : "tag-amber"}">${escapeHtml(d.severity)}</span>
              <span class="mono muted">${escapeHtml(d.id)}</span>
            </div>
            <div><strong>${escapeHtml(d.hazardType)}</strong></div>
            <div class="muted">${escapeHtml(d.location)}</div>
            <div class="list-row muted mono" style="font-size:11px">
              <span>${escapeHtml(d.vehiclePlate)} · ${(d.confidence * 100).toFixed(0)}%</span>
              <span>Routed -> ${escapeHtml(d.routedTo)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderResponseView() {
    const listEl = document.getElementById("responseIncidentList");
    if (!state.incidents.some((i) => i.id === selectedIncidentId)) {
      selectedIncidentId = state.incidents[0] ? state.incidents[0].id : null;
    }

    listEl.innerHTML = state.incidents
      .map((inc) => {
        const isSelected = inc.id === selectedIncidentId;
        const badgeCls = inc.status === "Resolved" ? "tag-green" : "tag-red";
        return `
          <div class="list-card selectable ${isSelected ? "selected" : ""}" data-inc-id="${escapeHtml(inc.id)}">
            <div class="list-row">
              <strong>${escapeHtml(inc.id)} · ${escapeHtml(inc.title)}</strong>
              <span class="tag ${badgeCls}">${escapeHtml(inc.status)}</span>
            </div>
            <div class="muted">${escapeHtml(inc.location)}</div>
            <div class="list-row muted" style="font-size:12px">
              <span>Vehicle: <strong class="mono">${escapeHtml(inc.vehiclePlate)}</strong></span>
              <span>Peak: <strong>${inc.gForce}G</strong> · Speed: ${inc.speedBefore} km/h</span>
            </div>
            <div class="inline-actions" style="margin-top:4px">
              ${
                inc.status !== "Units Dispatched" && inc.status !== "Resolved"
                  ? `<button class="btn btn-danger btn-sm" data-dispatch-inc="${escapeHtml(inc.id)}">Dispatch 112 / 108</button>`
                  : ""
              }
              ${
                inc.status !== "Resolved"
                  ? `<button class="btn btn-outline btn-sm" data-resolve-inc="${escapeHtml(inc.id)}">Mark Scene Cleared</button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    const detailEl = document.getElementById("evidenceVaultDetail");
    const activeInc = state.incidents.find((i) => i.id === selectedIncidentId);
    if (!activeInc) {
      detailEl.innerHTML = `<p class="muted">No active incident selected.</p>`;
      return;
    }

    detailEl.innerHTML = `
      <div class="list-row">
        <strong>${escapeHtml(activeInc.id)} Evidence Record</strong>
        <span class="tag tag-cyan">Tamper-Evident Vault</span>
      </div>
      <div class="muted">Owner: ${escapeHtml(activeInc.owner)} · ICE Notified: ${escapeHtml(activeInc.ice)}</div>
      <div class="muted">Coordinates: ${activeInc.lat.toFixed(4)}, ${activeInc.lng.toFixed(4)} · Units: ${escapeHtml(activeInc.dispatchedUnits.join(", "))}</div>
      <div>
        <div class="muted" style="margin-bottom:4px">SHA-256 Telemetry &amp; Video Frame Digest</div>
        <div class="hash-box">${escapeHtml(activeInc.evidenceHash)}</div>
      </div>
      <div>
        <div class="muted" style="margin-bottom:6px">Immutable Chain of Custody</div>
        <div class="stack-list">
          ${activeInc.custodyLog.map((line) => `<div class="mono" style="font-size:11px; color:#cbd5e1">&#10003; ${escapeHtml(line)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  function renderCivicView() {
    const agencyFilter = document.getElementById("civicAgencyFilter").value;
    const statusFilter = document.getElementById("civicStatusFilter").value;

    const filtered = state.civicTickets.filter((t) => {
      const okAgency = agencyFilter === "all" || t.agency === agencyFilter;
      const okStatus = statusFilter === "all" || t.status === statusFilter;
      return okAgency && okStatus;
    });

    const tbody = document.getElementById("civicTableBody");
    tbody.innerHTML = filtered
      .map((t) => {
        let tagCls = "tag-amber";
        if (t.status === "Verified Closed") tagCls = "tag-green";
        else if (t.status === "Reopened") tagCls = "tag-red";
        else if (t.status === "Awaiting Verification") tagCls = "tag-purple";
        else if (t.status === "In Progress") tagCls = "tag-cyan";

        let actionBtn = "";
        if (t.status === "Submitted" || t.status === "Reopened") {
          actionBtn = `<button class="btn btn-outline btn-sm" data-civic-next="${escapeHtml(t.id)}">Assign &amp; Start</button>`;
        } else if (t.status === "Assigned" || t.status === "In Progress") {
          actionBtn = `<button class="btn btn-primary btn-sm" data-civic-next="${escapeHtml(t.id)}">Mark Repaired</button>`;
        } else if (t.status === "Awaiting Verification") {
          actionBtn = `<button class="btn btn-outline btn-sm" data-open-verify="${escapeHtml(t.id)}">Audit in Verify</button>`;
        } else {
          actionBtn = `<span class="muted">Closed</span>`;
        }

        return `
          <tr>
            <td class="mono"><strong>${escapeHtml(t.id)}</strong><div class="muted">${escapeHtml(t.detectionId)}</div></td>
            <td><strong>${escapeHtml(t.hazardType)}</strong><div class="muted">${escapeHtml(t.location)}</div></td>
            <td><span class="tag ${t.severity === "High" ? "tag-red" : "tag-amber"}">${escapeHtml(t.severity)}</span><div class="muted mono">IRI ${t.iriBefore}</div></td>
            <td>${escapeHtml(t.agency)}<div class="muted">${escapeHtml(t.contractor)}</div></td>
            <td class="mono">${t.slaHours}h</td>
            <td><span class="tag ${tagCls}">${escapeHtml(t.status)}</span></td>
            <td>${actionBtn}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderVerificationView() {
    const queueEl = document.getElementById("verificationQueueList");
    if (!state.verifications.some((v) => v.id === selectedVerifyId)) {
      selectedVerifyId = state.verifications[0] ? state.verifications[0].id : null;
    }

    queueEl.innerHTML = state.verifications
      .map((v) => {
        const isSel = v.id === selectedVerifyId;
        const tagCls = v.status === "Verified Closed" ? "tag-green" : v.status === "Rejected - Reopened" ? "tag-red" : "tag-purple";
        return `
          <div class="list-card selectable ${isSel ? "selected" : ""}" data-verify-id="${escapeHtml(v.id)}">
            <div class="list-row">
              <strong>${escapeHtml(v.id)} · Ticket ${escapeHtml(v.ticketId)}</strong>
              <span class="tag ${tagCls}">${escapeHtml(v.status)}</span>
            </div>
            <div>${escapeHtml(v.hazardType)}</div>
            <div class="muted">${escapeHtml(v.location)} (${escapeHtml(v.agency)})</div>
            <div class="muted mono" style="font-size:11px">IRI Before: ${v.iriBefore} -> After: ${v.iriAfter} · Pass-by: ${escapeHtml(v.passByPlate)}</div>
          </div>
        `;
      })
      .join("");

    const auditEl = document.getElementById("verificationAuditPanel");
    const activeV = state.verifications.find((v) => v.id === selectedVerifyId);
    if (!activeV) {
      auditEl.innerHTML = `<p class="muted">No verification items yet.</p>`;
      return;
    }

    const delta = (activeV.iriBefore - activeV.iriAfter).toFixed(1);
    auditEl.innerHTML = `
      <div class="compare-grid">
        <div class="compare-box">
          <h4>Before Repair (AI Detection)</h4>
          <canvas id="verifyBeforeCanvas" width="280" height="150"></canvas>
        </div>
        <div class="compare-box">
          <h4>After Repair (Pass-by Scan)</h4>
          <canvas id="verifyAfterCanvas" width="280" height="150"></canvas>
        </div>
      </div>
      <div class="list-card">
        <div class="list-row">
          <strong>IRI Roughness Delta: ${delta} m/km improvement</strong>
          <span class="tag tag-cyan">Match Score: ${(activeV.visualMatchScore * 100).toFixed(0)}%</span>
        </div>
        <p class="muted">${escapeHtml(activeV.notes)}</p>
        <div class="inline-actions" style="margin-top:6px">
          <button class="btn btn-outline btn-sm" id="btnSimPassbyGood">Simulate Clean Pass-by</button>
          <button class="btn btn-outline btn-sm" id="btnSimPassbyBad">Simulate Defective Patch</button>
          <button class="btn btn-success btn-sm" id="btnApproveVerify">Verify &amp; Close</button>
          <button class="btn btn-danger btn-sm" id="btnRejectVerify">Reject &amp; Reopen</button>
        </div>
      </div>
    `;

    window.QACanvas.renderBeforeAfterCanvas(
      document.getElementById("verifyBeforeCanvas"),
      document.getElementById("verifyAfterCanvas"),
      activeV
    );

    document.getElementById("btnSimPassbyGood").onclick = () => {
      activeV.iriAfter = 2.1;
      activeV.visualMatchScore = 0.96;
      activeV.notes = `Crowdsourced pass-by (${state.vehicles[0].plate}) confirmed smooth resurfaced road.`;
      pushFeed("VERIFY", `${activeV.ticketId} pass-by re-scan measured IRI 2.1 m/km (Clean surface)`);
      commitAndRender();
    };

    document.getElementById("btnSimPassbyBad").onclick = () => {
      activeV.iriAfter = 5.6;
      activeV.visualMatchScore = 0.41;
      activeV.notes = `Warning: Pass-by scan detected persistent surface depression (IRI 5.6 m/km).`;
      pushFeed("VERIFY", `${activeV.ticketId} pass-by re-scan flagged residual defect (IRI 5.6 m/km)`);
      commitAndRender();
    };

    document.getElementById("btnApproveVerify").onclick = () => {
      activeV.status = "Verified Closed";
      const ticket = state.civicTickets.find((t) => t.id === activeV.ticketId);
      if (ticket) ticket.status = "Verified Closed";
      pushFeed("VERIFY", `${activeV.ticketId} verified & permanently closed after physical audit`);
      showToast(`Ticket ${activeV.ticketId} verified and closed.`);
      commitAndRender();
    };

    document.getElementById("btnRejectVerify").onclick = () => {
      activeV.status = "Rejected - Reopened";
      const ticket = state.civicTickets.find((t) => t.id === activeV.ticketId);
      if (ticket) ticket.status = "Reopened";
      pushFeed("VERIFY", `${activeV.ticketId} verification REJECTED; civic ticket reopened for rework`);
      showToast(`Ticket ${activeV.ticketId} rejected and reopened in CIVIC.`);
      commitAndRender();
    };
  }

  function renderDifferentiationView() {
    const tbody = document.getElementById("competitorMatrixBody");
    tbody.innerHTML = window.QAData.COMPETITOR_MATRIX.map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.feature)}</strong></td>
        <td class="muted">${escapeHtml(row.nayan)}</td>
        <td class="muted">${escapeHtml(row.roadmetrics)}</td>
        <td class="muted">${escapeHtml(row.roadbounce)}</td>
        <td class="muted">${escapeHtml(row.nhai)}</td>
        <td class="highlight-col"><strong>${escapeHtml(row.qa)}</strong></td>
      </tr>
    `
    ).join("");

    const chkEl = document.getElementById("readinessChecklist");
    chkEl.innerHTML = state.checklist
      .map(
        (c) => `
      <label class="list-card selectable" style="flex-direction:row; align-items:flex-start; gap:10px">
        <input type="checkbox" data-chk-id="${escapeHtml(c.id)}" ${c.done ? "checked" : ""} style="margin-top:4px" />
        <div>
          <div style="font-size:13px; font-weight:600">${escapeHtml(c.title)}</div>
          <div class="muted">${escapeHtml(c.note)}</div>
        </div>
      </label>
    `
      )
      .join("");
  }

  async function captureAndRouteDetection(forcedScenarioKey) {
    const scKey = forcedScenarioKey || document.getElementById("aiScenarioSelect").value;
    const sc = window.QAData.SCENARIOS[scKey] || window.QAData.SCENARIOS.pothole;
    const vehiclePlate = document.getElementById("aiVehicleSelect").value || (state.vehicles[0] && state.vehicles[0].plate) || "KA-01-MJ-4821";
    const vehicle = state.vehicles.find((v) => v.plate === vehiclePlate) || state.vehicles[0];

    const detId = nextId("DET", state.detections);
    const ts = nowIST();
    let routedId = "";

    if (sc.kind === "accident") {
      const incId = nextId("INC", state.incidents);
      routedId = incId;
      const hashPayload = {
        incidentId: incId,
        detectionId: detId,
        vehiclePlate,
        timestamp: ts,
        lat: sc.lat,
        lng: sc.lng,
        gForce: sc.gForce,
        speedBefore: sc.speedKmh
      };
      const digest = await window.QACrypto.sha256Hex(hashPayload);

      state.incidents.unshift({
        id: incId,
        detectionId: detId,
        vehiclePlate,
        owner: vehicle ? vehicle.owner : "Registered Owner",
        ice: vehicle ? vehicle.ice : "112 ERSS",
        title: sc.hazardType,
        location: sc.location,
        lat: sc.lat,
        lng: sc.lng,
        gForce: sc.gForce,
        speedBefore: sc.speedKmh,
        status: "SOS Triggered",
        dispatchedUnits: ["112 ERSS Alerted", "108 Ambulance Queued"],
        etaMinutes: 7,
        timestamp: ts,
        evidenceHash: digest,
        custodyLog: [
          `${ts.slice(11)} — ${sc.gForce}G impact captured by ${vehicle ? vehicle.device : "Dashcam"}`,
          `${ts.slice(11)} — Pre/Post video frames locked & SHA-256 sealed`,
          `${ts.slice(11)} — ICE SMS & 112/108 packet queued`
        ]
      });
      selectedIncidentId = incId;
      pushFeed("RESPONSE", `${incId}: ${sc.hazardType} (${vehiclePlate}) sealed with SHA-256 & SOS triggered`);
      showToast(`SOS Incident ${incId} created & SHA-256 Evidence Vault sealed!`);
    } else {
      const civId = nextId("CIV", state.civicTickets);
      routedId = civId;
      state.civicTickets.unshift({
        id: civId,
        detectionId: detId,
        hazardType: sc.hazardType,
        location: sc.location,
        lat: sc.lat,
        lng: sc.lng,
        mapX: sc.mapX,
        mapY: sc.mapY,
        severity: sc.severity,
        iriBefore: sc.iri,
        agency: sc.agency,
        contractor: "Pending Assignment",
        slaHours: sc.slaHours,
        status: "Submitted",
        createdAt: ts,
        scenarioKey: sc.key
      });
      pushFeed("CIVIC", `${detId} (${sc.hazardType}) routed to ${sc.agency} as ${civId}`);
      showToast(`AI Detection ${detId} routed to ${sc.agency} (${civId})`);
    }

    state.detections.unshift({
      id: detId,
      timestamp: ts,
      vehiclePlate,
      scenarioKey: sc.key,
      kind: sc.kind,
      hazardType: sc.hazardType,
      severity: sc.severity,
      confidence: sc.confidence,
      iri: sc.iri,
      gForce: sc.gForce,
      speedKmh: sc.speedKmh,
      location: sc.location,
      lat: sc.lat,
      lng: sc.lng,
      mapX: sc.mapX,
      mapY: sc.mapY,
      routedTo: routedId
    });

    commitAndRender();
  }

  function renderAll() {
    renderPipelineAndBadges();
    renderVehicles();
    renderOverview();
    renderAIView();
    renderResponseView();
    renderCivicView();
    renderVerificationView();
    renderDifferentiationView();
  }

  function bindEvents() {
    // Sidebar nav & pipeline strip navigation
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll(".pipe-step").forEach((step) => {
      step.addEventListener("click", () => switchView(step.dataset.jump));
    });

    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    // Role switcher
    const roleSelect = document.getElementById("activeRoleSelect");
    roleSelect.value = state.activeRole || "ecosystem";
    roleSelect.addEventListener("change", (e) => {
      state.activeRole = e.target.value;
      const labels = {
        ecosystem: "Signed in: Shree Sagar (Founder)",
        owner: "Signed in: Shree Sagar (KA-01-MJ-4821)",
        responder: "Signed in: 112 / 108 Command Desk",
        civic: "Signed in: BBMP / NHAI Nodal Officer"
      };
      document.getElementById("activeUserDisplay").textContent = labels[state.activeRole] || labels.ecosystem;
      const roleDefaultView = {
        ecosystem: "overview",
        owner: "vehicles",
        responder: "response",
        civic: "civic"
      };
      commitAndRender();
      switchView(roleDefaultView[state.activeRole] || "overview");
    });

    // Map filter & click inspection
    document.querySelectorAll("#mapFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#mapFilterChips .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        mapFilter = chip.dataset.mapFilter;
        renderOverview();
      });
    });

    const mapCanvas = document.getElementById("corridorMapCanvas");
    mapCanvas.addEventListener("click", (ev) => {
      const hit = window.QACanvas.findMapNodeAt(mapCanvas, ev.clientX, ev.clientY);
      const inspector = document.getElementById("mapInspector");
      if (hit) {
        selectedMapNodeId = hit.id;
        inspector.innerHTML = `
          <div class="list-row">
            <strong>${escapeHtml(hit.id)} · ${escapeHtml(hit.title)}</strong>
            <span class="tag ${hit.type === "accident" ? "tag-red" : hit.type === "verified" ? "tag-green" : "tag-amber"}">${escapeHtml(hit.status)}</span>
          </div>
          <div class="muted">${escapeHtml(hit.location)}</div>
          <div class="mono muted" style="margin-top:4px; font-size:11px">${escapeHtml(hit.meta)}</div>
        `;
      } else {
        selectedMapNodeId = null;
        inspector.innerHTML = `<span class="muted">Select a corridor node on the map to inspect real-time telemetry and workflow stage.</span>`;
      }
      window.QACanvas.drawCorridorMap(mapCanvas, state, mapFilter, selectedMapNodeId);
    });

    // Vehicle registration form
    document.getElementById("vehicleRegForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const owner = document.getElementById("ownerNameInput").value.trim();
      const phone = document.getElementById("ownerPhoneInput").value.trim();
      const plate = document.getElementById("plateInput").value.trim().toUpperCase();
      const model = document.getElementById("vehicleModelInput").value.trim();
      const ice = document.getElementById("iceContactInput").value.trim();
      const device = document.getElementById("cameraDeviceInput").value;

      state.vehicles.unshift({
        id: nextId("VEH", state.vehicles),
        plate,
        owner,
        phone,
        model,
        device,
        city: "India Corridor",
        ice,
        firmware: "v2.4.1-edge",
        signal: "5G · GPS Lock (1.6m)",
        status: "Online"
      });
      pushFeed("OWNER", `Registered ${plate} (${owner}) with ${device}`);
      showToast(`Vehicle ${plate} registered and paired to QUICK ACTION AI.`);
      e.target.reset();
      commitAndRender();
    });

    // AI Dashcam controls
    const scSelect = document.getElementById("aiScenarioSelect");
    scSelect.addEventListener("change", (e) => {
      window.QACanvas.setScenario(e.target.value);
    });

    document.getElementById("aiVehicleSelect").addEventListener("change", (e) => {
      window.QACanvas.setVehiclePlate(e.target.value);
    });

    document.getElementById("btnToggleFeed").addEventListener("click", (e) => {
      const paused = window.QACanvas.togglePause();
      e.target.textContent = paused ? "Resume Feed" : "Pause Feed";
    });

    document.getElementById("btnCaptureHazard").addEventListener("click", () => {
      captureAndRouteDetection();
    });

    document.getElementById("roadImageUpload").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        window.QACanvas.setUploadedImage(img);
        document.getElementById("btnClearUpload").style.display = "inline-flex";
        showToast("Custom road image loaded into QUICK ACTION AI vision pipeline.");
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });

    document.getElementById("btnClearUpload").addEventListener("click", (e) => {
      window.QACanvas.setUploadedImage(null);
      e.target.style.display = "none";
    });

    // Topbar Quick SOS & Sidebar Live Event Simulator
    document.getElementById("btnQuickSOS").addEventListener("click", async () => {
      await captureAndRouteDetection("accident");
      switchView("response");
    });

    document.getElementById("btnSimulatePipeline").addEventListener("click", async () => {
      const keys = ["pothole", "waterlogging", "streetlight"];
      const pick = keys[Math.floor(Math.random() * keys.length)];
      await captureAndRouteDetection(pick);
    });

    document.getElementById("btnResetDemo").addEventListener("click", () => {
      state = window.QAData.resetState();
      selectedMapNodeId = null;
      selectedIncidentId = state.incidents[0] ? state.incidents[0].id : null;
      selectedVerifyId = state.verifications[0] ? state.verifications[0].id : null;
      showToast("Demo ecosystem data reset to default baseline.");
      renderAll();
    });

    // Response Incident list clicks & actions
    document.getElementById("responseIncidentList").addEventListener("click", (e) => {
      const dispatchBtn = e.target.closest("[data-dispatch-inc]");
      if (dispatchBtn) {
        const inc = state.incidents.find((i) => i.id === dispatchBtn.dataset.dispatchInc);
        if (inc) {
          inc.status = "Units Dispatched";
          inc.dispatchedUnits = ["112 Highway Police", "108 EMRI Ambulance", "NHAI Patrol"];
          inc.custodyLog.push(`${nowIST().slice(11)} — 112 Police & 108 Ambulance dispatched (ETA ${inc.etaMinutes}m)`);
          pushFeed("RESPONSE", `${inc.id}: 112 & 108 Emergency units dispatched`);
          showToast(`Emergency units dispatched for ${inc.id}`);
          commitAndRender();
        }
        return;
      }

      const resolveBtn = e.target.closest("[data-resolve-inc]");
      if (resolveBtn) {
        const inc = state.incidents.find((i) => i.id === resolveBtn.dataset.resolveInc);
        if (inc) {
          inc.status = "Resolved";
          inc.custodyLog.push(`${nowIST().slice(11)} — Scene cleared & vault archived`);
          pushFeed("RESPONSE", `${inc.id}: Scene cleared & evidence vault archived`);
          commitAndRender();
        }
        return;
      }

      const card = e.target.closest("[data-inc-id]");
      if (card) {
        selectedIncidentId = card.dataset.incId;
        renderResponseView();
      }
    });

    document.getElementById("btnExportEvidence").addEventListener("click", () => {
      const inc = state.incidents.find((i) => i.id === selectedIncidentId);
      if (!inc) return;
      window.QACrypto.downloadJsonBundle(`${inc.id}-evidence-vault.json`, {
        platform: "QUICK ACTION RESPONSE",
        exportedAt: nowIST(),
        incident: inc
      });
      showToast(`Exported ${inc.id}-evidence-vault.json`);
    });

    // Civic filters & workflow progression
    document.getElementById("civicAgencyFilter").addEventListener("change", renderCivicView);
    document.getElementById("civicStatusFilter").addEventListener("change", renderCivicView);

    document.getElementById("civicTableBody").addEventListener("click", (e) => {
      const nextBtn = e.target.closest("[data-civic-next]");
      if (nextBtn) {
        const t = state.civicTickets.find((item) => item.id === nextBtn.dataset.civicNext);
        if (!t) return;
        if (t.status === "Submitted" || t.status === "Reopened") {
          t.status = "In Progress";
          t.contractor = "Assigned Field Crew #4";
          pushFeed("CIVIC", `${t.id} assigned to field crew by ${t.agency}`);
        } else if (t.status === "Assigned" || t.status === "In Progress") {
          t.status = "Awaiting Verification";
          let ver = state.verifications.find((v) => v.ticketId === t.id);
          if (!ver) {
            ver = {
              id: nextId("VER", state.verifications),
              ticketId: t.id,
              hazardType: t.hazardType,
              location: t.location,
              agency: t.agency,
              iriBefore: t.iriBefore,
              iriAfter: 2.3,
              passByPlate: (state.vehicles[0] && state.vehicles[0].plate) || "KA-01-MJ-4821",
              visualMatchScore: 0.93,
              status: "Pending Audit",
              scenarioKey: t.scenarioKey,
              notes: "Agency marked repaired. Awaiting final pass-by surface & visual audit."
            };
            state.verifications.unshift(ver);
          } else {
            ver.status = "Pending Audit";
          }
          selectedVerifyId = ver.id;
          pushFeed("CIVIC", `${t.id} marked repaired -> queued for Verification (${ver.id})`);
          showToast(`${t.id} sent to Verification Loop!`);
        }
        commitAndRender();
        return;
      }

      const verifyBtn = e.target.closest("[data-open-verify]");
      if (verifyBtn) {
        const v = state.verifications.find((item) => item.ticketId === verifyBtn.dataset.openVerify);
        if (v) selectedVerifyId = v.id;
        switchView("verification");
      }
    });

    // Verification queue selection
    document.getElementById("verificationQueueList").addEventListener("click", (e) => {
      const card = e.target.closest("[data-verify-id]");
      if (card) {
        selectedVerifyId = card.dataset.verifyId;
        renderVerificationView();
      }
    });

    // Readiness checklist toggles
    document.getElementById("readinessChecklist").addEventListener("change", (e) => {
      const chk = e.target.closest("[data-chk-id]");
      if (!chk) return;
      const item = state.checklist.find((c) => c.id === chk.dataset.chkId);
      if (item) {
        item.done = chk.checked;
        window.QAData.saveState(state);
      }
    });
  }

  function init() {
    renderAll();
    bindEvents();
    window.QACanvas.startDashcamLoop(
      document.getElementById("dashcamCanvas"),
      document.getElementById("telemetryChartCanvas"),
      document.getElementById("aiLiveStats")
    );
  }

  document.addEventListener("DOMContentLoaded", init);
})();
