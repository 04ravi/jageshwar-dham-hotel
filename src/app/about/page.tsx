import Link from 'next/link';
import Image from 'next/image';
import GuestFeedback from '@/components/GuestFeedback';
import PublicNav from '@/components/PublicNav';
import PublicFooter from '@/components/PublicFooter';
import Reveal from '@/components/Reveal';
import CountUp from '@/components/CountUp';
import JageshwarGallery from '@/components/JageshwarGallery';
import MuseumStatus from '@/components/MuseumStatus';
import { CONTACT, REVIEW_LINKS, telUrl, whatsappUrl } from '@/lib/site';
import { NEARBY_PLACES } from '@/lib/content';
import {
  KEY_SHRINES,
  MUSEUM_FACTS,
  MUSEUM_HIGHLIGHTS,
  TEMPLE_TIMELINE,
} from '@/lib/jageshwar';

const SEASONS = [
  {
    icon: '🌸',
    title: 'April – June',
    body: 'Warm days, cool evenings and clear views of the Deodar valley. Book ahead for weekend darshan.',
  },
  {
    icon: '🌧️',
    title: 'July – August',
    body: 'Shravan brings the Jageshwar Monsoon Festival, mist, waterfalls and the most devotional atmosphere of the year.',
  },
  {
    icon: '🍂',
    title: 'September – November',
    body: 'Post-monsoon clarity, crisp air and golden forest light — the most comfortable season for temple walks.',
  },
  {
    icon: '❄️',
    title: 'December – February',
    body: 'Cold, quiet and often snow-dusted on the higher ridges. Carry warm layers and check the road before leaving.',
  },
];

const ETIQUETTE = [
  'Wear modest, respectful clothing inside the temple zone.',
  'Leave shoes, leather belts and leather wallets at the shoe counter.',
  'Photography inside the sanctum sanctorum is not permitted.',
  'Non-vegetarian food, alcohol and tobacco are prohibited in the sacred valley.',
];

