"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MOCK_MEMBERS } from "../mockData";

export default function GroupPage() {
  const router = useRouter();
  useEffect(() => {
    window.appBridge = { backButtonPressed: () => router.push("/") };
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
          <span className="text-base font-semibold text-gray-900 flex-1">Grandezza</span>
        </div>
      </div>

      {/* Group meta */}
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-sm text-gray-500">
          {MOCK_MEMBERS.length + 405} medlemmar · Offentlig grupp
        </p>
      </div>

      {/* Members list */}
      <div className="px-4 pt-4 pb-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
            Aktiva · {MOCK_MEMBERS.length}
          </h2>
        </div>

        <div className="flex flex-col divide-y divide-gray-100">
          {MOCK_MEMBERS.map((member) => (
            <button
              key={member.id}
              className="flex items-center gap-3 py-3 active:bg-gray-50 transition-colors text-left w-full"
              onClick={() => router.push(`/boat/${member.id}`)}
            >
              {/* Labels */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 leading-snug truncate">
                  Grandezza {member.model}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{member.name}</p>
              </div>

              {/* Avatar */}
              <img
                src={member.boatImages[0]}
                alt=""
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

