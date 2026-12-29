# Volunteer Shift Board

**PRACTICE BUILD, NOT A SUBMISSION.**

Hack Devengers 3.0 does not allow substantially pre-built projects. This zip is a local practice prototype only. Do not submit it to Hack Devengers 3.0 or Unstop.

The board lists community volunteer shifts, remaining slots, and signups. A volunteer can filter by day or role, claim a slot, or cancel a signup. No paid API key is required.

## Layout

After you unzip `03-hack-devengers-volunteer-shift-board.zip`, the project root folder is `volunteer-shift-board/`:

```
volunteer-shift-board/
  README.md
  package.json
  server.js
  data/seed.json
  public/
```

## Run locally

Requires Node.js 18 or newer.

```
cd volunteer-shift-board
npm install
npm start
```

There is no separate build step. Open:

- URL: http://localhost:3103
- Port: 3103

The server prints `Volunteer Shift Board running at http://localhost:3103`.

## Demo workflow

1. The board loads five seeded shifts for a weekend community drive.
2. Filter by role `Packing` or day `Saturday`.
3. Sign up as `Demo Volunteer` for an open shift.
4. Confirm the remaining slot count drops, then cancel that signup.
5. Use **Reset demo data** to restore `data/seed.json`.

Runtime edits are written to `data/store.json` on first start.

## Stop

Press Ctrl+C in the terminal that is running `npm start`.
