"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

function openUrl(url: string) {
  if (typeof window !== "undefined" && window.android) {
    window.android.postMessage(JSON.stringify({ type: "OpenUrl", data: { url } }));
  } else if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function goBack() {
  if (typeof window !== "undefined" && window.android) {
    window.android.postMessage(JSON.stringify({ type: "BackButton" }));
  } else if (typeof window !== "undefined") {
    window.history.back();
  }
}

const NOTIFICATION_OPTIONS = [
  { id: "images",   label: "Nya bilder i gruppen" },
  { id: "reviews",  label: "Nya omdömen" },
  { id: "forum",    label: "Nya diskussioner" },
  { id: "ads",      label: "Båtar till salu" },
  { id: "price",    label: "Nytt genomsnittligt pris på din båt" },
];

// ─── Mock data ────────────────────────────────────────────────────────────────

const LOGO_URL =
  "https://nautical-assets-cdn.skippo.io/images/37783080-2c58-4c24-8a63-b70da5194ad2.png?Expires=2452363623&KeyName=assets--signing-key&Signature=ctF7Vk6X6ERxhnfNhcEOthTjJsc=";

const HERO_URL =
  "https://skippoab-485095788.imgix.net/app/uploads/2020/02/Grandezza-28.jpg?w=1280&h=720&q=50&fp-x=0.5&fp-y=0.5&fit=crop&auto=format";

const OWNER_PHOTOS = [
  "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F8d151557-91a5-40d9-82d5-c1d9390b88d8.jpg",
  "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2Fad909ad3-3d58-4bf0-8508-495910ae3afe.jpg",
  "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F655b7e94-00f7-4374-b3c0-7dcab380a794.jpg",
  "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F5b7f8428-5728-4593-a3c2-04c87540c49a.jpg",
  "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F6169539d-8b24-4157-bc33-eeec6d9c6232.jpg",
];


const ASSET_PREFIX = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const MEMBERS = [
  `${ASSET_PREFIX}/avatars/avatar1.png`,
  `${ASSET_PREFIX}/avatars/avatar2.png`,
  `${ASSET_PREFIX}/avatars/avatar3.png`,
  `${ASSET_PREFIX}/avatars/avatar4.png`,
];

const FORUM_POSTS = [
  {
    author: "Jecab",
    initials: "JE",
    color: "#3B82F6",
    date: "9 Juni, 2024",
    body: "Har snöat in på Grandezza 31 OC när jag letat båtar i 9-metersklassen. Någon som har erfarenhet av Grandezza i allmänhet och 31 OC i synnerhet? Vi är en familj på fyra där barnen är små. Räcker en D6a med 310hk för att komma upp i planing?",
  },
  {
    author: "anuba",
    initials: "AN",
    color: "#0EA5E9",
    date: "10 Juni, 2024",
    body: "Jag har inte suttit i någon 31 OC men den är framförallt rymligare än Aquadorn. Mitt tips är att gå i bägge båtarna och skaffa dig en egen uppfattning. Jag tror du kommer gilla Grandezzan om ni ska vara fyra pers i båten.",
  },
  {
    author: "-PLM-",
    initials: "PL",
    color: "#8B5CF6",
    date: "10 Juni, 2024",
    body: "Aquador 28 är en ganska liten båt i jämförelse med Grandezza 31 upplever jag. Kolla vilka marinor som har båtar inne så kan du bilda dig din egen uppfattning. Lite samma sak med Windy — de gör rätt små båtar sett till längden.",
  },
];

const BOATS_FOR_SALE = [
  {
    title: "Grandezza 28 OC",
    location: "Göteborg",
    year: "2019",
    length: "8,6 m",
    engine: "Mercruiser",
    price: "4 125",
    img: "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F8d151557-91a5-40d9-82d5-c1d9390b88d8.jpg",
  },
  {
    title: "Grandezza 25 Sport",
    location: "Stockholm",
    year: "2020",
    length: "7,5 m",
    engine: "Volvo",
    price: "2 917",
    img: "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2Fad909ad3-3d58-4bf0-8508-495910ae3afe.jpg",
  },
  {
    title: "Grandezza 30 Deluxe",
    location: "Malmö",
    year: "2021",
    length: "9,2 m",
    engine: "Mercruiser",
    price: "6 583",
    img: "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F655b7e94-00f7-4374-b3c0-7dcab380a794.jpg",
  },
  {
    title: "Grandezza 23 Sport",
    location: "Sundsvall",
    year: "2018",
    length: "7,0 m",
    engine: "Volvo",
    price: "2 208",
    img: "https://image-resizer.skippo.io?w=400&h=400&c=true&file=images%2F5b7f8428-5728-4593-a3c2-04c87540c49a.jpg",
  },
];

type Review = {
  id: string;
  author: string;
  model: string;
  rating: number;
  comment: string;
};

const INITIAL_REVIEWS: Review[] = [
  {
    id: "review-fredrik",
    author: "Fredrik Oscarsson",
    model: "Grandezza 28 OC",
    rating: 5,
    comment:
      "Fantastisk båt för familjen - stabil i sjön och väldigt lätt att manövrera i hamn.",
  },
  {
    id: "review-anna",
    author: "Anna Lund",
    model: "Grandezza 25 S",
    rating: 5,
    comment:
      "Vi använder vår Grandezza för helgturer i skärgården och den känns både trygg och genomtänkt.",
  },
  {
    id: "review-johan",
    author: "Johan Berg",
    model: "Grandezza 31 OC",
    rating: 4,
    comment:
      "Snygg, snabb och bekväm. Hade gärna haft lite mer förvaring men helhetsintrycket är riktigt starkt.",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Page() {
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICATION_OPTIONS.map((o) => [o.id, true]))
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number>(0);
  const [extraPhotos, setExtraPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Jag och min båt profile state
  const [profileOpen, setProfileOpen] = useState(false);
  const [boatYear, setBoatYear] = useState("2018");
  const [ownedSince, setOwnedSince] = useState("2021");
  const [favorites, setFavorites] = useState(["Takluckan", "Aktersoffan", "Stabiliteten"]);
  const [forSale, setForSale] = useState<"ja" | "nej" | "kanske">("nej");
  const [dagensBAT, setDagensBAT] = useState(false);

  const allPhotos = [...extraPhotos, ...OWNER_PHOTOS].filter(Boolean) as string[];

  // Keep a ref to the current back-handler so the appBridge closure never goes stale.
  const backHandlerRef = useRef<() => void>(() => {});

  useEffect(() => {
    backHandlerRef.current = () => {
      if (lightboxIndex !== null) setLightboxIndex(null);
      else if (profileOpen) setProfileOpen(false);
      else if (notifOpen) setNotifOpen(false);
      else goBack();
    };
  }, [lightboxIndex, profileOpen, notifOpen]);

  // Expose window.appBridge once on mount — Android calls this on hardware back.
  useEffect(() => {
    window.appBridge = { backButtonPressed: () => backHandlerRef.current() };
  }, []);

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);

  const openNotif = () => setNotifOpen(true);
  const closeNotif = () => setNotifOpen(false);

  const openProfile = () => setProfileOpen(true);
  const closeProfile = () => setProfileOpen(false);
  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const formattedAverageRating = averageRating.toFixed(1).replace(".", ",");

  // Restore uploaded photos from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ownerPhotos");
      if (saved) setExtraPhotos(JSON.parse(saved));
    } catch {}
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setExtraPhotos((prev) => {
        const next = [base64, ...prev];
        try { localStorage.setItem("ownerPhotos", JSON.stringify(next)); } catch {}
        return next;
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  const toggle = (id: string) =>
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  const saveReview = useCallback(() => {
    const comment = newReviewComment.trim();
    if (!comment) return;

    setReviews((prev) => [
      {
        id: `review-${Date.now()}`,
        author: "Du",
        model: "Grandezza 28 OC",
        rating: newReviewRating,
        comment,
      },
      ...prev,
    ]);
    setNewReviewComment("");
    setNewReviewRating(5);
  }, [newReviewComment, newReviewRating]);

  return (
    <div className="min-h-screen bg-white font-[family-name:var(--font-geist-sans)]">

      <div className="flex flex-col gap-6 px-4 pt-10 pb-10">

        {/* ── Club section ── */}
        <section>
          <div className="mb-0">
            <div className="flex justify-center mb-0 pt-4">
              <span className="text-[0.8rem] font-medium uppercase leading-none tracking-[0.38em] text-gray-600">
                ÄGARKLUBBEN
              </span>
            </div>
            {/* overflow-hidden crops the transparent padding baked into the logo PNG */}
            <div className="relative flex items-center justify-center h-12 overflow-hidden">
              <img src={LOGO_URL} alt="Grandezza" className="h-28 object-contain" />
              <button
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-gray-600 active:opacity-60 transition-opacity"
                aria-label="Aviseringar"
                onClick={openNotif}
              >
                <Bell />
              </button>
            </div>
          </div>

          {/* Hero boat image */}
          <div className="rounded-2xl overflow-hidden mb-3 bg-gray-100">
            <img
              src={HERO_URL}
              alt="Grandezza 28"
              className="w-full h-44 object-cover"
            />
          </div>

          {/* Member avatars — opens the web group page */}
          <button
            className="flex items-center gap-2 mb-4 active:opacity-60 transition-opacity"
            onClick={() => router.push("/group")}
          >
            <div className="flex -space-x-2">
              {MEMBERS.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="w-8 h-8 rounded-full border-2 border-white object-cover"
                />
              ))}
            </div>
            <span className="text-sm font-medium text-[color:var(--skippo-blue)]">435 medlemmar +</span>
          </button>

          {/* Owner photos */}
          <p className="text-sm font-medium text-gray-800 mb-2">Ägarnas bilder</p>
          <div className="flex gap-2 overflow-x-auto pb-1 mb-3">
            {allPhotos.map((src, i) => (
              <button
                key={i}
                className="flex-shrink-0 active:opacity-75 transition-opacity"
                onClick={() => openLightbox(i)}
              >
                <img
                  src={src}
                  alt=""
                  className="w-28 h-28 rounded-xl object-cover"
                />
              </button>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            className="w-full py-2.5 rounded-xl border text-sm font-medium active:opacity-60 transition-opacity border-[color:var(--skippo-blue)] text-[color:var(--skippo-blue)]"
            onClick={() => fileInputRef.current?.click()}
          >
            + Dela en egen bild
          </button>
        </section>

        {/* ── Jag och min båt section ── */}
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-3">Jag och min båt</h2>
          <button
            className="w-full rounded-2xl border border-gray-200 bg-white p-4 flex items-center gap-3 active:opacity-60 transition-opacity text-left"
            onClick={openProfile}
          >
            <img
              src={allPhotos[0] ?? HERO_URL}
              alt=""
              className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 mb-0.5">Min Grandezza 28 OC</p>
              <p className="text-xs text-gray-500">Årsmodell {boatYear} · Ägt sedan {ownedSince}</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{favorites.filter(Boolean).join(", ")}</p>
            </div>
            <ChevronRight />
          </button>
        </section>

        {/* ── Rating section ── */}
        <section className="bg-gray-50 rounded-2xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">
            Genomsnittligt ägaromdöme
          </p>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl font-bold text-gray-900">{formattedAverageRating}</span>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <StarIcon
                  key={s}
                  filled={s <= Math.round(averageRating)}
                  half={s === Math.ceil(averageRating) && !Number.isInteger(averageRating)}
                />
              ))}
            </div>
            <span className="ml-auto text-sm text-gray-500 whitespace-nowrap">
              ({reviews.length})
            </span>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-200 pt-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-gray-200 bg-white px-3 py-3"
              >
                <div className="flex items-start justify-between gap-3 mb-0.5">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">{review.model}</p>
                    <p className="text-sm font-semibold text-gray-800">{review.author}</p>
                  </div>
                  <div className="flex gap-0.5 mt-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <MiniStar key={star} active={star <= review.rating} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mt-1.5">
                  "{review.comment}"
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 mt-4 pt-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">
              Lämna din åsikt om din båt:
            </p>

            <div className="mb-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">
                Betyg
              </p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setNewReviewRating(rating)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors active:opacity-70 ${
                      rating <= newReviewRating
                        ? "border-amber-300 bg-amber-50"
                        : "border-gray-200 bg-white"
                    }`}
                    aria-label={`Välj betyg ${rating}`}
                  >
                    <MiniStar active={rating <= newReviewRating} />
                  </button>
                ))}
                <span className="text-sm font-medium text-gray-600">
                  {newReviewRating}/5
                </span>
              </div>
            </div>

            <div className="mb-3">
              <label
                htmlFor="boat-review"
                className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2 block"
              >
                Kommentar
              </label>
              <textarea
                id="boat-review"
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                placeholder="Skriv vad du gillar, vad som fungerar bra och vad andra ägare borde veta."
                className="min-h-28 w-full rounded-2xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              type="button"
              className="w-full py-3 rounded-xl bg-[color:var(--skippo-blue)] text-white text-sm font-semibold active:opacity-80 transition-opacity disabled:bg-[color:var(--skippo-blue-light)]"
              onClick={saveReview}
              disabled={!newReviewComment.trim()}
            >
              Spara
            </button>
          </div>
        </section>

        {/* ── Forum ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Forum</h2>
          </div>
          <p className="text-sm font-medium text-gray-700 mb-3">Grandezza 31 OC</p>

          <div className="flex flex-col gap-3">
            {FORUM_POSTS.map((post, i) => (
              <div key={i} className="rounded-2xl border border-gray-200 bg-white p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: post.color }}
                  >
                    {post.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 leading-none">{post.author}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{post.date}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">{post.body}</p>
              </div>
            ))}
          </div>

          <button
            className="w-full mt-3 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium active:opacity-60 transition-opacity"
            onClick={() => openUrl("https://www.maringuiden.se/forum/topic/108829-grandezza-31-oc/")}
          >
            Se alla inlägg
          </button>
        </section>

        {/* ── Boats for sale ── */}
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-3">Båtar till salu just nu</h2>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {BOATS_FOR_SALE.map((boat, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 bg-white overflow-hidden active:opacity-75 transition-opacity"
                onClick={() => openUrl("https://www.skippo.se/annonser?page=1&brands=-1579996369&adSortBy=1&debounce=false")}
              >
                {/* Image with overlays */}
                <div className="relative">
                  <img
                    src={boat.img}
                    alt={boat.title}
                    className="w-full h-28 object-cover"
                  />
                  {/* Location tag */}
                  <div className="absolute top-2 left-2 bg-white/80 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span className="text-xs text-gray-600 font-medium">{boat.location}</span>
                  </div>
                  {/* Heart icon */}
                  <button
                    className="absolute top-2 right-2 w-7 h-7 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center active:opacity-60"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                  </button>
                </div>

                {/* Card body */}
                <div className="p-2.5">
                  <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2 mb-1">
                    {boat.title}
                  </p>
                  <p className="text-xs text-gray-500 mb-1.5">
                    {boat.year} · {boat.length} · {boat.engine}
                  </p>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-gray-900">{boat.price}</span>
                    <span className="text-xs text-gray-500">kr/mån</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            className="w-full text-center text-sm font-medium active:opacity-60 transition-opacity text-[color:var(--skippo-blue)]"
            onClick={() => openUrl("https://www.skippo.se/annonser?page=1&brands=-1579996369&adSortBy=1&debounce=false")}
          >
            Se alla båtar till salu på Skippo.se
          </button>
        </section>

      </div>

      {/* ── Jag och min båt – edit modal ── */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-100 z-10 flex items-center justify-between px-4 pt-10 pb-3">
            <button
              className="p-1 text-gray-600 active:opacity-60 transition-opacity"
              onClick={closeProfile}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
            <span className="text-base font-semibold text-gray-900">Din båtprofil</span>
            <div className="w-8" />
          </div>

          {/* Main boat photo */}
          <div className="bg-gray-100">
            <img src={HERO_URL} alt="Grandezza" className="w-full h-52 object-cover" />
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-2 px-4 py-3 overflow-x-auto">
            {allPhotos.slice(0, 3).map((src, i) => (
              <img key={i} src={src} alt="" className="w-20 h-16 rounded-lg object-cover flex-shrink-0" />
            ))}
            <button className="w-20 h-16 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center flex-shrink-0 text-gray-400 active:opacity-60">
              <span className="text-2xl leading-none">+</span>
            </button>
          </div>

          {/* Form */}
          <div className="px-4 pb-10 flex flex-col gap-5">

            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-3">Jag &amp; Min båt</h2>

              {/* Year fields */}
              <div className="flex gap-4 mb-4">
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Årsmodell</label>
                  <input
                    type="number"
                    value={boatYear}
                    onChange={(e) => setBoatYear(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Ägt sedan</label>
                  <input
                    type="number"
                    value={ownedSince}
                    onChange={(e) => setOwnedSince(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {/* Favorites */}
              <div className="mb-4">
                <label className="text-xs font-medium text-gray-500 mb-2 block">Det jag gillar mest med min båt:</label>
                <div className="flex flex-col gap-2">
                  {favorites.map((val, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-4 text-right flex-shrink-0">{i + 1}.</span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setFavorites((prev) => prev.map((v, j) => j === i ? e.target.value : v))}
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Inline review form */}
              <div className="mb-4 border-t border-gray-100 pt-4">
                <label className="text-xs font-medium text-gray-500 mb-3 block">Mitt omdöme om min båt:</label>
                <div className="mb-3">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setNewReviewRating(rating)}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors active:opacity-70 ${
                          rating <= newReviewRating
                            ? "border-amber-300 bg-amber-50"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <MiniStar active={rating <= newReviewRating} />
                      </button>
                    ))}
                    <span className="text-sm font-medium text-gray-600">{newReviewRating}/5</span>
                  </div>
                </div>
                <textarea
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  placeholder="Skriv vad du gillar, vad som fungerar bra och vad andra ägare borde veta."
                  className="min-h-24 w-full rounded-2xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>

              {/* For sale */}
              <div className="mb-1">
                <label className="text-xs font-medium text-gray-500 mb-2 block">Till salu</label>
                <div className="flex rounded-xl border border-gray-200 overflow-hidden">
                  {(["ja", "nej", "kanske"] as const).map((opt, i) => (
                    <button
                      key={opt}
                      onClick={() => setForSale(opt)}
                      className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                        forSale === opt ? "bg-blue-600 text-white" : "text-gray-600"
                      } ${i > 0 ? "border-l border-gray-200" : ""}`}
                    >
                      {opt === "ja" ? "Ja" : opt === "nej" ? "Nej" : "Kanske"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dagens Båt promo */}
            <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
              <p className="text-sm font-semibold text-gray-900 mb-1">Bli &quot;Dagens Båt&quot;</p>
              <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                Vill du få chans att visa upp din Grandezza i Skippos kanaler som &quot;Dagens Båt&quot;?
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Ja, nominera min båt!</span>
                <Toggle on={dagensBAT} onToggle={() => setDagensBAT((v) => !v)} />
              </div>
            </div>

            {/* Save */}
            <button
              className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold active:opacity-80 transition-opacity"
              onClick={() => { saveReview(); closeProfile(); }}
            >
              Spara
            </button>
          </div>
        </div>
      )}

      {/* ── Image lightbox ── */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-40 bg-black flex flex-col"
          onTouchStart={(e) => { if (e.touches[0]) touchStartX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (!e.changedTouches[0]) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (dx < -50 && lightboxIndex < allPhotos.length - 1)
              setLightboxIndex(lightboxIndex + 1);
            else if (dx > 50 && lightboxIndex > 0)
              setLightboxIndex(lightboxIndex - 1);
          }}
        >
          {/* close */}
          <button
            className="absolute top-4 right-4 z-50 p-2 text-white"
            onClick={closeLightbox}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>

          {/* image */}
          <div className="flex-1 flex items-center justify-center px-4">
            <img
              src={allPhotos[lightboxIndex] ?? ""}
              alt=""
              className="max-w-full max-h-full rounded-xl object-contain"
            />
          </div>

          {/* dot indicators */}
          <div className="flex justify-center gap-1.5 pb-10">
            {allPhotos.map((_, i) => (
              <button
                key={i}
                onClick={() => openLightbox(i)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === lightboxIndex ? "bg-white" : "bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Notification bottom sheet ── */}
      {notifOpen && (
        <>
          {/* scrim */}
          <div
            className="fixed inset-0 bg-black/40 z-20"
            onClick={closeNotif}
          />
          {/* sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-30 bg-white rounded-t-2xl px-5 pt-5 pb-10 shadow-xl">
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-5" />
            <p className="text-base font-semibold text-gray-900 mb-1">Få notiser om</p>
            <p className="text-sm text-gray-500 mb-5">Välj vad du vill hålla koll på för Grandezza.</p>
            <div className="flex flex-col gap-0 divide-y divide-gray-100">
              {NOTIFICATION_OPTIONS.map((opt) => (
                <div key={opt.id} className="flex items-center justify-between py-3.5">
                  <span className="text-sm text-gray-800">{opt.label}</span>
                  <Toggle on={enabled[opt.id]} onToggle={() => toggle(opt.id)} />
                </div>
              ))}
            </div>
            <button
              className="mt-6 w-full py-3 rounded-xl bg-[color:var(--skippo-blue)] text-white text-sm font-semibold active:opacity-80 transition-opacity"
              onClick={closeNotif}
            >
              Spara
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Icon helpers ─────────────────────────────────────────────────────────────

function ChevronLeft() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function Bell() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
        on ? "bg-[color:var(--skippo-blue)]" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
          on ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function StarIcon({ filled, half }: { filled: boolean; half?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? (half ? "none" : "#FBBF24") : "#E5E7EB"} stroke={filled ? "#FBBF24" : "#E5E7EB"} strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function MiniStar({ active }: { active: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={active ? "#FBBF24" : "#E5E7EB"}
      stroke={active ? "#FBBF24" : "#E5E7EB"}
      strokeWidth="1.5"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
