"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MOCK_MEMBERS } from "../../mockData";

const FOR_SALE_LABEL: Record<string, string> = {
  ja: "Ja",
  nej: "Nej",
  kanske: "Kanske vid rätt bud",
};

const FOR_SALE_COLOR: Record<string, string> = {
  ja: "bg-green-100 text-green-700",
  nej: "bg-gray-100 text-gray-600",
  kanske: "bg-amber-100 text-amber-700",
};

export default function BoatProfileClient() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : (params.id ?? "0");
  const member = MOCK_MEMBERS[Number(id)] ?? MOCK_MEMBERS[0];

  useEffect(() => {
    window.appBridge = { backButtonPressed: () => router.push("/group") };
  }, [router]);

  return (
    <div className="min-h-screen bg-white font-[family-name:var(--font-geist-sans)]">

      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 pt-10 pb-3">
          <button
            className="p-1 -ml-1 text-gray-700 active:opacity-50 transition-opacity"
            onClick={() => window.history.back()}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <span className="text-base font-semibold text-gray-900 flex-1 truncate">{member.name}</span>
        </div>
      </div>

      {/* Hero image */}
      <img
        src={member.boatImages[0]}
        alt="Grandezza"
        className="w-full h-52 object-cover"
      />

      {/* Thumbnail strip */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto bg-white">
        {member.boatImages.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className="w-20 h-14 rounded-lg object-cover flex-shrink-0"
          />
        ))}
      </div>

      {/* Content */}
      <div className="px-4 pb-10 flex flex-col gap-5">

        {/* Name + model */}
        <div className="pt-1">
          <h1 className="text-lg font-bold text-gray-900">Grandezza {member.model}</h1>
          <p className="text-sm text-gray-500">
            Motorbåt · {member.lengthMeters.toFixed(1).replace(".", ",")} m
          </p>
        </div>

        {/* Jag & Min båt card */}
        <div className="rounded-2xl border border-gray-200 p-4 flex flex-col gap-4">
          <h2 className="text-base font-semibold text-gray-900">Jag &amp; Min båt</h2>

          {/* Year fields */}
          <div className="flex gap-6">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Årsmodell</p>
              <p className="text-sm font-medium text-gray-900">{member.yearModel}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Ägt sedan</p>
              <p className="text-sm font-medium text-gray-900">{member.ownedSince}</p>
            </div>
          </div>

          {/* Favorites */}
          <div>
            <p className="text-xs text-gray-500 mb-1.5">Det jag gillar mest med min båt:</p>
            <ol className="flex flex-col gap-1">
              {member.favorites.map((fav, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-800">
                  <span className="text-gray-400 flex-shrink-0 w-4 text-right">{i + 1}.</span>
                  <span>{fav}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* For sale */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">Till salu</p>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${FOR_SALE_COLOR[member.forSale]}`}>
              {FOR_SALE_LABEL[member.forSale]}
            </span>
          </div>

          {/* Dagens Båt */}
          {member.dagensBAT && (
            <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
              <span className="text-lg">⭐</span>
              <p className="text-xs text-gray-600">Nominerad till Skippos &quot;Dagens Båt&quot;</p>
            </div>
          )}
        </div>

        {/* Contact CTA */}
        <button className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold active:opacity-80 transition-opacity">
          Kontakta ägaren
        </button>
      </div>
    </div>
  );
}
