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
        size: captcha.clientWidth < 304 ? "compact" : "normal",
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
      button.textContent = "Send enquiry";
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

const estimator = document.querySelector(".estimator");
if (estimator) {
  const fields = [...estimator.querySelectorAll("input")];
  const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const messages = {
    spend: "Enter $0 or more, to the nearest cent.",
    leads: "Enter a whole number of leads, zero or more.",
    rate: "Enter a percentage from 0 to 100.",
    "job-value": "Enter $0 or more, to the nearest cent.",
  };

  function display(id, value) {
    document.getElementById(id).textContent = Number.isFinite(value)
      ? (id === "roas" ? value.toFixed(2) + "×" : dollars.format(value))
      : "—";
  }

  function calculate() {
    const [spend, leads, rate, value] = fields.map((field) => {
      const valid = field.validity.valid;
      field.setAttribute("aria-invalid", String(!valid));
      document.getElementById(field.id + "-error").textContent =
        valid ? "" : messages[field.id];
      return valid ? field.valueAsNumber : NaN;
    });
    const customers = leads * (rate / 100);
    const revenue = customers * value;
    display("revenue", revenue);
    display("cpl", spend / leads);
    display("cac", spend / customers);
    display("roas", revenue / spend);
    display("remaining", revenue - spend);
  }

  estimator.addEventListener("input", calculate);
  estimator.querySelector("a").addEventListener("click", () => {
    if (serviceField && !serviceField.value) serviceField.value = "Paid Search & Social Ads";
  });
  calculate();
}
