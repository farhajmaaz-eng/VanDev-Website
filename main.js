document.documentElement.classList.add("js-ready");

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");

toggle?.addEventListener("click", () => {
  const open = header?.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(Boolean(open)));
});

document.querySelectorAll(".mobile-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    header?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

// Subtle pointer-follow spotlight on .hover-glow cards
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll(".hover-glow").forEach((card) => {
    let raf = 0;
    card.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        raf = 0;
      });
    });
  });
}

// Smooth reveal for below-the-fold sections + 5,000 count-up animation
const revealSections = document.querySelectorAll(".reveal-section");
let counted = false;

function animateCount5000() {
  if (counted) return;
  counted = true;
  const el = document.getElementById("count-5000");
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const duration = 700;
  const start = performance.now();
  const target = 5000;

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = Math.round(eased * target);
    el.textContent = value.toLocaleString("en-US");
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        if (entry.target.id === "free-testing") {
          animateCount5000();
        }
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );
  revealSections.forEach((sec) => observer.observe(sec));
} else {
  revealSections.forEach((sec) => sec.classList.add("is-visible"));
}

// Interactive Settings -> Subscriptions -> 5,000 Free Actions Simulator
const simTabBtns = document.querySelectorAll("[data-sim-tab]");
const simSubView = document.getElementById("sim-subscriptions-view");
const simProvView = document.getElementById("sim-providers-view");

simTabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.simTab;
    simTabBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
    if (simSubView && simProvView) {
      const showSub = tab === "subscriptions";
      simSubView.hidden = !showSub;
      simProvView.hidden = showSub;
    }
  });
});

document.querySelectorAll("[data-sim-tier]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tierName = btn.dataset.simTier || "Selected plan";
    document.querySelectorAll("[data-sim-tier]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });

    const titleEl = document.getElementById("sim-result-title");
    const descEl = document.getElementById("sim-result-desc");
    const resultBox = document.getElementById("sim-result");

    if (titleEl) {
      titleEl.textContent = `${tierName}, 100% off — 5,000 free actions active`;
    }
    if (descEl) {
      descEl.textContent =
        "Try for free now, no card required. All Studio and Blender actions unlocked.";
    }
    if (resultBox) {
      resultBox.classList.remove("pane-swap");
      void resultBox.offsetWidth;
      resultBox.classList.add("pane-swap");
    }
  });
});

