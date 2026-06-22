"use client";

import React, { useState, useEffect } from "react";
import SearchForm from "@/components/SearchForm";
import TabSwitcher from "@/components/TabSwitcher";
import ArticleCard from "@/components/ArticleCard";
import { apiService } from "@/services/api";
import { Article, SearchQuery } from "@/types";

export default function DashboardPage() {
  // Application State Matrix
  const [activeTab, setActiveTab] = useState<"live" | "bookmarks">("live");
  const [liveArticles, setLiveArticles] = useState<Article[]>([]);
  const [bookmarks, setBookmarks] = useState<Article[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  // 1. Synchronize bookmarks straight from the local SQLite database on launch
  useEffect(() => {
    async function loadInitialData() {
      try {
        const data = await apiService.getBookmarks();
        setBookmarks(data);
      } catch (error) {
        console.error("Failed to connect to local database engine on startup:", error);
      }
    }
    loadInitialData();
  }, []);

  // 2. Action: Run Live Search API Query
  const handleLiveSearch = async (query: SearchQuery) => {
    setIsLoadingLive(true);
    setActiveTab("live"); // Automatically snap focus to the Live view to see results
    try {
      const results = await apiService.searchLiveNews(query);
      setLiveArticles(results);
    } catch (error) {
      alert("Search infrastructure failed to pull feed parameters. Verify NewsAPI connectivity keys.");
    } finally {
      setIsLoadingLive(false);
    }
  };

  // 3. Action: Save Article Node to Database Repository
  const handleSaveBookmark = async (article: Article) => {
    const savedNode = await apiService.bookmarkArticle(article);
    // Optimistically update local array state so changes mirror instantly in UI
    setBookmarks((prev) => [savedNode, ...prev]);
  };

  // 4. Action: Prune Article Node from Database Repository
  const handleDeleteBookmark = async (id: number) => {
    await apiService.deleteBookmark(id);
    // Filter out the deleted article from state array to instantly re-render grid
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  };

  // 5. Action: Execute PDF Stream Compilation Download
  const handlePdfDownload = async (url: string) => {
    const blobData = await apiService.downloadArticlePdf(url);
    
    // Create an in-memory browser URL link wrapper for the raw file blob array
    const blobUrl = window.URL.createObjectURL(blobData);
    
    // Inject a hidden dummy anchor element into the DOM, target the blob link, and force click it
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.setAttribute("download", `intel_archive_${Date.now()}.pdf`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    
    // Clean up memory leaks by deleting the dummy DOM nodes and breaking the block link URL reference
    downloadLink.parentNode?.removeChild(downloadLink);
    window.URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Structural Global Navigation Banner bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Minimalist Logo Icon Graphic layout */}
            <div className="bg-blue-600 h-9 w-9 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-sm">
              Ω
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-gray-900">
                Contextual Intelligence Aggregator
              </h1>
              <p className="text-xxs font-semibold tracking-wider text-gray-400 uppercase">
                OSINT Research & Caching Pipeline
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-bold text-green-700 ring-1 ring-inset ring-green-600/20">
              System Live
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Layout Block Grid Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Step A: Render Central Parameter Inputs Form control node */}
        <section className="mb-10">
          <SearchForm onSearch={handleLiveSearch} isLoading={isLoadingLive} />
        </section>

        {/* Step B: Render Analytical Tab View Switching Toggles */}
        <TabSwitcher
          currentTab={activeTab}
          onTabChange={setActiveTab}
          bookmarkCount={bookmarks.length}
        />

        {/* Step C: Multi-Grid Conditional Node stream rendering engine blocks */}
        <div>
          {activeTab === "live" ? (
            /* --- LIVE DISCOVERY FEED VIEW CHANNEL --- */
            liveArticles.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-2xl p-6">
                <svg className="mx-auto h-12 w-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="text-sm font-bold text-gray-700 mb-1">No Active Feed Stream Loaded</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Submit a localized keyword array query above to parse live global reporting feeds instantly.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveArticles.map((article, idx) => (
                  <ArticleCard
                    key={`live-${idx}-${article.url}`}
                    article={article}
                    isSavedView={false}
                    onBookmark={handleSaveBookmark}
                    onDownloadPdf={handlePdfDownload}
                  />
                ))}
              </div>
            )
          ) : (
            /* --- LOCAL DATABASE SAVED ARCHIVES VIEW CHANNEL --- */
            bookmarks.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-2xl p-6">
                <svg className="mx-auto h-12 w-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                <h3 className="text-sm font-bold text-gray-700 mb-1">Saved Repositories Vacant</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Any records tagged with "Bookmark Intel" from active search matrices will appear archived here permanently.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarks.map((article) => (
                  <ArticleCard
                    key={`saved-${article.id}`}
                    article={article}
                    isSavedView={true}
                    onDelete={handleDeleteBookmark}
                    onDownloadPdf={handlePdfDownload}
                  />
                ))}
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}