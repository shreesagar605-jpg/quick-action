// Interactive Canvas Renderers: India Corridor Map, Live Dashcam AI Vision, Telemetry Waveform, Before/After Audit
window.QACanvas = (function () {
  let feedTimer = null;
  let frameTick = 0;
  let feedPaused = false;
  let uploadedImage = null;
  let currentScenarioKey = "pothole";
  let currentVehiclePlate = "KA-01-MJ-4821";
  let mapNodesCache = [];
  let gHistory = Array.from({ length: 48 }, () => 1.0 + Math.random() * 0.25);
  let iriHistory = Array.from({ length: 48 }, () => 2.4 + Math.random() * 0.4);

  function setScenario(key) {
    currentScenarioKey = key;
  }

  function setVehiclePlate(plate) {
    currentVehiclePlate = plate || "KA-01-MJ-4821";
  }

  function setUploadedImage(img) {
    uploadedImage = img;
  }

  function togglePause() {
    feedPaused = !feedPaused;
    return feedPaused;
  }

  function drawCorridorMap(canvas, state, filter, selectedNodeId) {
    if (!canvas) return [];
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background & radar grid
    ctx.fillStyle = "#070b12";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(36, 48, 71, 0.45)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 38) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Stylized India peninsula silhouette for spatial context
    const indiaPoly = [
      [0.36, 0.08], [0.47, 0.12], [0.56, 0.22], [0.71, 0.28], [0.80, 0.35],
      [0.72, 0.44], [0.64, 0.48], [0.58, 0.65], [0.52, 0.80], [0.43, 0.91],
      [0.35, 0.82], [0.27, 0.65], [0.21, 0.49], [0.16, 0.36], [0.24, 0.26], [0.30, 0.14]
    ];
    ctx.beginPath();
    indiaPoly.forEach(([px, py], idx) => {
      const x = px * w;
      const y = py * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(17, 29, 48, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Major NH corridors
    const corridors = [
      { label: "NH-44", pts: [[0.38, 0.22], [0.42, 0.44], [0.43, 0.54], [0.40, 0.72]] },
      { label: "NH-48", pts: [[0.38, 0.22], [0.24, 0.56], [0.34, 0.72], [0.56, 0.75]] }
    ];
    ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    corridors.forEach((c) => {
      ctx.beginPath();
      c.pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // City labels
    const cities = [
      { name: "Delhi NCR", x: 0.38, y: 0.21 },
      { name: "Mumbai / NH-48", x: 0.21, y: 0.54 },
      { name: "Bengaluru", x: 0.34, y: 0.75 },
      { name: "Chennai", x: 0.58, y: 0.76 }
    ];
    ctx.fillStyle = "rgba(148, 163, 184, 0.75)";
    ctx.font = "11px sans-serif";
    cities.forEach((c) => {
      ctx.fillText(c.name, c.x * w + 8, c.y * h + 4);
    });

    // Build clickable nodes from incidents + civicTickets
    const nodes = [];
    state.incidents.forEach((inc, i) => {
      nodes.push({
        id: inc.id,
        type: "accident",
        x: (0.24 + (i % 3) * 0.05) * w,
        y: (0.56 - (i % 2) * 0.04) * h,
        title: inc.title,
        location: inc.location,
        status: inc.status,
        meta: `G-Force: ${inc.gForce}G · Hash: ${inc.evidenceHash.slice(0, 12)}...`,
        color: "#ef4444"
      });
    });

    state.civicTickets.forEach((t, idx) => {
      const isVerified = t.status === "Verified Closed";
      const nodeType = isVerified ? "verified" : "hazard";
      const jitterX = ((idx % 3) - 1) * 14;
      const jitterY = ((idx % 2) * 2 - 1) * 10;
      nodes.push({
        id: t.id,
        type: nodeType,
        x: (t.mapX || 0.4) * w + jitterX,
        y: (t.mapY || 0.65) * h + jitterY,
        title: t.hazardType,
        location: t.location,
        status: `${t.status} (${t.agency})`,
        meta: `Severity: ${t.severity} · IRI: ${t.iriBefore} m/km`,
        color: isVerified ? "#10b981" : "#f59e0b"
      });
    });

    const visibleNodes = nodes.filter((n) => filter === "all" || n.type === filter);
    mapNodesCache = visibleNodes;

    visibleNodes.forEach((n) => {
      const isSelected = n.id === selectedNodeId;
      ctx.beginPath();
      ctx.arc(n.x, n.y, isSelected ? 12 : 9, 0, Math.PI * 2);
      ctx.fillStyle = n.color + "33";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, isSelected ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px monospace";
      ctx.fillText(n.id, n.x + 10, n.y - 6);
    });

    // Legend
    const legend = [
      { label: "Accident / SOS", color: "#ef4444", x: 16, y: h - 22 },
      { label: "Civic Hazard", color: "#f59e0b", x: 140, y: h - 22 },
      { label: "Verified Repair", color: "#10b981", x: 255, y: h - 22 }
    ];
    legend.forEach((item) => {
      ctx.beginPath();
      ctx.arc(item.x, item.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px sans-serif";
      ctx.fillText(item.label, item.x + 10, item.y + 4);
    });

    return visibleNodes;
  }

  function findMapNodeAt(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    return mapNodesCache.find((n) => Math.hypot(n.x - x, n.y - y) <= 16) || null;
  }

  function drawDashcamFrame(dashCanvas, chartCanvas, statsContainer) {
    if (!dashCanvas) return;
    const ctx = dashCanvas.getContext("2d");
    const w = dashCanvas.width;
    const h = dashCanvas.height;
    const sc = window.QAData.SCENARIOS[currentScenarioKey] || window.QAData.SCENARIOS.pothole;

    if (uploadedImage) {
      ctx.drawImage(uploadedImage, 0, 0, w, h);
      // Scan line overlay
      const scanY = (frameTick * 6) % h;
      ctx.fillStyle = "rgba(6, 182, 212, 0.2)";
      ctx.fillRect(0, scanY, w, 4);
      drawBoundingBox(ctx, w * 0.32, h * 0.56, 175, 92, `${sc.hazardType.toUpperCase()} ${(sc.confidence * 100).toFixed(0)}%`, sc.kind === "accident" ? "#ef4444" : "#f59e0b");
    } else {
      // Sky
      const isNight = sc.key === "streetlight";
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
      skyGrad.addColorStop(0, isNight ? "#05070e" : "#0f1e36");
      skyGrad.addColorStop(1, isNight ? "#111827" : "#1e3a5f");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.45);

      // Horizon & ground
      ctx.fillStyle = isNight ? "#0b0f17" : "#131b26";
      ctx.fillRect(0, h * 0.45, w, h * 0.55);

      // Perspective Asphalt Road
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.45);
      ctx.lineTo(w * 0.59, h * 0.45);
      ctx.lineTo(w * 0.94, h);
      ctx.lineTo(w * 0.06, h);
      ctx.closePath();
      ctx.fillStyle = "#1f2937";
      ctx.fill();

      // Road shoulder lines
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.41, h * 0.45);
      ctx.lineTo(w * 0.08, h);
      ctx.moveTo(w * 0.59, h * 0.45);
      ctx.lineTo(w * 0.92, h);
      ctx.stroke();

      // Animated dashed center lane
      const phase = (frameTick * 0.04) % 1;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const t0 = ((i + phase) / 6);
        const t1 = t0 + 0.08;
        if (t1 > 1) continue;
        const y0 = h * 0.45 + Math.pow(t0, 1.7) * (h * 0.55);
        const y1 = h * 0.45 + Math.pow(t1, 1.7) * (h * 0.55);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, y0);
        ctx.lineTo(w * 0.5, y1);
        ctx.stroke();
      }

      // Roadside poles / streetlights
      for (let i = 0; i < 4; i++) {
        const p = ((i + phase * 1.2) % 4) / 4;
        const yBase = h * 0.46 + Math.pow(p, 1.6) * (h * 0.54);
        const xLeft = w * 0.39 - Math.pow(p, 1.2) * (w * 0.34);
        const poleH = 26 + p * 90;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xLeft, yBase);
        ctx.lineTo(xLeft, yBase - poleH);
        ctx.stroke();
        if (!isNight || i % 2 === 1) {
          ctx.fillStyle = isNight ? "rgba(250, 204, 21, 0.25)" : "#94a3b8";
          ctx.beginPath();
          ctx.arc(xLeft + 8, yBase - poleH, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Scenario-specific road hazard rendering
      const osc = Math.sin(frameTick * 0.07) * 6;
      if (sc.key === "pothole") {
        const px = w * 0.37;
        const py = h * 0.72 + osc * 0.4;
        ctx.fillStyle = "#090d14";
        ctx.beginPath();
        ctx.ellipse(px, py, 52, 22, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 3;
        ctx.stroke();
        drawBoundingBox(ctx, px - 64, py - 32, 128, 64, `POTHOLE ${(sc.confidence * 100).toFixed(0)}% · IRI ${sc.iri}`, "#f59e0b");
      } else if (sc.key === "waterlogging") {
        const wx = w * 0.52;
        const wy = h * 0.74;
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.beginPath();
        ctx.ellipse(wx, wy, 120, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.6)";
        ctx.stroke();
        drawBoundingBox(ctx, wx - 128, wy - 38, 256, 76, `WATER_STAGNATION ${(sc.confidence * 100).toFixed(0)}%`, "#06b6d4");
      } else if (sc.key === "streetlight") {
        // Dark streetlight out + open manhole cover
        drawBoundingBox(ctx, w * 0.14, h * 0.18, 95, 110, `STREETLIGHT_OUT 91%`, "#f59e0b");
        ctx.fillStyle = "#030712";
        ctx.beginPath();
        ctx.ellipse(w * 0.62, h * 0.76, 30, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        drawBoundingBox(ctx, w * 0.54, h * 0.68, 120, 62, `OPEN_CHAMBER 93%`, "#ef4444");
      } else if (sc.key === "accident") {
        // Collision vehicle angled across lane + hazard blinkers
        ctx.save();
        ctx.translate(w * 0.52, h * 0.64);
        ctx.rotate(-0.22);
        ctx.fillStyle = "#991b1b";
        ctx.fillRect(-55, -24, 110, 48);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(-35, -18, 40, 36);
        if (frameTick % 16 < 8) {
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(48, -22, 8, 10);
          ctx.fillRect(48, 12, 8, 10);
        }
        ctx.restore();
        drawBoundingBox(ctx, w * 0.41, h * 0.54, 165, 92, `CRASH_IMPACT ${(sc.confidence * 100).toFixed(0)}% · ${sc.gForce}G`, "#ef4444");
      }
    }

    // Dashcam Telemetry HUD Overlay
    ctx.fillStyle = "rgba(9, 13, 22, 0.78)";
    ctx.fillRect(10, 10, w - 20, 34);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(26, 27, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 12px monospace";
    const jitterSpd = Math.max(0, Math.round(sc.speedKmh + Math.sin(frameTick * 0.15) * 2));
    ctx.fillText(`REC · ${currentVehiclePlate} · ${jitterSpd} km/h · GPS ${sc.lat.toFixed(4)}, ${sc.lng.toFixed(4)}`, 38, 31);

    ctx.fillStyle = "rgba(9, 13, 22, 0.78)";
    ctx.fillRect(10, h - 34, w - 20, 24);
    ctx.fillStyle = "#67e8f9";
    ctx.font = "11px monospace";
    ctx.fillText(`QUICK ACTION EDGE AI · ${sc.location} · G-Force: ${sc.gForce}G · Roughness IRI: ${sc.iri} m/km`, 18, h - 18);

    // Update live waveform history
    const gNoise = sc.key === "accident" && frameTick % 20 < 4 ? sc.gForce : 1.0 + (sc.gForce - 1.0) * 0.35 + (Math.random() - 0.5) * 0.25;
    const iriNoise = sc.iri * 0.75 + (Math.random() - 0.5) * 0.6;
    gHistory.push(Math.max(0.5, gNoise));
    iriHistory.push(Math.max(1.2, iriNoise));
    if (gHistory.length > 48) gHistory.shift();
    if (iriHistory.length > 48) iriHistory.shift();

    drawTelemetryChart(chartCanvas, sc);

    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="stat-mini"><span>Peak G-Force</span><strong>${sc.gForce.toFixed(1)} G</strong></div>
        <div class="stat-mini"><span>Road IRI</span><strong>${sc.iri.toFixed(1)} m/km</strong></div>
        <div class="stat-mini"><span>AI Confidence</span><strong>${(sc.confidence * 100).toFixed(0)}%</strong></div>
      `;
    }
  }

  function drawBoundingBox(ctx, x, y, w, h, label, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);

    ctx.font = "bold 11px monospace";
    const textW = ctx.measureText(label).width + 12;
    ctx.fillStyle = color;
    ctx.fillRect(x, Math.max(46, y - 20), textW, 20);
    ctx.fillStyle = "#04070d";
    ctx.fillText(label, x + 6, Math.max(60, y - 6));
  }

  function drawTelemetryChart(canvas, sc) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#070b12";
    ctx.fillRect(0, 0, w, h);

    // Threshold line for crash/hazard
    const crashY = h - (3.5 / 6) * (h - 24) - 10;
    ctx.strokeStyle = "rgba(239, 68, 68, 0.35)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, crashY);
    ctx.lineTo(w, crashY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "10px monospace";
    ctx.fillText("SOS Trigger 3.5G", 6, crashY - 4);

    // G-force line
    ctx.strokeStyle = sc.kind === "accident" ? "#ef4444" : "#06b6d4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    gHistory.forEach((val, i) => {
      const x = (i / (gHistory.length - 1)) * w;
      const y = h - Math.min(val / 6, 1) * (h - 24) - 10;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // IRI line
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    iriHistory.forEach((val, i) => {
      const x = (i / (iriHistory.length - 1)) * w;
      const y = h - Math.min(val / 10, 1) * (h - 24) - 10;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  function startDashcamLoop(dashCanvas, chartCanvas, statsContainer) {
    if (feedTimer) clearInterval(feedTimer);
    feedTimer = setInterval(() => {
      if (!feedPaused) {
        frameTick++;
        drawDashcamFrame(dashCanvas, chartCanvas, statsContainer);
      }
    }, 80);
    drawDashcamFrame(dashCanvas, chartCanvas, statsContainer);
  }

  function renderBeforeAfterCanvas(beforeCanvas, afterCanvas, item) {
    if (beforeCanvas) {
      const ctx = beforeCanvas.getContext("2d");
      const w = beforeCanvas.width;
      const h = beforeCanvas.height;
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, 0, w, h);
      // Rough hazard crater
      ctx.fillStyle = "#090d14";
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.58, 54, 24, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.25, h * 0.35, w * 0.5, h * 0.45);
      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 11px monospace";
      ctx.fillText(`BEFORE · IRI ${item.iriBefore} m/km`, 10, 20);
    }
    if (afterCanvas) {
      const ctx = afterCanvas.getContext("2d");
      const w = afterCanvas.width;
      const h = afterCanvas.height;
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, 0, w, h);
      const isRepaired = item.iriAfter < 4.0;
      if (isRepaired) {
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.58, 58, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.25, h * 0.35, w * 0.5, h * 0.45);
        ctx.fillStyle = "#6ee7b7";
        ctx.font = "bold 11px monospace";
        ctx.fillText(`AFTER · IRI ${item.iriAfter} m/km (SMOOTH)`, 10, 20);
      } else {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.58, 44, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.25, h * 0.35, w * 0.5, h * 0.45);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 11px monospace";
        ctx.fillText(`AFTER · IRI ${item.iriAfter} m/km (DEFECT REMAINS)`, 10, 20);
      }
    }
  }

  return {
    setScenario,
    setVehiclePlate,
    setUploadedImage,
    togglePause,
    drawCorridorMap,
    findMapNodeAt,
    startDashcamLoop,
    renderBeforeAfterCanvas
  };
})();
