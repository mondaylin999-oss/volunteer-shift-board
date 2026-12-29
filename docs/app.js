const volunteerEl = document.getElementById("volunteer");
const dayEl = document.getElementById("day");
const roleEl = document.getElementById("role");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const msgEl = document.getElementById("msg");
const resetBtn = document.getElementById("resetBtn");

async function loadShifts() {
  const params = new URLSearchParams();
  if (dayEl.value) params.set("day", dayEl.value);
  if (roleEl.value) params.set("role", roleEl.value);
  const res = await fetch("/api/shifts?" + params.toString());
  const data = await res.json();
  fillSelect(dayEl, data.days, "All days");
  fillSelect(roleEl, data.roles, "All roles");
  countEl.textContent = `${data.shifts.length} of ${data.total} shifts`;
  listEl.innerHTML = "";
  for (const shift of data.shifts) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h2>${escapeHtml(shift.title)}</h2>
      <p class="meta">${escapeHtml(shift.day)} ${escapeHtml(shift.date)} · ${escapeHtml(shift.time)} · ${escapeHtml(shift.location)}</p>
      <div class="row">
        <span class="pill">${escapeHtml(shift.role)}</span>
        <span class="pill ${shift.full ? "full" : ""}">${shift.remaining} of ${shift.slots} slots open</span>
      </div>
      <p>Signed up: ${shift.signups.length ? shift.signups.map(escapeHtml).join(", ") : "nobody yet"}</p>
      <div class="row">
        <button type="button" data-signup="${shift.id}" ${shift.full ? "disabled" : ""}>Sign up</button>
        <button type="button" class="danger" data-cancel="${shift.id}">Cancel my signup</button>
      </div>
    `;
    listEl.appendChild(card);
  }
}

function fillSelect(select, values, allLabel) {
  const current = select.value;
  select.innerHTML = `<option value="">${allLabel}</option>` + values.map((value) => `<option value="${value}">${value}</option>`).join("");
  select.value = current;
}

listEl.addEventListener("click", async (event) => {
  const signupId = event.target.getAttribute("data-signup");
  const cancelId = event.target.getAttribute("data-cancel");
  if (!signupId && !cancelId) return;
  const name = volunteerEl.value.trim();
  if (!name) {
    msgEl.textContent = "Enter your name before signing up or cancelling.";
    return;
  }
  const id = signupId || cancelId;
  const path = signupId ? "signup" : "cancel";
  const res = await fetch(`/api/shifts/${id}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  const slotWord = data.remaining === 1 ? "slot remains" : "slots remain";
  msgEl.textContent = res.ok
    ? signupId
      ? `${name} is on the shift. ${data.remaining} ${slotWord}.`
      : `${name} cancelled. ${data.remaining} ${slotWord}.`
    : data.error;
  await loadShifts();
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  volunteerEl.value = "";
  dayEl.value = "";
  roleEl.value = "";
  msgEl.textContent = "";
  await loadShifts();
});

dayEl.addEventListener("change", loadShifts);
roleEl.addEventListener("change", loadShifts);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

loadShifts();
