/**
 * Shared editorial content for the public pages.
 *
 * Keeping FAQs, facts and trust points in one place means the visible copy and
 * the FAQPage / TouristAttraction structured data can never drift apart.
 */

export type Faq = { question: string; answer: string };

// Distances and travel times below are approximate local-route estimates.

export const SITE_FAQS: Faq[] = [
  {
    question: "How close are the rooms to Jageshwar Dham temple?",
    answer:
      "Our rooms are on the main temple road near Dandeshwar Shrine, approximately 100–450 metres from the Jageshwar Dham temple complex. The closest pilgrim room is about a 2-minute walk from the ancient Shiva shrines.",
  },
  {
    question: "How do I reach Jageshwar Dham from Kathgodam or Pantnagar?",
    answer:
      "Jageshwar is about 36 km from Almora by road. The nearest railhead is Kathgodam (around 120 km, roughly a 4-hour hill drive) and the nearest airport is Pantnagar (around 150 km, roughly a 5-hour drive). We can arrange a sedan or SUV pickup for the full route.",
  },
  {
    question: "Do you arrange cabs from Kathgodam railway station or Pantnagar airport?",
    answer:
      "Yes. Mountain taxi transfers can be added to a stay from Kathgodam railway station, Pantnagar airport, Almora and nearby Kumaon excursions such as Chitai Golu Devta, Kasar Devi and Binsar. Sedan and SUV options are available.",
  },
  {
    question: "Is satvik or no-onion-no-garlic food available?",
    answer:
      "Yes. The kitchen serves local Kumaoni thalis and pure satvik pilgrim meals prepared without onion and garlic. Meals can be pre-booked with the room, and the property follows a pure vegetarian policy in the sacred valley.",
  },
  {
    question: "Can I get help with Rudrabhishek or Maha Mrityunjaya Jaap?",
    answer:
      "Yes. We can connect you with experienced local pandits, arrange samagri and help with temple puja coordination. Tell us your sankalp and preferred date on the Pooja Assistance page or by WhatsApp and reception will confirm the details.",
  },
  {
    question: "Can I book a guided Vridh Jageshwar trek?",
    answer:
      "Yes. Guided walks to Vridh Jageshwar, Dandeshwar and nearby forest trails can be included with your stay. Routes, duration, difficulty and indicative prices are shown on our Guided Treks page.",
  },
  {
    question: "What is the best time to visit Jageshwar Dham?",
    answer:
      "April to June and September to November are pleasant for temple visits and walks. Shravan (July–August) and Mahashivratri are the busiest and most spiritual periods; December to February is cold and quiet, with a chance of snow in the higher hills. Check road and weather conditions before travelling.",
  },
  {
    question: "Is there a museum at Jageshwar Dham and what are its timings?",
    answer:
      "Yes. The ASI Archaeological Museum at Jageshwar displays 64 artefacts recovered from the temple valley, including stone images from the 9th to 14th centuries and a 9th-century metal image of the Pona King. It is usually open from 10:00 AM to 5:00 PM and closed on Fridays, with free entry. Photography inside is not permitted.",
  },
  {
    question: "How do I confirm a booking and is advance payment required?",
    answer:
      "Submit the booking form with your dates and contact details. No online payment is collected on the website — reception contacts you by phone or WhatsApp to confirm availability and final charges. For normal dates no advance is required; for peak dates, long weekends, festivals or group bookings, reception may request a reasonable advance to hold the room (details shared clearly before payment).",
  },
  {
    question: "What are the check-in and check-out times?",
    answer:
      "Check-in is from 12:00 PM (noon) and check-out is by 10:00 AM. Early check-in or late check-out is subject to availability and may carry an additional charge; please request it in advance.",
  },
  {
    question: "What is the cancellation and refund policy?",
    answer:
      "Free cancellation up to 48 hours before check-in (12:00 PM). Within 48 hours, a one-night charge applies if an advance was paid (if no advance was paid, there is no charge, but please inform us early). No-show with an advance paid attracts a one-night charge. Approved refunds are processed within 5–7 business days. See the Cancellation Policy page for full details.",
  },
  {
    question: "Is Jageshwar Stays the official temple website?",
    answer:
      "No. Jageshwar Stays is an independent hotel and travel assistance property near Jageshwar Dham. We help with stays, cabs, meals, pooja coordination and guided walks; for temple administration notices, please refer to the official temple committee or ASI information.",
  },
];

export const ABOUT_FACTS = [
  { value: "125", label: "ancient stone shrines" },
  { value: "7th–14th", label: "century temple architecture" },
  { value: "36 km", label: "from Almora town" },
  { value: "2 min", label: "walk from the temple" },
] as const;

export const NEARBY_PLACES = [
  {
    name: "Dandeshwar Temple",
    distance: "On the approach road",
    description:
      "A tall, atmospheric stone temple group just before the main Jageshwar complex — the first stop on most heritage walks.",
    href: "/treks",
  },
  {
    name: "Chitai Golu Devta",
    distance: "Near Almora",
    description:
      "The famous temple of thousands of bells, visited by devotees on the road up from Almora to Jageshwar.",
    href: "/taxi",
  },
  {
    name: "Kasar Devi",
    distance: "Above Almora",
    description:
      "A quiet hilltop temple and Ridge point known for clear views and a long history of meditation and reflection.",
    href: "/taxi",
  },
  {
    name: "Vridh Jageshwar",
    distance: "3 km uphill",
    description:
      "An old Shiva shrine above the valley with wide views of the Trishul and Nanda Devi peaks, reached by a guided forest hike.",
    href: "/treks",
  },
] as const;

export const POOJA_SERVICES = [
  {
    name: "Rudrabhishek",
    description:
      "Abhishek of the Shivling with milk, water, bilva leaves and sacred offerings, performed by a local pandit with your sankalp.",
    bestFor: "Family wellbeing, new beginnings, temple darshan",
  },
  {
    name: "Maha Mrityunjaya Jaap",
    description:
      "The healing jaap for health and long life, performed at the Mrityunjaya temple in person or in your name.",
    bestFor: "Health, recovery, peace of mind",
  },
  {
    name: "Online Pooja",
    description:
      "Cannot travel? A pooja is performed at Jageshwar on your chosen date and you take part from wherever you are.",
    bestFor: "Devotees unable to visit in person",
  },
  {
    name: "Local Pandit & Samagri",
    description:
      "We connect you with experienced local priests and help arrange the samagri, timings and temple coordination.",
    bestFor: "Personal rituals and family groups",
  },
] as const;

export const TRUST_POINTS = [
  { icon: "✓", title: "Price confirmed before you pay", body: "No online payment or hidden charges." },
  { icon: "📍", title: "Help from people who live here", body: "Local routes, timings and temple customs." },
  { icon: "🤝", title: "Verified local partners", body: "Hill drivers, guides and kitchen team." },
  { icon: "🔒", title: "Private, secure enquiries", body: "Your details are never sold or shared." },
] as const;

export const VISIT_MONTHS = [
  { season: "Apr – Jun", note: "Pleasant weather, open trails and peak pilgrimage season." },
  { season: "Jul – Aug", note: "Shravan Mela and monsoon; misty valley, check road conditions." },
  { season: "Sep – Nov", note: "Clear skies and calm temples — ideal for families and treks." },
  { season: "Dec – Feb", note: "Cold and quiet, occasional snow in the higher hills. Pack warm layers." },
] as const;
