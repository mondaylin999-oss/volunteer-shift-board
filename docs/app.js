const volunteerEl = document.getElementById("volunteer");
const dayEl = document.getElementById("day");
const roleEl = document.getElementById("role");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const msgEl = document.getElementById("msg");
const resetBtn = document.getElementById("resetBtn");

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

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
  if (!data.shifts.length) {
    const empty = document.createElement("p");
    empty.className = "empty-board";
    empty.textContent = "No shifts match those filters. Try another day or role.";
    listEl.appendChild(empty);
    return;
  }
  for (const shift of data.shifts) {
    const card = document.createElement("article");
    card.className = shift.full ? "card is-full" : "card";
    const taken = Number.isFinite(shift.taken) ? shift.taken : shift.signups.length;
    const filled = shift.slots ? Math.round((taken / shift.slots) * 100) : 0;
    const date = dateParts(shift.date);
    const people = shift.signups.length
      ? shift.signups.map((name) => `<span class="chip">${escapeHtml(name)}</span>`).join("")
      : `<span class="chip empty">nobody yet</span>`;
    card.innerHTML = `
      <div class="card-top">
        <div class="date-block" aria-hidden="true">
          <span class="dow">${escapeHtml(shift.day.slice(0, 3).toUpperCase())}</span>
          <span class="dom">${escapeHtml(date.day)}</span>
          <span class="mon">${escapeHtml(date.month)}</span>
        </div>
        <div>
          <p class="role">${escapeHtml(shift.role)}</p>
          <h2>${escapeHtml(shift.title)}</h2>
          <p class="meta">${escapeHtml(shift.day)} ${escapeHtml(shift.date)} · ${escapeHtml(shift.time)} · ${escapeHtml(shift.location)}</p>
        </div>
      </div>
      <div class="slot-row">
        <div class="slot-copy">
          <span class="pill ${shift.full ? "full" : ""}">${shift.remaining} of ${shift.slots} slots open</span>
          <span>${shift.full ? "Shift full" : `${taken} signed up`}</span>
        </div>
        <div class="meter" aria-hidden="true"><span style="width: ${filled}%"></span></div>
      </div>
      <div class="people">
        <p class="people-label">Signed up:</p>
        <div class="chips">${people}</div>
      </div>
      <div class="actions">
        <button type="button" data-signup="${shift.id}" ${shift.full ? "disabled" : ""}>Sign up</button>
        <button type="button" class="danger" data-cancel="${shift.id}">Cancel my signup</button>
      </div>
    `;
    listEl.appendChild(card);
  }
}

function dateParts(iso) {
  const parts = String(iso).split("-");
  const monthIndex = Number(parts[1]) - 1;
  return {
    day: parts[2] || "",
    month: MONTHS[monthIndex] || "",
  };
}

function fillSelect(select, values, allLabel) {
  const current = select.value;
  select.innerHTML = `<option value="">${allLabel}</option>` + values.map((value) => `<option value="${value}">${value}</option>`).join("");
  select.value = current;
}

function setMessage(text, kind) {
  msgEl.textContent = text;
  msgEl.className = kind ? `msg ${kind}` : "msg";
}

listEl.addEventListener("click", async (event) => {
  const signupBtn = event.target.closest("[data-signup]");
  const cancelBtn = event.target.closest("[data-cancel]");
  if (!signupBtn && !cancelBtn) return;
  const name = volunteerEl.value.trim();
  if (!name) {
    setMessage("Enter your name before signing up or cancelling.", "error");
    volunteerEl.focus();
    return;
  }
  const id = signupBtn ? signupBtn.getAttribute("data-signup") : cancelBtn.getAttribute("data-cancel");
  const path = signupBtn ? "signup" : "cancel";
  const res = await fetch(`/api/shifts/${id}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  const slotWord = data.remaining === 1 ? "slot remains" : "slots remain";
  if (res.ok) {
    setMessage(
      signupBtn
        ? `${name} is on the shift. ${data.remaining} ${slotWord}.`
        : `${name} cancelled. ${data.remaining} ${slotWord}.`,
      "ok"
    );
  } else {
    setMessage(data.error, "error");
  }
  await loadShifts();
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  volunteerEl.value = "";
  dayEl.value = "";
  roleEl.value = "";
  setMessage("");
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
