import qrcode
import os
import uuid

def generate_qr(certificate_id, frontend_url="http://localhost:5173"):
    """
    Generates a QR code containing the verification URL for a certificate.
    Saves it to the uploads/qr directory and returns the filename.
    """
    verification_url = f"{frontend_url}/verify?id={certificate_id}"
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(verification_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    
    qr_dir = os.path.join(os.path.dirname(__file__), '..', 'uploads', 'qr')
    if not os.path.exists(qr_dir):
        os.makedirs(qr_dir)
        
    filename = f"qr_{certificate_id}.png"
    filepath = os.path.join(qr_dir, filename)
    
    img.save(filepath)
    return filename
