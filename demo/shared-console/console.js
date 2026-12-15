  window.addEventListener("error", (e) => {
    const errDiv = document.createElement("div");
    errDiv.className = "floating-js-error-banner";
    errDiv.style.position = "fixed";
    errDiv.style.top = "0";
    errDiv.style.left = "0";
    errDiv.style.width = "100%";
    errDiv.style.background = "rgba(220, 38, 38, 0.95)";
    errDiv.style.color = "white";
    errDiv.style.padding = "10px";
    errDiv.style.zIndex = "999999";
    errDiv.style.fontSize = "12px";
    errDiv.style.fontFamily = "monospace";
    errDiv.innerText = "Parent Frame JS Error: " + e.message + " at " + e.filename + ":" + e.lineno;
    document.body.appendChild(errDiv);
  });

(function() {
  // Ensure config is loaded
  const config = window.CONSOLE_CONFIG;
  if (!config) {
    console.error("Sales Demo Console: window.CONSOLE_CONFIG is missing!");
    return;
  }

  // 1. Injected HTML DOM Template
  const htmlTemplate = `
    <!-- Floating Toast Alert -->
    <div class="toast-notification" id="toastAlert">
      <span style="font-size: 1.5rem;" id="toastEmoji">🔔</span>
      <div>
        <div style="font-weight: 700; font-size: 0.85rem;" id="toastTitle">Alert</div>
        <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;" id="toastDesc">Description</div>
      </div>
    </div>

    <!-- Fullscreen Desktop Exit Button -->
    <button class="floating-return-btn" id="exitFullscreenBtn" onclick="toggleFullscreenDesktop(false)">
      ⚙ Exit Fullscreen Monitor View
    </button>

    <header class="presentation-header">
      <div class="presentation-logo">
        ${config.brand.logoSvg || `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="M12 8v4"/>
          <path d="M12 16h.01"/>
        </svg>
        `}
        <h1>${config.brand.name} <span>${config.brand.tagline}</span></h1>
      </div>
      <div style="display: flex; gap: 8px; align-items: center;">
        ${(config.brand.headerLinks || []).map(l => `<a class="header-link" href="${l.href}" target="_blank" rel="noopener">${l.label}<span aria-hidden="true">↗</span></a>`).join("")}
        <span class="client-badge" id="headerConceptBadge">${config.brand.clientBadge}</span>
      </div>
    </header>

    <!-- Presentation Grid -->
    <div class="presentation-grid">
      
      <!-- Left Sidebar: Controls, Shortcuts, Simulators & Logs -->
      <aside class="control-sidebar">
        
        <!-- Section 1: Positioning Strategy -->
        <div class="sidebar-section">
          <h3>Positioning Strategy</h3>
          <p class="sidebar-desc" style="font-weight:600; color:var(--text-main);" id="sidebarInsightsConcept">
            ${config.positioning.concept}
          </p>
          <p class="sidebar-desc" style="margin-top:6px;">
            ${config.positioning.description}
          </p>
        </div>

        <!-- Update Logs: Collapsible OS-Style Changelog -->
        <div class="sidebar-section collapsible-log-section">
          <!-- Collapsible Header -->
          <div id="updateLogHeader" onclick="toggleUpdateLogs()" class="log-header">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-size:0.8rem;">📋</span>
              <span style="font-size:0.72rem; font-weight:800; text-transform:uppercase; letter-spacing:1px; color:var(--accent);" id="updateLogTitleText">UPDATE LOGS</span>
            </div>
            <span id="updateLogArrow" class="log-header-arrow">▶</span>
          </div>
          <div id="updateLogBody" class="log-body">
            <div class="log-body-content" id="logBodyContentContainer">
              <!-- Injected dynamically -->
            </div>
          </div>
        </div>

        <!-- Section 2: Role Switcher -->
        <div class="sidebar-section">
          <h3 id="roleSelectorLabel">${config.roleSelector.label}</h3>
          <select id="roleSelector" class="form-select" onchange="changeEmployeeRole()">
            <!-- Injected dynamically -->
          </select>
          <p class="sidebar-desc" style="margin-top: 2px;" id="roleSelectorDesc">${config.roleSelector.description}</p>
        </div>

        <!-- Section 3: ROI Performance Metrics -->
        <div class="sidebar-section">
          <h3>${config.roi.label || 'Value ROI'}</h3>
          <div class="roi-grid" id="roiGridContainer">
            <!-- Injected dynamically -->
          </div>
        </div>

        <!-- Section 4: Outbound Campaigns Dispatcher -->
        <div class="sidebar-section">
          <h3>${config.campaigns.label || 'Outbound Triggers'}</h3>
          <div class="ctrl-group">
            <select id="pushSelector" class="form-select" style="margin-bottom: 2px;">
              <!-- Injected dynamically -->
            </select>
            <button class="ctrl-btn" onclick="dispatchOutboundPush()" style="justify-content:center; background-color:var(--accent); border:none; color:white;" id="btnDispatchCampaign">${config.campaigns.buttonLabel || 'Dispatch Outbound Campaign'}</button>
          </div>
        </div>

        <!-- Section 5: Bezel Simulator Adjustments -->
        <div class="sidebar-section">
          <h3>Simulator Settings</h3>
          <div style="display:flex; gap:8px; margin-bottom:6px;">
            <button class="ctrl-btn active" id="btnPhone" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="setSimulatorDevice('phone')">📱 Phone</button>
            <button class="ctrl-btn" id="btnTablet" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="setSimulatorDevice('tablet')">📁 Tablet</button>
            <button class="ctrl-btn" id="btnDesktop" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="setSimulatorDevice('desktop')">💻 Desktop</button>
          </div>
          <div style="display:flex; gap:8px; margin-bottom:6px;">
            <button class="ctrl-btn active" id="btnPortrait" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="setSimulatorOrientation('portrait')">Portrait</button>
            <button class="ctrl-btn" id="btnLandscape" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="setSimulatorOrientation('landscape')">Landscape</button>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="ctrl-btn active" id="btnLightMode" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="toggleTheme(false)">☀️ Light</button>
            <button class="ctrl-btn" id="btnDarkMode" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem;" onclick="toggleTheme(true)">🌙 Dark</button>
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button class="ctrl-btn" id="btnScreenshotMode" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem; border-color:var(--accent);" onclick="toggleScreenshotMode()">📸 Screenshot Mode</button>
            <button class="ctrl-btn" id="btnResetState" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem; border-color:var(--danger);" onclick="resetMockupState()">🔄 Reset State</button>
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button class="ctrl-btn" id="btnTeamGuide" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem; border-color:var(--warning); color:var(--warning);" onclick="openTeamHub('qa')">🔑 Team Q&amp;A Log</button>
            <button class="ctrl-btn" id="btnTeamDocs" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem; border-color:var(--accent); color:var(--accent);" onclick="openUserGuide()">📖 App User Guide</button>
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button class="ctrl-btn" id="btnRunWalkthrough" style="flex:1; justify-content:center; padding:6px 12px; font-size:0.75rem; background-color:var(--accent); border:none; color:white;" onclick="startDemoWalkthrough()">▶ Run Demo Walkthrough</button>
          </div>
        </div>

        <!-- Section 6: Screen Shortcuts -->
        <div class="sidebar-section">
          <h3>5. Walkthrough Screens</h3>
          <div class="shortcut-list" id="shortcutsContainer">
            <!-- Injected dynamically -->
          </div>
        </div>

      </aside>

      <!-- Center Canvas Device Viewport -->
      <main class="preview-canvas">
        <div class="device-bezel device-phone portrait" id="deviceFrame">
          <div class="device-viewport">
            <iframe class="device-iframe" id="appIframe" src="${config.iframeSource.phone}"></iframe>
          </div>
        </div>
      </main>

      <!-- Right Sidebar: Business Insights Panel -->
      <aside class="sales-sidebar">

        <!-- View Mode Toggle -->
        <div class="sidebar-section">
          <div class="persona-toggle-container">
            <div style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1px; color:var(--text-main); font-weight:800; margin-bottom:8px; text-align:center;">View Mode</div>
            <div class="mode-toggle-switch">
              <button id="modeInsightsBtn" class="toggle-mode-btn active" onclick="setSidebarMode('insights')">🔍 Insights Mode</button>
              <button id="modeDevBtn" class="toggle-mode-btn" onclick="setSidebarMode('dev')">⚙️ Developer Mode</button>
            </div>
          </div>
        </div>

        <!-- Dynamic Screen Insights Card -->
        <div class="sidebar-section">
          <h3 id="insightsSidebarHeader">Business Insights</h3>
          <div class="dynamic-screen-card" id="dynamicScreenCard">
            <h4 id="screenTitle" style="margin-top:0; font-size:1rem; font-weight:800; color:var(--accent);">🔐 Welcome Gate</h4>
            <div id="screenContent" style="display:flex; flex-direction:column; gap:10px;">
              <!-- Injected dynamically -->
            </div>
          </div>
        </div>

        <!-- B2B Q&A — Common Questions -->
        <div class="sidebar-section">
          <h3>B2B Q&amp;A — Common Questions</h3>
          <div class="faq-accordion" id="faqAccordionContainer">
            <!-- Injected dynamically -->
          </div>
        </div>

        <!-- Industry Insights -->
        <div class="sidebar-section" id="industryInsightsContainer">
          <!-- Injected dynamically -->
        </div>

        <!-- Future Readiness -->
        <div class="sidebar-section">
          <h3>Future Readiness</h3>
          <div class="readiness-card" id="futureReadinessContainer">
            <!-- Injected dynamically -->
          </div>
        </div>

      </aside>

    </div>

    <!-- Walkthrough HUD Overlay -->
    <div id="walkthroughHud" class="walkthrough-hud">
      <div class="walkthrough-hud-header">
        <div class="walkthrough-hud-title">
          <span style="animation: pulse 1.5s infinite; display: inline-block;">▶</span> Demo Walkthrough
          <span style="font-size:0.6rem; opacity:0.5; font-weight:normal; margin-left:6px; letter-spacing:0;">(Drag to move)</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <div class="walkthrough-hud-step" id="walkthroughHudStep">Step 1 of 10</div>
          <button id="btnWalkthroughMinimize" onclick="toggleWalkthroughMinimize()" style="background:none; border:none; color:#cbd5e1; cursor:pointer; font-size:1.1rem; padding:0 4px; font-weight:bold; line-height:1;">−</button>
        </div>
      </div>
      <div class="walkthrough-hud-body" id="walkthroughHudBody">
        Initializing demo walkthrough...
      </div>
      <div class="walkthrough-hud-progress-bg">
        <div id="walkthroughHudProgress" class="walkthrough-hud-progress-fill"></div>
      </div>
      <div class="walkthrough-hud-controls">
        <button class="walkthrough-hud-btn" onclick="stopDemoWalkthrough()">Stop Demo</button>
        <button class="walkthrough-hud-btn" id="btnWalkthroughPlayPause" onclick="toggleWalkthroughPlayPause()" style="color:var(--accent);">⏸ Pause</button>
        <div style="display:flex; gap:6px;">
          <button class="walkthrough-hud-btn" id="btnWalkthroughPrev" onclick="prevWalkthroughStep()">Back</button>
          <button class="walkthrough-hud-btn primary" id="btnWalkthroughNext" onclick="nextWalkthroughStep()">Skip Step</button>
        </div>
      </div>
    </div>
  `;

  // Inject UI structure
  document.body.innerHTML = htmlTemplate;
  document.body.classList.add("presentation-body");

  // 2. Set Up Brand Theme CSS Variables
  const root = document.documentElement;
  root.style.setProperty('--accent', config.brand.themeColor);
  root.style.setProperty('--accent-glow', config.brand.themeGlow);
  root.style.setProperty('--accent-hover', config.brand.themeHover || config.brand.themeColor);
  
  // Add custom stylesheet block to handle light-theme specific overrides & custom CSS
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    body.light-theme,
    body.presentation-body.light-theme {
      --accent: ${config.brand.themeColorDark || config.brand.themeColor} !important;
      --accent-glow: ${config.brand.themeGlowDark || 'rgba(0,0,0,0.1)'} !important;
      --accent-hover: ${config.brand.themeColorDark || config.brand.themeColor} !important;
    }
    ${config.customCss || ''}
  `;
  document.head.appendChild(styleEl);

  // 3. Populate Dynamic Elements
  // Role switcher dropdown options
  const roleSelect = document.getElementById("roleSelector");
  roleSelect.innerHTML = config.roleSelector.roles.map(r => `
    <option value="${r.id}">${r.label}</option>
  `).join('');

  // ROI metrics initial cards
  const roiContainer = document.getElementById("roiGridContainer");
  roiContainer.innerHTML = config.roi.defaultHtml;

  // Outbound push templates options
  const pushSelect = document.getElementById("pushSelector");
  pushSelect.innerHTML = config.pushAlerts.templates.map(t => `
    <option value="${t.id}">${t.label}</option>
  `).join('');

  // Screens Shortcuts
  const shortcutsContainer = document.getElementById("shortcutsContainer");
  shortcutsContainer.innerHTML = config.shortcuts.map((s, idx) => `
    <a class="shortcut-item ${idx === 0 ? 'active' : ''}" onclick="loadScreen('${s.id}', this)">
      <span>${s.label}</span>
      <span class="file">${s.file}</span>
    </a>
  `).join('');

  // FAQs List
  const faqContainer = document.getElementById("faqAccordionContainer");
  faqContainer.innerHTML = config.faqs.map(f => `
    <div class="faq-item">
      <div class="faq-question" onclick="toggleFaqItem(this)">
        <span>${f.question}</span>
        <span class="faq-caret">▼</span>
      </div>
      <div class="faq-answer">
        ${f.answer}
      </div>
    </div>
  `).join('');

  // Industry Insights
  const industryContainer = document.getElementById("industryInsightsContainer");
  industryContainer.innerHTML = `
    <h3>Industry Insights</h3>
    ${config.insights.map(i => `
      <div class="insight-block" style="margin-top: 10px;">
        <div style="font-weight:700; font-size:0.85rem; color:var(--text-main); margin-bottom:4px;">${i.title}</div>
        <div class="sidebar-desc" style="font-size:0.75rem;">${i.desc}</div>
      </div>
    `).join('')}
  `;

  // Future Readiness
  const readinessContainer = document.getElementById("futureReadinessContainer");
  readinessContainer.innerHTML = `
    <div style="font-weight:800; font-size:0.85rem; color:var(--accent); margin-bottom:6px;">${config.readiness.title}</div>
    <div class="sidebar-desc" style="font-size:0.75rem; line-height:1.4;">
      ${config.readiness.desc}
    </div>
  `;

  // Update Logs Content
  const logTitle = document.getElementById("updateLogTitleText");
  logTitle.textContent = config.logs.title || "UPDATE LOGS";
  
  const logBody = document.getElementById("logBodyContentContainer");
  logBody.innerHTML = config.logs.phases.map(p => `
    <div id="log-phase-${p.phase}" class="log-phase-item">
      <div class="log-phase-title">${p.title}</div>
      <div class="log-phase-desc">${p.desc}</div>
      <div class="log-phase-test">${p.test}</div>
    </div>
  `).join('');

  // 4. Core Presentation State Variables
  const iframe = document.getElementById("appIframe");
  const frame = document.getElementById("deviceFrame");

  // Setup Telemetry console logger
  window.TELEMETRY_LOGS = [];
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;

  window.addTelemetryLog = function(type, msg) {
    window.TELEMETRY_LOGS.push({ type, msg, time: new Date().toLocaleTimeString() });
    if (window.TELEMETRY_LOGS.length > 100) window.TELEMETRY_LOGS.shift();
    const container = document.getElementById("telemetryLogsContainer");
    if (container) {
      container.innerHTML = renderTelemetryLogs();
      container.scrollTop = container.scrollHeight;
    }
  };

  window.clearTelemetryLogs = function() {
    window.TELEMETRY_LOGS = [];
    const container = document.getElementById("telemetryLogsContainer");
    if (container) container.innerHTML = renderTelemetryLogs();
  };

  function renderTelemetryLogs() {
    if (window.TELEMETRY_LOGS.length === 0) {
      return `<div style="color:var(--text-muted); font-style:italic;">No logs captured yet. Click walkthrough buttons...</div>`;
    }
    return window.TELEMETRY_LOGS.map(log => {
      let color = "#94a3b8";
      if (log.type === "warn") color = "#f59e0b";
      if (log.type === "error") color = "#ef4444";
      return `<div style="color:${color}; white-space:pre-wrap; border-bottom:1px solid rgba(255,255,255,0.02); padding-bottom:2px;"><span style="color:#64748b;">[${log.time}]</span> ${escapeHtml(log.msg)}</div>`;
    }).join("");
  }

  function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  console.log = function(...args) {
    originalLog.apply(console, args);
    window.addTelemetryLog("log", args.join(" "));
  };
  console.warn = function(...args) {
    originalWarn.apply(console, args);
    window.addTelemetryLog("warn", args.join(" "));
  };
  console.error = function(...args) {
    originalError.apply(console, args);
    window.addTelemetryLog("error", args.join(" "));
  };

  let currentPathname = window.location.pathname.toLowerCase();
  let searchParams = new URLSearchParams(window.location.search);
  let currentDevice = config.device?.defaultType || "phone";
  let currentOrientation = config.device?.defaultOrientation || "portrait";
  let darkTheme = config.brand?.themeMode === "dark";

  // Clean up any historical /desktop or /mobile URL path suffix so refresh cleanly defaults to mobile app
  try {
    let p = window.location.pathname;
    if (p.endsWith('/desktop') || p.endsWith('/mobile') || p.endsWith('/desktop/') || p.endsWith('/mobile/')) {
      let cleanP = p.replace(/\/(desktop|mobile)\/?$/i, '');
      if (!cleanP.endsWith('/') && !cleanP.endsWith('.html') && !cleanP.endsWith('.htm')) {
        cleanP += '/';
      }
      history.replaceState({ device: currentDevice }, "", cleanP + window.location.search + window.location.hash);
    }
  } catch(e) {}

  if (searchParams.get("device") === "desktop" || window.location.hash === "#desktop") {
    currentDevice = "desktop";
  } else {
    currentDevice = config.device?.defaultType || "phone";
  }

  function getRouteUrlForDevice(deviceType) {
    const mode = deviceType === "desktop" ? "desktop/" : "mobile/";
    let pathname = window.location.pathname;
    let basePath = pathname;

    if (basePath.endsWith("/mobile")) {
      basePath = basePath.slice(0, -"/mobile".length);
    } else if (basePath.endsWith("/desktop")) {
      basePath = basePath.slice(0, -"/desktop".length);
    } else if (basePath.endsWith("/mobile/")) {
      basePath = basePath.slice(0, -"/mobile/".length);
    } else if (basePath.endsWith("/desktop/")) {
      basePath = basePath.slice(0, -"/desktop/".length);
    } else if (basePath.endsWith("/index.html")) {
      basePath = basePath.slice(0, -"/index.html".length);
    }

    if (!basePath.endsWith("/")) {
      basePath += "/";
    }

    return basePath + mode + window.location.search + window.location.hash;
  }
  
  let activeWalkthroughStep = 1;
  let walkthroughActive = false;
  let walkthroughPaused = false;
  let walkthroughTimer = null;
  let walkthroughProgressTimer = null;
  let stepStartTime = 0;
  let stepDuration = 0;
  let currentPersonaMode = "insights";
  let currentScreenId = config.shortcuts[0]?.id || "login";
  let iframeLoaded = false;

  // 5. Telemetry PostMessage Broker
  iframe.addEventListener("load", () => {
    iframeLoaded = true;
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type: "THEME_SYNC", isDark: darkTheme }, "*");
      if (typeof config.onIframeLoad === "function") {
        config.onIframeLoad(iframe, currentDevice, currentOrientation);
      }
    }
    adjustScale();
  });

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data) return;

    if (data.action === "telemetry_log") {
      window.addTelemetryLog(data.logType, "[Sub-App] " + data.msg);
      return;
    }

    if (data.action === "switch_device_mode" || data.action === "exit_admin_to_console") {
      setSimulatorDevice(data.device || "phone");
      if (typeof window.loadScreen === "function") {
        window.loadScreen(data.screen || "home");
      }
      return;
    }

    // Handle standard campaigns dispatched from child Admin panels
    if (data.type === "CAMPAIGN_DISPATCHED") {
      const text = data.text;
      const segment = data.segment;
      
      // Attempt to map campaigns to in-app tabs
      let linkTab = "home";
      if (text.includes("washes") || text.includes("Expired") || text.includes("appointment") || text.includes("recall")) {
        linkTab = config.campaigns.mappingKeywords?.triage || "scanner";
      } else if (text.includes("Sizing") || text.includes("Fit") || text.includes("Form") || text.includes("Intake")) {
        linkTab = config.campaigns.mappingKeywords?.forms || "fit";
      } else if (text.includes("discount") || text.includes("catalog") || text.includes("Specialty") || text.includes("Smile")) {
        linkTab = config.campaigns.mappingKeywords?.catalog || "catalog";
      }

      if (iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: "TRIGGER_PUSH",
          title: "📣 Outbound Broadcast Notice",
          desc: text,
          action: linkTab
        }, "*");
      }
      showToast("📢 Push Campaign Broadcasted", `Dispatched outbound alert to segment: ${segment}`, "📢");
      playAlertChime();
      return;
    }

    // Handle callbacks originating from the active child app
    const isTelemetry = (data.source && data.source === config.brand.telemetrySourceId) || 
                        (!data.source && (data.type || data.action));
    if (isTelemetry) {
      const action = data.action || data.type;
      const payload = data.payload || data;

      // Handle standard sync telemetry
      if (action === "state_updated" || action === "state_sync_parent" || action === "login_completed") {
        if (typeof config.onStateUpdated === "function") {
          config.onStateUpdated(payload);
        }
        if (action === "login_completed") {
          updateInsightsCard("home");
          highlightShortcutLink("home");
        }
      } else if (action === "tab_changed" || action === "screen_navigated") {
        if (payload === "admin" || payload === "admin.html") {
          if (currentDevice !== "desktop") setSimulatorDevice("desktop");
        }
        updateInsightsCard(payload);
        highlightShortcutLink(payload);
      } else {
        // Look up registered telemetry handler in config
        const handler = config.telemetryHandlers?.[action];
        if (typeof handler === "function") {
          handler(payload, {
            showToast,
            playAlertChime,
            forwardToAdmin,
            syncAppState,
            updateInsightsCard,
            highlightShortcutLink,
            highlightUpdateLogPhase,
            setSimulatorDevice,
            setSimulatorOrientation,
            loadScreen
          });
        }
      }
    }
  });

  // 6. Exposed Global Core Functions
  window.changeEmployeeRole = function() {
    const role = document.getElementById("roleSelector").value;
    if (typeof config.roleSelector.onChange === "function") {
      config.roleSelector.onChange(role, iframe);
    }
  };

  window.setSimulatorDevice = function(deviceType, skipPushState = false) {
    currentDevice = deviceType;
    document.getElementById("btnPhone").classList.toggle("active", deviceType === "phone");
    document.getElementById("btnTablet").classList.toggle("active", deviceType === "tablet");
    
    const btnDesktop = document.getElementById("btnDesktop");
    if (btnDesktop) btnDesktop.classList.toggle("active", deviceType === "desktop");

    const btnPortrait = document.getElementById("btnPortrait");
    const btnLandscape = document.getElementById("btnLandscape");

    if (deviceType === "desktop") {
      if (btnPortrait) { btnPortrait.disabled = true; btnPortrait.style.opacity = 0.5; }
      if (btnLandscape) { btnLandscape.disabled = true; btnLandscape.style.opacity = 0.5; }
      frame.className = "device-bezel device-desktop";
      toggleFullscreenDesktop(true);
    } else {
      if (btnPortrait) { btnPortrait.disabled = false; btnPortrait.style.opacity = 1; }
      if (btnLandscape) { btnLandscape.disabled = false; btnLandscape.style.opacity = 1; }
      currentOrientation = "portrait";
      if (btnPortrait) btnPortrait.classList.add("active");
      if (btnLandscape) btnLandscape.classList.remove("active");
      frame.className = `device-bezel device-${deviceType} portrait`;
      toggleFullscreenDesktop(false);
    }

    // Route URL update (/desktop vs /mobile)
    if (!skipPushState) {
      const targetRoute = getRouteUrlForDevice(deviceType);
      try {
        if (window.location.pathname !== new URL(targetRoute, window.location.origin).pathname) {
          history.pushState({ device: deviceType }, "", targetRoute);
        }
      } catch(e) {}
    }

    // Switch iframe source
    const targetSrc = deviceType === 'desktop' ? config.iframeSource.desktop : config.iframeSource.phone;
    let currentPath = '';
    try {
      currentPath = iframe.src ? new URL(iframe.src, window.location.href).pathname : '';
    } catch(e) {
      currentPath = iframe.src || '';
    }

    const cleanTarget = targetSrc.split('?')[0].split('#')[0];
    if (!currentPath.endsWith(cleanTarget)) {
      iframe.src = targetSrc;
    }

    adjustScale();
  };

  window.addEventListener("popstate", (e) => {
    let p = window.location.pathname.toLowerCase();
    if (p.endsWith("/desktop") || p.endsWith("/desktop/")) {
      window.setSimulatorDevice("desktop", true);
    } else if (p.endsWith("/mobile") || p.endsWith("/mobile/")) {
      window.setSimulatorDevice("phone", true);
    }
  });

  window.setSimulatorOrientation = function(orient) {
    if (currentDevice === "desktop") return;
    currentOrientation = orient;
    document.getElementById("btnPortrait").classList.toggle("active", orient === "portrait");
    document.getElementById("btnLandscape").classList.toggle("active", orient === "landscape");
    
    frame.className = `device-bezel device-${currentDevice} ${orient}`;
    adjustScale();
  };

  window.toggleFullscreenDesktop = function(enable) {
    const exitBtn = document.getElementById("exitFullscreenBtn");
    if (enable) {
      document.body.classList.add("desktop-active");
      exitBtn.style.display = "flex";
    } else {
      document.body.classList.remove("desktop-active");
      exitBtn.style.display = "none";
    }
  };

  window.toggleTheme = function(isDark) {
    darkTheme = isDark;
    document.getElementById("btnDarkMode").classList.toggle("active", isDark);
    document.getElementById("btnLightMode").classList.toggle("active", !isDark);
    document.body.classList.toggle("dark-theme", isDark);
    document.body.classList.toggle("light-theme", !isDark);
    
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type: "THEME_SYNC", isDark }, "*");
    }
  };

  window.toggleScreenshotMode = function() {
    const isScreenshot = document.body.classList.toggle("screenshot-mode");
    if (isScreenshot) {
      showToast("📸 Screenshot Mode Active", "Controls hidden. Press ESC to restore console wrapper.", "📸");
    }
    adjustScale();
  };

  window.resetMockupState = function() {
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage({ source: "mwg_console", action: "reset_state" }, "*");
    }
    showToast("🔄 State Reset", "Mockup state and variables restored to defaults.", "🔄");
    setSimulatorDevice(config.device?.defaultType || "phone");
    stopDemoWalkthrough();
    activeWalkthroughStep = 1;
    highlightUpdateLogPhase(1);
  };

  window.dispatchOutboundPush = function() {
    const selected = document.getElementById("pushSelector").value;
    const data = config.pushAlerts.templatesData?.[selected];
    
    if (iframe.contentWindow && data) {
      if (typeof data.action === "function") {
        data.action(iframe, triggerIframeDemo, triggerIframeNavigate);
      } else {
        iframe.contentWindow.postMessage({
          type: data.type || "TRIGGER_PUSH",
          title: data.title,
          desc: data.desc,
          action: data.action,
          payload: data.action
        }, "*");
      }
      showToast(data.toastTitle || "🔔 Push Sent", data.toastDesc || "Notification sent to employee mobile device.", data.toastEmoji || "🔔");
      playAlertChime();
    }
  };

  window.loadScreen = function(screenId, el) {
    console.log("[Presenter Console] Requested Walkthrough Screen: " + screenId);
    if (screenId === "admin" || screenId === "admin.html" || screenId === "admin-sched" || screenId === "admin-portal" || screenId === "desktop-admin" || (typeof screenId === 'string' && screenId.includes('admin'))) {
      let isAlreadyDesktop = (currentDevice === "desktop");
      setSimulatorDevice("desktop");
      updateInsightsCard(screenId);
      highlightShortcutLink(screenId);
      console.log("[Presenter Console] Switched viewport to Desktop Admin Console");
      
      const dispatchAdminTab = () => {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.postMessage({ source: "knight_console", action: "switch_desktop_tab", payload: "schedular" }, "*");
            if (typeof iframe.contentWindow.switchDesktopTab === "function") {
              iframe.contentWindow.switchDesktopTab("schedular");
            }
          }
        } catch(e) {}
      };

      if (!isAlreadyDesktop || !iframeLoaded) {
        const onIframeLoaded = () => {
          setTimeout(dispatchAdminTab, 120);
          iframe.removeEventListener("load", onIframeLoaded);
        };
        iframe.addEventListener("load", onIframeLoaded);
      } else {
        dispatchAdminTab();
      }
    } else {
      let currentSrc = "";
      try { currentSrc = iframe.src || ""; } catch(e) {}
      const isDisplayingAdmin = currentSrc.includes("admin.html");
      const needsDeviceSwitch = (currentDevice === "desktop" || isDisplayingAdmin);
      
      if (needsDeviceSwitch) {
        setSimulatorDevice("phone");
      }
      setSimulatorOrientation("portrait");

      const dispatchMsg = () => {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.location.hash = "#m-screen-" + screenId;
            iframe.contentWindow.postMessage({ type: "NAVIGATE", action: "navigate", screenId: screenId, payload: screenId }, "*");
            console.log("[Presenter Console] Dispatched Hash & PostMessage NAVIGATE -> " + screenId);
          }
        } catch(e) {
          try {
            const targetSrc = config.iframeSource.phone;
            iframe.src = targetSrc + "#m-screen-" + screenId;
            console.log("[Presenter Console] Fallback iframe.src URL Hash -> " + screenId);
          } catch(err) {}
        }
        updateInsightsCard(screenId);
        highlightShortcutLink(screenId);
      };

      if (needsDeviceSwitch || !iframeLoaded) {
        const onIframeLoaded = () => {
          setTimeout(dispatchMsg, 120);
          iframe.removeEventListener("load", onIframeLoaded);
        };
        iframe.addEventListener("load", onIframeLoaded);
      } else {
        dispatchMsg();
      }
    }
  };

  window.toggleFaqItem = function(questionEl) {
    const item = questionEl.closest('.faq-item');
    const isExpanded = item.classList.contains('expanded');
    document.querySelectorAll('.faq-item.expanded').forEach(el => el.classList.remove('expanded'));
    if (!isExpanded) item.classList.add('expanded');
  };

  window.toggleUpdateLogs = function() {
    const body = document.getElementById("updateLogBody");
    const arrow = document.getElementById("updateLogArrow");
    if (!body || !arrow) return;
    if (body.style.maxHeight === '0px' || body.style.maxHeight === '') {
      body.style.maxHeight = '2400px';
      arrow.innerHTML = '▼';
    } else {
      body.style.maxHeight = '0px';
      arrow.innerHTML = '▶';
    }
  };

  window.openUserGuide = function() {
    window.open(config.userGuideUrl || "app/user_guide.html", "_blank");
  };

  window.openTeamHub = function(tab) {
    const password = prompt("Enter Internal Team Password:");
    if (password === (config.teamHubPassword || '1234')) {
      sessionStorage.setItem('team_unlocked', 'true');
      window.open((config.teamHubUrl || 'app/team_insights.html') + '?pwd=' + (config.teamHubPassword || '1234') + (tab ? '#' + tab : ''), '_blank');
    } else if (password !== null) {
      alert("Incorrect password. Access denied.");
    }
  };

  // 7. Autopilot Walkthrough Script Engine
  window.startDemoWalkthrough = function() {
    walkthroughActive = true;
    walkthroughPaused = false;
    activeWalkthroughStep = 1;
    document.getElementById("walkthroughHud").classList.add("active");
    const btn = document.getElementById("btnWalkthroughPlayPause");
    if (btn) {
      btn.textContent = "⏸ Pause";
      btn.style.color = "var(--accent)";
    }
    runWalkthroughStep();
  };

  window.toggleWalkthroughPlayPause = function() {
    const btn = document.getElementById("btnWalkthroughPlayPause");
    if (!btn) return;
    
    walkthroughPaused = !walkthroughPaused;
    if (walkthroughPaused) {
      clearTimeout(walkthroughTimer);
      clearInterval(walkthroughProgressTimer);
      
      btn.textContent = "▶ Resume";
      btn.style.color = "#cbd5e1";
      document.getElementById("walkthroughHudProgress").style.background = "#f59e0b"; // amber while paused
    } else {
      const remaining = stepDuration - (Date.now() - stepStartTime);
      stepStartTime = Date.now() - (stepDuration - remaining);
      
      walkthroughProgressTimer = setInterval(updateWalkthroughProgress, 50);
      
      btn.textContent = "⏸ Pause";
      btn.style.color = "var(--accent)";
      document.getElementById("walkthroughHudProgress").style.background = "var(--accent)";
      
      walkthroughTimer = setTimeout(() => {
        activeWalkthroughStep++;
        if (activeWalkthroughStep > config.walkthroughSteps.length) {
          stopDemoWalkthrough();
        } else {
          runWalkthroughStep();
        }
      }, remaining);
    }
  };

  window.prevWalkthroughStep = function() {
    clearTimeout(walkthroughTimer);
    clearInterval(walkthroughProgressTimer);
    activeWalkthroughStep--;
    if (activeWalkthroughStep < 1) activeWalkthroughStep = 1;
    runWalkthroughStep();
  };

  window.nextWalkthroughStep = function() {
    clearTimeout(walkthroughTimer);
    clearInterval(walkthroughProgressTimer);
    activeWalkthroughStep++;
    if (activeWalkthroughStep > config.walkthroughSteps.length) {
      stopDemoWalkthrough();
      return;
    }
    runWalkthroughStep();
  };

  window.stopDemoWalkthrough = function() {
    walkthroughActive = false;
    clearTimeout(walkthroughTimer);
    clearInterval(walkthroughProgressTimer);
    document.getElementById("walkthroughHud").classList.remove("active");
  };

  window.toggleWalkthroughMinimize = function() {
    const hud = document.getElementById('walkthroughHud');
    const body = document.getElementById('walkthroughHudBody');
    const prog = document.querySelector('.walkthrough-hud-progress-bg');
    const minBtn = document.getElementById('btnWalkthroughMinimize');
    
    const minimized = hud.style.width === '340px';
    if (!minimized) {
      body.style.display = 'none';
      prog.style.display = 'none';
      minBtn.innerHTML = '＋';
      hud.style.width = '340px';
    } else {
      body.style.display = 'block';
      prog.style.display = 'block';
      minBtn.innerHTML = '−';
      hud.style.width = '440px';
    }
  };

  // Keyboard screenshot escape listener
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("screenshot-mode")) {
      document.body.classList.remove("screenshot-mode");
      adjustScale();
    }
  });

  // 8. Internal Utility Helper Functions
  function highlightShortcutLink(screenId) {
    document.querySelectorAll(".shortcut-item").forEach(item => {
      const onclick = item.getAttribute("onclick");
      if (onclick && onclick.includes(`'${screenId}'`)) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  function updateInsightsCard(screenId) {
    currentScreenId = screenId;
    const insightsData = config.screenInsightsData || {};
    let data = insightsData[screenId];
    if (!data) {
      const aliasMap = {
        "dash": "m-screen-dashboard",
        "dashboard": "m-screen-dashboard",
        "cal": "m-screen-calendar",
        "calendar": "m-screen-calendar",
        "profile": "m-screen-profile",
        "chats": "m-screen-profile",
        "inc": "m-screen-incident",
        "incident": "m-screen-incident",
        "m-screen-login": "login",
        "m-screen-home": "home",
        "admin-sched": "admin",
        "admin.html": "admin"
      };
      const mappedKey = aliasMap[screenId];
      if (mappedKey) data = config.screenInsightsData[mappedKey];
    }
    if (!data) return;

    const titleEl = document.getElementById("screenTitle");
    const contentEl = document.getElementById("screenContent");
    const headerEl = document.getElementById("insightsSidebarHeader");

    if (titleEl) titleEl.textContent = data.title;
    if (headerEl) headerEl.textContent = (currentPersonaMode === 'insights') ? 'Business Insights' : 'Developer Blueprint';

    const points = (currentPersonaMode === "insights") ? data.sales : data.dev;
    if (contentEl && points) {
      let html = points.map(p => `
        <div style="display:flex; gap:10px; align-items:flex-start; padding:10px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); border-radius:8px;">
          <div style="font-size:1.3rem; line-height:1; flex-shrink:0; margin-top:2px;">${p.icon}</div>
          <div>
            <div style="font-size:0.8rem; font-weight:800; color:${currentPersonaMode === 'insights' ? 'var(--accent)' : '#a78bfa'}; margin-bottom:3px;">${p.heading}</div>
            <div style="font-size:0.73rem; color:var(--text-muted); line-height:1.45;">${p.body}</div>
          </div>
        </div>
      `).join('');

      if (currentPersonaMode === 'dev') {
        html += `
          <div style="margin-top:16px; border-top:1px solid rgba(255,255,255,0.08); padding-top:12px;">
            <div style="font-size:0.75rem; font-weight:800; color:#a78bfa; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
              <span>🖥️ TELEMETRY CONSOLE LOGS</span>
              <button onclick="window.clearTelemetryLogs()" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:0.6rem; text-decoration:underline;">Clear</button>
            </div>
            <div id="telemetryLogsContainer" style="background:#090d16; border:1px solid rgba(255,255,255,0.05); border-radius:6px; height:180px; overflow-y:auto; padding:6px; font-family:monospace; font-size:0.62rem; display:flex; flex-direction:column; gap:4px;">
              ${renderTelemetryLogs()}
            </div>
          </div>
        `;
      }
      contentEl.innerHTML = html;
    }
  }

  window.setSidebarMode = function(mode) {
    currentPersonaMode = mode;
    document.getElementById("modeInsightsBtn").classList.toggle("active", mode === "insights");
    document.getElementById("modeDevBtn").classList.toggle("active", mode === "dev");
    updateInsightsCard(currentScreenId);
  };

  function highlightUpdateLogPhase(phaseNumber) {
    const totalPhases = config.logs.phases.length;
    for (let i = 1; i <= totalPhases; i++) {
      const el = document.getElementById('log-phase-' + i);
      if (el) {
        el.style.backgroundColor = 'transparent';
        el.style.borderLeftWidth = '3px';
        el.style.borderLeftColor = 'var(--accent)';
        el.style.padding = '2px 0 2px 8px';
        el.style.boxShadow = 'none';
      }
    }
    
    if (phaseNumber) {
      const activeEl = document.getElementById('log-phase-' + phaseNumber);
      if (activeEl) {
        activeEl.style.backgroundColor = 'var(--accent-glow)';
        activeEl.style.borderLeftWidth = '4px';
        activeEl.style.borderLeftColor = 'var(--accent)';
        activeEl.style.padding = '8px 10px';
        activeEl.style.boxShadow = 'inset 0 0 4px var(--accent-glow)';
        
        // Auto-expand logs if collapsed
        const body = document.getElementById('updateLogBody');
        const arrow = document.getElementById('updateLogArrow');
        if (body && (body.style.maxHeight === '0px' || body.style.maxHeight === '')) {
          body.style.maxHeight = '2400px';
          if (arrow) arrow.innerHTML = '▼';
        }
        
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  function runWalkthroughStep() {
    if (!walkthroughActive) return;
    
    const step = config.walkthroughSteps[activeWalkthroughStep - 1];
    document.getElementById("walkthroughHudStep").textContent = `Step ${activeWalkthroughStep} of ${config.walkthroughSteps.length}`;
    document.getElementById("walkthroughHudBody").innerHTML = `<strong>${step.title}</strong><br>${step.content}`;
    
    highlightUpdateLogPhase(step.phase);

    if (step.tab) {
      updateInsightsCard(step.tab);
      highlightShortcutLink(step.tab);
    }

    document.getElementById("btnWalkthroughPrev").disabled = activeWalkthroughStep === 1;
    document.getElementById("btnWalkthroughNext").textContent = activeWalkthroughStep === config.walkthroughSteps.length ? "Finish" : "Skip Step";

    if (step.bezel === "desktop" && currentDevice !== "desktop") {
      setSimulatorDevice("desktop");
    } else if (step.bezel === "phone" && currentDevice === "desktop") {
      setSimulatorDevice("phone");
    }
    
    if (step.bezel === "phone") {
      setSimulatorOrientation(step.orientation);
    }

    // Call configuration step action hook
    if (typeof step.action === "function") {
      step.action(triggerIframeDemo, triggerIframeNavigate);
    }
    
    stepStartTime = Date.now();
    stepDuration = step.duration;
    
    clearInterval(walkthroughProgressTimer);
    walkthroughProgressTimer = setInterval(updateWalkthroughProgress, 50);

    clearTimeout(walkthroughTimer);
    walkthroughTimer = setTimeout(() => {
      activeWalkthroughStep++;
      if (activeWalkthroughStep > config.walkthroughSteps.length) {
        stopDemoWalkthrough();
      } else {
        runWalkthroughStep();
      }
    }, step.duration);
  }

  function updateWalkthroughProgress() {
    const elapsed = Date.now() - stepStartTime;
    const pct = Math.min(100, (elapsed / stepDuration) * 100);
    const fill = document.getElementById("walkthroughHudProgress");
    if (fill) fill.style.width = pct + "%";
  }

  function triggerIframeNavigate(screenId) {
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage({ source: config.brand.consoleSourceId || "mwg_console", action: "navigate_tab", payload: screenId }, "*");
    }
  }

  function triggerIframeDemo(demoAction) {
    if (iframe.contentWindow) {
      if (typeof demoAction === "string") {
        iframe.contentWindow.postMessage({ type: demoAction }, "*");
      } else {
        iframe.contentWindow.postMessage(demoAction, "*");
      }
    }
  }

  function forwardToAdmin(eventData) {
    if (currentDevice === "desktop" && iframe.contentWindow) {
      iframe.contentWindow.postMessage(eventData, "*");
    }
  }

  function syncAppState() {
    if (iframe.contentWindow) {
      iframe.contentWindow.postMessage({ source: config.brand.consoleSourceId || "mwg_console", action: "sync_admin" }, "*");
    }
  }

  function showToast(title, desc, emoji) {
    const toast = document.getElementById("toastAlert");
    document.getElementById("toastTitle").textContent = title;
    document.getElementById("toastDesc").textContent = desc;
    document.getElementById("toastEmoji").textContent = emoji || "🔔";
    
    toast.classList.add("active");
    setTimeout(() => {
      toast.classList.remove("active");
    }, 5000);
  }

  function playAlertChime() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      setTimeout(() => {
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        gain1.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc1.start();
        setTimeout(() => { osc1.stop(); }, 120);
      }, 0);

      setTimeout(() => {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(1320, audioCtx.currentTime); // E6
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        gain2.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc2.start();
        setTimeout(() => { osc2.stop(); audioCtx.close(); }, 150);
      }, 180);
    } catch (e) {
      console.log("Audio Context blocked.");
    }
  }

  function adjustScale() {
    const canvas = document.querySelector('.preview-canvas');
    const frameEl = document.getElementById('deviceFrame');
    if (!canvas || !frameEl) return;
    
    const canvasWidth = canvas.clientWidth - 48;
    const canvasHeight = canvas.clientHeight - 48;
    
    let targetWidth = 390;
    let targetHeight = 844;
    
    if (currentDevice === 'desktop') {
      targetWidth = 988;
      targetHeight = 588;
    } else if (currentDevice === 'phone') {
      if (currentOrientation === 'portrait') {
        targetWidth = 390;
        targetHeight = 844;
      } else {
        targetWidth = 844;
        targetHeight = 390;
      }
    } else if (currentDevice === 'tablet') {
      if (currentOrientation === 'portrait') {
        targetWidth = 580;
        targetHeight = 820;
      } else {
        targetWidth = 820;
        targetHeight = 580;
      }
    }
    
    const scaleX = canvasWidth / targetWidth;
    const scaleY = canvasHeight / targetHeight;
    const scale = Math.min(1, scaleX, scaleY);
    
    frameEl.style.transform = `scale(${scale})`;
    frameEl.style.transformOrigin = 'center center';
  }

  // Draggable HUD initialization
  function makeElementDraggable(elmnt) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const header = elmnt.querySelector(".walkthrough-hud-header");
    if (header) {
      header.style.cursor = "move";
      header.onmousedown = dragMouseDown;
    } else {
      elmnt.onmousedown = dragMouseDown;
    }

    function dragMouseDown(e) {
      e = e || window.event;
      if (e.button !== 0) return;
      if (e.target.closest('button')) return;
      e.preventDefault();

      if (elmnt.style.transform.includes('translateX(-50%)') || elmnt.style.left === '50%') {
        const rect = elmnt.getBoundingClientRect();
        elmnt.style.transform = 'none';
        elmnt.style.left = rect.left + 'px';
        elmnt.style.top = rect.top + 'px';
        elmnt.style.bottom = 'auto';
      }

      pos3 = e.clientX;
      pos4 = e.clientY;
      document.onmouseup = closeDragElement;
      document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
      e = e || window.event;
      e.preventDefault();
      pos1 = pos3 - e.clientX;
      pos2 = pos4 - e.clientY;
      pos3 = e.clientX;
      pos4 = e.clientY;
      elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
      elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
      document.onmouseup = null;
      document.onmousemove = null;
    }
  }

  // Resize window fitting listener
  window.addEventListener("resize", adjustScale);
  
  function checkInitialURLHash() {
    try {
      const hash = window.location.hash ? window.location.hash.replace("#", "").replace("tab-", "").replace("m-screen-", "") : null;
      const urlParams = new URLSearchParams(window.location.search);
      const paramTab = urlParams.get("tab") || urlParams.get("page");
      const targetScreen = paramTab || hash;

      if (targetScreen) {
        console.log("[Presenter Console] Initial URL hash detected -> " + targetScreen);
        loadScreen(targetScreen);
      }
    } catch(e) {}
  }

  // Listen for browser URL hash updates
  window.addEventListener("hashchange", () => {
    try {
      const hash = window.location.hash ? window.location.hash.replace("#", "").replace("tab-", "").replace("m-screen-", "") : null;
      if (hash) {
        console.log("[Presenter Console] Window hashchange detected -> " + hash);
        loadScreen(hash);
      }
    } catch(e) {}
  });

  // Set up initial state on wrapper load
  window.addEventListener("load", () => {
    setSimulatorDevice(currentDevice, true);
    adjustScale();
    makeElementDraggable(document.getElementById("walkthroughHud"));
    updateInsightsCard(currentScreenId);
    toggleTheme(darkTheme);
    checkInitialURLHash();
    
    // Auto-expand logs & trigger first phase highlight
    setTimeout(() => {
      toggleUpdateLogs();
      highlightUpdateLogPhase(1);
    }, 500);
  });

})();
