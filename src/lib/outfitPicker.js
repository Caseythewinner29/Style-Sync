// Local outfit picking for Style Me. There is no AI service and no API key:
// combinations are built from the closet itself — one top + one bottom, or
// one dress, plus shoes and at most one accessory (outerwear when it fits
// the season) — then scored on occasion match, season match, favorites,
// and simple color harmony. Many shuffled combinations are tried and the
// best-scoring one wins, so "generate again" gives real variety.

const NEUTRALS = [
  "black", "white", "ivory", "cream", "grey", "gray", "charcoal", "navy",
  "beige", "tan", "camel", "khaki", "stone", "denim", "brown",
];
const EARTH_TONES = ["olive", "rust", "terracotta", "mustard", "sage", "burgundy", "maroon"];
const LIGHT_COLORS = ["white", "ivory", "cream", "beige", "pink", "lavender", "light blue", "mint", "yellow"];

function colorOf(item) {
  return (item.color || "").trim().toLowerCase();
}
function isNeutral(item) {
  const color = colorOf(item);
  return color !== "" && NEUTRALS.some((n) => color.includes(n));
}
function isEarthTone(item) {
  const color = colorOf(item);
  return color !== "" && EARTH_TONES.some((n) => color.includes(n));
}
function isBold(item) {
  const color = colorOf(item);
  return color !== "" && !isNeutral(item) && !isEarthTone(item);
}

