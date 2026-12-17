const views = [...document.querySelectorAll(".view")];
const navLinks = [...document.querySelectorAll("[data-nav]")];
const issueSelect = document.querySelector("#issue-select");
const simTypeInputs = [...document.querySelectorAll('input[name="sim-type"]')];
const platformButtons = [...document.querySelectorAll("[data-platform]")];
const installButton = document.querySelector("#install-app");
const installDialog = document.querySelector("#install-dialog");
let installPrompt;

const state = {
  view: "home",
  issue: "no-service",
  simType: "physical",
  platform: "iphone",
  steps: [],
  stepIndex: 0,
  completed: new Set()
};

const issueNames = {
  "no-service": "No service or signal",
  "not-detected": "SIM not detected",
  locked: "SIM PIN or PUK locked"
};

function showView(name) {
  state.view = name;
  views.forEach((view) => {
    const active = view.id === `${name}-view`;
    view.classList.toggle("active", active);
    view.hidden = !active;
  });
  document.querySelectorAll(".nav-link").forEach((link) => {
    const active = link.dataset.nav === name || (name === "steps" && link.dataset.nav === "guide");
    link.classList.toggle("active", active);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function selectIssue(issue) {
  state.issue = issue;
  issueSelect.value = issue;
  showView("guide");
}

function makeSteps() {
  if (state.issue === "locked") {
    return [{
      tag: "IMPORTANT — STOP HERE",
      title: "Don’t enter another code.",
      description: "A SIM PIN or PUK prompt is managed by your mobile carrier. Guessing can permanently block the SIM.",
      instructions: [
        "Do not guess or search online for a PIN or PUK code.",
        "Contact your carrier using the official number or support app on your bill or their website.",
        "Ask them to confirm the correct next step for your line."
      ],
      warning: "SIMkind cannot unlock a SIM or generate a PUK. Your carrier is the safe way to resolve this."
    }];
  }

  const isEsim = state.simType === "esim";
  const phone = state.platform === "iphone" ? "iPhone" : "Android phone";
  if (isEsim) {
    return [
      {
        tag: "QUICK REFRESH",
        title: "Refresh your network connection.",
        description: `A short airplane-mode refresh can help your ${phone} reconnect without changing your eSIM.`,
        instructions: [
          "Turn on Airplane Mode in Control Center or Quick Settings.",
          "Wait about 30 seconds, then turn Airplane Mode off.",
          "Give your phone a minute to reconnect."
        ]
      },
      {
        tag: "RESTART",
        title: "Restart your phone.",
        description: "A restart safely refreshes the phone’s connection to your mobile network.",
        instructions: [
          "Use your phone’s normal power menu to turn it off.",
          "Wait 30 seconds, then turn it back on.",
          "Wait a minute for the network name or signal bars to appear."
        ]
      },
      {
        tag: "CHECK YOUR LINE",
        title: "Make sure your eSIM line is enabled.",
        description: "Check the mobile or cellular settings on your phone. Menu names vary by software version.",
        instructions: state.platform === "iphone"
          ? ["Open Settings → Cellular (or Mobile Service).", "Tap your mobile plan and check that “Turn On This Line” is enabled.", "Do not remove or delete the eSIM profile."]
          : ["Open Settings → Network & Internet (or Connections) → SIMs / SIM manager.", "Check that your mobile plan is enabled.", "Do not remove or delete the eSIM profile."]
      }
    ];
  }
  return [
    {
      tag: "QUICK REFRESH",
      title: "Refresh your network connection.",
      description: `Try a simple network refresh on your ${phone} first.`,
      instructions: [
        "Turn on Airplane Mode in Control Center or Quick Settings.",
        "Wait about 30 seconds, then turn Airplane Mode off.",
        "Give your phone a minute to reconnect."
      ]
    },
    {
      tag: "RESEAT YOUR SIM",
      title: state.issue === "not-detected" ? "Check that the SIM is seated correctly." : "Carefully reseat your SIM card.",
      description: "Only do this if your phone has an accessible SIM tray. Don’t force the tray or card.",
      instructions: [
        "Turn your phone completely off before opening the SIM tray.",
        "Use the tray tool and check that the card sits flat in the tray, aligned with its cut corner.",
        "Gently slide the tray back in, then turn your phone on."
      ],
      warning: "If the card or tray looks damaged, stop and ask your carrier or device support for help. Never use liquids or sharp objects to clean contacts."
    },
    {
      tag: "CHECK YOUR CONNECTION",
      title: "Give your phone a moment to reconnect.",
      description: "After startup, your phone may need a minute to register with the mobile network.",
      instructions: [
        "Check whether your carrier name or signal bars appear.",
        "Try a call or mobile data if it’s safe and convenient.",
        "If there’s still no connection, choose “Still having trouble” on the next screen."
      ]
    }
  ];
}

function renderStep() {
  const step = state.steps[state.stepIndex];
  if (!step) return;
  const total = state.steps.length;
  const completedCount = state.completed.size;
  const progress = Math.round((completedCount / total) * 100);
  document.querySelector("#steps-intro").textContent = `For ${issueNames[state.issue].toLowerCase()} on a ${state.simType === "esim" ? "eSIM" : "physical SIM"}.`;
  document.querySelector("#progress-count").textContent = `Step ${state.stepIndex + 1} of ${total}`;
  document.querySelector("#progress-percent").textContent = `${progress}% complete`;
  document.querySelector("#progress-fill").style.width = `${progress}%`;
  document.querySelector("#step-card").innerHTML = `
    <span class="step-tag">${step.tag}</span>
    <h2>${step.title}</h2>
    <p>${step.description}</p>
    <ol class="step-instructions">${step.instructions.map((instruction) => `<li>${instruction}</li>`).join("")}</ol>
    ${step.warning ? `<p class="step-warning">${step.warning}</p>` : ""}
  `;
  document.querySelector("#previous-step").disabled = state.stepIndex === 0;
  document.querySelector("#next-step").innerHTML = state.stepIndex === total - 1
    ? 'Finish checklist <span>→</span>'
    : 'I’ve done this <span>→</span>';
}

function finishGuide() {
  const locked = state.issue === "locked";
  document.querySelector("#result-content").innerHTML = locked ? `
    <div class="result-icon warning">!</div>
    <div class="eyebrow">YOUR NEXT STEP</div>
    <h1 id="result-title">Your carrier can help.</h1>
    <p>Because your SIM is requesting a PIN or PUK, don’t enter any more codes. Contact your mobile carrier through their official app, website, or the number on your bill.</p>
    <div class="result-next"><strong>Keep your codes private.</strong> SIMkind will never ask for your PIN, PUK, phone number, or account password.</div>
    <div class="result-buttons"><button class="button button-primary" type="button" data-nav="help">Review safety tips</button><button class="button button-secondary" type="button" data-nav="home">Back to overview</button></div>
  ` : `
    <div class="result-icon">✓</div>
    <div class="eyebrow">CHECKLIST COMPLETE</div>
    <h1 id="result-title">How’s your connection?</h1>
    <p>You’ve tried the safe steps for your ${state.simType === "esim" ? "eSIM" : "physical SIM"}. Let’s choose what to do next.</p>
    <div class="result-buttons"><button class="button button-primary" id="resolved-button" type="button">It’s working again <span>✓</span></button><button class="button button-secondary" id="trouble-button" type="button">Still having trouble</button></div>
  `;
  showView("result");
  document.querySelector("#resolved-button")?.addEventListener("click", showResolved);
  document.querySelector("#trouble-button")?.addEventListener("click", showEscalation);
}

function showResolved() {
  document.querySelector("#result-content").innerHTML = `
    <div class="result-icon">✓</div>
    <div class="eyebrow">CONNECTION RESTORED</div>
    <h1 id="result-title">Glad you’re back online.</h1>
    <p>Your SIM is working again. You can close this page — your answers weren’t saved or sent anywhere.</p>
    <div class="result-buttons"><button class="button button-primary" type="button" data-nav="home">Done</button></div>
  `;
  document.querySelector('#result-content [data-nav="home"]').addEventListener("click", () => showView("home"));
}

function showEscalation() {
  document.querySelector("#result-content").innerHTML = `
    <div class="result-icon warning">i</div>
    <div class="eyebrow">TIME TO CONTACT YOUR CARRIER</div>
    <h1 id="result-title">They can check your line.</h1>
    <p>Your carrier can check activation, outages, account status, and SIM replacement options. Only use the official contact details on your bill, carrier app, or carrier website.</p>
    <div class="result-next"><strong>For your safety:</strong> Never share a one-time passcode or account password with someone who contacts you unexpectedly. Don’t delete an eSIM profile unless your carrier instructs you through an official support channel.</div>
    <div class="result-buttons"><button class="button button-primary" type="button" data-nav="home">Back to overview</button><button class="button button-secondary" type="button" data-nav="help">Safety tips</button></div>
  `;
  document.querySelectorAll('#result-content [data-nav]').forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.nav));
  });
}

