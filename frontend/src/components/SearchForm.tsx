"use client";

import React, { useState } from "react";
import { SearchQuery } from "@/types";

interface SearchFormProps {
  onSearch: (query: SearchQuery) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [keyword, setKeyword] = useState("");
  const [language, setLanguage] = useState("en");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Defensive Check: Prevent empty string submissions
    if (!keyword.trim()) return;

    // Pass the typed values back up to the parent component dashboard
    onSearch({
      keyword: keyword.trim(),
      language,
    });
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-end w-full"
    >
      {/* Keyword Input Field */}
      <div className="flex-1 w-full">
        <label 
          htmlFor="keyword" 
          className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
        >
          Intelligence Search Query
        </label>
        <input
          id="keyword"
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Enter topics, countries, or events (e.g., France, green energy, quantum computing)..."
          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm"
          disabled={isLoading}
          required
        />
      </div>

      {/* Language Selection Menu */}
      <div className="w-full md:w-48">
        <label 
          htmlFor="language" 
          className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2"
        >
          Target Language
        </label>
        <div className="relative">
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
            disabled={isLoading}
          >
            <option value="en">English (EN)</option>
            <option value="fr">French (FR)</option>
            <option value="es">Spanish (ES)</option>
            <option value="de">German (DE)</option>
            <option value="it">Italian (IT)</option>
          </select>
          {/* Custom Chevron Arrow for Styling */}
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Submit Execution Button */}
      <button
        type="submit"
        disabled={isLoading || !keyword.trim()}
        className={`w-full md:w-auto px-8 py-3 rounded-lg font-medium text-sm transition-all shadow-sm ${
          isLoading || !keyword.trim()
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]"
        }`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-2">
            {/* Spinning loading indicator */}
            <svg className="animate-spin h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Ingesting Feed...</span>
          </div>
        ) : (
          "Scan Global Feeds"
        )}
      </button>
    </form>
  );
}