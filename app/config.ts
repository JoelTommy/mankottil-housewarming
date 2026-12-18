// ─────────────────────────────────────────────────────────────
// Everything you need to edit lives here.
// ─────────────────────────────────────────────────────────────

export const event = {
  house: "Mankottil House",
  houseMl: "മാങ്കോട്ടിൽ വീട്",
  place: "Mutholapuram, Elanji",
  district: "Ernakulam, Kerala",
  hosts: "Tomy Joseph & family",
  hostsMl: "ടോമി ജോസഫും കുടുംബവും",
  inviteMl: ["ടോമി ജോസഫും കുടുംബവും", "സ്നേഹത്തോടെ ക്ഷണിക്കുന്നു"],
  inviteEn: ["Tomy Joseph & family invite you", "to bless our new home."],

  // 26 December 2026, 5 PM IST
  date: "2026-12-26T17:00:00+05:30",
  timeLabelEn: "5 PM onwards",
  timeLabelMl: "വൈകുന്നേരം 5 മണി മുതൽ",

  mapsUrl: "https://maps.app.goo.gl/YbeyLRt2bG3s9MT46",

  // Hero title cycles through these as you pause on the hero.
  cycles: [
    { ml: "വീട് വെഞ്ചരിപ്പ്", en: "Veedu Venchirippu · House Blessing" },
    { ml: "ഗൃഹപ്രവേശം", en: "Griha Pravesham · Housewarming" },
    { ml: "പാലുകാച്ചൽ", en: "Paalu Kaachal · The first milk-boil" },
  ],
};

export type Event = typeof event;
