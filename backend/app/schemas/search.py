from pydantic import BaseModel, Field

class SearchQuery(BaseModel):
    """
    Validates the incoming search criteria payload from the frontend.
    """
    keyword: str = Field(
        ..., 
        description="The keyword or exact phrase to look up in news feeds.",
        min_length=1,
        examples=["war in Ukraine"]
    )
    language: str = Field(
        "en", 
        description="ISO 639-1 language code filter (e.g., 'en', 'fr', 'es').",
        min_length=2,
        max_length=2,
        examples=["fr"]
    )