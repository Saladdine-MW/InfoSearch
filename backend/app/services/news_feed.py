import os
import logging
import httpx
from typing import List, Dict, Any

# logging to monitor external API connections and catch errors
logger = logging.getLogger(__name__)


NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
BASE_URL = "https://newsapi.org/v2/everything"

async def fetch_global_news(keyword: str, language: str = "en") -> List[Dict[str, Any]]:
    """
    Asynchronously queries the external NewsAPI index for a given keyword 
    and language restriction, returning a clean, normalized list of articles.
    """
    if not NEWS_API_KEY:
        logger.error("NEWS_API_KEY is missing. Please add it to your environment or .env file.")
        return []

   
    params = {
        "q": keyword,
        "language": language,
        "sortBy": "publishedAt",  
        "pageSize": 15,           
        "apiKey": NEWS_API_KEY
    }

   
    # This keeps the network socket open only during the execution block 
    # and prevents standard synchronous blocking across FastAPI threads.
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            response = await client.get(BASE_URL, params=params)
            
            # Catch bad HTTP status codes before trying to read JSON
            response.raise_for_status()
            data = response.json()
            
            # if it's -> NewsAPI returns an inner status payload that we must verify
            if data.get("status") != "ok":
                logger.warning(f"NewsAPI error payload received: {data.get('message', 'Unknown Error')}")
                return []
                
            normalized_articles = []
            for item in data.get("articles", []):
                # Skip broken payloads where essential data fields are missing
                if not item.get("title") or not item.get("url"):
                    continue
                    
                # Normalize the data structure
                normalized_articles.append({
                    "title": item["title"],
                    "source": item.get("source", {}).get("name", "Unknown Source"),
                    "url": item["url"],
                    "language": language,
                    "snippet": item.get("description", "")
                })
                
            return normalized_articles

        except httpx.HTTPStatusError as exc:
            logger.error(f"HTTP error occurred while calling NewsAPI: {exc.response.status_code} - {exc.response.text}")
            return []
        except httpx.RequestError as exc:
            logger.error(f"Network error occurred while connecting to NewsAPI: {exc}")
            return []
        except Exception as exc:
            logger.error(f"Unexpected error parsing news feed payloads: {exc}")
            return []