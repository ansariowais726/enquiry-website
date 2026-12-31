// Apne Supabase project ka function URL yahan daalo (ye secret nahi hai)
const FUNCTION_URL = "https://rwumewznxzuoirqgydqr.supabase.co/functions/v1/submit-lead";

const form = document.getElementById("form");
const statusEl = document.getElementById("status");

const rules = {
  name:    v => v.length >= 2 || "Enter your name",
  phone:   v => /^[6-9]\d{9}$/.test(v) || "Enter a valid 10-digit mobile number",
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email",
  service: v => v !== "" || "Choose a service",
  message: v => v.length >= 5 || "Write at least 5 characters",
};

form.addEventListener("submit", async e => {
  e.preventDefault();
  statusEl.textContent = "";
  const data = Object.fromEntries(new FormData(form));
  let ok = true;

    // +91, 91, 0, space aur dash hata kar 10 digit banao
  data.phone = data.phone
    .replace(/[\s()\-\u200E\u200F\u202A-\u202C\u2066-\u2069]/g, "")
    .replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, "");

  for (const [field, check] of Object.entries(rules)) {
    data[field] = data[field].trim();
    const result = check(data[field]);
    form.elements[field].nextElementSibling.textContent = result === true ? "" : result;
    if (result !== true) ok = false;
  }
  if (!ok) return;

  const button = form.querySelector("button");
  button.disabled = true;
  statusEl.textContent = "Sending...";
  try {
    const res = await fetch(FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error();
    form.reset();
    statusEl.textContent = "Thank you! We have received your enquiry.";
  } catch {
    statusEl.textContent = "Could not send. Please check your internet and try again.";
  }
  button.disabled = false;
});
