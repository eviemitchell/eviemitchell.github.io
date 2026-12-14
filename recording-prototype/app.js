/* Clarity EHR recording prototype
   Scenes: a (sticky note drawer), b (action panel modules), bucket, evolve.
   Everything is drawn in Figma frame units on a 2186 x 1288 stage. */
(function () {
  "use strict";

  const W = 2186, H = 1288;
  const stage = document.getElementById("stage");
  const I = window.icon;
  const params = new URLSearchParams(location.search);

  const state = {
    scene: params.get("scene") || location.hash.slice(1) || "a",
    slow: params.get("slow") === "1",
    playing: false,
    runId: 0,
  };
  let scale = 1;

  /* ---------------- content ---------------- */

  const CLUES = {
    pft: { icon: "activity", title: "PFT · FEV1 results", sub: "Pulmonary Function Testing · Feb 1, 2024" },
    vitals: { icon: "heart", title: "Vitals", sub: "Today, 3 mins ago · all WDL" },
    intake: { icon: "file-text", title: "Intake Assessment", sub: "Whole document · Tara T., RN" },
    page: { icon: "file-stack", title: "Chart summary", sub: "Whole page · Samir Ayyad" },
  };

  const JOT = "short of breath on stairs, not using albuterol, recheck PFT in 3 months";

  const GENERATED_HPI =
    "Mr. Ayyad is an 82-year-old male with COPD Type B and hypertension presenting for his annual wellness visit. " +
    "He reports worsening shortness of breath when climbing stairs and has not been using his albuterol rescue inhaler. " +
    "His most recent PFT (February 1, 2024) showed FEV1 at 25% pre-bronchodilator, improving to 29% (+17%) post-bronchodilator. " +
    "Vitals today are within defined limits. Plan to reinforce inhaler adherence and repeat PFT in 3 months.";

  function resultsPiece(opts) {
    opts = opts || {};
    return `
      <div class="results">
        <div class="rrow h"><div class="rlabel"></div><div class="rcol">Pre-Bronchodilator</div><div class="rcol">Post-Bronchodilator</div></div>
        <div class="rrow v">
          <div class="rlabel">FEV1</div>
          <div class="rcol">
            <div class="bar"><div class="act"></div><div class="pct">25%</div></div>
            <div class="absval"><b>1.01</b> <span>of 4.04 L</span></div>
          </div>
          <div class="rcol">
            <div class="bar"><div class="act"></div><div class="delta"></div><div class="pct">29% <small>(+17%)</small></div></div>
            <div class="absval"><b>1.18</b> <span>of 4.04 L</span></div>
          </div>
        </div>
      </div>
      ${opts.attr ? `<p class="attr">Generated from <span class="u">Pulmonary Function Testing - February 1, 2024</span></p>` : ""}`;
  }

  /* Right-panel note, from Figma "NotesPanel" (Annual Wellness Visit draft) */
  function noteBody(opts) {
    opts = opts || {};
    const hpi = opts.hpi != null ? opts.hpi : `
        <p>Mr. Ayyad is an 80 year old male with a complex medical history here for his annual wellness visit.</p>
        <p>The last assessment and plan for COPD and hypertension indicates that Mr. Ayyad is stable but requires ongoing management and monitoring, especially regarding his medication compliance issues.</p>
        <p class="attr">Generated from <span class="u">Office visit note January 15, 2023 - Havens, MD</span></p>`;
    return `
      <div class="note-body">
        <div class="nsec" data-sec="hpi"><h4>History of present illness</h4>${hpi}</div>
        <div class="nsec" data-sec="ros"><h4>Review of systems</h4><p class="ph">Add review of systems</p></div>
        <div class="nsec" data-sec="pe"><h4>Physical exam</h4><p class="ph">Add physical exam</p></div>
        <div class="nsec" data-sec="vitals"><h4>Vitals and measurements</h4>
          <p><b>T:</b> 36.0 C (oral) <b>HR:</b> 78 (peripheral) <b>RR:</b> 12 <b>BP:</b> 142/95 <b>SpO2:</b> 94%<br><b>HT:</b> 170 cm <b>WT:</b> 83.5 kg (dosing) <b>BMI:</b> 28.89</p></div>
        <div class="nsec"><h4>Social history</h4><p class="ph">Add social history</p></div>
        <div class="nsec"><h4>Family history</h4><p class="ph">Add family history</p></div>
        <div class="nsec"><h4>Assessment and plan</h4>
          <p><b>1. COPD Type B</b> ICD10-CM N39.0</p><p class="ph">Add assessment and plan</p>
          <p><b>2. Hypertension</b> ICD10-CM N39.0</p><p class="ph">Add assessment and plan</p>
          <p><b>3. Dyslipidemia</b> ICD10-CM N39.0</p><p class="ph">Add assessment and plan</p></div>
        <div class="nsec"><h4>Medications</h4>
          <p><b>Aspirin</b> 81 mg QD<br><b>Amlodipine</b> 5 mg QD<br><b>Valsartan</b> 80 mg QD<br><b>Lipitor</b> 40 mg QD<br><b>Advair</b> BID<br><b>Incruse Ellipta</b> 1 breath QD in the morning<br>PRN: <b>Ipratropium</b> (nebulizer) for shortness of breath<br><b>Oxygen</b> during exercise</p></div>
      </div>`;
  }

  function noteToolbar() {
    return `
      <div class="toolbar">
        <div class="tools">
          <span class="tb">${I("circle-plus", 20)}</span><span class="dv"></span>
          <span class="tb">${I("type", 20)}</span><span class="dv"></span>
          <span class="tb">${I("layout-template", 20)}</span><span class="dv"></span>
          <span class="tb">${I("list-ordered", 20)}</span><span class="tb">${I("list", 20)}</span><span class="dv"></span>
          <span class="tb">${I("link-2", 20)}</span>
        </div>
        <button class="sign">${I("signature", 20)} Sign</button>
      </div>`;
  }

  function noteHead(closeId) {
    return `
      <div class="panel-head">
        <div style="display:flex;gap:16px;align-items:center">
          <span class="panel-title"><span class="u">Annual Wellness Visit</span></span><span class="tag">Draft</span>
        </div>
        <button class="icon-btn" id="${closeId}" aria-label="Close note">${I("x", 20)}</button>
      </div>`;
  }

  const attnItems = `
    <div class="item" data-clue="intake">
      <div class="item-row">
        <div class="item-ic">${I("file-text", 32)}</div>
        <div style="flex:1">
          <div class="item-title"><span>Intake Assessment</span><span class="item-time">9:02 AM</span></div>
          <div class="item-sub">Signed by Tara T., RN</div>
        </div>
      </div>
    </div>
    <div class="item">
      <div class="item-row">
        <div class="item-ic">${I("thermometer", 32)}</div>
        <div style="flex:1">
          <div class="item-title"><span>CBC, CMP Order</span><span class="item-time">9:02 AM</span></div>
          <div class="item-sub">Drafted by Tara T., RN</div>
        </div>
      </div>
      <div style="margin-top:13px"><span class="tag">Needs Signature</span></div>
    </div>`;

  // Placeholder messages for Model B (not in Figma)
  const messages = `
    <div class="msg">
      <div class="av" style="background:#e0f2fe;color:#0369a1">TT</div>
      <div style="flex:1">
        <div class="mt"><span>Tara T., RN</span><span class="item-time">9:14 AM</span><span class="unread"></span></div>
        <div class="ms">Patient says he ran out of his albuterol inhaler last month.</div>
      </div>
    </div>
    <div class="msg">
      <div class="av" style="background:#fef3c7;color:#b45309">SH</div>
      <div style="flex:1">
        <div class="mt"><span>Dr. Havens, Pulm</span><span class="item-time">Yesterday</span></div>
        <div class="ms">Reviewed his PFT. FEV1 is down from last year, worth a recheck.</div>
      </div>
    </div>`;

  function timeline() {
    const colors = { p: "#7a99e6", s: "#22a41b", a: "#c6710e", e: "#d63b25" };
    const marks = [
      [0, "p"], [125, "p"], [202, "a"], [294, "p"], [308, "p"], [333, "p"], [369, "p"], [406, "s"], [547, "p"],
      [584, "e"], [631, "p"], [654, "a"], [770, "p"], [794, "e"], [816, "p"], [831, "a"], [848, "p"], [880, "p"],
      [891, "p"], [935, "s"], [939, "a"], [950, "p"], [973, "a"], [978, "a"], [983, "a"], [991, "p"], [1010, "e"],
      [1012, "a"], [1016, "a"], [1039, "p"], [1044, "a"], [1052, "a"], [1061, "a"], [1064, "a"], [1069, "p"], [1075, "p"],
      [1095, "p"], [1110, "s"],
    ];
    const dias = [196, 235, 480, 672, 699, 725, 815, 841, 909, 932, 984];
    return `
      <div class="tl-track">
        <div class="tl-axis"></div>
        ${marks.map(([x, c]) => `<i class="tl-mark" style="left:${x - 75 + 24}px;background:${colors[c]}"></i>`).join("")}
        ${dias.map((x) => `<i class="tl-dia" style="left:${x - 75 + 24}px"></i>`).join("")}
        <div class="tl-years">${[2020, 2021, 2022, 2023, 2024, 2025].map((y) => `<span>${y}</span>`).join("")}</div>
      </div>`;
  }

  /* Model A drawer note, from Figma "Office Visit Note" */
  function drawer() {
    return `
      <div class="scrim" id="scrim"></div>
      <aside class="drawer" id="drawer" data-drop="drawer" aria-label="Note drawer">
        <div class="doc-head">
          <div>
            <div class="doc-crumb">Documents</div>
            <div class="doc-title">Annual Wellness Visit</div>
            <div class="doc-meta">Author: Dr. Steven Williams, MD &nbsp;|&nbsp; October 10, 2023 8:05am</div>
          </div>
          <div class="doc-actions">
            <span class="icon-btn" style="color:var(--ink)">${I("ellipsis", 24)}</span>
            <span class="icon-btn" style="color:var(--ink)">${I("printer", 24)}</span>
            <button class="doc-sign">${I("signature", 20)} Sign</button>
            <button class="icon-btn" id="drawer-close" aria-label="Close note" style="color:var(--ink)">${I("x", 24)}</button>
          </div>
        </div>
        <div class="doc-rule"></div>
        <div class="doc-tools">
          <span class="tb">${I("circle-plus", 22)}</span><span class="dv"></span>
          <span class="tb">${I("type", 22)}</span><span class="dv"></span>
          <span style="display:flex;gap:8px;align-items:center;padding:0 8px">${I("layout-template", 22)} Templates ${I("chevron-down", 18)}</span><span class="dv"></span>
          <span class="tb">${I("list-ordered", 22)}</span><span class="tb">${I("list", 22)}</span><span class="dv"></span>
          <span class="tb">${I("link-2", 22)}</span>
        </div>
        <div class="doc-cols note-body" style="padding-top:8px">
          <div style="display:flex;flex-direction:column;gap:26px">
            <div class="nsec" data-sec="hpi"><h4>History of present illness</h4>
              <p class="gen">Mr. Ayyad is an 80 year old male with a complex medical history here for his annual wellness visit. Since his last visit he has had PFT done which shows an FEV 57.1%. He has been using the Symbicort two puffs daily for the past three weeks it does not feel that it's improved his shortness of breath but at the same time he has not had to use his albuterol rescue inhaler. He denies any change to his morning coughing. He has not had his screening CT for lung cancer which is scheduled in the next two months. He is still not smoking.</p>
              <p class="attr">Generated from <span class="u">Intake - NP T. Titus</span> and <span class="u">Pre-Visit Registration</span></p>
            </div>
            <div class="nsec" data-sec="vitals"><h4>Vitals and measurements</h4>
              <p><b>T:</b> 36.9 C (oral) <b>HR:</b> 72 (peripheral) <b>RR:</b> 18 <b>BP:</b> 116/68 <b>SpO2:</b> 99%<br><b>HT:</b> 165 cm <b>WT:</b> 58 kg <b>BMI:</b> 21.3</p>
              <p class="attr">Generated from <span class="u">Intake - NP T. Titus</span></p></div>
            <div class="nsec" data-sec="ros"><h4>Review of systems</h4><p class="ph">Add review of systems.</p></div>
            <div class="nsec" data-sec="pe"><h4>Physical exam</h4><p class="ph">Add physical exam.</p></div>
            <div class="nsec"><h4>Assessment and plan</h4><p><b>Gastroparesis</b> ICD10-CM N39.0</p><p class="ph">Add assessment and plan.</p><p style="margin-top:10px"><b>COPD Type B</b> ICD10-CM N39.0</p><p class="ph">Add assessment and plan.</p></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:26px">
            <div class="nsec"><h4>Problem list</h4><p><b>Ongoing</b><br>Gastroparesis<br>Migraines<br>Anxiety<br>Tobacco use</p><p><b>Historical</b><br>Urinary Tract Infection</p></div>
            <div class="nsec"><h4>Medications</h4><p><b>escitalopram</b> (Lexapro 10 mg oral tablet), 10 mg = 1 tab, Oral, Daily, 4 refills<br><b>influenza virus vaccine, inactivated</b> (influenza virus vaccine, inactivated adjuvanted preservative-free quadrivalent IM sus), 0.5 mL, IM, Once<br><b>phenazopyridine</b> (Pyridium), 100 mg, Oral, Once<br><b>fosfomycin tromethamine</b> (Fosfomycin), 3 g, Oral, Once</p></div>
            <div class="nsec"><h4>Social history</h4><p><b>Alcohol</b><br><b>Use:</b> current<br><b>Type:</b> beer, wine<br><b>Frequency:</b> 1-2 times per week</p><p><b>Tobacco</b><br><b>Use:</b> former, 10 or more cigarettes/day<br><b>Type:</b> cigarette<br><b>Number of years:</b> 16 (quit in 2019)</p></div>
          </div>
        </div>
      </aside>`;
  }

  function render() {
    stage.className = "scene-" + state.scene;
    document.body.classList.remove("evolved");
    stage.innerHTML = `
      <header class="topnav">
        <div class="brand">
          <div class="brand-mark">${I("stethoscope", 28)}</div>
          <div><div class="brand-name">Clarity <b>EHR</b></div><div class="brand-sub">v4.2.1 — Ambulatory</div></div>
        </div>
        <div class="search">${I("search", 23)}<span>Ask anything or start a workflow</span></div>
        <button class="note-btn" id="note-btn" data-drop="notebtn">${I("sticky-note", 24)} Note <span class="count">Draft</span></button>
        <div class="quick">
          <span class="pill-btn">Show last note</span><span class="pill-btn">Start order</span><span class="pill-btn">Recent labs</span>
        </div>
        <div class="me">
          <div class="avatar-em">EM</div>
          <div style="width:140px"><div class="me-name">Dr. Mitchell</div><div class="me-role">Primary Care</div></div>
          <span style="color:var(--gray-60)">${I("chevron-down", 21)}</span>
        </div>
      </header>

      <main class="main">
        <section class="card sidebar">
          <div class="sb-sec" style="padding:34px 33px">
            <div class="sb-top">
              <div class="photo"><img src="assets/samir.png" alt=""><span class="dot"></span></div>
              <span class="tag">With Nurse</span>
            </div>
            <div class="pt-name">Samir Ayyad</div>
            <div class="muted">82 · He/Him</div>
            <div class="faint">MRN-2847193</div>
          </div>
          <div class="sb-sec" style="display:flex;gap:20px">
            <div style="width:172px"><div class="label">Date of Birth</div><div class="val">Feb 3, 1944</div></div>
            <div><div class="label">Sex</div><div class="val">MALE</div></div>
          </div>
          <div class="sb-sec">
            <div class="label" style="margin-bottom:19px">Insurance</div>
            <div style="display:flex;gap:8px;align-items:center;color:var(--info)">${I("shield", 24)}<span class="val" style="font-size:20px;color:var(--dark)">BlueCross BlueShield PPO</span></div>
            <div class="muted" style="margin-top:6px">Member ID: XMV-847291-3</div>
            <div class="muted" style="margin-top:6px">Group: GRP-4892-X</div>
          </div>
          <div class="sb-sec" style="padding-top:24px">
            <div class="label">Allergies</div>
            <div class="allergy"><div><div class="muted" style="color:var(--warn);font-weight:600">Penicillin</div><div class="faint" style="color:var(--gray-60)">Rash / Urticaria</div></div><span class="sev" style="background:#d9770621;color:var(--warn)">Moderate</span></div>
            <div class="allergy"><div><div class="muted" style="color:var(--info);font-weight:600">Latex</div><div class="faint" style="color:var(--gray-60)">Contact irritation</div></div><span class="sev" style="background:#2563eb21;color:var(--info)">Mild</span></div>
          </div>
          <div class="sb-sec" style="padding-top:24px;border-bottom:0">
            <div class="label" style="margin-bottom:19px">Emergency contact</div>
            <div class="muted">Nathan Ayyad (Son)</div>
            <div style="display:flex;gap:8px;align-items:center;margin-top:6px;color:var(--subtle);font-size:19.6px">${I("phone", 18)} (678) 234-5679</div>
          </div>
        </section>

        <section class="center">
          <div class="card timeline">
            <div class="tl-head">
              <span class="tl-title">Patient Life Timeline</span>
              <div class="legend">
                <span><i class="dia"></i>&nbsp;Diagnostic</span><span><i style="background:#7a99e6"></i>Primary care</span>
                <span><i style="background:#22a41b"></i>Specialist</span><span><i style="background:#c6710e"></i>Admission</span>
                <span><i style="background:#d63b25"></i>Emergency</span>
              </div>
            </div>
            ${timeline()}
          </div>
          <div class="card summary" id="summary">
            <div class="sum-head" data-clue="page" data-ghost="#summary">
              <div class="sum-title">Samir is an <b>82-year-old male</b> presenting for an annual wellness visit.</div>
              <div class="sum-sub">April 1, 2026 · Generated from <span class="u">Intake Assessment</span></div>
            </div>
            <div class="sum-sec" data-clue="vitals" style="border-radius:0">
              <div class="sec-title">Vitals · Updated 3 mins ago</div>
              <div class="vitals">
                ${[
                  ["activity", "Blood Pressure", "118 / 76", "mmHg"], ["heart", "Heart Rate", "72", "bpm"],
                  ["thermometer-sun", "Oral Temp", "36.9", "°C (98.4 °F)"], ["droplets", "SpO₂", "99", "%"],
                  ["wind", "Resp. Rate", "16", "br/min"], ["ruler", "Height", "167.6", "cm (5′6″)"],
                  ["scale", "Weight", "64.4", "kg (142 lbs)"], ["grid-2x2", "BMI", "22.9", "kg/m²"],
                ].map(([ic, l, n, u]) => `
                  <div class="vital">
                    <div class="label"><span style="color:#8b72e8">${I(ic, 20)}</span>${l}</div>
                    <div class="num">${n}</div><div class="unit">${u}</div><span class="wdl">WDL</span>
                  </div>`).join("")}
              </div>
            </div>
            <div class="sum-sec">
              <div class="sec-title">Recent results</div>
              <div class="result-card" data-clue="pft">
                <div class="rc-head"><span class="rc-title">Pulmonary Function Testing</span><span class="item-time">Feb 1, 2024 · Carter MD, Shawn</span></div>
                ${resultsPiece()}
              </div>
            </div>
            <div class="cols2">
              <div><div class="label" style="margin-bottom:16px">Active problems</div>
                <div class="li"><span class="b"></span><div><div class="t">COPD Type B</div><div class="s">J32.9 · since 2018</div></div></div>
                <div class="li"><span class="b"></span><div><div class="t">Hypertension</div><div class="s">F41.1 · since 2019</div></div></div></div>
              <div><div class="label" style="margin-bottom:16px">Current medications</div>
                <div class="li"><span style="color:#8b72e8">${I("pill", 20)}</span><div><div class="t">Fluticasone Propionate</div><div class="s">50 mcg/spray · 1 spray each nostril QD</div></div></div>
                <div class="li"><span style="color:#8b72e8">${I("pill", 20)}</span><div><div class="t">Sertraline HCl</div><div class="s">50 mg tablet · 1 tab once daily</div></div></div></div>
            </div>
          </div>
        </section>

        <section class="right" id="right">
          <!-- Figma layout: Needs attention + Notes -->
          <div class="rc-base">
            <div class="card attn" style="display:flex;flex-direction:column">
              <div class="panel-head"><span class="panel-title"><span class="u">Needs Attention</span> (2)</span><span class="icon-btn">${I("ellipsis", 23)}</span></div>
              <div style="padding:24px;display:flex;flex-direction:column;gap:16px">${attnItems}</div>
            </div>
            <div class="card notes-mini">
              <div class="panel-head" style="height:87px"><span class="panel-title"><span class="u">Notes</span></span><span class="create">${I("circle-plus", 24)} Create Note</span></div>
              <div class="note-row"><div class="nm"><div class="nt">Annual Wellness Visit</div><div class="faint">J32.9 · since 2018</div></div><span class="tag">Draft</span></div>
            </div>
          </div>

          <!-- Model B: floating modules -->
          <div class="rc-mod" id="rc-mod">
            <div class="mod mod-attn" id="mod-attn" style="top:0;height:394px">
              <div class="panel-head"><span class="panel-title"><span class="u">Needs Attention</span><span class="count-pill">2</span></span><span class="icon-btn">${I("ellipsis", 23)}</span></div>
              <div class="mod-body">${attnItems}</div>
            </div>
            <div class="mod mod-msg" id="mod-msg" style="top:418px;height:300px">
              <div class="panel-head"><span class="panel-title"><span class="u">Messages</span><span class="count-pill">1</span></span><span class="create">${I("square-pen", 22)}</span></div>
              <div class="mod-body" style="gap:22px;padding-top:22px">${messages}</div>
            </div>
            <div class="mod mod-notes" id="mod-notes" style="top:742px;height:329px">
              <div class="mini">
                <div class="panel-head"><span class="panel-title"><span class="u">Notes</span></span><span class="create">${I("circle-plus", 24)} Create Note</span></div>
                <div class="note-row" style="padding:22px 24px 10px"><div class="nm"><div class="nt">Annual Wellness Visit</div><div class="faint">J32.9 · since 2018</div></div><span class="tag">Draft</span></div>
                <div style="padding:0 24px;font-family:Jakarta;font-size:15px;line-height:1.5;color:var(--ink-2)">Mr. Ayyad is an 80 year old male with a complex medical history here for his annual wellness visit…</div>
              </div>
              <div class="full" data-drop="modnote">
                ${noteHead("mod-close")}
                <div class="note-scroll">${noteBody()}</div>
                ${noteToolbar()}
              </div>
            </div>
            <div class="tabbed" id="tabbed">
              <div class="pane" data-pane="attn">
                <div class="panel-head"><span class="panel-title"><span class="u">Needs Attention</span><span class="count-pill">2</span></span><span class="icon-btn">${I("ellipsis", 23)}</span></div>
                <div class="mod-body">${attnItems}</div>
              </div>
              <div class="pane" data-pane="msg">
                <div class="panel-head"><span class="panel-title"><span class="u">Messages</span><span class="count-pill">1</span></span><span class="create">${I("square-pen", 22)}</span></div>
                <div class="mod-body" style="gap:24px">${messages}</div>
              </div>
              <div class="pane on" data-pane="notes">
                ${noteHead("tab-close")}
                <div class="note-scroll">${noteBody()}</div>
                ${noteToolbar().replace('class="toolbar"', 'class="toolbar" style="padding-bottom:14px"')}
              </div>
              <div class="tabrow">
                <button data-tab="attn">${I("inbox", 18)} Needs attention</button>
                <button data-tab="msg">${I("message-square", 18)} Messages</button>
                <button data-tab="notes" class="on">${I("sticky-note", 18)} Notes</button>
              </div>
            </div>
          </div>

          <!-- Bucket -->
          <div class="bucket" id="bucket">
            <div class="panel-head"><span class="panel-title">${'<span style="display:inline-flex;gap:10px;align-items:center">' + I("package-open", 24) + '<span class="u">Note bucket</span></span>'}</span><span class="tag" id="bk-tag">0 clues</span></div>
            <div class="bk-drop dropzone" id="bk-drop" data-drop="bucket">
              <div class="bk-empty" id="bk-empty">${I("package-open", 40)}Drag anything from the chart here,<br>a result, a section or a whole page.</div>
            </div>
            <div class="bk-input" id="bk-input">
              <span class="txt" id="bk-txt"></span>
              <span class="wave">${"<i></i>".repeat(9)}</span>
              <button class="mic" id="bk-mic" aria-label="Dictate">${I("mic", 22)}</button>
            </div>
            <div class="bk-foot"><span class="bk-count" id="bk-count">Collect clues as you review the chart</span>
              <button class="generate" id="bk-gen" disabled>${I("sparkles", 22)} Generate</button></div>
            <div class="bk-busy"><div class="blackbox">${I("sparkles", 48)}</div><p>Generating your note…</p></div>
            <div class="bk-note" id="bk-note"></div>
          </div>
        </section>
      </main>

      <nav class="bottombar">
        <div class="tabs">
          <span class="btab">${I("calendar", 21)} Today</span>
          <span class="btab">${I("inbox", 21)} Inbox</span>
          <span class="btab on">${I("user", 20)} Samir Ayyad ${I("x", 19)}</span>
          <span class="btab off">${I("user", 20)} Samantha Parker ${I("x", 19)}</span>
        </div>
        <span class="settings">${I("settings", 20)} Settings</span>
      </nav>

      ${drawer()}
      <div class="evo-caption" id="evo-caption"></div>
      <div id="cursor"><svg width="34" height="40" viewBox="0 0 17 20"><path d="M1 1v15.5l4.2-3.9 2.7 6.2 2.6-1.1-2.6-6.1H14z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg><span class="ripple"></span></div>
    `;
    bucketClues = [];
    wire();
    syncHud();
  }

  /* ---------------- geometry helpers ---------------- */

  function fit() {
    scale = Math.min(innerWidth / W, innerHeight / H);
    const x = (innerWidth - W * scale) / 2, y = (innerHeight - H * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  }
  function toStage(cx, cy) {
    const r = stage.getBoundingClientRect();
    return { x: (cx - r.left) / scale, y: (cy - r.top) / scale };
  }
  function rectOf(el) {
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: (r.left - s.left) / scale, y: (r.top - s.top) / scale, w: r.width / scale, h: r.height / scale };
  }
  const $ = (sel) => stage.querySelector(sel);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = (el) => el && el.offsetParent !== null && getComputedStyle(el).visibility !== "hidden";

  /* ---------------- drag and drop ---------------- */

  let drag = null;

  function dropTargets() {
    return [...stage.querySelectorAll("[data-drop]")].filter((el) => {
      if (!visible(el)) return false;
      const t = el.dataset.drop;
      if (state.scene === "a") return t === "notebtn" || (t === "drawer" && stage.classList.contains("a-open"));
      if (state.scene === "b") return t === "modnote";
      if (state.scene === "bucket") return t === "bucket" && !$("#bucket").classList.contains("done");
      return false;
    });
  }
  function hit(p) {
    return dropTargets().find((el) => {
      const r = rectOf(el);
      return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    });
  }

  function beginDrag(src, p) {
    const ghostSrc = src.dataset.ghost ? $(src.dataset.ghost) : src;
    const r = rectOf(ghostSrc);
    const g = document.createElement("div");
    g.className = "ghost";
    g.style.width = r.w + "px";
    g.style.height = r.h + "px";
    const clone = ghostSrc.cloneNode(true);
    clone.removeAttribute("id");
    clone.style.margin = "0";
    clone.style.width = r.w + "px";
    clone.style.height = r.h + "px";
    g.appendChild(clone);
    stage.appendChild(g);
    const s = Math.min(1, 440 / r.w, 300 / r.h);
    drag.ghost = g;
    drag.s = s;
    drag.home = r;
    drag.o = { x: p.x - r.x, y: p.y - r.y };
    g.style.transformOrigin = drag.o.x + "px " + drag.o.y + "px";
    drag.started = true;
    ghostSrc.classList.add("lifted");
    drag.lifted = ghostSrc;
    g.style.left = r.x + "px";
    g.style.top = r.y + "px";
    g.style.transform = "scale(1)";
    requestAnimationFrame(() => {
      g.style.transform = `scale(${s}) rotate(-1.5deg)`;
      moveDrag(p);
    });
  }
  function moveDrag(p) {
    if (!drag || !drag.ghost) return;
    drag.ghost.style.left = p.x - drag.o.x + "px";
    drag.ghost.style.top = p.y - drag.o.y + "px";
    const t = hit(p);
    if (t !== drag.target) drag.ghost.style.transform = `scale(${t ? drag.s * 0.45 : drag.s}) rotate(-1.5deg)`;
    stage.querySelectorAll("[data-drop].over").forEach((el) => el !== t && el.classList.remove("over"));
    if (t) t.classList.add("over");
    drag.target = t;
  }
  async function endDrag(p) {
    const d = drag;
    drag = null;
    if (!d || !d.ghost) return;
    const t = hit(p);
    stage.querySelectorAll("[data-drop].over").forEach((el) => el.classList.remove("over"));
    const g = d.ghost;
    if (t) {
      const r = rectOf(t);
      g.classList.add("land");
      g.style.left = r.x + r.w / 2 - d.o.x + "px";
      g.style.top = r.y + Math.min(r.h / 2, 60) - d.o.y + "px";
      g.style.transform = "scale(0.06)";
      d.lifted.classList.remove("lifted");
      onDrop(t.dataset.drop, d.src.dataset.clue);
      await sleep(400);
      g.remove();
    } else {
      g.style.transition = "all .35s cubic-bezier(.2,.8,.2,1)";
      g.style.left = d.home.x + "px";
      g.style.top = d.home.y + "px";
      g.style.transform = "scale(1)";
      await sleep(360);
      g.remove();
      d.lifted.classList.remove("lifted");
    }
  }

  function wireDrag() {
    stage.addEventListener("pointerdown", (e) => {
      if (state.playing) return;
      const src = e.target.closest("[data-clue]");
      if (!src || !clueEnabled()) return;
      e.preventDefault();
      drag = { src, start: toStage(e.clientX, e.clientY), started: false };
    });
  }
  window.addEventListener("pointermove", (e) => {
    if (!drag || state.playing) return;
    const p = toStage(e.clientX, e.clientY);
    if (!drag.started && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) beginDrag(drag.src, drag.start);
    if (drag.started) moveDrag(p);
  });
  window.addEventListener("pointerup", (e) => {
    if (!drag || state.playing) return;
    if (drag.started) endDrag(toStage(e.clientX, e.clientY));
    else drag = null;
  });
  function clueEnabled() {
    if (state.scene === "b") return $("#mod-notes").classList.contains("expanded");
    return state.scene === "a" || state.scene === "bucket";
  }

  /* ---------------- drop handlers ---------------- */

  function blockFor(clue) {
    if (clue === "pft") return `<div class="nsec-insert">${resultsPiece({ attr: true })}</div>`;
    if (clue === "vitals") return `<div class="nsec-insert"><p><b>T:</b> 36.9 C <b>HR:</b> 72 <b>BP:</b> 118/76 <b>SpO2:</b> 99% <b>RR:</b> 16 <b>BMI:</b> 22.9</p><p class="attr">Generated from <span class="u">Vitals, today 9:02 AM</span></p></div>`;
    if (clue === "intake") return `<div class="nsec-insert"><p>Per intake, he reports increased shortness of breath with exertion over the past month.</p><p class="attr">Generated from <span class="u">Intake Assessment - Tara T., RN</span></p></div>`;
    return `<div class="nsec-insert"><p>82-year-old male presenting for an annual wellness visit.</p><p class="attr">Generated from <span class="u">Chart summary</span></p></div>`;
  }
  function insertInto(container, clue) {
    const sec = container.querySelector(clue === "vitals" ? '[data-sec="vitals"]' : '[data-sec="hpi"]');
    if (!sec) return;
    const wrap = document.createElement("div");
    wrap.innerHTML = blockFor(clue);
    const block = wrap.firstElementChild;
    block.classList.add("grow-in", "landed");
    const attr = clue === "vitals" ? sec.querySelector("h4") : sec.querySelector(".attr") || sec.lastElementChild;
    attr.insertAdjacentElement("afterend", block);
  }

  async function onDrop(target, clue) {
    if (target === "notebtn") {
      const b = $("#note-btn");
      b.classList.remove("bump");
      void b.offsetWidth;
      b.classList.add("bump");
      await sleep(260);
      openDrawer();
      await sleep(420);
      insertInto($("#drawer"), clue);
    } else if (target === "drawer") {
      insertInto($("#drawer"), clue);
    } else if (target === "modnote") {
      insertInto($("#mod-notes .full"), clue);
    } else if (target === "bucket") {
      addClue(clue);
    }
  }

  /* ---------------- Model A ---------------- */
  function openDrawer() { stage.classList.add("a-open"); }
  function closeDrawer() { stage.classList.remove("a-open"); }

  /* ---------------- Model B ---------------- */
  function expandNotes() {
    const n = $("#mod-notes");
    if (n.classList.contains("expanded")) return;
    $("#mod-attn").classList.add("gone");
    $("#mod-msg").classList.add("gone");
    n.classList.add("expanded");
    n.style.top = "0px";
    n.style.height = "1071px";
  }
  function collapseNotes() {
    const n = $("#mod-notes");
    n.classList.remove("expanded");
    n.style.top = "742px";
    n.style.height = "329px";
    $("#mod-attn").classList.remove("gone");
    $("#mod-msg").classList.remove("gone");
  }

  /* ---------------- Evolution ---------------- */
  async function evolve() {
    if (stage.classList.contains("evolved")) return;
    const right = $("#right");
    const mods = ["#mod-attn", "#mod-msg", "#mod-notes"].map((s) => $(s));
    const from = mods.map(rectOf);
    const tabbed = $("#tabbed");
    tabbed.style.opacity = "0";
    stage.classList.add("evolved");
    const tabs = [...tabbed.querySelectorAll(".tabrow button")];
    const to = [rectOf(tabs[0]), rectOf(tabs[1]), rectOf(tabbed)];
    const ghosts = mods.map((m, i) => {
      const g = m.cloneNode(true);
      g.removeAttribute("id");
      g.className = "evo-ghost";
      Object.assign(g.style, { left: from[i].x + "px", top: from[i].y + "px", width: from[i].w + "px", height: from[i].h + "px" });
      stage.appendChild(g);
      m.style.visibility = "hidden";
      return g;
    });
    await sleep(60);
    ghosts.forEach((g, i) => {
      g.style.transitionDelay = i === 2 ? "0s" : i * 0.12 + "s";
      Object.assign(g.style, { left: to[i].x + "px", top: to[i].y + "px", width: to[i].w + "px", height: to[i].h + "px" });
      if (i < 2) { g.style.opacity = "0"; g.style.borderRadius = "12px"; }
    });
    await sleep(700);
    tabbed.style.transition = "opacity .45s";
    tabbed.style.opacity = "1";
    await sleep(450);
    ghosts.forEach((g) => g.remove());
    void right;
  }

  /* ---------------- Bucket ---------------- */
  let bucketClues = [];
  function addClue(clue, text) {
    const c = text ? { icon: "mic", title: "“" + text + "”", sub: "Dictated thought" } : CLUES[clue];
    if (!text && bucketClues.includes(clue)) return;
    bucketClues.push(text ? "jot" : clue);
    const empty = $("#bk-empty");
    if (empty) empty.remove();
    const el = document.createElement("div");
    el.className = "clue" + (text ? " jot" : "");
    el.innerHTML = `<span class="ci">${I(c.icon, 22)}</span><div style="min-width:0"><div class="ct">${c.title}</div><div class="cs">${c.sub}</div></div>`;
    $("#bk-drop").appendChild(el);
    const n = bucketClues.length;
    $("#bk-tag").textContent = n + (n === 1 ? " clue" : " clues");
    $("#bk-count").textContent = "Keep investigating, or generate when ready";
    $("#bk-gen").disabled = false;
  }
  let dictating = null;
  async function toggleMic() {
    const mic = $("#bk-mic"), input = $("#bk-input"), txt = $("#bk-txt");
    if (dictating) { dictating.stop = true; return; }
    const job = (dictating = { stop: false });
    mic.classList.add("live");
    input.classList.add("listening");
    txt.textContent = "";
    for (const ch of JOT) {
      if (job.stop) break;
      txt.textContent += ch;
      await sleep(speed(38));
    }
    txt.textContent = JOT;
    while (!job.stop && state.scene === "bucket") await sleep(50);
    mic.classList.remove("live");
    input.classList.remove("listening");
    dictating = null;
    if (!$("#bucket")) return;
    txt.textContent = "";
    addClue("jot", JOT);
  }
  async function generate() {
    const b = $("#bucket");
    if (!bucketClues.length || b.classList.contains("busy") || b.classList.contains("done")) return;
    b.classList.add("busy");
    await sleep(speed(2200));
    b.classList.remove("busy");
    $("#bk-note").innerHTML = `${noteHead("bk-close")}<div class="note-scroll" style="flex:1;overflow:hidden">${noteBody({ hpi: '<p id="gen-hpi" class="caret"></p><p class="attr" id="gen-attr" style="opacity:0;transition:opacity .4s">Generated from <span class="u">' + bucketClues.length + " clues in your bucket</span></p>" })}</div>${noteToolbar()}`;
    b.classList.add("done");
    stage.classList.add("bk-expanded");
    await sleep(500);
    const p = $("#gen-hpi");
    const words = GENERATED_HPI.split(" ");
    for (let i = 0; i < words.length; i++) {
      if (!p.isConnected) return;
      p.textContent += (i ? " " : "") + words[i];
      await sleep(speed(55));
    }
    p.classList.remove("caret");
    $("#gen-attr").style.opacity = "1";
    if (bucketClues.includes("pft")) {
      const blk = document.createElement("div");
      blk.className = "grow-in";
      blk.innerHTML = resultsPiece({ attr: false });
      $("#gen-attr").insertAdjacentElement("beforebegin", blk);
    }
  }

  /* ---------------- wiring ---------------- */

  function wire() {
    $("#note-btn").addEventListener("click", () => !state.playing && openDrawer());
    $("#scrim").addEventListener("click", () => !state.playing && closeDrawer());
    $("#drawer-close").addEventListener("click", () => !state.playing && closeDrawer());
    $("#mod-notes").addEventListener("click", (e) => {
      if (state.playing || e.target.closest("#mod-close")) return;
      expandNotes();
    });
    $("#mod-close").addEventListener("click", (e) => { e.stopPropagation(); if (!state.playing) collapseNotes(); });
    $("#bk-mic").addEventListener("click", () => !state.playing && toggleMic());
    $("#bk-gen").addEventListener("click", () => !state.playing && generate());
    stage.querySelectorAll(".tabrow button").forEach((b) =>
      b.addEventListener("click", () => {
        stage.querySelectorAll(".tabrow button").forEach((x) => x.classList.toggle("on", x === b));
        stage.querySelectorAll(".tabbed .pane").forEach((p) => p.classList.toggle("on", p.dataset.pane === b.dataset.tab));
      })
    );
  }
  wireDrag();

  /* ---------------- fake cursor + autoplay ---------------- */

  const cur = { x: 1500, y: 700 };
  function speed(ms) { return state.slow ? ms * 1.6 : ms; }
  function place() {
    const c = $("#cursor");
    if (c) c.style.transform = `translate(${cur.x - 4}px, ${cur.y - 2}px)`;
  }
  function center(el, dx, dy) {
    const r = rectOf(el);
    return { x: r.x + r.w * (dx == null ? 0.5 : dx), y: r.y + r.h * (dy == null ? 0.5 : dy) };
  }
  function moveTo(p, ms, onStep) {
    ms = speed(ms || 700);
    const sx = cur.x, sy = cur.y, t0 = performance.now();
    // slight arc so the motion reads as a hand, not a robot
    const mx = (sx + p.x) / 2 + (p.y - sy) * 0.08, my = (sy + p.y) / 2 - Math.abs(p.x - sx) * 0.06;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    return new Promise((res) => {
      (function step(now) {
        const t = Math.min(1, (now - t0) / ms), e = ease(t);
        cur.x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * p.x;
        cur.y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * p.y;
        place();
        if (onStep) onStep({ x: cur.x, y: cur.y });
        t < 1 ? requestAnimationFrame(step) : res();
      })(performance.now());
    });
  }
  async function press() {
    const c = $("#cursor");
    c.classList.add("down");
    const rp = c.querySelector(".ripple");
    rp.classList.remove("go"); void rp.offsetWidth; rp.classList.add("go");
    await sleep(120);
    c.classList.remove("down");
  }
  async function clickEl(el, ms, dx, dy) {
    await moveTo(center(el, dx, dy), ms);
    await sleep(speed(180));
    await press();
  }
  async function dragEl(src, target, ms) {
    const from = center(src, 0.35, 0.4);
    await moveTo(from, 700);
    await sleep(speed(220));
    $("#cursor").classList.add("down");
    drag = { src, start: from, started: false };
    beginDrag(src, from);
    await sleep(speed(250));
    const to = typeof target === "function" ? target() : center(target);
    await moveTo(to, ms || 1100, (p) => moveDrag(p));
    await sleep(speed(250));
    $("#cursor").classList.remove("down");
    await endDrag(to);
  }

  const SCRIPTS = {
    async a(ok) {
      await sleep(speed(700));
      await dragEl($('[data-clue="pft"]'), $("#note-btn"), 1300);
      if (!ok()) return;
      await sleep(speed(1200));
      await moveTo({ x: 1400, y: 620 }, 900);
      await sleep(speed(1800));
    },
    async b(ok) {
      await sleep(speed(700));
      await moveTo(center($("#mod-attn"), 0.6, 0.5), 700);
      await sleep(speed(300));
      await moveTo(center($("#mod-msg"), 0.6, 0.5), 600);
      await sleep(speed(300));
      await clickEl($("#mod-notes"), 600, 0.5, 0.35);
      expandNotes();
      if (!ok()) return;
      await sleep(speed(1300));
      await dragEl($('[data-clue="pft"]'), () => center($("#mod-notes .full .note-body"), 0.5, 0.25), 1100);
      await sleep(speed(2200));
    },
    async bucket(ok) {
      await sleep(speed(700));
      await dragEl($('[data-clue="page"]'), $("#bk-drop"), 1100);
      if (!ok()) return;
      await sleep(speed(500));
      await dragEl($('[data-clue="pft"]'), $("#bk-drop"), 1000);
      if (!ok()) return;
      await sleep(speed(500));
      await dragEl($('[data-clue="intake"]'), $("#bk-drop"), 800);
      if (!ok()) return;
      await sleep(speed(400));
      await clickEl($("#bk-mic"), 700);
      toggleMic();
      await sleep(speed(38) * JOT.length + speed(500));
      if (!ok()) return;
      await clickEl($("#bk-mic"), 300);
      toggleMic();
      await sleep(speed(700));
      await clickEl($("#bk-gen"), 700);
      const g = $("#bk-gen"); g.classList.add("press"); setTimeout(() => g.classList.remove("press"), 150);
      await generate();
      if (!ok()) return;
      await moveTo({ x: 1350, y: 650 }, 900);
      await sleep(speed(1800));
    },
    async evolve(ok) {
      await sleep(speed(1200));
      await evolve();
      if (!ok()) return;
      await sleep(speed(600));
      await clickEl($('.tabrow [data-tab="msg"]'), 900);
      $('.tabrow [data-tab="msg"]').click();
      await sleep(speed(500));
      await clickEl($('.tabrow [data-tab="notes"]'), 500);
      $('.tabrow [data-tab="notes"]').click();
      await sleep(speed(1600));
    },
  };

  async function play() {
    render();
    const id = ++state.runId;
    const ok = () => id === state.runId && state.playing;
    state.playing = true;
    document.body.classList.add("autoplaying");
    syncHud();
    cur.x = 1500; cur.y = 760; place();
    window.__done = false;
    try { await SCRIPTS[state.scene](ok); } catch (e) { console.error(e); }
    if (id === state.runId) {
      state.playing = false;
      document.body.classList.remove("autoplaying");
      syncHud();
      window.__done = true;
    }
  }
  function stop() {
    state.runId++;
    state.playing = false;
    if (dictating) dictating.stop = true;
    document.body.classList.remove("autoplaying");
  }

  /* ---------------- HUD + keys ---------------- */

  function setScene(s) {
    stop();
    state.scene = s;
    history.replaceState(null, "", "#" + s);
    render();
  }
  function syncHud() {
    document.querySelectorAll("#hud [data-scene]").forEach((b) => b.classList.toggle("on", b.dataset.scene === state.scene));
    document.getElementById("hud-slow").classList.toggle("on", state.slow);
    document.getElementById("hud-play").textContent = state.playing ? "■ Stop" : "▶ Autoplay";
  }
  document.querySelectorAll("#hud [data-scene]").forEach((b) => b.addEventListener("click", () => setScene(b.dataset.scene)));
  document.getElementById("hud-play").addEventListener("click", () => (state.playing ? (stop(), render()) : play()));
  document.getElementById("hud-reset").addEventListener("click", () => { stop(); render(); });
  document.getElementById("hud-slow").addEventListener("click", () => { state.slow = !state.slow; syncHud(); });
  document.getElementById("hud-hide").addEventListener("click", () => document.body.classList.add("clean"));
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "1") setScene("a");
    else if (k === "2") setScene("b");
    else if (k === "3") setScene("bucket");
    else if (k === "4") setScene("evolve");
    else if (k === "r") { stop(); render(); }
    else if (k === "p") state.playing ? (stop(), render()) : play();
    else if (k === "s") { state.slow = !state.slow; syncHud(); }
    else if (k === "h") document.body.classList.toggle("clean");
    else if (k === "escape") { closeDrawer(); if (state.scene === "b") collapseNotes(); }
  });

  window.addEventListener("resize", fit);
  if (params.get("clean") === "1") document.body.classList.add("clean");
  fit();
  render();
  window.__play = play;
  if (params.get("autoplay") === "1") document.fonts.ready.then(() => setTimeout(play, 300));
})();
