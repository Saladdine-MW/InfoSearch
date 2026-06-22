from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, HttpUrl

from app.services.pdf_engine import generate_article_pdf

router = APIRouter(prefix="/export", tags=["Document Archiving Export"])

# Define a micro-schema just for this specific incoming POST body
class PDFExportRequest(BaseModel):
    url: str

@router.post("/pdf", status_code=status.HTTP_200_OK)
async def export_article_to_pdf(payload: PDFExportRequest):
    """
    Accepts an article link, strips external clutter and ad tracking configurations,
    compiles a verified print-layout HTML node, and streams back an instant PDF binary.
    """
    try:
        # Run our in-memory PDF compiler service
        pdf_stream = await generate_article_pdf(url=payload.url)
        
        # Stream the binary back to the user interface
        # 'media_type="application/pdf"' prompts the browser to handle this as a document,
        # and 'Content-Disposition' commands an immediate download response file wrapper.
        return StreamingResponse(
            pdf_stream,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=intelligence_archive.pdf",
                "Access-Control-Expose-Headers": "Content-Disposition"  # for React to see the filename header
            }
        )
    except RuntimeError as re:
        raise HTTPException(
            status_code=status.HTTP_424_FAILED_DEPENDENCY, 
            detail=str(re)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An administrative failure blocked document compilation processing: {str(e)}"
        )