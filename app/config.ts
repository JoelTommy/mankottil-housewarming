// ─────────────────────────────────────────────────────────────
// Everything you need to edit lives here.
// ─────────────────────────────────────────────────────────────

export const event = {
  house: "Mankottil House",
  place: "Mutholapuram, Elanji",
  district: "Ernakulam, Kerala",
  hosts: "Tomy Joseph & family",
  inviteEn: ["Tomy Joseph & family invite you", "to bless our new home."],

  // 26 December 2026, 5 PM IST
  date: "2026-12-26T17:00:00+05:30",
  timeLabelEn: "Evening opens 5:00 PM",
  dinnerEn: "Dinner served from 5:30 PM",
  schedule: [
    { label: "Evening opens", value: "5:00 PM" },
    { label: "Dinner served from", value: "5:30 PM" },
    { label: "Pin saved for", value: "Mutholapuram" },
  ],
  dinnerNote: "A hearty dinner, with plenty to go around.",

  mapsUrl: "https://maps.app.goo.gl/fMa7QKShKdqVxhZy7?g_st=ic",
};

export type Event = typeof event;
