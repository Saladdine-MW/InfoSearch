"use client";

import React, { useState } from "react";
import { Article } from "@/types";

interface ArticleCardProps {
  article: Article;
  isSavedView: boolean;
  onBookmark?: (article: Article) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  onDownloadPdf: (url: string) => Promise<void>;
}

export default function ArticleCard({
  article,
  isSavedView,
  onBookmark,
  onDelete,
  onDownloadPdf,
}: ArticleCardProps) {
  // Local states to handle individual card button animations asynchronously
  const [isDownloading, setIsDownloading] = useState(false);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const handlePdfTrigger = async () => {
    setIsDownloading(true);
    try {
      await onDownloadPdf(article.url);
    } catch (error) {
      alert("Failed to export document cache. Please try a different source domain.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleActionTrigger = async () => {
    setIsProcessingAction(true);
    try {
      if (isSavedView && onDelete && article.id) {
        await onDelete(article.id);
      } else if (!isSavedView && onBookmark) {
        await onBookmark(article);
      }
    } catch (error: any) {
      alert(error.message || "An error occurred executing database operations.");
    } finally {
      setIsProcessingAction(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
      <div>
        {/* Source & Language Header Meta Tags */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
            {article.source}
          </span>
          <span className="text-xs font-medium text-gray-400 uppercase bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
            {article.language}
          </span>
        </div>

        {/* Headline Title */}
        <h3 className="text-lg font-bold text-gray-900 leading-snug mb-2 hover:text-blue-800 transition-colors">
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
        </h3>

        {/* Snippet Summary Context */}
        <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {article.snippet || "No descriptive contextual snippet provided by origin publisher feed."}
        </p>
      </div>

      {/* Action Footer Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-t border-gray-50 pt-4 mt-2 gap-3">
        {/* Source Link */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors flex items-center gap-1 self-center"
        >
          View Original Source
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>

        {/* Button Actions Block */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Bookmark Toggling Button */}
          <button
            onClick={handleActionTrigger}
            disabled={isProcessingAction || isDownloading}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-medium transition-all border ${
              isSavedView
                ? "border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            } disabled:opacity-50`}
          >
            {isProcessingAction ? (
              <span className="flex items-center justify-center gap-1">
                <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                Processing...
              </span>
            ) : isSavedView ? (
              "Remove Bookmark"
            ) : (
              "Bookmark Intel"
            )}
          </button>

          {/* Compilation System PDF Download Button */}
          <button
            onClick={handlePdfTrigger}
            disabled={isDownloading || isProcessingAction}
            className="flex-1 sm:flex-none bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all shadow-sm disabled:bg-gray-100 disabled:text-gray-400"
          >
            {isDownloading ? (
              <span className="flex items-center justify-center gap-1.5">
                <svg className="animate-spin h-3 w-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                Compiling PDF...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-1">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}