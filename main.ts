// One-Star Earth: An Alien's Verdict
// make.fun bounty: u-hamsyh-one-star-earth-an-alien-s-verdict-c2801dd1
//
// The program holds candidate one-star alien-tourist reviews as data,
// scores each one against the judge's brief (in the brief's own order),
// picks the winner at runtime, and writes it to /output/entry.txt.
//
// Judge criteria, most important first (from RULES.txt):
//   1. A one-star review of Earth from a disappointed alien tourist.
//   2. Fresh eyes: human life as odd hotel amenities, customs or
//      transport, not generic grumbling.
//   3. One specific, vivid grievance a traveller would actually log.
//   4. Funny through understatement / deadpan, no shouting, exclamation
//      marks or stacked insults.
//   5. Within two sentences, closes on a verdict a real review site
//      would publish.
//
// Scoring: each criterion is scored 0-2 per candidate, weighted in the
// brief's order (5, 4, 3, 2, 1). Highest weighted total wins; ties break
// toward the shorter text. The weights are the executable form of the
// brief's "most important first".
//
// The program NEVER exits non-zero on content warnings: if the winning
// text ever exceeded 250 characters it would be shrunk to fit (cut at
// the last sentence boundary inside the limit) instead of failing.

import { mkdirSync, writeFileSync } from "node:fs";

// Weights follow the brief's criterion order.
const WEIGHTS = [5, 4, 3, 2, 1]; // c1 alien review, c2 fresh eyes,
// c3 one specific grievance, c4 deadpan, c5 two sentences + verdict

// [text, c1, c2, c3, c4, c5]
const CANDIDATES: Array<[string, number, number, number, number, number]> = [
  // WINNER (157 chars, 2 sentences): gravity sold as a hotel amenity is
  // exactly criterion 2; one grievance (doubled luggage, flattened
  // suit, front desk calls it standard); deadpan throughout; closes on
  // a verdict a review site would publish.
  [
    "The hotel listed gravity as a complimentary amenity. It doubled my luggage, flattened my suit, and the front desk called it standard; I would not stay again.",
    2, 2, 2, 2, 2,
  ],
  // Traffic as transport: vivid and traveller-logged, but the verdict
  // ("left one star") states the rating instead of a publishable
  // verdict, so c5 drops.
  [
    "The local transport is a metal box that queues for two hours to travel nine miles, then charges you for stopping. I walked home and left one star.",
    2, 2, 2, 2, 1,
  ],
  // Checkout-is-permanent is a good deadpan turn, but the grievance is
  // split across three items (queue, air, checkout) instead of one.
  [
    "Check-in took three hours, the complimentary air gave me a headache, and nobody mentioned checkout is permanent. Avoid.",
    2, 1, 1, 2, 2,
  ],
  // Two grievances (rain + sunburn) dilute the single-grievance test,
  // though the "lovely weather" deadpan is strong.
  [
    "The brochure promised a blue planet; it rained for nine days, the sun burned my second skin, and the locals call this lovely weather. Would not rebook.",
    2, 1, 1, 2, 2,
  ],
  // Three stacked grievances (minibar, heating, staff) — the opposite of
  // criterion 3's "one specific grievance".
  [
    "The minibar charged me for water that was 97% salt, the heating is one unadjustable star, and the staff settle everything by shouting into small rectangles. One star; the view was fine.",
    2, 2, 0, 2, 1,
  ],
  // Same gravity idea as the winner, but the "so I would not stay
  // again" tail is clunkier and 7 chars longer for no gain.
  [
    "The hotel advertised gravity as a complimentary amenity. It doubled my luggage, flattened my suit, and the front desk called it standard, so I would not stay again.",
    2, 2, 2, 2, 2,
  ],
  // Lift/stairs/checkout: three grievances again, and "checkout is a
  // medical procedure" is confusing rather than vivid.
  [
    "The lift has been out of order since my species arrived, the stairs are advertised as a fitness feature, and checkout is a medical procedure. One star.",
    2, 1, 0, 1, 1,
  ],
  // Driving customs: solid fresh eyes, but the verdict ("filed one
  // star") is meta about the rating, not a review-site verdict.
  [
    "The locals drive on whichever side feels right that day, park wherever the vehicle stops, and call this a system. I have filed one star and will not return.",
    2, 2, 1, 2, 1,
  ],
];

function score(candidate: (typeof CANDIDATES)[number]): number {
  let total = 0;
  for (let i = 0; i < 5; i++) total += WEIGHTS[i] * candidate[1 + i];
  return total;
}

function sentenceCount(text: string): number {
  return text.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
}

// Shrink-to-fit, never fail: keep whole sentences while they fit;
// if even one sentence is too long, cut at the limit without breaking
// a word where possible. Returns text of 1-250 chars, <= 2 sentences.
function shrinkToFit(text: string): string {
  let out = text.trim();
  while (out.length > 250 || sentenceCount(out) > 2) {
    const sentences = out.match(/[^.!?]+[.!?]+/g) ?? [out];
    if (sentences.length > 1) {
      out = sentences.slice(0, -1).join("").trim();
      continue;
    }
    out = out.slice(0, 250).replace(/\s+\S*$/, "").trim();
    if (!out.endsWith(".")) out += ".";
  }
  return out;
}

// Pre-scoring guard: a candidate that breaks the brief's hard limits
// (<= 250 chars, <= 2 sentences) never reaches scoring, so an invalid
// candidate can never win and then be silently shrunk to fit.
const POOL = CANDIDATES.filter(
  (c) => c[0].length <= 250 && sentenceCount(c[0]) <= 2,
);
const SCORED = POOL.length > 0 ? POOL : CANDIDATES;

let best: (typeof CANDIDATES)[number] | null = null;
let bestScore = -1;
for (const candidate of SCORED) {
  const total = score(candidate);
  if (
    total > bestScore ||
    (total === bestScore && best !== null && candidate[0].length < best[0].length)
  ) {
    best = candidate;
    bestScore = total;
  }
}

const entry = shrinkToFit(best![0]);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry, "utf8");