export default function AboutJageshwarPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 font-sans selection:bg-amber-100 selection:text-emerald-950">
      <PublicNav />

      <main>
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-[#07130f] text-white">
          <Image
            src="/images/jageshwar/hero-jageshwar.jpg"
            alt="The main spire of Jageshwar temple rising above the forested valley"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-55 animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#04120d]/75 via-[#07130f]/72 to-[#0B2B20]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_18%,rgba(197,155,39,0.22),transparent_45%)]" />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-16 select-none font-serif text-[13rem] leading-none text-amber-200/10 animate-om-drift sm:text-[18rem]"
          >
            ॐ
          </span>

          <div className="relative mx-auto max-w-5xl px-4 pb-20 pt-20 text-center sm:px-8 sm:pb-24 sm:pt-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-200 sm:text-xs">
              <span aria-hidden="true">🕉️</span>
              The sacred valley of 125 Shiva temples
            </span>

            <h1 className="mx-auto mt-6 max-w-4xl font-serif text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Discover <span className="text-gradient-gold">Jageshwar Dham</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              A living temple town in the Kumaon Himalayas, where 1,200-year-old stone spires
              stand beneath giant Deodar cedars and the Jata Ganga stream runs past the shrines.
              Explore the history, the carvings and the museum before you arrive.
            </p>

            <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 text-left sm:grid-cols-4">
              {[
                { value: <CountUp value={125} />, label: 'ancient stone shrines' },
                { value: <CountUp value={1870} suffix=" m" />, label: 'valley altitude' },
                { value: <CountUp value={64} />, label: 'museum artefacts' },
                { value: '7th c.', label: 'earliest temples' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-4 backdrop-blur-sm transition hover:border-amber-300/40 hover:bg-white/10"
                >
                  <div className="text-xl font-black text-amber-300 sm:text-2xl">{stat.value}</div>
                  <div className="mt-1 text-[10px] leading-snug text-emerald-100/85 sm:text-[11px]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href="#temples"
                className="rounded-xl bg-[#C59B27] px-6 py-3 text-xs font-bold text-stone-950 shadow-lg shadow-amber-900/20 transition hover:-translate-y-0.5 hover:bg-[#d6a933] sm:text-sm"
              >
                Explore the temples ↓
              </Link>
              <Link
                href="#museum"
                className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20 sm:text-sm"
              >
                Visit the museum ↓
              </Link>
              <Link
                href="/#booking"
                className="rounded-xl border border-emerald-300/30 bg-emerald-400/10 px-6 py-3 text-xs font-bold text-emerald-100 transition hover:-translate-y-0.5 hover:bg-emerald-400/20 sm:text-sm"
              >
                Book a stay nearby
              </Link>
            </div>
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-[9px] text-white/50">
            <span className="mx-auto mb-1 block h-6 w-px bg-gradient-to-b from-transparent to-amber-300/70 animate-scroll-cue" />
            <a
              href="https://commons.wikimedia.org/wiki/File:Jyotirlingo_Jageshwar_Temple.JPG"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-200"
            >
              Photo: Dr. Gautam Paul · CC BY-SA 3.0
            </a>
          </div>
        </section>

        {/* QUICK SECTION NAV */}
        <nav
          aria-label="Jageshwar guide sections"
          className="relative z-10 border-b border-stone-200/80 bg-[#FAF8F5]/90 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 text-[11px] font-bold sm:px-8">
            {[
              ['#history', 'History'],
              ['#gallery', 'Photos'],
              ['#temples', 'Temples'],
              ['#museum', 'Museum'],
              ['#temple-timings', 'Timings'],
              ['#reach', 'How to reach'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="shrink-0 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-stone-600 transition hover:border-amber-300 hover:text-[#0B2B20]"
              >
                {label}
              </a>
            ))}
          </div>
        </nav>

        {/* WHY IT MATTERS */}
        <section className="mx-auto max-w-7xl px-4 pb-4 pt-14 sm:px-8 sm:pt-20">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                A living heritage town
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-4xl">
                Not a ruin — a valley where worship never stopped
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Jageshwar is one of the largest clusters of post-Gupta stone temples in the Indian
                Himalayas. The ASI protects 151 numbered monuments across the Jageshwar and
                Dandeshwar groups, built between the 7th and 14th centuries in the North Indian
                Nagara style.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Unlike a museum piece, the main Jageshwar shrine is still an active house of
                worship. Priests light the evening lamps, pilgrims circle the sanctum, and the
                Shravan festival fills the valley with bells and mantras.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  ['🕉️', 'Shaiva heart', 'Linked in Kumaoni tradition to the Nagesh Jyotirlinga.'],
                  ['🏛️', 'ASI protected', '151 numbered pre-12th-century monuments in the valley.'],
                  ['🌲', 'Sacred grove', 'Deodar, oak and rhododendron surround the shrines.'],
                ].map(([icon, title, body]) => (
                  <div key={title} className="rounded-2xl border border-stone-200 bg-white p-4">
                    <span className="text-xl" aria-hidden="true">{icon}</span>
                    <h3 className="mt-2 text-xs font-bold text-stone-900">{title}</h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-600">{body}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120} className="relative">
              <div className="relative overflow-hidden rounded-[2rem] border border-stone-200 shadow-xl">
                <div className="relative aspect-[4/3]">
                  <Image
                    src="/images/jageshwar/complex.jpg"
                    alt="Stone shrines of the Jageshwar temple complex beneath Deodar trees"
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover transition-transform duration-[1400ms] hover:scale-105"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-5 text-white">
                  <p className="text-xs font-bold">Jageshwar group of temples</p>
                  <p className="mt-1 text-[11px] text-stone-300">
                    Cut-stone sanctuaries, carved doorways and cool forest shade
                  </p>
                </div>
              </div>
              <div className="absolute -left-3 -top-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950 shadow-lg animate-float sm:-left-5 sm:-top-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Altitude</p>
                <p className="font-serif text-2xl font-black leading-none">1,870 m</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* GALLERY */}
        <section id="gallery" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
          <Reveal className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Jageshwar in frames
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
                The valley, up close
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-stone-600">
                Real photographs of the temple complex, its carvings, Dandeshwar, Kuber and the
                older Vridh Jageshwar shrine. Tap any frame to open the gallery.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-bold text-emerald-800">
              <span aria-hidden="true">📷</span> 9 photographs · tap to expand
            </span>
          </Reveal>
          <JageshwarGallery />
        </section>

        {/* HISTORY TIMELINE */}
        <section id="history" className="scroll-mt-20 border-y border-stone-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
            <Reveal className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Fourteen centuries in one valley
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
                A short history of Jageshwar
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                The site&apos;s origins are still debated by historians. What is certain is that
                generation after generation of masons, monks and kings kept building here — and
                that the valley became a major pilgrimage centre of the central Himalayas.
              </p>
            </Reveal>

            <ol className="relative mx-auto mt-12 max-w-4xl space-y-6 before:absolute before:inset-y-2 before:left-4 before:w-px before:bg-gradient-to-b before:from-amber-400/80 before:via-emerald-600/40 before:to-transparent before:content-[''] sm:before:left-5">
              {TEMPLE_TIMELINE.map((entry, index) => (
                <li key={entry.period} className="relative pl-12 sm:pl-16">
                  <span className="absolute left-4 top-2 z-10 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full border border-amber-300 bg-amber-50 text-sm shadow-sm animate-dot-pulse sm:left-5 sm:h-10 sm:w-10 sm:text-base">
                    <span aria-hidden="true">{entry.icon}</span>
                  </span>
                  <Reveal delay={index * 70}>
                    <div className="luxury-card rounded-2xl p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                          {entry.period}
                        </span>
                        <h3 className="font-serif text-lg font-bold text-[#0B2B20] sm:text-xl">
                          {entry.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                        {entry.body}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* KEY SHRINES */}
        <section id="temples" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
              What to see inside
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
              The temples worth slowing down for
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              You do not need to see all 125 shrines. These are the monuments and stories that give
              the complex its character — allow two to three unhurried hours.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-500">
              About 125 temples stand in the valley; the ASI numbers 151 protected monuments across
              the wider complex.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KEY_SHRINES.map((shrine, index) => (
              <Reveal key={shrine.name} delay={index * 60}>
                <article className="luxury-card h-full rounded-2xl p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-xl" aria-hidden="true">
                    {shrine.icon}
                  </span>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    {shrine.tag}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-[#0B2B20]">
                    {shrine.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{shrine.body}</p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* ARCHITECTURE STRIP */}
          <Reveal className="mt-14 overflow-hidden rounded-[2rem] border border-stone-200 bg-white">
            <div className="grid lg:grid-cols-2">
              <div className="grid grid-cols-2 gap-2 p-2">
                <div className="relative col-span-1 row-span-2 aspect-[3/4] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/jageshwar/shikhar.jpg"
                    alt="Carved shikhara tower of a Jageshwar temple"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-square overflow-hidden rounded-2xl">
                  <Image
                    src="/images/jageshwar/carvings.jpg"
                    alt="Stone carvings on a Jageshwar temple wall"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-square overflow-hidden rounded-2xl">
                  <Image
                    src="/images/jageshwar/entrance.jpg"
                    alt="Stone gateway at the Jageshwar temple complex"
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="p-6 sm:p-10">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                  Architecture & carving
                </span>
                <h3 className="mt-2 font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
                  Nagara spires, amalaka discs and living stone
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                  Most shrines follow the North Indian Nagara plan: a small square sanctum, a
                  tiered curvilinear tower and a carved doorway. Look for the cogged amalaka discs
                  at the top, the guardian dvarapalas at Temple 37, and the dense friezes of
                  deities, dancers and animals on the walls.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">
                  Over 25 inscriptions in Sanskrit and Brahmi survive on walls, pillars and
                  mouldings. Rock steles show Shaiva, Vaishnava, Shakta and Saura traditions side
                  by side — a rare visual record of how several streams of Hinduism shared one
                  sacred landscape.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {['Nagara style', 'Amalaka finials', 'Dvarapalas', 'Sanskrit inscriptions', 'Rock steles'].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-stone-200 bg-[#FAF8F5] px-3 py-1 text-[10px] font-semibold text-stone-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* MUSEUM */}
        <section id="museum" className="scroll-mt-20 bg-[#0B2B20] px-4 py-16 text-white sm:px-8 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <Reveal className="overflow-hidden rounded-[2rem] border border-emerald-800/70 bg-[#0f3327] shadow-2xl">
              <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                <div className="relative min-h-[280px] lg:min-h-full">
                  <Image
                    src="/images/jageshwar/carvings.jpg"
                    alt="Detailed stone sculpture carving from the Jageshwar valley"
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f3327] via-[#0f3327]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#0f3327]/10 lg:to-[#0f3327]" />
                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/15 bg-black/35 p-4 backdrop-blur-md lg:bottom-6 lg:left-6 lg:right-auto lg:max-w-xs">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">
                      Archaeological Survey of India
                    </p>
                    <p className="mt-1 font-serif text-lg font-bold leading-snug">
                      Jageshwar Site Museum
                    </p>
                    <p className="mt-1 text-[11px] text-emerald-100/80">
                      A short walk from the main temple complex
                    </p>
                  </div>
                </div>

                <div className="p-6 sm:p-10">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                      Don&apos;t miss
                    </span>
                    <MuseumStatus />
                  </div>

                  <h2 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl">
                    The museum that explains the temples
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-emerald-50/85">
                    Before or after your darshan, step into the ASI Archaeological Museum. Its 64
                    artefacts — stone images recovered from the Jageshwar valley and nearby
                    temples — date from the 9th to 14th centuries and make the carvings outside
                    much easier to read.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {MUSEUM_FACTS.map((fact) => (
                      <div
                        key={fact.label}
                        className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-3"
                      >
                        <p className="text-base font-black text-amber-300">{fact.value}</p>
                        <p className="mt-0.5 text-[10px] leading-snug text-emerald-100/75">
                          {fact.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200/80">
                      Look out for
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {MUSEUM_HIGHLIGHTS.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold text-emerald-100"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-[11px] leading-relaxed text-emerald-100/70">
                      The museum&apos;s standout piece is a 9th-century metal image of the Pona King.
                    </p>
                  </div>

                  <div className="mt-6 grid gap-2 text-xs text-emerald-50/85 sm:grid-cols-2">
                    <p className="flex gap-2">
                      <span aria-hidden="true">🕙</span> 10:00 AM – 5:00 PM, closed Fridays
                    </p>
                    <p className="flex gap-2">
                      <span aria-hidden="true">🎟️</span> Entry is free
                    </p>
                    <p className="flex gap-2">
                      <span aria-hidden="true">🚶</span> 5–10 minute walk from the temples
                    </p>
                    <p className="flex gap-2">
                      <span aria-hidden="true">📵</span> Photography is not allowed inside
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={whatsappUrl('Namaste! I would like help planning a Jageshwar temple and museum visit.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-[#C59B27] px-5 py-2.5 text-xs font-bold text-stone-950 transition hover:-translate-y-0.5 hover:bg-[#d6a933]"
                    >
                      Plan a temple + museum walk →
                    </a>
                    <Link
                      href="/taxi"
                      className="rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
                    >
                      Arrange a cab
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* TIMINGS */}
        <section id="temple-timings" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
          <Reveal className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center">
              <div>
                <span className="block text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                  Daily rituals & darshan
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
                  Aarti & puja timings
                </h2>
              </div>
              <div className="w-fit rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">
                Free darshan help for hotel guests
              </div>
            </div>

            <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  time: '06:00 AM',
                  title: 'Mangala Aarti',
                  body: 'Morning awakening ritual and holy bath of the Shiva lingam with Jata Ganga water.',
                  highlight: false,
                },
                {
                  time: '07:00 AM – 12:00 PM',
                  title: 'Rudrabhishek Pujas',
                  body: 'Special pujas and Maha Mrityunjaya jaap with milk, bilva leaves and local priests.',
                  highlight: false,
                },
                {
                  time: '01:00 PM – 07:00 PM',
                  title: 'General Darshan',
                  body: 'Temple open for parikrama, silent meditation and individual prayer offerings.',
                  highlight: false,
                },
                {
                  time: '07:30 PM',
                  title: 'Sandhya Aarti',
                  body: 'Brass bells, cymbals and oil lamps lighting up the ancient stone carvings.',
                  highlight: true,
                },
              ].map((slot) => (
                <div
                  key={slot.title}
                  className={`space-y-1 rounded-xl border p-4 ${
                    slot.highlight
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-stone-200 bg-[#FAF8F5]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase text-emerald-800">{slot.time}</span>
                  <h3 className="text-sm font-bold text-stone-900">{slot.title}</h3>
                  <p className="text-stone-600">{slot.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 text-xs text-stone-700">
              <div>
                <span className="font-bold text-stone-900">
                  Need help booking a Rudrabhishek or Maha Mrityunjaya puja?
                </span>
                <p className="mt-0.5 text-stone-500">
                  Our front desk connects you with verified local priests.
                </p>
              </div>
              <a
                href={whatsappUrl('Namaste! I would like assistance with Jageshwar temple puja arrangements.')}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#0B2B20] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#164E3D]"
              >
                Request puja assistance →
              </a>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
              Timings can shift with festivals, weather and temple administration notices. Confirm
              on the day of your visit.
            </p>
          </Reveal>
        </section>

        {/* BEST TIME */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8 sm:pb-20">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
              Plan your season
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
              When to visit Jageshwar
            </h2>
            <p className="mt-3 text-sm text-stone-600">
              The temple is open all year. Each season changes the valley — choose the one that
              matches your reason for coming.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((season, index) => (
              <Reveal key={season.title} delay={index * 70}>
                <div className="luxury-card h-full rounded-2xl p-5">
                  <span className="text-2xl" aria-hidden="true">{season.icon}</span>
                  <h3 className="mt-3 font-serif text-lg font-bold text-[#0B2B20]">{season.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{season.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="mt-5 grid gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950 sm:grid-cols-2">
            <p>
              <strong className="font-bold">Shravan Monsoon Festival:</strong> the valley&apos;s biggest
              celebration, usually through July–August, with special rituals and heavy pilgrim
              traffic.
            </p>
            <p>
              <strong className="font-bold">Maha Shivratri Mela:</strong> held in early spring, when
              devotees gather for night-long worship and the temple town fills with stalls.
            </p>
          </Reveal>
        </section>

        {/* HOW TO REACH */}
        <section id="reach" className="scroll-mt-20 border-y border-stone-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Travel logistics
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
                How to reach Jageshwar Dham
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                36 km north-east of Almora in the Kumaon hills of Uttarakhand, at 1,870 m.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-5 text-xs sm:grid-cols-3">
              {[
                {
                  icon: '🚆',
                  title: 'By train — Kathgodam',
                  body: (
                    <>
                      The nearest railhead is <strong>Kathgodam (KGM)</strong>, about 120 km and a
                      four-hour hill drive. Daily trains connect New Delhi and Lucknow.
                    </>
                  ),
                  note: 'Hotel mountain cab pickup available',
                },
                {
                  icon: '✈️',
                  title: 'By air — Pantnagar',
                  body: (
                    <>
                      The nearest airport is <strong>Pantnagar (PGH)</strong>, about 150 km and a
                      five-hour drive. Regional flights operate from Delhi.
                    </>
                  ),
                  note: 'Chauffeured airport transfer available',
                },
                {
                  icon: '🚗',
                  title: 'By road — Delhi / Dehradun',
                  body: (
                    <>
                      Delhi to Jageshwar is roughly 390 km via Moradabad, Haldwani, Bhowali and
                      Almora. The route is paved all the way.
                    </>
                  ),
                  note: 'Free secure parking at the hotel',
                },
              ].map((route, index) => (
                <Reveal key={route.title} delay={index * 70}>
                  <div className="h-full rounded-2xl border border-stone-200 bg-[#FAF8F5] p-5">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                      <span aria-hidden="true">{route.icon}</span>
                      {route.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-stone-600">{route.body}</p>
                    <p className="mt-3 text-[11px] font-bold text-emerald-800">✓ {route.note}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ETIQUETTE + NEARBY */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
          <Reveal className="rounded-2xl border border-stone-300 bg-stone-100 p-6 text-xs text-stone-700">
            <h2 className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <span aria-hidden="true">🕉️</span>
              Pilgrim etiquette & sacred rules
            </h2>
            <ul className="mt-3 grid list-inside list-disc gap-2 text-stone-600 sm:grid-cols-2">
              {ETIQUETTE.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Reveal>

          <div className="mt-14 space-y-5">
            <Reveal>
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Around Jageshwar
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
                Places worth adding to your yatra
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Short detours that fit naturally with a Jageshwar Dham visit.
              </p>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {NEARBY_PLACES.map((place, index) => (
                <Reveal key={place.name} delay={index * 60}>
                  <Link
                    href={place.href}
                    className="group block h-full rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      {place.distance}
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-bold text-[#0B2B20]">
                      {place.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-stone-600">{place.description}</p>
                    <span className="mt-3 inline-block text-[11px] font-bold text-emerald-800">
                      Plan this stop →
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>

          {/* HOST CONTACT */}
          <Reveal className="mt-14 grid gap-5 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Your host in Jageshwar
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
                {CONTACT.ownerName}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
                For rooms, mountain cabs, satvik meals, puja arrangements or a guided temple and
                museum walk, speak to the owner directly. No online payment is collected on this
                website.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={telUrl()}
                className="rounded-xl bg-[#0B2B20] px-4 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#164E3D]"
              >
                Call {CONTACT.phone}
              </a>
              <a
                href={whatsappUrl('Namaste Gokul Ji, I would like to plan my Jageshwar stay.')}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#20ba59]"
              >
                WhatsApp
              </a>
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-2.5 text-xs font-bold text-pink-800 transition hover:-translate-y-0.5 hover:bg-pink-100"
              >
                {CONTACT.instagramHandle} on Instagram
              </a>
            </div>
          </Reveal>

          {/* REVIEWS CTA */}
          <Reveal className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-[#0B2B20] p-6 text-white shadow-xl sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-serif text-2xl font-bold">Read traveller experiences</h2>
              <p className="mt-1 max-w-xl text-sm text-emerald-100">
                Planning your visit? See what pilgrims and families say, and share your own review
                after your stay.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={REVIEW_LINKS.tripadvisor}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-stone-900 transition hover:bg-stone-100"
              >
                Tripadvisor →
              </a>
              <a
                href={REVIEW_LINKS.google}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-stone-950 transition hover:bg-[#d6a933]"
              >
                Google reviews →
              </a>
            </div>
          </Reveal>
        </section>

        <GuestFeedback />
      </main>

      <PublicFooter />
    </div>
  );
}
