// logos.jsx — the puzzle pool.
//
// Single-color logos come from Simple Icons (CC0) via src/logos.data.js.
// Multi-color logos come from src/logos.multi.data.js (a full-color SVG turned
// into a TEMPLATE where each color is a recolorable slot token __Ci__).
// Regenerate with `npm run gen` after editing sources.
//
// Every logo exposes: { id, name, colors[], Mark, story }. Mark takes { colors }
// and applies colors[i] to region/slot i.

import React from "react";
import { SIMPLE_ICON_LOGOS } from "./logos.data.js";
import { MULTICOLOR_LOGOS } from "./logos.multi.data.js";
import { categoryOf, TAGS } from "./logo-categories.js";

const FALLBACK = "#8b8f9a";
const c = (colors, i) => colors[i] || FALLBACK;

// ---------- single-color: a Simple Icons path (0 0 24 24, one fill) ----------
const pathMark = (d) =>
  function PathMark({ colors }) {
    return (
      <svg viewBox="0 0 24 24" width="100%" height="100%">
        <path d={d} fill={c(colors, 0)} />
      </svg>
    );
  };

// ---------- multi-color: a templated SVG with __Ci__ color slots ----------
const templateMark = (template) =>
  function TemplateMark({ colors }) {
    let html = template;
    colors.forEach((col, i) => {
      html = html.split(`__C${i}__`).join(col || FALLBACK);
    });
    // The same template renders 3 times per round (grey / guess / reveal). If it
    // uses ids (clipPath, gradients…), namespace them per instance so they don't
    // collide in the DOM.
    const ns = React.useId().replace(/[:]/g, "");
    html = html
      .replace(/id="([^"]+)"/g, (_, g) => `id="${ns}-${g}"`)
      .replace(/url\(#([^"')]+)\)/g, (_, g) => `url(#${ns}-${g})`)
      // <use href/xlink:href> counts too (Amazon's second "a" is a <use>)
      .replace(/(xlink:)?href="#([^"]+)"/g, (_, x, g) => `${x || ""}href="#${ns}-${g}"`);
    return (
      <div
        style={{ width: "100%", height: "100%" }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  };

// ---------- stories ----------
// Design/history facts kept conservative and sourcable. No speculative claims.
const STORIES = {
  spotify: {
    designer: "Christian Wilsson; 2015 refresh with Collins",
    year: "Launched 2008, refreshed 2015",
    history:
      "Spotify was founded in Sweden in 2006 and launched in 2008. Christian Wilsson of the founding design team drew the original mark — three curved bars forming a sound wave inside a circle. A 2015 refresh, unveiled with New York agency Collins, simplified the icon and shifted the green to a brighter shade.",
    source: {
      label: "Logo Designer",
      url: "https://www.logo-designer.co/spotify-unveils-new-branding-by-collins-new-york/",
    },
  },
  netflix: {
    designer: "Netflix",
    year: "Founded 1997; 'N' icon 2016",
    history:
      "Netflix began in 1997 as a DVD-by-mail service. The stacked, folded 'N' icon was introduced in 2016 as a compact app mark alongside the red wordmark.",
  },
  youtube: {
    designer: "YouTube",
    year: "Founded 2005; play-button mark 2017",
    history:
      "A 2017 redesign separated the red rounded 'play button' from the wordmark, making the play shape the primary standalone icon.",
  },
  whatsapp: {
    designer: "WhatsApp",
    year: "Founded 2009",
    history:
      "Founded in 2009 by Brian Acton and Jan Koum and acquired by Facebook in 2014. The icon combines a speech bubble with a telephone handset.",
  },
  facebook: {
    designer: "Facebook / Meta",
    year: "Launched 2004",
    history:
      "In a 2010 New Yorker profile, Mark Zuckerberg said he is red-green colorblind and that blue is the richest color he can see — frequently cited in connection with the brand's blue.",
  },
  instagram: {
    designer: "Ian Spalter (Instagram)",
    year: "Founded 2010; redesign 2016",
    history:
      "Founded in 2010 by Kevin Systrom and Mike Krieger. A 2016 redesign led by Ian Spalter replaced the detailed skeuomorphic camera with a simplified glyph over a colorful gradient.",
  },
  airbnb: {
    designer: "DesignStudio",
    year: "2014 rebrand",
    history:
      "The 2014 rebrand introduced the 'Bélo' symbol — a combined head, location pin, and heart. Airbnb named its coral brand color 'Rausch,' after the Berlin street of its first listing.",
  },
  reddit: {
    designer: "Reddit",
    year: "Founded 2005",
    history:
      "Reddit's alien mascot is named 'Snoo,' and the company officially calls its orange-red brand color 'Orangered.'",
  },
  discord: {
    designer: "Discord",
    year: "Founded 2015; refreshed 2021",
    history:
      "Discord's mascot is named 'Clyde,' and the company nicknames its blue-purple 'Blurple.' A 2021 refresh updated the mark and palette.",
  },
  starbucks: {
    designer: "Starbucks",
    year: "Siren-only since 2011",
    history:
      "The logo depicts a twin-tailed siren from mythology. A 2011 redesign removed the surrounding wordmark ring, leaving only the siren.",
  },
  mcdonalds: {
    designer: "Jim Schindler (1962)",
    year: "1962",
    history:
      "The Golden Arches began as the physical arches of 1950s restaurant buildings; the overlapping 'M' form was introduced in 1962.",
  },
  tesla: {
    designer: "Tesla",
    year: "2003",
    history:
      "Elon Musk has said the stylized 'T' is meant to represent a cross-section of an electric motor.",
  },
  figma: {
    designer: "Figma",
    year: "Launched 2016",
    history:
      "Figma's logo is built from five overlapping shapes in five colors. This puzzle uses just one of them — the full mark is multi-color.",
  },
  jira: {
    designer: "Angy Che / Atlassian",
    year: "2017 rebrand",
    history:
      "In Atlassian's 2017 rebrand, each product mark was anchored in a core value. Jira's began with code brackets — a nod to development teams — reshaped into a symbol of teams coming together in iterative cycles.",
    // sourced from the official Atlassian announcement — see `source`
    source: {
      label: "Atlassian",
      url: "https://www.atlassian.com/blog/development/our-bold-new-brand",
    },
  },
};

// Path fixes for Simple Icons glyphs that carry a knockout "sliver" hinting at a
// two-tone original — it reads as a stray inner stroke in a single fill. PayPal's
// third subpath is that overlap sliver; dropping it leaves a clean two-P monogram.
const PATH_OVERRIDES = {
  paypal:
    "M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86m6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949a5.24 5.24 0 0 1 2.848 4.686",
};

const singleLogos = SIMPLE_ICON_LOGOS.map((d) => ({
  id: d.slug,
  name: d.name,
  colors: [d.hex],
  Mark: pathMark(PATH_OVERRIDES[d.slug] || d.path),
  story: STORIES[d.slug] || null,
  category: categoryOf(d.slug),
  tags: TAGS[d.slug] || [],
}));

// ---------- multi-color stories ----------
const MULTI_STORIES = {
  microsoft: {
    designer: "Pentagram",
    year: "2012",
    history:
      "The 2012 logo, designed by Pentagram, paired the wordmark with a four-color window symbol — Microsoft's first logo change in 25 years.",
  },
  mastercard: {
    designer: "Mastercard / Pentagram",
    year: "Circles since 1966; refreshed 2019",
    history:
      "Two interlocking circles have represented Mastercard since 1966. A 2019 update removed the name, leaving just the circles.",
  },
  slack: {
    designer: "Pentagram",
    year: "2019 rebrand",
    history:
      "A 2019 rebrand by Pentagram replaced Slack's original multicolored hashtag with the current pinwheel of four rounded shapes.",
  },
  pepsi: {
    designer: "Pepsi",
    year: "Globe mid-1900s; refreshed 2008",
    history:
      "The red, white, and blue 'globe' has been Pepsi's basis since the mid-20th century; a 2008 redesign tilted the white band into a 'smile.'",
  },
};

const multiLogos = MULTICOLOR_LOGOS.map((d) => ({
  id: d.id,
  name: d.name,
  colors: d.colors,
  Mark: templateMark(d.template),
  story: MULTI_STORIES[d.id] || null,
  category: categoryOf(d.id),
  tags: TAGS[d.id] || [],
}));

export const LOGOS = [...singleLogos, ...multiLogos];

// All logos in a category (primary or tagged) — for category game variants.
export const logosInCategory = (category) =>
  LOGOS.filter((l) => l.category === category || l.tags.includes(category));
