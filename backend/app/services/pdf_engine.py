import io
import logging
import httpx
from bs4 import BeautifulSoup
from weasyprint import HTML

logger = logging.getLogger(__name__)

async def generate_article_pdf(url: str) -> io.BytesIO:
    """
    Asynchronously extracts core content from a target URL, sanitizes the layout,
    injects it into an executive print stylesheet, and compiles a searchable PDF binary stream.
    """
    # 1. Fetch the raw webpage content
    # We add a common browser User-Agent header here to make sure our request goes through smoothly.
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }

    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        try:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            raw_html = response.text
        except Exception as e:
            logger.error(f"Failed to fetch original article markup from {url}: {e}")
            raise RuntimeError(f"Could not reach origin article source: {str(e)}")

    # 2. Extract and sanitize web content using BeautifulSoup
    # We use 'lxml' as the parsing backend because it's significantly faster than standard 'html.parser'
    soup = BeautifulSoup(raw_html, "lxml")
    
    # Isolate the main document headline
    title = "Untitled Article"
    if soup.find("h1"):
        title = soup.find("h1").get_text(strip=True)
    elif soup.title:
        title = soup.title.get_text(strip=True)

    # Isolate core paragraph blocks (stripping navigation menus, ads, and sidebars)
    paragraphs = soup.find_all("p")
    sanitized_body_blocks = []
    
    for p in paragraphs:
        text = p.get_text(strip=True)
        # Skip empty paragraph fragments, cookie banner statements, or extremely short text snippets
        if len(text) > 30:
            sanitized_body_blocks.append(f"<p>{text}</p>")

    # Combine extracted paragraph list into a single markup string
    compiled_body_html = "\n".join(sanitized_body_blocks)
    
    if not sanitized_body_blocks:
        compiled_body_html = "<p>Text content could not be cleanly extracted from this source domain configuration.</p>"

    # 3. Inject content into a semantic HTML print template
    # The CSS uses '@page' properties to define real printed page layouts dynamically.
    print_ready_html = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>{title}</title>
        <style>
            @page {{
                size: A4;
                margin: 20mm 15mm 20mm 15mm;
                @bottom-right {{
                    content: "Page " counter(page);
                    font-size: 8pt;
                    color: #718096;
                    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                }}
                @bottom-left {{
                    content: "Source Archive: {url}";
                    font-size: 8pt;
                    color: #718096;
                    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }}
            }}
            
            body {{
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                line-height: 1.6;
                color: #2d3748;
                margin: 0;
            }}
            
            h1 {{
                font-size: 22pt;
                color: #1a365d;
                margin-top: 0;
                margin-bottom: 5px;
                line-height: 1.2;
            }}
            
            .metadata-divider {{
                border-top: 1px solid #e2e8f0;
                margin-top: 15px;
                margin-bottom: 25px;
            }}
            
            p {{
                font-size: 10.5pt;
                text-align: justify;
                margin-top: 0;
                margin-bottom: 14px;
                text-indent: 20px;
            }}
        </style>
    </head>
    <body>
        <h1>{title}</h1>
        <div class="metadata-divider"></div>
        
        <div class="content-stream">
            {compiled_body_html}
        </div>
    </body>
    </html>
    """

    # 4. Compile the HTML string directly to a PDF Binary Stream
    # Instead of saving a file to local storage, we compile it directly into an 
    # in-memory buffer (BytesIO) and stream it straight to the cl browser.
    pdf_buffer = io.BytesIO()
    try:
        HTML(string=print_ready_html).write_pdf(pdf_buffer)
        pdf_buffer.seek(0)  # Reset the stream cursor back to the beginning of the file
        return pdf_buffer
    except Exception as e:
        logger.error(f"WeasyPrint failed to compile PDF binary stream: {e}")
        raise RuntimeError(f"PDF compilation sub-system failure: {str(e)}")