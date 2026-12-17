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
  const data = new FormData(briefForm);
  const brief = [
    "smbscalepros.com — GROWTH PROJECT BRIEF",
    `Name: ${data.get("name")}`,
    `Business: ${data.get("business")}`,
    `Website: ${data.get("website") || "Not provided"}`,
    `Primary market: ${data.get("market")}`,
    `Service: ${data.get("service")}`,
    `Project stage: ${data.get("stage")}`,
    `90-day growth blocker: ${data.get("challenge")}`,
  ].join("\n");

  let output = document.querySelector("#generated-brief");
  if (!output) {
    output = document.createElement("textarea");
    output.id = "generated-brief";
    output.setAttribute("aria-label", "Generated growth brief");
    output.rows = 7;
    output.readOnly = true;
    formStatus.after(output);
  }
  output.value = brief;
  formStatus.textContent = "Your brief is ready below.";

  try {
    await navigator.clipboard.writeText(brief);
    formStatus.textContent =
      "Brief copied. Paste it into your message to Mujahid, Mustapha, or Huzaifa.";
  } catch {
    formStatus.textContent = "Your brief is ready. Select and copy it below.";
    output.select();
  }
});
