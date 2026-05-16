// ============================================================
// Memoir Starter Map — Intake form submission
// ------------------------------------------------------------
// Paste your Google Apps Script Web App URL below.
// See apps-script.gs for setup instructions.
// ============================================================

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzPvcwK8R9Kp4BU_ZX6R4ILaH6meex7BWwGrc0iulkpsVjsKl6c0gZ2hJjDEEfsbSdafw/exec";

const QUESTION_LABELS = {
  q1: "1. What do you want this starter map to focus on?",
  q2: "2. Is this about you, a family member, an ancestor or a specific event?",
  q3: "3. What raw material do you already have?",
  q4: "4. Paste or upload any notes, memories, records, photo captions, voice transcripts or rough material.",
  q5: "5. Who are the key people involved?",
  q6: "6. What places are connected to this story?",
  q7: "7. What time period does this cover?",
  q8: "8. What do you already know?",
  q9: "9. What feels unclear, missing or hard to organize?",
  q10: "10. What would make this useful to you?",
  q11: "11. Do you want the final map to lean more toward writing, interviewing, ChatGPT use or family sharing?",
  q12: "12. Is there anything sensitive I should avoid, handle carefully or leave out?",
  q13: "13. Preferred email for delivery.",
};

const form = document.getElementById("intake-form");
const statusEl = document.getElementById("status");
const submitBtn = form.querySelector(".submit");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.className = "status";
  statusEl.textContent = "";

  const name = form.name.value.trim();
  const email = form.q13.value.trim();

  if (!name) {
    return showError("Please add your name so I can label your file.");
  }
  if (!email) {
    return showError("A delivery email is required (question 13).");
  }

  const q11Selected = Array.from(
    form.querySelectorAll('input[name="q11"]:checked')
  ).map((el) => el.value);
  const q11Other = form.q11_other.value.trim();
  const q11Combined = [...q11Selected, q11Other].filter(Boolean).join(", ");

  const payload = {
    name,
    submittedAt: new Date().toISOString(),
    answers: {
      q1: form.q1.value.trim(),
      q2: form.q2.value.trim(),
      q3: form.q3.value.trim(),
      q4: form.q4.value.trim(),
      q5: form.q5.value.trim(),
      q6: form.q6.value.trim(),
      q7: form.q7.value.trim(),
      q8: form.q8.value.trim(),
      q9: form.q9.value.trim(),
      q10: form.q10.value.trim(),
      q11: q11Combined,
      q12: form.q12.value.trim(),
      q13: email,
    },
    labels: QUESTION_LABELS,
  };

  submitBtn.disabled = true;
  statusEl.textContent = "Sending…";

  try {
    if (
      !APPS_SCRIPT_URL ||
      APPS_SCRIPT_URL === "PASTE_YOUR_WEB_APP_URL_HERE"
    ) {
      throw new Error(
        "The form isn't connected yet. Add your Apps Script URL in script.js."
      );
    }

    // Apps Script Web Apps don't reliably support CORS preflight,
    // so we send as text/plain (a "simple" request) with a JSON body.
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }

    const data = await res.json().catch(() => ({}));
    if (data && data.ok === false) {
      throw new Error(data.error || "Something went wrong on the server.");
    }

    showThanks(name);
  } catch (err) {
    submitBtn.disabled = false;
    showError(err.message || "Couldn't send. Please try again.");
  }
});

function showError(msg) {
  statusEl.className = "status error";
  statusEl.textContent = msg;
}

function showThanks(name) {
  const page = document.querySelector(".page");
  while (page.firstChild) page.removeChild(page.firstChild);

  const section = document.createElement("section");
  section.className = "thanks";

  const heading = document.createElement("h2");
  heading.textContent = `Thank you, ${name}.`;

  const body = document.createElement("p");
  body.textContent =
    "Your intake is in. You'll hear back within a few days with your Memoir Starter Map at the email you provided.";

  section.appendChild(heading);
  section.appendChild(body);
  page.appendChild(section);

  window.scrollTo({ top: 0, behavior: "smooth" });
}
