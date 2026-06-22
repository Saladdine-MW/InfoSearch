from sqlalchemy.orm import Session
from app.models.Article import Article
from app.schemas.article import ArticleCreate

def get_article_by_url(db: Session, url: str):
    """
    Looks up an article by its absolute URL.
    Used primarily to check for duplicates before saving.
    """
    return db.query(Article).filter(Article.url == url).first()

def get_saved_articles(db: Session, skip: int = 0, limit: int = 100):
    """
    Retrieves a list of all bookmarked articles from the database.
    Includes built-in 'skip' and 'limit' offsets for future pagination.
    """
    return db.query(Article).offset(skip).limit(limit).all()

def create_article(db: Session, article_in: ArticleCreate) -> Article:
    """
    Commits a new bookmarked article node to the database.
    """
    # Pydantic schema --> SQLAlchemy Model instance
    db_article = Article(
        title=article_in.title,
        source=article_in.source,
        url=article_in.url,
        language=article_in.language,
        snippet=article_in.snippet
    )
    
    # Stage the insert transaction, commit it to disk, and refresh the instance
    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    
    return db_article

def delete_article(db: Session, article_id: int) -> bool:
    """
    Removes a bookmarked article by its unique database ID.
    Returns True if deletion succeeded, False if the article wasn't found.
    """
    db_article = db.query(Article).filter(Article.id == article_id).first()
    if db_article:
        db.delete(db_article)
        db.commit()
        return True
    return False