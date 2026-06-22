from pydantic import BaseModel, HttpUrl
from datetime import datetime
from typing import Optional

class ArticleBase(BaseModel):
    """
    Shared attributes for an article node.
    """
    title: str
    source: str
    url: str  
    language: str
    snippet: Optional[str] = None

class ArticleCreate(ArticleBase):
    """
    Schema used strictly when receiving data to insert into the database.
    It inherits all properties from ArticleBase.
    """
    pass

class ArticleResponse(ArticleBase):
    """
    Defines the exact JSON payload structure returned to the frontend client.
    Includes the database-generated ID and creation timestamp.
    """
    id: int
    saved_at: datetime

   
    # to convert database object straight into JSON.
    model_config = {
        "from_attributes": True
    }