// Interactive Hero Workbench
const WORKBENCH_DATA = {
  studio: {
    context: "Bridge protocol v1 · ChangeHistoryService",
    railTitle: "Studio Bridge modules",
    railItems: [
      "Scripts.patch",
      "Inspection.tree",
      "Instances.properties",
      "Diagnostics.output",
      "Capture.screenshot",
    ],
    railMeta: [
      ["Auth", "HMAC-SHA256"],
      ["Undo", "undoGroup"],
      ["Guard", "sourceHash"],
    ],
    title: "Hash-verified Luau patching with Studio undo",
    sub: "Scripts.read → Scripts.patch → Diagnostics.output",
    code: [
      { cls: "dim", text: "-- ServerScriptService/Combat/StaminaService.luau (sourceHash: 9f41c8e2)" },
      { cls: "", text: 'local Players = game:GetService("Players")' },
      { cls: "", text: 'local ReplicatedStorage = game:GetService("ReplicatedStorage")' },
      { cls: "del", text: "- local REGEN_DELAY = 1.5" },
      { cls: "add", text: "+ local REGEN_DELAY = 0.85" },
      { cls: "add", text: "+ local SPRINT_DRAIN_PER_SEC = 18" },
      { cls: "", text: " " },
      { cls: "add", text: "+ function StaminaService.consume(player: Player, amount: number): boolean" },
      { cls: "add", text: '+   local current = player:GetAttribute("Stamina") or 100' },
      { cls: "add", text: "+   if current < amount then return false end" },
      { cls: "add", text: '+   player:SetAttribute("Stamina", math.max(0, current - amount))' },
      { cls: "add", text: "+   return true" },
      { cls: "add", text: "+ end" },
    ],
    steps: [
      {
        title: "1. Pre-write hash check",
        state: "Verified",
        desc: "Rejects stale patches if the script changed in Studio since the last read.",
      },
      {
        title: "2. ChangeHistoryService",
        state: "Recorded",
        desc: "Wraps script and instance edits in a single reversible Studio undo waypoint.",
      },
    ],
  },
  playtest: {
    context: "Studio MCP · Playtest verification",
    railTitle: "Runtime verification",
    railItems: [
      "Playtesting.status",
      "Playtest start",
      "Input simulation",
      "Diagnostics.output",
      "Capture.screenshot",
    ],
    railMeta: [
      ["Mode", "Client + Server"],
      ["Errors", "0 detected"],
      ["Captures", "AppData/shots"],
    ],
    title: "Run playtests, drive inputs, and capture the viewport",
    sub: "Playtest start → input → Diagnostics.output → Capture.screenshot",
    code: [
      { cls: "dim", text: "# Studio MCP turn log (Smart approval mode — zero prompts for playtests)" },
      { cls: "", text: '1. Playtesting.status()                     -> "Stopped"' },
      { cls: "", text: '2. studio_playtest(action="start")          -> Server & local client active' },
      { cls: "", text: '3. studio_input(keys=["LeftShift", "W"])    -> Stamina attribute: 100 -> 64' },
      { cls: "", text: '4. Diagnostics.output()                     -> 0 errors, 0 warnings' },
      { cls: "add", text: '+ 5. Capture.screenshot()                   -> Saved viewport PNG (1440x900)' },
      { cls: "", text: '6. studio_playtest(action="stop")           -> Clean teardown' },
    ],
    steps: [
      {
        title: "1. Live gameplay input",
        state: "Executed",
        desc: "Clicks UI buttons and sends key presses during active Studio playtests.",
      },
      {
        title: "2. Visual & log proof",
        state: "Attached",
        desc: "Saves Studio viewport captures and reads runtime logs before reporting done.",
      },
    ],
  },
  blender: {
    context: "vandev_bridge · Main-thread bpy",
    railTitle: "Blender Bridge ops",
    railItems: [
      "execute_queued",
      "scene_inspect",
      "material_set",
      "asset_export",
      "Instances.insertAsset",
    ],
    railMeta: [
      ["Thread", "Blender main"],
      ["Export", "FBX / OBJ"],
      ["Upload", "Open Cloud"],
    ],
    title: "Main-thread Blender modeling and one-step Roblox import",
    sub: "vandev_bridge → asset_export → Open Cloud → Instances.insertAsset",
    code: [
      { cls: "dim", text: "# Executed on Blender main thread via vandev_bridge.execute_queued" },
      { cls: "", text: 'material_set(target="Crate_Wood", color="#6B4F3A", roughness=0.72)' },
      { cls: "", text: "asset_export(" },
      { cls: "", text: '  format="FBX", target_size=4.0, apply_modifiers=True,' },
      { cls: "", text: '  triangulate=True, axis_forward="-Z", axis_up="Y"' },
      { cls: "", text: ")" },
      { cls: "add", text: "+ screen_capture()  # Forces viewport redraw before capture (v0.9.9)" },
      { cls: "add", text: '+ Instances.insertAsset(asset_id=uploaded_id, parent="Workspace/Props")' },
    ],
    steps: [
      {
        title: "1. Forced viewport redraw",
        state: "v0.9.9",
        desc: "Redraws the Blender viewport prior to native screenshots so captures are never blank.",
      },
      {
        title: "2. Unpublished place support",
        state: "Open Cloud",
        desc: "Uploads under your Roblox user account with asset:read and asset:write scopes.",
      },
    ],
  },
  mcp: {
    context: "MCP HTTP/SSE & Local CLIs",
    railTitle: "Providers & MCP",
    railItems: [
      "OpenRouter catalog",
      "Codex / Claude CLI",
      "Figma Dev Mode",
      "Penpot MCP",
      "ElevenLabs OAuth",
    ],
    railMeta: [
      ["Keys", "Win Cred Mgr"],
      ["Fallback", "Non-stream retry"],
      ["History", "Ctrl+K index"],
    ],
    title: "Bring your own keys, CLIs, and external design tools",
    sub: "Tools handshake validated before saving any MCP connection",
    code: [
      { cls: "dim", text: "// Per-conversation provider & validated MCP connections" },
      { cls: "", text: 'provider: "openrouter/auto" | "openai" | "anthropic" | "gemini" | "claude-cli"' },
      { cls: "", text: 'key_store: "Windows Credential Manager (never written to project files)"' },
      { cls: "", text: 'mcp.figma: "http://127.0.0.1:3845/mcp"                -> tools/list OK' },
      { cls: "", text: 'mcp.penpot: "https://design.penpot.app/mcp/stream"     -> tools/list OK' },
      { cls: "add", text: '+ mcp.elevenlabs: "https://api.elevenlabs.io/v1/mcp"   -> OAuth refreshed' },
    ],
    steps: [
      {
        title: "1. Stream recovery",
        state: "Automatic",
        desc: "Performs a one-time non-streaming retry if a provider sends an incomplete stream.",
      },
      {
        title: "2. Free testing + 5,000 actions",
        state: "Active",
        desc: "Free with BYOK, plus click any option in Settings → Subscriptions for 5,000 free actions.",
      },
    ],
  },
};

