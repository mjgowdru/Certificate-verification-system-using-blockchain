import os
import sys

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from hash_generator import generate_certificate_hash

# Create a dummy PDF bytes (minimal valid PDF)
dummy_pdf = b"%PDF-1.0\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 3 3]>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000010 00000 n\n0000000053 00000 n\n0000000102 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n149\n%%EOF\n"

# Use real PDF from uploads
pdf_path = os.path.join(os.path.dirname(__file__), 'uploads', 'pdfs', '007_Python_Exam_Notes_10_Marks.pdf')

# Hash via file path
hash1 = generate_certificate_hash(pdf_path)
print("Hash from file path:", hash1)

# Hash via bytes
with open(pdf_path, "rb") as f:
    file_bytes = f.read()

hash2 = generate_certificate_hash(file_bytes)
print("Hash from bytes:", hash2)

if hash1 != hash2:
    print("MISMATCH!")
else:
    print("MATCH!")
