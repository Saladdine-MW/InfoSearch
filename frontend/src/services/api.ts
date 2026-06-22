import { Article, SearchQuery } from "@/types";

const BASE_URL = "http://localhost:8000/api/v1";

export const apiService = {
  /**
   * Hits FastAPI to stream live news coverage matching a keyword matrix.
   */
  async searchLiveNews(query: SearchQuery): Promise<Article[]> {
    const response = await fetch(`${BASE_URL}/search/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query),
    });
    if (!response.ok) throw new Error("Failed to pull live news stream.");
    const payload = await response.json();
    return payload.data;
  },

  /**
   * Commits a selected article to the permanent database repository.
   */
  async bookmarkArticle(article: Article): Promise<Article> {
    const response = await fetch(`${BASE_URL}/search/bookmark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(article),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to archive bookmark reference.");
    }
    return response.json();
  },

  /**
   * Pulls the entire historical array of bookmarks out of SQLite.
   */
  async getBookmarks(): Promise<Article[]> {
    const response = await fetch(`${BASE_URL}/search/bookmarks`, {
      method: "GET",
    });
    if (!response.ok) throw new Error("Failed to fetch archived database records.");
    return response.json();
  },

  /**
   * Prunes an article row out of the database repository.
   */
  async deleteBookmark(id: number): Promise<void> {
    const response = await fetch(`${BASE_URL}/search/bookmark/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Pruning transaction rejected by database.");
  },

  /**
   * Requests a compiled print-media PDF configuration stream from the backend
   * and builds a temporary browser window pipeline to handle an automated binary download.
   */
  async downloadArticlePdf(url: string): Promise<Blob> {
    const response = await fetch(`${BASE_URL}/export/pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!response.ok) throw new Error("PDF compilation sub-system reported an error.");
    return response.blob(); // Captures the incoming response directly as a raw binary file blob
  }
};