function renderWorkbench(key) {
  const data = WORKBENCH_DATA[key];
  if (!data) return;

  document.querySelectorAll("[data-workbench-tab]").forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.workbenchTab === key));
  });

  const ctxEl = document.getElementById("workbench-context");
  const railTitleEl = document.getElementById("workbench-rail-title");
  const railListEl = document.getElementById("workbench-rail-list");
  const railMetaEl = document.getElementById("workbench-rail-meta");
  const paneEl = document.getElementById("workbench-pane");

  if (ctxEl) ctxEl.textContent = data.context;
  if (railTitleEl) railTitleEl.textContent = data.railTitle;

  if (railListEl) {
    railListEl.replaceChildren();
    data.railItems.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = idx === 0 ? "rail-item active" : "rail-item";
      li.textContent = item;
      railListEl.appendChild(li);
    });
  }

  if (railMetaEl) {
    railMetaEl.replaceChildren();
    data.railMeta.forEach(([label, value]) => {
      const row = document.createElement("span");
      row.append(document.createTextNode(`${label} `));
      const strong = document.createElement("strong");
      strong.textContent = value;
      row.appendChild(strong);
      railMetaEl.appendChild(row);
    });
  }

  if (paneEl) {
    paneEl.replaceChildren();
    paneEl.classList.remove("pane-swap");
    void paneEl.offsetWidth;
    paneEl.classList.add("pane-swap");

    const head = document.createElement("div");
    head.className = "pane-head";
    const h2 = document.createElement("h2");
    h2.className = "pane-title";
    h2.textContent = data.title;
    const sub = document.createElement("p");
    sub.className = "pane-sub";
    sub.textContent = data.sub;
    head.append(h2, sub);

    const pre = document.createElement("pre");
    pre.className = "code-block";
    const code = document.createElement("code");
    data.code.forEach((line) => {
      const span = document.createElement("span");
      span.className = line.cls ? `code-line ${line.cls}` : "code-line";
      span.textContent = line.text;
      code.appendChild(span);
    });
    pre.appendChild(code);

    const steps = document.createElement("div");
    steps.className = "pane-steps";
    data.steps.forEach((step) => {
      const card = document.createElement("div");
      card.className = "pane-step";
      const titleRow = document.createElement("div");
      titleRow.className = "pane-step-title";
      const t = document.createElement("span");
      t.textContent = step.title;
      const st = document.createElement("span");
      st.className = "pane-step-state";
      st.textContent = step.state;
      titleRow.append(t, st);
      const p = document.createElement("p");
      p.textContent = step.desc;
      card.append(titleRow, p);
      steps.appendChild(card);
    });

    paneEl.append(head, pre, steps);
  }
}

document.querySelectorAll("[data-workbench-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    renderWorkbench(btn.dataset.workbenchTab);
  });
});

