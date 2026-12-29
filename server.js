const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3103;
const DATA_DIR = path.join(__dirname, "data");
const SEED = path.join(DATA_DIR, "seed.json");
const STORE = path.join(DATA_DIR, "store.json");

function load() {
  if (!fs.existsSync(STORE)) fs.copyFileSync(SEED, STORE);
  return JSON.parse(fs.readFileSync(STORE, "utf8"));
}

function save(data) {
  fs.writeFileSync(STORE, JSON.stringify(data, null, 2));
}

function withMeta(shift) {
  const taken = shift.signups.length;
  return {
    ...shift,
    taken,
    remaining: Math.max(0, shift.slots - taken),
    full: taken >= shift.slots,
  };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "volunteer-shift-board", practice: true });
});

app.get("/api/shifts", (req, res) => {
  const day = String(req.query.day || "").trim();
  const role = String(req.query.role || "").trim();
  const data = load();
  let shifts = data.shifts.map(withMeta);
  if (day) shifts = shifts.filter((shift) => shift.day === day);
  if (role) shifts = shifts.filter((shift) => shift.role === role);
  res.json({
    shifts,
    days: [...new Set(data.shifts.map((shift) => shift.day))],
    roles: [...new Set(data.shifts.map((shift) => shift.role))].sort(),
    total: data.shifts.length,
  });
});

app.post("/api/shifts/:id/signup", (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ error: "Enter a volunteer name." });
  const data = load();
  const shift = data.shifts.find((item) => item.id === req.params.id);
  if (!shift) return res.status(404).json({ error: "Shift not found." });
  if (shift.signups.some((person) => person.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ error: "That name is already on this shift." });
  }
  if (shift.signups.length >= shift.slots) {
    return res.status(409).json({ error: "This shift is full." });
  }
  shift.signups.push(name);
  save(data);
  res.json(withMeta(shift));
});

app.post("/api/shifts/:id/cancel", (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ error: "Enter the volunteer name to cancel." });
  const data = load();
  const shift = data.shifts.find((item) => item.id === req.params.id);
  if (!shift) return res.status(404).json({ error: "Shift not found." });
  const before = shift.signups.length;
  shift.signups = shift.signups.filter((person) => person.toLowerCase() !== name.toLowerCase());
  if (shift.signups.length === before) {
    return res.status(404).json({ error: "That name is not on this shift." });
  }
  save(data);
  res.json(withMeta(shift));
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED, STORE);
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Volunteer Shift Board running at http://localhost:${PORT}`);
});
