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

const briefForm = document.querySelector("#brief-form");
const formStatus = document.querySelector("#form-status");

briefForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = briefForm.querySelector('button[type="submit"]');
  if (button.disabled) return;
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
    button.textContent = "Send enquiry";
  }
});
