from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database.database import Base

class Article(Base):
    """
    SQLAlchemy model representing an ingested/bookmarked news article 
    stored in the local database.
    """
    __tablename__ = "articles"

    
    id = Column(Integer, primary_key=True, index=True)
    
    
    title = Column(String, nullable=False)
    source = Column(String, nullable=False)
    
    
    url = Column(String, unique=True, nullable=False, index=True)
    
   
    language = Column(String(10), nullable=False)
    
    
    snippet = Column(Text, nullable=True)
    
    
    saved_at = Column(DateTime(timezone=True), server_default=func.now())