export function currentSeason(date = new Date()) {
  const month = date.getMonth(); // 0 = January
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "fall";
  return "winter";
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// Style-note keywords nudge the scoring; they never filter anything out.
function noteBoosts(styleNote) {
  const note = (styleNote || "").toLowerCase();
  return {
    minimal: /minimal|clean|simple|classic|smart/.test(note),
    bold: /bold|edgy|statement|colorful|colourful|bright|streetwear/.test(note),
    soft: /soft|romantic|feminine|boho|resort|light/.test(note),
    dressy: /dressy|elegant|chic|polished|business/.test(note),
    earth: /earth|natural|olive|rust|warm/.test(note),
  };
}

function scoreOutfit(items, { occasion, season, boosts }) {
  let score = Math.random() * 2; // variety between equally good outfits

  for (const item of items) {
    if (item.occasion?.includes(occasion)) score += 3;
    else if (!item.occasion?.length) score += 0.5; // untagged: still eligible
    else score -= 2;

    if (item.season?.includes(season)) score += 2;
    else if (!item.season?.length) score += 0.5;
    else score -= 1.5;

    if (item.favorite) score += 1;

    if (boosts.minimal && isNeutral(item)) score += 1.5;
    if (boosts.bold && isBold(item)) score += 2;
    if (boosts.soft && LIGHT_COLORS.some((c) => colorOf(item).includes(c))) score += 1.5;
    if (boosts.dressy && item.category === "dresses") score += 1.5;
    if (boosts.earth && isEarthTone(item)) score += 1.5;
  }

  // Color harmony: neutrals anchor, one bold piece is a statement,
  // competing bold colors fight each other.
  const boldColors = new Set(items.filter(isBold).map(colorOf));
  if (items.some(isNeutral)) score += 2;
  if (boldColors.size === 1) score += 1.5;
  if (boldColors.size >= 2) score -= 3 * (boldColors.size - 1);
  const earthCount = items.filter(isEarthTone).length;
  if (earthCount >= 2) score += 1;
  const namedColors = items.map(colorOf).filter(Boolean);
  if (namedColors.length >= 2 && new Set(namedColors).size === 1) score += 1.5;

  if (items.some((i) => i.category === "shoes")) score += 1;
  return score;
}

function buildCombination(byCategory, season) {
  const items = [];
  const canDress = byCategory.dresses.length > 0;
  const canSeparate = byCategory.tops.length > 0 && byCategory.bottoms.length > 0;
  if (!canDress && !canSeparate) return null;

  if (canDress && (!canSeparate || Math.random() < 0.4)) {
    items.push(pick(byCategory.dresses));
  } else {
    items.push(pick(byCategory.tops), pick(byCategory.bottoms));
  }

  if (byCategory.shoes.length > 0 && Math.random() < 0.9) {
    items.push(pick(byCategory.shoes));
  }
  const wantsLayer =
    season === "fall" || season === "winter" ? Math.random() < 0.7 : Math.random() < 0.25;
  if (byCategory.outerwear.length > 0 && wantsLayer) {
    items.push(pick(byCategory.outerwear));
  }
  if (byCategory.accessories.length > 0 && Math.random() < 0.6) {
    items.push(pick(byCategory.accessories));
  }
  return items;
}

const NAME_OPENERS = {
  casual: ["Easy", "Everyday", "Off-Duty", "Relaxed"],
  work: ["Polished", "Put-Together", "Workday", "Sharp"],
  formal: ["Evening", "Refined", "Occasion", "Dressed-Up"],
  sport: ["Active", "On-the-Move", "Training", "Sporty"],
  lounge: ["Cozy", "At-Home", "Soft", "Unwound"],
};

function nameOutfit(items, occasion) {
  const opener = pick(NAME_OPENERS[occasion] || NAME_OPENERS.casual);
  const colors = [...new Set(items.map((i) => (i.color || "").trim()).filter(Boolean))];
  if (colors.length >= 2) return `${opener} in ${colors[0]} & ${colors[1]}`;
  if (colors.length === 1) return `${opener} in ${colors[0]}`;
  const lead = items.find((i) => i.category === "dresses" || i.category === "tops") || items[0];
  return `${opener}: ${lead.name}`;
}

function explainOutfit(items, occasion, season) {
  const names = items.map((i) => i.name).filter(Boolean);
  const colors = [...new Set(items.map((i) => (i.color || "").trim().toLowerCase()).filter(Boolean))];
  const parts = [];
  parts.push(
    `Built from your own closet for a ${occasion} ${season} day: ${names.join(", ")}.`
  );
  if (items.some(isNeutral) && items.some(isBold)) {
    parts.push("The neutral pieces keep it grounded while one color does the talking.");
  } else if (colors.length >= 2 && new Set(colors).size === 1) {
    parts.push("One color family head to toe, which always looks intentional.");
  } else if (items.filter(isEarthTone).length >= 2) {
    parts.push("The earth tones sit comfortably together and with the rest of the look.");
  } else if (colors.length >= 2) {
    parts.push(`The ${colors.slice(0, -1).join(", ")} and ${colors[colors.length - 1]} work together without competing.`);
  }
  if (items.some((i) => i.favorite)) {
    parts.push("It also brings back a favorite you have marked.");
  }
  parts.push("Generate again for a different combination.");
  return parts.join(" ");
}

/**
 * Pick an outfit from `clothes` for `occasion`.
 * Returns { items, name, explanation, occasion }, or null when the closet
 * cannot form an outfit yet (no dress, and no top + bottom pair).
 * `avoidIds` (the previous outfit's item ids) is skipped when alternatives
 * exist, so regenerating does not just repeat the same look.
 */
export function pickOutfit(clothes, { occasion = "casual", styleNote = "", avoidIds = [] } = {}) {
  const byCategory = {
    tops: [], bottoms: [], dresses: [], outerwear: [], shoes: [], accessories: [],
  };
  for (const item of clothes) {
    if (byCategory[item.category]) byCategory[item.category].push(item);
  }
  // Shuffle each category so repeated generations explore the whole closet.
  for (const key of Object.keys(byCategory)) byCategory[key] = shuffle(byCategory[key]);

  const season = currentSeason();
  const boosts = noteBoosts(styleNote);
  const avoidKey = [...avoidIds].sort().join(",");

  let best = null;
  let bestScore = -Infinity;
  let bestAvoided = null;
  let bestAvoidedScore = -Infinity;

  for (let attempt = 0; attempt < 80; attempt++) {
    const items = buildCombination(byCategory, season);
    if (!items) return null;
    const score = scoreOutfit(items, { occasion, season, boosts });
    const key = items.map((i) => i.id).sort().join(",");
    if (key === avoidKey) {
      if (score > bestAvoidedScore) { bestAvoided = items; bestAvoidedScore = score; }
    } else if (score > bestScore) {
      best = items;
      bestScore = score;
    }
  }

  const items = best || bestAvoided;
  if (!items) return null;
  return {
    items,
    name: nameOutfit(items, occasion),
    explanation: explainOutfit(items, occasion, season),
    occasion,
  };
}