// Interactive MCP Presets Explorer
const MCP_PRESETS = {
  figma: {
    title: "Figma Dev Mode",
    transport: "Streamable HTTP · Local desktop server",
    endpoint: "http://127.0.0.1:3845/mcp",
    desc: "Connects directly to Figma’s local Dev Mode MCP server so the agent can inspect frames, tokens, and component specs alongside your Roblox UI.",
    steps: [
      "Open the Figma desktop app and sign in to your account.",
      "Open a design file and switch to Dev Mode.",
      "Enable the desktop MCP server in the Dev Mode panel.",
      "Keep the file open and click Connect in Vanadium to run the tools handshake.",
    ],
  },
  penpot: {
    title: "Penpot",
    transport: "Streamable HTTP · Hosted or local",
    endpoint: "https://design.penpot.app/mcp/stream?userToken=...",
    desc: "Paste the MCP key URL from your Penpot account or point Vanadium at a self-hosted Penpot MCP endpoint, including captured UI images.",
    steps: [
      "Open Your account → Integrations → MCP Server in Penpot.",
      "Enable MCP and copy the full server URL containing your userToken.",
      "Open a file and select MCP → Connect in the toolbar.",
      "Paste the URL in Vanadium and press Connect to verify available tools.",
    ],
  },
  elevenlabs: {
    title: "ElevenLabs",
    transport: "OAuth · Remote workspace credits",
    endpoint: "https://api.elevenlabs.io/v1/mcp",
    desc: "Authenticate with your ElevenLabs workspace via OAuth. Vanadium stores and refreshes the token so audio tools use your existing workspace credits.",
    steps: [
      "Click Sign in and connect on the ElevenLabs preset in Vanadium.",
      "Select your workspace in the browser and approve OAuth access.",
      "Return to Vanadium; tools are discovered and validated automatically.",
    ],
  },
  obsidian: {
    title: "Obsidian",
    transport: "Local stdio / HTTP · Knowledge base",
    endpoint: "Local vault MCP command or HTTP server",
    desc: "Give Vanadium read/search access to your game design documents, lore notes, and balance spreadsheets stored inside an Obsidian vault.",
    steps: [
      "Enable an Obsidian MCP server or point at your local executable.",
      "Select the Obsidian preset under Settings → Connections.",
      "Verify the tools handshake before saving the connection.",
    ],
  },
  custom: {
    title: "Custom MCP Server",
    transport: "Streamable HTTP, SSE, or local executable",
    endpoint: "Any compliant MCP URL or stdio command",
    desc: "Connect internal studio asset pipelines, local Blender scripts, or third-party MCP servers with configurable headers, environment variables, and payload limits.",
    steps: [
      "Choose Custom MCP in Settings → Connections.",
      "Enter a streamable HTTP/SSE URL or a local executable path with arguments.",
      "Vanadium runs a tools/list handshake and reports any schema or connection errors before saving.",
    ],
  },
};

document.querySelectorAll("[data-mcp]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = MCP_PRESETS[btn.dataset.mcp];
    if (!preset) return;

    document.querySelectorAll("[data-mcp]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });

    const panel = document.getElementById("mcp-panel");
    const titleEl = document.getElementById("mcp-title");
    const transportEl = document.getElementById("mcp-transport");
    const endpointEl = document.getElementById("mcp-endpoint");
    const descEl = document.getElementById("mcp-desc");
    const stepsEl = document.getElementById("mcp-steps");

    if (panel) {
      panel.classList.remove("pane-swap");
      void panel.offsetWidth;
      panel.classList.add("pane-swap");
    }
    if (titleEl) titleEl.textContent = preset.title;
    if (transportEl) transportEl.textContent = preset.transport;
    if (endpointEl) endpointEl.textContent = preset.endpoint;
    if (descEl) descEl.textContent = preset.desc;
    if (stepsEl) {
      stepsEl.replaceChildren();
      preset.steps.forEach((stepText) => {
        const li = document.createElement("li");
        li.textContent = stepText;
        stepsEl.appendChild(li);
      });
    }
  });
});

// Interactive Approval Modes
const APPROVAL_MODES = {
  automatic: {
    title: "Automatic approval",
    desc: "Runs script edits, instance additions, and playtests without pausing. Destructive deletions and Open Cloud asset uploads still ask for confirmation.",
  },
  smart: {
    title: "Smart approval (recommended default)",
    desc: "Runs script edits, instance additions, and playtest start/stop without interrupting you, while prompting before destructive deletions or external Open Cloud uploads.",
  },
  ask: {
    title: "Ask before every operation",
    desc: "Prompts you to inspect and approve every proposed script patch, instance edit, or playtest command before it touches your place.",
  },
  full: {
    title: "Full access (per conversation)",
    desc: "Scoped strictly to the active chat. Executes all Studio, Blender, and MCP operations without desktop approval prompts.",
  },
};

