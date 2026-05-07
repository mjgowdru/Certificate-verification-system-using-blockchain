import hashlib
import pdfplumber
import io

def generate_certificate_hash(pdf_file_path_or_bytes):
    """
    Extracts text from a PDF and returns its SHA-256 hash.
    Since we are reading the bytes, we could just hash the file bytes,
    but the prompt states: 'Read uploaded PDF -> Extract text -> Normalize text -> Generate hash'.
    """
    text_content = ""
    
    try:
        if isinstance(pdf_file_path_or_bytes, bytes):
            pdf_stream = io.BytesIO(pdf_file_path_or_bytes)
            with pdfplumber.open(pdf_stream) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        text_content += text
        else:
            with pdfplumber.open(pdf_file_path_or_bytes) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        text_content += text
    except Exception as e:
        # Not a valid PDF or failed to parse (e.g. .docx, corrupted pdf)
        pass
                    
    # Normalize text (remove extra whitespaces, lowercase it to avoid minor formatting differences)
    normalized_text = " ".join(text_content.split()).lower()
    
    # If no text was found (e.g. image-based PDF, or parsing failed), we might just hash the bytes.
    # But let's follow the textual instruction and hash the normalized text.
    if not normalized_text:
        # Fallback to hashing the raw bytes if it's an image-only PDF or another file type
        if isinstance(pdf_file_path_or_bytes, bytes):
            return hashlib.sha256(pdf_file_path_or_bytes).hexdigest()
        else:
            with open(pdf_file_path_or_bytes, 'rb') as f:
                return hashlib.sha256(f.read()).hexdigest()

    # Generate SHA-256 hash
    hash_obj = hashlib.sha256(normalized_text.encode('utf-8'))
    return hash_obj.hexdigest()
