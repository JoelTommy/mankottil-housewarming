// ─────────────────────────────────────────────────────────────
// Everything you need to edit lives here.
// ─────────────────────────────────────────────────────────────

export const event = {
  house: "Mankottil House",
  place: "Mutholapuram, Elanji",
  district: "Ernakulam, Kerala",
  hosts: "Tomy Joseph & family",
  inviteEn: ["Tomy Joseph & family invite you", "to bless our new home."],

  // The one Malayalam line on the page, shown under the invitation.
  descriptionMl:
    "ടോമി ജോസഫും കുടുംബവും സ്നേഹത്തോടെ ക്ഷണിക്കുന്നു — പുതിയ വീട്ടിലേക്ക് സ്വാഗതം. ഡിസംബർ 26, ശനിയാഴ്ച, വൈകുന്നേരം 5 മുതൽ മാങ്കോട്ടിൽ വീട്ടിൽ.",

  // 26 December 2026, 5 PM IST
  date: "2026-12-26T17:00:00+05:30",
  timeLabelEn: "Evening from 5:00 PM",
  dinnerEn: "Hearty dinner from 5:30 PM",

  mapsUrl: "https://maps.app.goo.gl/YbeyLRt2bG3s9MT46",
};

export type Event = typeof event;
