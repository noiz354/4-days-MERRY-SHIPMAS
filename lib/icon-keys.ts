// SOURCE: written new — shared 3D FluentEmoji icon vocabulary + deterministic Indonesian/English resolver.

export const EMOJI_BY_ICON: Record<string, string> = {
  luggage: "🧳",
  backpack: "🎒",
  pill: "💊",
  firstaid: "🩹",
  document: "📄",
  ticket: "🎫",
  wallet: "👛",
  keys: "🔑",
  milk: "🥛",
  bottle: "🍼",
  water: "💧",
  coffee: "☕",
  snack: "🍎",
  fruit: "🍌",
  cooler: "🧊",
  charger: "🔌",
  powerbank: "🔋",
  camera: "📷",
  headphone: "🎧",
  laptop: "💻",
  lamp: "🔦",
  shirt: "👕",
  jacket: "🧥",
  raincoat: "☔",
  umbrella: "☂️",
  shoes: "👟",
  sandals: "🩴",
  socks: "🧦",
  hat: "🧢",
  glasses: "🕶️",
  swimwear: "🩱",
  toiletries: "🧴",
  towel: "🛁",
  sunscreen: "☀️",
  tissue: "🧻",
  diaper: "🧷",
  stroller: "🚼",
  toy: "🧸",
  book: "📖",
  blanket: "🛏️",
  pillow: "🛋️",
  box: "📦",
};

export const VALID_ICON_KEYS: readonly string[] = Object.keys(EMOJI_BY_ICON);

const KEYWORD_RULES: ReadonlyArray<{ re: RegExp; key: string }> = [
  { re: /power\s*bank|baterai|battery/i, key: "powerbank" },
  { re: /charger|cas|kabel|colok|adapter|adaptor/i, key: "charger" },
  { re: /koper|suitcase|luggage/i, key: "luggage" },
  { re: /ransel|backpack|tas\s+punggung|daypack/i, key: "backpack" },
  { re: /p3k|plester|perban|antiseptik|betadine/i, key: "firstaid" },
  { re: /obat|vitamin|antimo|tolak\s*angin|minyak\s*(kayu|telon)|med|pill|inhaler/i, key: "pill" },
  { re: /tiket|boarding|voucher|etoll|e-toll|flazz/i, key: "ticket" },
  { re: /dompet|wallet|uang|tunai|kartu\s*kredit/i, key: "wallet" },
  { re: /kunci|key/i, key: "keys" },
  { re: /dokumen|stnk|sim\b|ktp|paspor|passport|kk\b|bpjs/i, key: "document" },
  { re: /cooler|es\s*batu|ice\s*pack|pendingin/i, key: "cooler" },
  { re: /susu|milk|yogurt|formula/i, key: "milk" },
  { re: /botol|tumbler|thermos|termos|dot/i, key: "bottle" },
  { re: /air\s*mineral|air\s*minum|water/i, key: "water" },
  { re: /kopi|teh|coffee|tea/i, key: "coffee" },
  { re: /buah|apel|pisang|jeruk|fruit/i, key: "fruit" },
  { re: /snack|cemilan|camilan|roti|biskuit|makan/i, key: "snack" },
  { re: /payung|umbrella/i, key: "umbrella" },
  { re: /jas\s*hujan|mantel\s*hujan|ponco|raincoat/i, key: "raincoat" },
  { re: /jaket|sweater|hoodie|cardigan|mantel|jacket/i, key: "jacket" },
  { re: /renang|swim|pelampung/i, key: "swimwear" },
  { re: /baju|kaos|kaus|celana|piyama|pakaian|shirt|clothes/i, key: "shirt" },
  { re: /sandal|sendal|flip/i, key: "sandals" },
  { re: /sepatu|shoes|sneaker/i, key: "shoes" },
  { re: /kaos\s*kaki|kaus\s*kaki|socks/i, key: "socks" },
  { re: /topi|kupluk|beanie|hat|cap/i, key: "hat" },
  { re: /kacamata|sunglass|glasses/i, key: "glasses" },
  { re: /sunscreen|sunblock|tabir\s*surya/i, key: "sunscreen" },
  { re: /handuk|towel/i, key: "towel" },
  { re: /tisu|tissue|wipes/i, key: "tissue" },
  { re: /sabun|sampo|shampoo|sikat\s*gigi|pasta\s*gigi|odol|mandi|toiletr|lotion|skincare/i, key: "toiletries" },
  { re: /popok|pampers|diaper/i, key: "diaper" },
  { re: /stroller|kereta\s*dorong|gendongan|car\s*seat/i, key: "stroller" },
  { re: /mainan|boneka|lego|toy|plush|game/i, key: "toy" },
  { re: /buku|komik|majalah|book|mewarnai/i, key: "book" },
  { re: /selimut|blanket|bedcover/i, key: "blanket" },
  { re: /bantal|guling|pillow/i, key: "pillow" },
  { re: /kamera|camera|gopro|tripod/i, key: "camera" },
  { re: /headphone|earphone|airpods|tws|headset/i, key: "headphone" },
  { re: /laptop|tablet|ipad|macbook/i, key: "laptop" },
  { re: /senter|lampu|flashlight|emergency|lamp/i, key: "lamp" },
];

/**
 * Resolve the best 3D FluentEmoji `iconKey` from an AI candidate and item name.
 * Never returns an unknown key; falls back to `"box"` only when no keyword matches.
 */
export function resolveIconKey(candidate: string | undefined, itemName: string): string {
  const norm = (candidate ?? "").trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (norm && norm !== "box" && norm in EMOJI_BY_ICON) {
    return norm;
  }
  for (const rule of KEYWORD_RULES) {
    if (rule.re.test(itemName)) return rule.key;
  }
  return "box";
}
