import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import LandingCta from "@/components/LandingCta";
import RoomImageGallery from "@/components/RoomImageGallery";
import { breadcrumbSchema, faqSchema, SOCIAL_IMAGE } from "@/lib/seo";
import { SITE_DOMAIN, absoluteUrl } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";
import { normalizeRoomImages } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Rooms & Suites near Jageshwar Temple, Almora",
  description:
    "Choose from pilgrim rooms, deodar forest deluxe rooms, heritage suites and family cottages approximately 100–450 metres from the Jageshwar Dham temple complex. Direct booking at Jageshwar Stays with no online payment.",
  alternates: { canonical: "/rooms" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Jageshwar Stays",
    url: "/rooms",
    title: "Rooms & Suites near Jageshwar Temple, Almora",
    images: [SOCIAL_IMAGE],
    description:
      "Pilgrim rooms, forest-view deluxe rooms, heritage suites and family cottages a short walk from the 125 Shiva temples of Jageshwar Dham.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rooms & Suites near Jageshwar Temple, Almora",
    images: [SOCIAL_IMAGE.url],
    description: "Direct stays beside the sacred valley at Jageshwar Stays.",
  },
};

// Dashboard edits invalidate the tagged content cache immediately;
// this is the fallback refresh window for static HTML.
export const revalidate = 300;

const faqs = [
  {
    question: "Which rooms are closest to the Jageshwar Dham temple complex?",
    answer:
      "The Pilgrim & Backpacker Nest is about 100 metres (roughly a 1–2 minute walk) from the temple, followed by the Deodar Forest View Deluxe at about 150 metres. The family cottage is around 450 metres away for a quieter stay. Distances are approximate.",
  },
  {
    question: "What is the price range of rooms at Jageshwar Stays?",
    answer:
      "Indicative nightly rates start at around ₹1,600 for a pilgrim room and go up to ₹5,800 for the Pahadi Family Cottage. Final rates and availability are confirmed by reception when you submit a booking request; no payment is collected online.",
  },
  {
    question: "Do the rooms have heating and hot water?",
    answer:
      "Yes. Rooms include a geyser for 24/7 hot water, room heaters or electric blankets in most categories, an electric kettle with Kumaoni herbal teas, and Wi-Fi. Exact amenities are listed with each room type.",
  },
  {
    question: "What are the check-in and check-out times?",
    answer:
      "Check-in is from 12:00 PM and check-out is by 10:00 AM. If you are arriving from Kathgodam or Pantnagar, reception can help coordinate your cab timing with the room.",
  },
  {
    question: "Can I add a cab, meals or a trek to my room booking?",
    answer:
      "Yes. Use the booking form on the homepage to select a room and add a mountain taxi transfer, Kumaoni or satvik meals, and a guided trek in the same request. Reception confirms the complete plan with you directly.",
  },
];

function roomsJsonLd(rooms: Awaited<ReturnType<typeof getSiteContent>>["rooms"]) {
  return {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Rooms at Jageshwar Stays",
  url: absoluteUrl("/rooms"),
  itemListElement: rooms.map((room, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "HotelRoom",
      name: room.name,
      description: `${room.description} ${room.distanceFromTemple} from the temple.`,
      image: normalizeRoomImages(room).map((img) => img.url),
      url: absoluteUrl("/rooms"),
      amenityFeature: room.amenities.map((name) => ({
        "@type": "LocationFeatureSpecification",
        name,
        value: true,
      })),
      offers: {
        "@type": "Offer",
        price: room.pricePerNight,
        priceCurrency: "INR",
      },
    },
  })),
  };
}

export default async function RoomsPage() {
  const { rooms } = await getSiteContent();
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd data={[breadcrumbSchema("/rooms", "Rooms & Suites"), faqSchema("/rooms", faqs), roomsJsonLd(rooms)]} />

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Jageshwar Stays · Direct from the property
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Rooms & Suites near Jageshwar Temple
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Stay a short walk from the 125 ancient Shiva temples of Jageshwar Dham. Jageshwar Stays
            (Jageshwar Stays) offers pilgrim rooms, forest-view deluxe rooms,
            heritage suites and family cottages in the sacred Deodar valley of Almora, Uttarakhand.
          </p>
          <p className="text-sm leading-relaxed text-stone-600">
            Every room includes Wi-Fi, hot water and a kettle with Kumaoni teas. Choose by temple
            distance, view and group size, then send one booking request on {SITE_DOMAIN} — reception
            confirms availability and final charges directly.
          </p>
        </header>

        <section className="mt-12" aria-labelledby="room-types-heading">
          <h2 id="room-types-heading" className="font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
            Choose your room
          </h2>
          <p className="mt-2 text-xs text-stone-500">
            Indicative starting rates per night. Availability is confirmed by reception; no online payment is taken.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <article
                key={room.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xs"
              >
                <RoomImageGallery
                  images={room.images}
                  image={room.image}
                  alt={`${room.name} at Jageshwar Stays near Jageshwar Dham`}
                  className="border-b border-stone-100"
                  imageClassName="h-48 w-full object-cover"
                  showThumbnails={normalizeRoomImages(room).length > 1}
                />
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{room.name}</h3>
                    <span className="shrink-0 rounded-lg bg-[#0B2B20] px-2.5 py-1 text-xs font-bold text-white">
                      ₹{room.pricePerNight.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#C59B27]">
                    {room.category} · {room.distanceFromTemple} from temple
                  </p>
                  <p className="text-xs leading-relaxed text-stone-600">{room.description}</p>
                  <p className="text-[11px] text-stone-500">
                    Sleeps {room.capacityAdults} adults + {room.capacityChildren} child · {room.view}
                  </p>
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {room.amenities.slice(0, 4).map((amenity) => (
                      <li
                        key={amenity}
                        className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] text-stone-600"
                      >
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3" aria-labelledby="choose-heading">
          <h2 id="choose-heading" className="sr-only">
            How to choose a room
          </h2>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">For early morning darshan</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Pick the Pilgrim &amp; Backpacker Nest or Deodar Forest View Deluxe so you can walk to
              the temple in about two minutes for Mangala Aarti.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">For families and groups</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              The Pahadi Family Cottage has two interconnected bedrooms, two bathrooms and a valley
              balcony, with space for up to five adults and three children.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">For a quiet stay</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Heritage suites and the Dandeshwar view room face the cedar groves and shrine pathway,
              away from the busiest temple footfall.
            </p>
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="rooms-faq-heading">
          <h2 id="rooms-faq-heading" className="font-serif text-2xl font-bold text-[#0B2B20]">
            Frequently asked questions about our rooms
          </h2>
          <dl className="mt-6 space-y-5 text-sm text-stone-600">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-bold text-stone-900">{faq.question}</dt>
                <dd className="mt-1 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <LandingCta
          title="Ready to choose your room?"
          description="Send your dates and preferred room through the booking form. We will confirm availability, final charges and any cab or meal add-ons before your stay."
        />
      </main>

      <PublicFooter />
    </div>
  );
}
