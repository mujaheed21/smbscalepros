const themeButton = document.querySelector(".theme-toggle");
const root = document.documentElement;
function syncTheme() {
  const dark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.title = dark ? "Switch to light mode" : "Switch to dark mode";
  const color = document.querySelector('meta[name="theme-color"]');
  if (color) color.content = dark ? "#080e19" : "#f1f5f9";
}
syncTheme();
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  syncTheme();
  try { localStorage.setItem("smb-theme", root.dataset.theme); } catch {}
});

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  navigation.classList.toggle("open", !open);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuButton?.getAttribute("aria-expanded") === "true"
  ) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

const forms = document.querySelectorAll(".brief-form");
const widgets = new WeakMap();

if (forms.length) {
  window.renderEnquiryCaptcha = () => {
    for (const form of forms) {
      const captcha = form.querySelector("[data-sitekey]");
      captcha.hidden = false;
      const id = window.grecaptcha.render(captcha, {
        sitekey: captcha.dataset.sitekey,
        size: (captcha.clientWidth || form.clientWidth - 72) < 304 ? "compact" : "normal",
      });
      widgets.set(form, id);
    }
  };
  const api = document.createElement("script");
  api.src = "https://www.google.com/recaptcha/api.js?onload=renderEnquiryCaptcha&render=explicit";
  api.onerror = () => {
    for (const form of forms) {
      form.querySelector(".form-status").textContent =
        "CAPTCHA couldn’t load. Please refresh or email info@outreach.smbscalepros.com.";
    }
  };
  document.head.append(api);
}

for (const briefForm of forms) {
  const formStatus = briefForm.querySelector(".form-status");
  briefForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const widget = widgets.get(briefForm);
    const button = briefForm.querySelector('button[type="submit"]');
    if (button.disabled) return;
    if (widget === undefined) {
      formStatus.textContent = "Waiting for CAPTCHA. If it doesn’t appear, refresh the page.";
      return;
    }
    if (!window.grecaptcha.getResponse(widget)) {
      formStatus.textContent = "Please complete the CAPTCHA before sending.";
      return;
    }
    const label = button.textContent;
    button.disabled = true;
    button.textContent = "Sending…";
    formStatus.textContent = "";
    try {
      const response = await fetch(briefForm.action, {
        method: "POST",
        body: new FormData(briefForm),
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (!response.ok || result.ok === false || result.errors?.length) {
        formStatus.textContent = result.errors?.[0]?.message ||
          "We couldn’t send your enquiry. Check your details and try again.";
        return;
      }
      briefForm.reset();
      formStatus.textContent = "Thank you! Your enquiry was received. We’ll reply by email.";
    } catch {
      formStatus.textContent = "We couldn’t confirm delivery. Your details are still here. Please check your connection and try again.";
    } finally {
      button.disabled = false;
      window.grecaptcha.reset(widget);
      button.textContent = label;
    }
  });
}

// Only accept service links that match a listed option.
const serviceField = document.querySelector('#brief-form select[name="service"]');
if (serviceField) {
  const requested = new URLSearchParams(location.search).get("service");
  for (const option of serviceField.options) {
    if (option.dataset.service === requested) {
      serviceField.value = option.value;
      break;
    }
  }
}

const detailedForm = document.querySelector("#brief-form");
if (detailedForm) {
  if (new URLSearchParams(location.search).get("stage") === "agency") {
    detailedForm.elements.stage.value = "Looking for agency support";
  }
  const next = detailedForm.querySelector(".next-step");
  const back = detailedForm.querySelector(".prev-step");
  const first = [...detailedForm.querySelectorAll("label:has(~ .next-step)")];
  const second = [...detailedForm.querySelectorAll(".prev-step ~ label, .prev-step ~ button, .brief-note")];
  function showDetails(open) {
    first.forEach(el => el.hidden = open);
    second.forEach(el => el.hidden = !open);
    next.hidden = open;
    back.hidden = !open;
    detailedForm.classList.toggle("contact-first", !open);
  }
  next.onclick = () => {
    const invalid = first.find(el => !el.control.validity.valid);
    if (invalid) return invalid.control.reportValidity();
    showDetails(true);
    second[0].control.focus();
  };
  back.onclick = () => {
    showDetails(false);
    first[0].control.focus();
  };
  detailedForm.addEventListener("keydown", event => {
    if (!next.hidden && event.key === "Enter" && event.target.matches("input")) {
      event.preventDefault();
      next.click();
    }
  });
  detailedForm.addEventListener("reset", () => showDetails(false));
  showDetails(false);
}

const estimator = document.querySelector(".estimator");
if (estimator) {
  const fields = [...estimator.querySelectorAll("input")];
  const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const messages = {
    spend: "Enter $0 or more, to the nearest cent.",
    leads: "Enter a whole number of leads, zero or more.",
    target: "Enter a percentage from 0 to 100.",
    rate: "Enter a percentage from 0 to 100.",
    "job-value": "Enter $0 or more, to the nearest cent.",
  };

  function display(id, value) {
    document.getElementById(id).textContent = Number.isFinite(value)
      ? (id.endsWith("customers") ? +value.toFixed(2) : id.endsWith("roas") ? value.toFixed(2) + "×" : dollars.format(value))
      : "—";
  }

  function calculate() {
    const [spend, leads, rate, target, value] = fields.map((field) => {
      const valid = field.validity.valid;
      field.setAttribute("aria-invalid", String(!valid));
      document.getElementById(field.id + "-error").textContent =
        valid ? "" : messages[field.id];
      return valid ? field.valueAsNumber : NaN;
    });
    for (const [prefix, percent] of [["", rate], ["new-", target]]) {
      const customers = leads * percent / 100;
      const revenue = customers * value;
      display(prefix + "customers", customers);
      display(prefix + "revenue", revenue);
      display(prefix + "cpl", spend / leads);
      display(prefix + "cac", spend / customers);
      display(prefix + "roas", revenue / spend);
      display(prefix + "remaining", revenue - spend);
    }
    const change = leads * (target - rate) * value / 100;
    document.getElementById("difference").textContent = Number.isFinite(change)
      ? change === 0 ? "No change in monthly revenue"
        : dollars.format(Math.abs(change)) + (change > 0 ? " more" : " less") + " in monthly revenue"
      : "Enter valid figures to compare revenue.";
  }

  estimator.addEventListener("input", calculate);
  calculate();
}
