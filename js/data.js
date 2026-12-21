// QUICK ACTION State Store & Realistic Indian Road-Safety Dataset
window.QAData = (function () {
  const STORAGE_KEY = "quick_action_ecosystem_v1";

  const SCENARIOS = {
    pothole: {
      key: "pothole",
      label: "Severe Pothole Cluster",
      kind: "hazard",
      hazardType: "Severe Pothole Cluster",
      severity: "High",
      confidence: 0.94,
      iri: 6.8,
      gForce: 1.9,
      speedKmh: 44,
      location: "Outer Ring Road, Bellandur, Bengaluru",
      city: "Bengaluru",
      lat: 12.9279,
      lng: 77.6762,
      mapX: 0.34,
      mapY: 0.72,
      agency: "BBMP Bengaluru",
      slaHours: 48,
      eligible: true
    },
    waterlogging: {
      key: "waterlogging",
      label: "Water Stagnation & Drain Block",
      kind: "hazard",
      hazardType: "Water Stagnation & Drain Block",
      severity: "Medium",
      confidence: 0.89,
      iri: 4.9,
      gForce: 1.3,
      speedKmh: 31,
      location: "NH-44 Flyover Ramp, Devanahalli, KA",
      city: "NH-44 Corridor",
      lat: 13.2141,
      lng: 77.7052,
      mapX: 0.43,
      mapY: 0.54,
      agency: "NHAI Highway Authority",
      slaHours: 24,
      eligible: true
    },
    streetlight: {
      key: "streetlight",
      label: "Streetlight Outage & Open Chamber",
      kind: "hazard",
      hazardType: "Streetlight Outage & Open Chamber",
      severity: "High",
      confidence: 0.91,
      iri: 5.4,
      gForce: 1.5,
      speedKmh: 38,
      location: "Anna Salai, Guindy, Chennai",
      city: "Chennai",
      lat: 13.0068,
      lng: 80.2206,
      mapX: 0.56,
      mapY: 0.75,
      agency: "Greater Chennai Corp",
      slaHours: 24,
      eligible: true
    },
    accident: {
      key: "accident",
      label: "High-G Collision & Lane Block",
      kind: "accident",
      hazardType: "Side-Impact Collision & Debris",
      severity: "Critical",
      confidence: 0.98,
      iri: 8.7,
      gForce: 4.6,
      speedKmh: 62,
      location: "NH-48 Expressway KM 38, Pune-Mumbai",
      city: "NH-48 Corridor",
      lat: 18.7557,
      lng: 73.4091,
      mapX: 0.24,
      mapY: 0.56,
      agency: "NHAI Highway Authority",
      slaHours: 2,
      eligible: true
    }
  };

  const COMPETITOR_MATRIX = [
    {
      feature: "AI pothole detection",
      nayan: "Yes",
      roadmetrics: "Yes",
      roadbounce: "Partial (Roughness)",
      nhai: "Yes (40,000 km drive)",
      qa: "Yes (Edge Vision + Frame Lock)"
    },
    {
      feature: "Vehicle cameras and GPS",
      nayan: "Yes (Dashcams)",
      roadmetrics: "Yes (Cameras + AI)",
      roadbounce: "Sensors / Smartphone",
      nhai: "Yes (Patrol Dashcams)",
      qa: "Yes (Dual-Cam + 6-Axis IMU)"
    },
    {
      feature: "Road hazard detection",
      nayan: "Yes (Traffic + Road)",
      roadmetrics: "Yes (Defects)",
      roadbounce: "Roughness Focus",
      nhai: "Yes (Lights + Stagnation)",
      qa: "Yes (Potholes, Lights, Water, Crash)"
    },
    {
      feature: "Vehicle owner login & registration",
      nayan: "Fleet / Enterprise",
      roadmetrics: "Municipal / Fleet",
      roadbounce: "Varies",
      nhai: "Govt Patrol Only",
      qa: "Yes (Citizen + Fleet Onboarding)"
    },
    {
      feature: "Accident reporting & evidence preservation",
      nayan: "Traffic Violations",
      roadmetrics: "No",
      roadbounce: "No",
      nhai: "Incident Logging",
      qa: "Yes (SHA-256 Tamper-Evident Vault)"
    },
    {
      feature: "Emergency response coordination",
      nayan: "No",
      roadmetrics: "No",
      roadbounce: "No",
      nhai: "Highway Patrol",
      qa: "Yes (112 / 108 / ICE Auto-Dispatch)"
    },
    {
      feature: "Civic repair assignment & tracking",
      nayan: "City Dashboards",
      roadmetrics: "Yes (Chennai & Cities)",
      roadbounce: "Maintenance Reports",
      nhai: "NHAI Maintenance",
      qa: "Yes (Multi-Agency SLA Router)"
    },
    {
      feature: "Closed-loop post-repair verification",
      nayan: "Partial",
      roadmetrics: "Re-scan Surveys",
      roadbounce: "Re-ride Roughness",
      nhai: "6-Month Scan Cycle",
      qa: "Yes (Crowdsourced Before/After + IRI Gate)"
    }
  ];

  const DEFAULT_CHECKLIST = [
    { id: "chk-1", title: "Indian & PCT Patent Prior-Art Search (IPC G08G / G06V)", done: false, note: "Audit claims around combined SHA-256 crash vault + civic repair verification." },
    { id: "chk-2", title: "Edge AI Privacy Redaction (Auto-Blur License Plates & Faces)", done: true, note: "Required for DPDP Act 2023 compliance before uploading dashcam clips." },
    { id: "chk-3", title: "112 ERSS & 108 Ambulance API / Webhook Sandbox", done: false, note: "Partner with state emergency command centers for verified crash packets." },
    { id: "chk-4", title: "BBMP / GCC / NHAI Open311 Civic Ticket Adapter", done: true, note: "Standardized geo-tagged payload for automated municipal SLA creation." },
    { id: "chk-5", title: "Vehicle Owner Incentive / FASTag Credit Pilot", done: false, note: "Reward verified hazard & post-repair pass-by scans to grow sensor density." }
  ];

  function createSeedState() {
    return {
      activeRole: "ecosystem",
      vehicles: [
        {
          id: "VEH-101",
          plate: "KA-01-MJ-4821",
          owner: "Shree Sagar",
          phone: "+91 98450 11223",
          model: "Tata Nexon EV (SUV)",
          device: "QA-Cam Pro 4K + 6-Axis IMU",
          city: "Bengaluru",
          ice: "+91 99001 44556 (Priya S.)",
          firmware: "v2.4.1-edge",
          signal: "4G LTE · GPS Lock (1.8m)",
          status: "Online"
        },
        {
          id: "VEH-102",
          plate: "TN-09-CR-7712",
          owner: "Aravind Subramanian",
          phone: "+91 98401 33412",
          model: "Mahindra XUV700",
          device: "QA-Dash Dual + GPS/OBD-II",
          city: "Chennai",
          ice: "+91 98402 88991 (Kavitha A.)",
          firmware: "v2.4.0-edge",
          signal: "5G · GPS Lock (2.1m)",
          status: "Online"
        },
        {
          id: "VEH-103",
          plate: "MH-12-PQ-9034",
          owner: "Rohan Deshmukh (Fleet)",
          phone: "+91 98220 77410",
          model: "Force Traveller Ambulance / Fleet",
          device: "QA-Cam Pro 4K + 6-Axis IMU",
          city: "Pune-Mumbai NH-48",
          ice: "+91 98221 55110 (Fleet Desk)",
          firmware: "v2.4.1-edge",
          signal: "4G LTE · GPS Lock (1.5m)",
          status: "Online"
        }
      ],
      detections: [
        {
          id: "DET-9001",
          timestamp: "2026-12-04 11:42:18 IST",
          vehiclePlate: "KA-01-MJ-4821",
          scenarioKey: "pothole",
          kind: "hazard",
          hazardType: "Severe Pothole Cluster",
          severity: "High",
          confidence: 0.94,
          iri: 6.8,
          gForce: 1.9,
          speedKmh: 44,
          location: "Outer Ring Road, Bellandur, Bengaluru",
          lat: 12.9279,
          lng: 77.6762,
          mapX: 0.34,
          mapY: 0.72,
          routedTo: "CIV-401"
        },
        {
          id: "DET-9002",
          timestamp: "2026-12-04 11:55:04 IST",
          vehiclePlate: "MH-12-PQ-9034",
          scenarioKey: "accident",
          kind: "accident",
          hazardType: "Side-Impact Collision & Debris",
          severity: "Critical",
          confidence: 0.98,
          iri: 8.7,
          gForce: 4.6,
          speedKmh: 62,
          location: "NH-48 Expressway KM 38, Pune-Mumbai",
          lat: 18.7557,
          lng: 73.4091,
          mapX: 0.24,
          mapY: 0.56,
          routedTo: "INC-301"
        },
        {
          id: "DET-9003",
          timestamp: "2026-12-04 12:08:41 IST",
          vehiclePlate: "TN-09-CR-7712",
          scenarioKey: "streetlight",
          kind: "hazard",
          hazardType: "Streetlight Outage & Open Chamber",
          severity: "High",
          confidence: 0.91,
          iri: 5.4,
          gForce: 1.5,
          speedKmh: 38,
          location: "Anna Salai, Guindy, Chennai",
          lat: 13.0068,
          lng: 80.2206,
          mapX: 0.56,
          mapY: 0.75,
          routedTo: "CIV-402"
        },
        {
          id: "DET-9004",
          timestamp: "2026-12-04 10:15:09 IST",
          vehiclePlate: "KA-01-MJ-4821",
          scenarioKey: "waterlogging",
          kind: "hazard",
          hazardType: "Water Stagnation & Drain Block",
          severity: "Medium",
          confidence: 0.89,
          iri: 4.9,
          gForce: 1.3,
          speedKmh: 31,
          location: "NH-44 Flyover Ramp, Devanahalli, KA",
          lat: 13.2141,
          lng: 77.7052,
          mapX: 0.43,
          mapY: 0.54,
          routedTo: "CIV-403"
        }
      ],
      incidents: [
        {
          id: "INC-301",
          detectionId: "DET-9002",
          vehiclePlate: "MH-12-PQ-9034",
          owner: "Rohan Deshmukh (Fleet)",
          ice: "+91 98221 55110 (Fleet Desk)",
          title: "Side-Impact Collision & Debris",
          location: "NH-48 Expressway KM 38, Pune-Mumbai",
          lat: 18.7557,
          lng: 73.4091,
          gForce: 4.6,
          speedBefore: 62,
          status: "Units Dispatched",
          dispatchedUnits: ["112 Highway Police", "108 EMRI Ambulance", "NHAI Patrol Crane"],
          etaMinutes: 6,
          timestamp: "2026-12-04 11:55:04 IST",
          evidenceHash: "8f3c91a4d0e7b28f1103c4e29a77f62c1e8b409a6d33e12f9b8c7401a2e55d19",
          custodyLog: [
            "11:55:04 IST — 4.6G lateral peak recorded by 6-Axis IMU",
            "11:55:06 IST — Pre-15s & Post-15s 4K dashcam buffer locked in Vault",
            "11:55:12 IST — SHA-256 digest sealed & ICE SMS dispatched",
            "11:56:02 IST — 112 ERSS & 108 Ambulance accepted dispatch packet"
          ]
        }
      ],
      civicTickets: [
        {
          id: "CIV-401",
          detectionId: "DET-9001",
          hazardType: "Severe Pothole Cluster",
          location: "Outer Ring Road, Bellandur, Bengaluru",
          lat: 12.9279,
          lng: 77.6762,
          mapX: 0.34,
          mapY: 0.72,
          severity: "High",
          iriBefore: 6.8,
          agency: "BBMP Bengaluru",
          contractor: "InfraCare Ward 150",
          slaHours: 48,
          status: "Awaiting Verification",
          createdAt: "2026-12-04 11:42:20 IST",
          scenarioKey: "pothole"
        },
        {
          id: "CIV-402",
          detectionId: "DET-9003",
          hazardType: "Streetlight Outage & Open Chamber",
          location: "Anna Salai, Guindy, Chennai",
          lat: 13.0068,
          lng: 80.2206,
          mapX: 0.56,
          mapY: 0.75,
          severity: "High",
          iriBefore: 5.4,
          agency: "Greater Chennai Corp",
          contractor: "Unassigned",
          slaHours: 24,
          status: "Submitted",
          createdAt: "2026-12-04 12:08:45 IST",
          scenarioKey: "streetlight"
        },
        {
          id: "CIV-403",
          detectionId: "DET-9004",
          hazardType: "Water Stagnation & Drain Block",
          location: "NH-44 Flyover Ramp, Devanahalli, KA",
          lat: 13.2141,
          lng: 77.7052,
          mapX: 0.43,
          mapY: 0.54,
          severity: "Medium",
          iriBefore: 4.9,
          agency: "NHAI Highway Authority",
          contractor: "NHAI Corridor Team B",
          slaHours: 24,
          status: "Verified Closed",
          createdAt: "2026-12-04 10:15:12 IST",
          scenarioKey: "waterlogging"
        }
      ],
      verifications: [
        {
          id: "VER-501",
          ticketId: "CIV-401",
          hazardType: "Severe Pothole Cluster",
          location: "Outer Ring Road, Bellandur, Bengaluru",
          agency: "BBMP Bengaluru",
          iriBefore: 6.8,
          iriAfter: 3.1,
          passByPlate: "KA-01-MJ-4821",
          visualMatchScore: 0.92,
          status: "Pending Audit",
          scenarioKey: "pothole",
          notes: "Contractor marked repaired. Crowdsourced pass-by telemetry detected smoother surface (IRI dropped 6.8 -> 3.1)."
        },
        {
          id: "VER-502",
          ticketId: "CIV-403",
          hazardType: "Water Stagnation & Drain Block",
          location: "NH-44 Flyover Ramp, Devanahalli, KA",
          agency: "NHAI Highway Authority",
          iriBefore: 4.9,
          iriAfter: 2.1,
          passByPlate: "KA-01-MJ-4821",
          visualMatchScore: 0.96,
          status: "Verified Closed",
          scenarioKey: "waterlogging",
          notes: "Storm drain cleared and surface dry confirmed by two independent vehicle passes."
        }
      ],
      checklist: DEFAULT_CHECKLIST,
      feed: [
        { time: "12:08:45 IST", stage: "CIVIC", text: "DET-9003 auto-routed to Greater Chennai Corp (Ticket CIV-402, 24h SLA)" },
        { time: "11:56:02 IST", stage: "RESPONSE", text: "INC-301: 112 Police & 108 Ambulance dispatched to NH-48 KM 38 (ETA 6m)" },
        { time: "11:55:06 IST", stage: "AI", text: "4.6G collision detected on MH-12-PQ-9034; SHA-256 evidence sealed" },
        { time: "11:42:20 IST", stage: "VERIFY", text: "CIV-401 flagged Awaiting Verification after pass-by scan on Bellandur ORR" }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vehicles) && Array.isArray(parsed.civicTickets)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore storage errors
    }
    const seeded = createSeedState();
    saveState(seeded);
    return seeded;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function resetState() {
    const seeded = createSeedState();
    saveState(seeded);
    return seeded;
  }

  return {
    SCENARIOS,
    COMPETITOR_MATRIX,
    loadState,
    saveState,
    resetState
  };
})();
