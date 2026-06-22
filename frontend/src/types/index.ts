export interface Article {
  id?: number;         // Optional because live search articles don't have a DB ID yet
  title: string;
  source: string;
  url: string;
  language: string;
  snippet: string | null;
  saved_at?: string;   // Optional because live search articles don't have a timestamp yet
}

export interface SearchQuery {
  keyword: string;
  language: string;
}