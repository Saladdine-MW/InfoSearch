from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.schemas.search import SearchQuery
from app.schemas.article import ArticleCreate, ArticleResponse
from app.services.news_feed import fetch_global_news
from app.crud import article as crud_article

router = APIRouter(prefix="/search", tags=["Intelligence Search"])

@router.post("/live", status_code=status.HTTP_200_OK)
async def get_live_news(query: SearchQuery):
    """
    Queries external global feeds based on the user's targeted keyword and language.
    Does NOT write to the database.
    """
    articles = await fetch_global_news(keyword=query.keyword, language=query.language)
    return {"status": "success", "count": len(articles), "data": articles}

@router.post("/bookmark", response_model=ArticleResponse, status_code=status.HTTP_201_CREATED)
async def bookmark_article(article_in: ArticleCreate, db: Session = Depends(get_db)):
    """
    Saves an article node permanently to the local database repository.
    Enforces duplicate verification checking on the original source URL.
    """
    # Defensive check
    existing_article = crud_article.get_article_by_url(db, url=article_in.url)
    if existing_article:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This article has already been saved to your dashboard references."
        )
        
    return crud_article.create_article(db=db, article_in=article_in)

@router.get("/bookmarks", response_model=List[ArticleResponse], status_code=status.HTTP_200_OK)
async def list_bookmarks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    Retrieves the chronological list of all saved archival items inside the database.
    """
    return crud_article.get_saved_articles(db=db, skip=skip, limit=limit)

@router.delete("/bookmark/{article_id}", status_code=status.HTTP_200_OK)
async def remove_bookmark(article_id: int, db: Session = Depends(get_db)):
    """
    Deletes an article from the dashboard references by its unique database ID.
    """
    success = crud_article.delete_article(db=db, article_id=article_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No article found with ID {article_id}."
        )
    return {"status": "success", "message": "Reference successfully pruned from archives."}