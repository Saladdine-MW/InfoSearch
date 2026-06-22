"use client";

import React from "react";

type TabValue = "live" | "bookmarks";

interface TabSwitcherProps {
  currentTab: TabValue;
  onTabChange: (tab: TabValue) => void;
  bookmarkCount: number;
}

export default function TabSwitcher({
  currentTab,
  onTabChange,
  bookmarkCount,
}: TabSwitcherProps) {
  return (
    <div className="flex border-b border-gray-200 w-full mb-8">
      {/* Live Feed Discovery Tab Button */}
      <button
        onClick={() => onTabChange("live")}
        className={`flex items-center gap-2 pb-4 px-4 text-sm font-semibold border-b-2 transition-all ${
          currentTab === "live"
            ? "border-blue-600 text-blue-600"
            : "border-transparent text-gray-400 hover:text-gray-600"
        }`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Live Feed Discovery
      </button>

      {/* Database Archives Tab Button */}
      <button
        onClick={() => onTabChange("bookmarks")}
        className={`flex items-center gap-2 pb-4 px-4 text-sm font-semibold border-b-2 transition-all ${
          currentTab === "bookmarks"
            ? "border-blue-600 text-blue-600"
            : "border-transparent text-gray-400 hover:text-gray-600"
        }`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293h3.172a1 1 0 00.707-.293l2.414-2.414a1 1 0 01.707-.293H20" />
        </svg>
        Saved Archives
        
        {/* Dynamic Numerical Count Badge Indicator */}
        {bookmarkCount > 0 && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold transition-colors ${
            currentTab === "bookmarks"
              ? "bg-blue-100 text-blue-700"
              : "bg-gray-100 text-gray-500"
          }`}>
            {bookmarkCount}
          </span>
        )}
      </button>
    </div>
  );
}