navLinks.forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  showView(link.dataset.nav);
}));

function isInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function updateInstallVisibility() {
  installButton.hidden = isInstalled();
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
});

installButton.addEventListener("click", async () => {
  if (installPrompt) {
    installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") installButton.hidden = true;
    installPrompt = null;
    return;
  }

  const instructions = document.querySelector("#install-instructions");
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
    instructions.textContent = "In Safari, tap Share, then choose “Add to Home Screen”. SIMkind will open from your home screen and work offline after your first visit.";
  } else {
    instructions.textContent = "Open your browser menu and choose “Install app” or “Add to Home screen”. SIMkind will work offline after your first visit.";
  }
  installDialog.showModal();
});

["close-install-dialog", "done-install-dialog"].forEach((id) => {
  document.querySelector(`#${id}`).addEventListener("click", () => installDialog.close());
});

updateInstallVisibility();
window.matchMedia("(display-mode: standalone)").addEventListener?.("change", updateInstallVisibility);

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("SIMkind could not enable offline support:", error);
    });
  });
}

document.querySelectorAll("[data-issue]").forEach((button) => {
  button.addEventListener("click", () => selectIssue(button.dataset.issue));
});
issueSelect.addEventListener("change", () => { state.issue = issueSelect.value; });
simTypeInputs.forEach((input) => input.addEventListener("change", () => { state.simType = input.value; }));
platformButtons.forEach((button) => button.addEventListener("click", () => {
  state.platform = button.dataset.platform;
  platformButtons.forEach((option) => {
    const selected = option === button;
    option.classList.toggle("selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
}));

document.querySelector("#begin-guide").addEventListener("click", () => {
  state.steps = makeSteps();
  state.stepIndex = 0;
  state.completed = new Set();
  renderStep();
  showView("steps");
});
document.querySelector("#edit-setup").addEventListener("click", () => showView("guide"));
document.querySelector("#previous-step").addEventListener("click", () => {
  if (state.stepIndex > 0) state.stepIndex -= 1;
  renderStep();
});
function advanceStep() {
  state.completed.add(state.stepIndex);
  if (state.stepIndex < state.steps.length - 1) {
    state.stepIndex += 1;
    renderStep();
  } else {
    finishGuide();
  }
}
document.querySelector("#next-step").addEventListener("click", advanceStep);
document.querySelector("#skip-step").addEventListener("click", advanceStep);
