// logo-categories.js — company category for every logo, keyed by id (slug).
//
// Used for category-specific game variants (e.g. "tech", "food", "all") and to
// keep the daily mix balanced. Edit freely; ids must match logos.data.js slugs
// and the multi-color ids in logos.multi.data.js. `TAGS` holds secondary
// categories for brands that span more than one (e.g. Tesla = auto + energy).

export const CATEGORIES = [
  "Software & Tools",
  "Social & Messaging",
  "Media & Entertainment",
  "Finance & Fintech",
  "Food & Beverage",
  "Fashion & Sportswear",
  "Automotive",
  "Travel & Transportation",
  "Retail & Ecommerce",
  "Energy & Industrial",
  "Gaming & Hardware",
];

export const CATEGORY_BY_ID = {
  // ---- Software & Tools ----
  figma: "Software & Tools",
  dropbox: "Software & Tools",
  zoom: "Software & Tools",
  firefox: "Software & Tools",
  android: "Software & Tools",
  wordpress: "Software & Tools",
  gitlab: "Software & Tools",
  docker: "Software & Tools",
  jira: "Software & Tools",
  trello: "Software & Tools",
  asana: "Software & Tools",
  hubspot: "Software & Tools",
  mailchimp: "Software & Tools",
  dribbble: "Software & Tools",
  python: "Software & Tools",
  react: "Software & Tools",
  vuedotjs: "Software & Tools",
  ubuntu: "Software & Tools",
  strava: "Software & Tools",
  microsoft: "Software & Tools",
  slack: "Software & Tools",

  // ---- Social & Messaging ----
  facebook: "Social & Messaging",
  instagram: "Social & Messaging",
  snapchat: "Social & Messaging",
  pinterest: "Social & Messaging",
  reddit: "Social & Messaging",
  discord: "Social & Messaging",
  whatsapp: "Social & Messaging",
  telegram: "Social & Messaging",
  signal: "Social & Messaging",
  wechat: "Social & Messaging",
  line: "Social & Messaging",

  // ---- Media & Entertainment ----
  spotify: "Media & Entertainment",
  netflix: "Media & Entertainment",
  youtube: "Media & Entertainment",
  twitch: "Media & Entertainment",
  vimeo: "Media & Entertainment",
  soundcloud: "Media & Entertainment",
  deezer: "Media & Entertainment",
  pandora: "Media & Entertainment",
  audible: "Media & Entertainment",
  shazam: "Media & Entertainment",
  crunchyroll: "Media & Entertainment",
  imdb: "Media & Entertainment",
  rottentomatoes: "Media & Entertainment",
  substack: "Media & Entertainment",
  duolingo: "Media & Entertainment",
  nbc: "Media & Entertainment",

  // ---- Finance & Fintech ----
  visa: "Finance & Fintech",
  stripe: "Finance & Fintech",
  coinbase: "Finance & Fintech",
  binance: "Finance & Fintech",
  robinhood: "Finance & Fintech",
  venmo: "Finance & Fintech",
  cashapp: "Finance & Fintech",
  klarna: "Finance & Fintech",
  mastercard: "Finance & Fintech",
  paypal: "Finance & Fintech",

  // ---- Food & Beverage ----
  mcdonalds: "Food & Beverage",
  starbucks: "Food & Beverage",
  redbull: "Food & Beverage",
  cocacola: "Food & Beverage",
  kfc: "Food & Beverage",
  tacobell: "Food & Beverage",
  monster: "Food & Beverage",
  pepsi: "Food & Beverage",
  "burger king": "Food & Beverage",

  // ---- Fashion & Sportswear ----
  newbalance: "Fashion & Sportswear",
  reebok: "Fashion & Sportswear",
  uniqlo: "Fashion & Sportswear",

  // ---- Automotive ----
  tesla: "Automotive",
  ferrari: "Automotive",
  bmw: "Automotive",
  toyota: "Automotive",
  honda: "Automotive",
  audi: "Automotive",
  porsche: "Automotive",
  lamborghini: "Automotive",
  volkswagen: "Automotive",
  nissan: "Automotive",
  hyundai: "Automotive",
  kia: "Automotive",
  ford: "Automotive",
  chevrolet: "Automotive",
  subaru: "Automotive",
  volvo: "Automotive",
  fiat: "Automotive",
  renault: "Automotive",

  // ---- Travel & Transportation ----
  airbnb: "Travel & Transportation",
  lyft: "Travel & Transportation",
  doordash: "Travel & Transportation",
  ubereats: "Travel & Transportation",
  instacart: "Travel & Transportation",
  tripadvisor: "Travel & Transportation",
  emirates: "Travel & Transportation",
  delta: "Travel & Transportation",
  americanairlines: "Travel & Transportation",
  unitedairlines: "Travel & Transportation",
  britishairways: "Travel & Transportation",
  qatarairways: "Travel & Transportation",
  lufthansa: "Travel & Transportation",
  ryanair: "Travel & Transportation",
  marriott: "Travel & Transportation",
  hilton: "Travel & Transportation",
  expedia: "Travel & Transportation",

  // ---- Retail & Ecommerce ----
  etsy: "Retail & Ecommerce",
  ikea: "Retail & Ecommerce",
  target: "Retail & Ecommerce",
  shopify: "Retail & Ecommerce",
  ebay: "Retail & Ecommerce",
  aliexpress: "Retail & Ecommerce",
  tesco: "Retail & Ecommerce",
  carrefour: "Retail & Ecommerce",
  amazon: "Retail & Ecommerce",

  // ---- Energy & Industrial ----
  shell: "Energy & Industrial",
  generalelectric: "Energy & Industrial",
  siemens: "Energy & Industrial",
  schneiderelectric: "Energy & Industrial",

  // ---- Gaming & Hardware ----
  playstation: "Gaming & Hardware",
  samsung: "Gaming & Hardware",
  nvidia: "Gaming & Hardware",
  fitbit: "Gaming & Hardware",
  razer: "Gaming & Hardware",
};

// secondary categories for cross-listed brands
export const TAGS = {
  tesla: ["Energy & Industrial"],
  generalelectric: ["Gaming & Hardware"], // also consumer electronics
  samsung: ["Retail & Ecommerce"],
  amazon: ["Software & Tools"], // AWS / tech
  instacart: ["Retail & Ecommerce"],
  doordash: ["Food & Beverage"],
  ubereats: ["Food & Beverage"],
};

export const categoryOf = (id) => CATEGORY_BY_ID[id] || "Other";
