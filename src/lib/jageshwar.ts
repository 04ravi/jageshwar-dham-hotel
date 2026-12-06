/**
 * Editorial content and photography for the Jageshwar heritage guide.
 *
 * Photographs are local copies of freely licensed Wikimedia Commons files.
 * Each entry keeps the photographer, licence and source page so attribution
 * stays attached to the image wherever it is rendered.
 */

export type TemplePhoto = {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  source: string;
  /** Layout hint for the mosaic gallery. */
  shape?: "wide" | "tall" | "normal";
};

export const TEMPLE_PHOTOS: TemplePhoto[] = [
  {
    src: "/images/jageshwar/cluster.jpg",
    alt: "The full cluster of ancient stone temples at Jageshwar surrounded by Deodar forest",
    caption: "The temple cluster from the forest path",
    credit: "Itsmalay",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Temple_Cluster_at_Jageshwar.jpg",
    shape: "wide",
  },
  {
    src: "/images/jageshwar/shikhar.jpg",
    alt: "Carved stone shikhara tower of a Jageshwar temple lit by morning light",
    caption: "A carved shikhara in morning light",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Jageshwar_temple_shikhar_(6133267805).jpg",
    shape: "tall",
  },
  {
    src: "/images/jageshwar/carvings.jpg",
    alt: "Close view of centuries-old stone carvings on a Jageshwar temple wall",
    caption: "Centuries of stone carving, still sharp",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Jageshwar_temple_detail_(6133777532).jpg",
  },
  {
    src: "/images/jageshwar/entrance.jpg",
    alt: "The stone entrance gateway to the Jageshwar temple complex",
    caption: "The gateway into the sacred grove",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Jageshwar_temple_entrance_(6133247267).jpg",
  },
  {
    src: "/images/jageshwar/dandeshwar.jpg",
    alt: "Dandeshwar Temple standing among trees on the approach to Jageshwar",
    caption: "Dandeshwar Temple on the approach road",
    credit: "Mrigank Verma",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Beauty_and_Peace,_Dandeshwar_Temple.jpg",
    shape: "wide",
  },
  {
    src: "/images/jageshwar/vridh-jageshwar.jpg",
    alt: "The older Vridh Jageshwar shrine above the Jageshwar valley",
    caption: "Vridh Jageshwar, the older shrine above the valley",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Vridh_Jageshwar_(6133853096).jpg",
  },
  {
    src: "/images/jageshwar/kuber.jpg",
    alt: "The Kuber temple group at Jageshwar",
    caption: "The quiet Kuber temple group",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Kuber_temple_group,_Jageshwar_(6133842486).jpg",
    shape: "tall",
  },
  {
    src: "/images/jageshwar/complex.jpg",
    alt: "Stone shrines of the Jageshwar complex beneath tall Deodar trees",
    caption: "Shrines beneath the Deodar canopy",
    credit: "Varun Shiv Kapur",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Jageshwar_temple_complex_(6133821780).jpg",
  },
  {
    src: "/images/jageshwar/temple-wide.jpg",
    alt: "A wide view of the Jageshwar temple complex in Uttarakhand",
    caption: "The valley of temples, wide open",
    credit: "Sumita Roy Dutta",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Jageshwar_Temple_DSCN8010_1.jpg",
    shape: "wide",
  },
];

export type TimelineEntry = {
  period: string;
  title: string;
  body: string;
  icon: string;
};

export const TEMPLE_TIMELINE: TimelineEntry[] = [
  {
    period: "7th century",
    title: "The first stone shrines",
    body: "Early Pashupata Shaiva temples appear in the valley. Temple 47, with its wagon-vaulted roof and carved steles, belongs to this earliest layer.",
    icon: "🪨",
  },
  {
    period: "8th–9th century",
    title: "A Shaiva centre grows",
    body: "Lakulisha and Pashupata ascetics shape the site. The famous Lakulisa relief on Temple 2 shows the valley already linked to wider Himalayan Shaivism.",
    icon: "🕉️",
  },
  {
    period: "9th–10th century",
    title: "Mrityunjaya rises",
    body: "Temple 76, the Maha Mrityunjaya shrine, is built with a pillared hall and a curvilinear tower — one of the valley's most important monuments.",
    icon: "🛕",
  },
  {
    period: "10th–12th century",
    title: "Uttara Kashi",
    body: "Jageshwar becomes a major pilgrimage centre of the central Himalayas, traditionally patronised by the Katyuri and Chand hill dynasties.",
    icon: "⛰️",
  },
  {
    period: "12th–13th century",
    title: "The Jageshwar temple",
    body: "Temple 37 is rebuilt with four entrances, a pyramidal tower and guardian dvarapalas. It remains the living heart of the complex today.",
    icon: "🔔",
  },
  {
    period: "Today",
    title: "Protected, living heritage",
    body: "The ASI cares for 151 numbered pre-12th-century monuments. Worship, the Shravan festival and the site museum keep the valley alive.",
    icon: "🌿",
  },
];

export type Shrine = {
  name: string;
  tag: string;
  body: string;
  icon: string;
};

export const KEY_SHRINES: Shrine[] = [
  {
    name: "Jageshwar Temple (Temple 37)",
    tag: "The living heart",
    body: "The best-known shrine in the valley, rebuilt in the 12th–13th century with four entrances, a pyramidal tower and two guardian figures at the door. Daily worship continues here.",
    icon: "🛕",
  },
  {
    name: "Maha Mrityunjaya",
    tag: "Conqueror of death",
    body: "Temple 76 is a large 9th–10th-century shrine with a four-pillared mandapa. Pilgrims come for Maha Mrityunjaya jaap and healing prayers.",
    icon: "🕯️",
  },
  {
    name: "Dandeshwar",
    tag: "On the approach road",
    body: "A 7th–8th-century cluster with a tall, plain tower and a chaturmukha Shiva linga. Most heritage walks begin here before reaching the main complex.",
    icon: "🌲",
  },
  {
    name: "Kuber Temple",
    tag: "A quiet corner",
    body: "A smaller temple group dedicated to Kuber, the guardian of wealth, tucked away from the busiest part of the complex — a good place for a quiet pause.",
    icon: "🪙",
  },
  {
    name: "Chandi & Nanda Devi",
    tag: "The Shakti shrines",
    body: "The valley is not only Shaiva. Shrines to Chandi, Nanda Devi and the Saptamatrikas show how Shaiva, Shakta, Vaishnava and Saura traditions share this landscape.",
    icon: "🌺",
  },
  {
    name: "Surya & Navagraha",
    tag: "Rare solar steles",
    body: "Carved panels of Surya and the nine planets are among Jageshwar's most unusual survivals, alongside rock steles of Narayana and Revanta.",
    icon: "☀️",
  },
];

export const MUSEUM_FACTS = [
  { label: "Artefacts", value: "64" },
  { label: "Stone images", value: "9th–14th c." },
  { label: "Entry", value: "Free" },
  { label: "Visit time", value: "30–45 min" },
] as const;

export const MUSEUM_HIGHLIGHTS = [
  "Uma–Maheshwar",
  "Surya",
  "Navagraha panel",
  "Vishapaharanamurti",
  "Kevalamurti",
  "Four-armed Chamunda",
] as const;