document.querySelectorAll("[data-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = APPROVAL_MODES[btn.dataset.mode];
    if (!mode) return;

    document.querySelectorAll("[data-mode]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b === btn));
    });

    const detailBox = document.getElementById("mode-detail");
    const titleEl = document.getElementById("mode-title");
    const descEl = document.getElementById("mode-desc");

    if (detailBox) {
      detailBox.classList.remove("pane-swap");
      void detailBox.offsetWidth;
      detailBox.classList.add("pane-swap");
    }
    if (titleEl) titleEl.textContent = mode.title;
    if (descEl) descEl.textContent = mode.desc;
  });
});

// Copy SHA-256 verification command
const copyBtn = document.getElementById("copy-hash-btn");
const hashCmd = document.getElementById("hash-command");

copyBtn?.addEventListener("click", async () => {
  if (!hashCmd) return;
  try {
    await navigator.clipboard.writeText(hashCmd.textContent || "");
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied";
    setTimeout(() => {
      copyBtn.textContent = original;
    }, 1800);
  } catch {
    copyBtn.textContent = "Copy unavailable";
  }
});

// Progressive enhancement: hydrate latest release info from GitHub Releases API
async function hydrateLatestReleases() {
  try {
    const res = await fetch(
      "https://api.github.com/repos/farhajmaaz-eng/VanDev-Releases/releases?per_page=5",
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!res.ok) return;
    const releases = await res.json();
    if (!Array.isArray(releases) || releases.length === 0) return;

    const latest = releases[0];
    const tagEl = document.getElementById("hero-release-tag");
    const cardTitle = document.getElementById("release-card-title");
    const cardDate = document.getElementById("release-card-date");
    const installerSize = document.getElementById("hero-installer-size");

    if (tagEl && latest.tag_name) {
      tagEl.textContent = `${latest.tag_name} signed release`;
    }
    if (cardTitle && latest.name) {
      cardTitle.textContent = `Latest release: ${latest.name}`;
    }
    if (cardDate && latest.published_at) {
      const formatted = new Date(latest.published_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      cardDate.textContent = formatted;
    }

    const setupAsset = (latest.assets || []).find((a) => a.name === "Vanadium-Setup.exe");
    if (installerSize && setupAsset?.size) {
      const mb = (setupAsset.size / (1024 * 1024)).toFixed(1);
      installerSize.textContent = `${mb} MB · Signed`;
    }

    const changelogEl = document.getElementById("changelog-list");
    if (changelogEl) {
      changelogEl.replaceChildren();
      releases.slice(0, 5).forEach((rel) => {
        const li = document.createElement("li");
        li.className = "changelog-item";

        const meta = document.createElement("div");
        meta.className = "changelog-meta";
        const tag = document.createElement("span");
        tag.className = "changelog-tag";
        tag.textContent = rel.tag_name || "";
        const dateSpan = document.createElement("span");
        dateSpan.textContent = rel.published_at
          ? new Date(rel.published_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "";
        meta.append(tag, dateSpan);

        const bodyText = (rel.body || "").replace(/\s+/g, " ").trim();
        const commitMatch = bodyText.match(/Built from (?:source commit )?([0-9a-f]{7,40})/i);
        if (commitMatch) {
          const dot = document.createElement("span");
          dot.textContent = "·";
          const sha = document.createElement("span");
          sha.textContent = commitMatch[1].slice(0, 7);
          meta.append(dot, sha);
        }

        const p = document.createElement("p");
        p.textContent = bodyText.replace(/Built from (?:source commit )?[0-9a-f]{7,40}\.?/i, "").trim();

        li.append(meta, p);
        changelogEl.appendChild(li);
      });
    }
  } catch {
    // Keep pre-rendered release data on network or rate-limit errors.
  }
}

hydrateLatestReleases();
