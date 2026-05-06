from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
import os
import io
import zipfile
from werkzeug.utils import secure_filename
import uuid
from datetime import datetime

from hash_generator import generate_certificate_hash
from blockchain import store_certificate_hash, verify_certificate_hash
from qr_generator import generate_qr
from models import certificates_col, get_certificate_by_id, get_certificate_by_student_id, get_all_transactions, get_dashboard_stats
import PIL.Image
from pyzbar.pyzbar import decode


app = Flask(__name__)
CORS(app) # Enable CORS for frontend

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads', 'pdfs')
QR_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads', 'qr')
PHOTO_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads', 'photos')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(QR_FOLDER, exist_ok=True)
os.makedirs(PHOTO_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['PHOTO_FOLDER'] = PHOTO_FOLDER
app.config['QR_FOLDER'] = QR_FOLDER

@app.route('/upload-certificate', methods=['POST'])
def upload_certificate():
    if 'file' not in request.files:
        return jsonify({"error": "No certificate file provided"}), 400
        
    file = request.files['file']
    student_photo = request.files.get('student_photo')
    
    student_name = request.form.get('student_name', 'Unknown Student')
    student_id = request.form.get('student_id', 'UNKNOWN_ID')
    course = request.form.get('course', 'Unknown Course')
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file:
        # Save PDF
        filename = secure_filename(f"{student_id}_{file.filename}")
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Save Photo if provided
        photo_filename = None
        if student_photo and student_photo.filename != '':
            photo_filename = f"{student_id}_{secure_filename(student_photo.filename)}"
            photo_filepath = os.path.join(app.config['PHOTO_FOLDER'], photo_filename)
            student_photo.save(photo_filepath)
        
        # 1. Generate SHA-256 Hash
        cert_hash = generate_certificate_hash(filepath)
        
        # 2. Store on Blockchain
        tx_hash = store_certificate_hash(cert_hash, student_name)
        if not tx_hash:
             return jsonify({"error": "Failed to store on blockchain"}), 500
             
        # 3. Generate QR code & ID
        cert_id = str(uuid.uuid4())
        qr_filename = generate_qr(cert_id)
        
        # 4. Save to Database
        record = {
            "certificate_id": cert_id,
            "student_id": student_id,
            "student_name": student_name,
            "course": course,
            "certificate_path": filename,
            "hash": cert_hash,
            "blockchain_tx": tx_hash,
            "qr_code": qr_filename,
            "student_photo": photo_filename,
            "upload_date": datetime.utcnow()
        }
        certificates_col.insert_one(record)
        
        return jsonify({
            "message": "Certificate uploaded and secured on blockchain successfully",
            "certificate_id": cert_id,
            "hash": cert_hash,
            "transaction_hash": tx_hash,
            "qr_code_url": f"/qr/{qr_filename}",
            "photo_url": f"/photo/{photo_filename}" if photo_filename else None
        }), 201

@app.route('/verify-certificate', methods=['POST'])
def verify_certificate():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files['file']
    
    # Generate Hash
    file_bytes = file.read()
    cert_hash = generate_certificate_hash(file_bytes)
    
    # Verify Hash on Blockchain
    is_valid, student_name, timestamp = verify_certificate_hash(cert_hash)
    
    if is_valid:
        # Fetch photo from DB based on hash
        db_record = certificates_col.find_one({"hash": cert_hash})
        photo_url = None
        course_name = "Unknown Course"
        cert_id = None
        student_id = None
        pdf_url = None
        if db_record:
            if db_record.get('student_photo'):
                photo_url = f"/photo/{db_record['student_photo']}"
            course_name = db_record.get('course', 'Unknown Course')
            cert_id = db_record.get('certificate_id')
            student_id = db_record.get('student_id')
            pdf_url = f"/pdf/{db_record['certificate_path']}"

        return jsonify({
            "status": "VALID",
            "message": "Certificate is authentic and matches blockchain record.",
            "hash": cert_hash,
            "details": {
                "student_name": student_name,
                "student_id": student_id,
                "timestamp": timestamp,
                "course": course_name,
                "photo_url": photo_url,
                "certificate_id": cert_id,
                "pdf_url": pdf_url
            }
        }), 200
    else:
        return jsonify({
            "status": "TAMPERED",
            "message": "Certificate has been modified or does not exist.",
            "hash": cert_hash
        }), 400

@app.route('/verify-id/<cert_id>', methods=['GET'])
def verify_id(cert_id):
    db_record = certificates_col.find_one({"certificate_id": cert_id})
    if not db_record:
        return jsonify({
            "status": "TAMPERED",
            "message": "Certificate ID not found in database. Possible fake QR code.",
            "hash": "UNKNOWN"
        }), 404
        
    cert_hash = db_record.get('hash')
    
    # Verify Hash on Blockchain
    is_valid, student_name, timestamp = verify_certificate_hash(cert_hash)
    
    if is_valid:
        photo_url = f"/photo/{db_record['student_photo']}" if db_record.get('student_photo') else None
        pdf_url = f"/pdf/{db_record['certificate_path']}" if db_record.get('certificate_path') else None
        
        return jsonify({
            "status": "VALID",
            "message": "Certificate identity verified via blockchain ledger.",
            "hash": cert_hash,
            "details": {
                "student_name": student_name,
                "student_id": db_record.get('student_id'),
                "timestamp": timestamp,
                "course": db_record.get('course', 'Unknown Course'),
                "photo_url": photo_url,
                "certificate_id": cert_id,
                "pdf_url": pdf_url
            }
        }), 200
    else:
        return jsonify({
            "status": "TAMPERED",
            "message": "Blockchain mismatch! The ledger does not recognize this certificate.",
            "hash": cert_hash
        }), 400

@app.route('/certificate/<cert_id>', methods=['GET'])
def get_certificate(cert_id):
    cert = get_certificate_by_id(cert_id)
    if cert:
        return jsonify(cert), 200
    return jsonify({"error": "Not found"}), 404

@app.route('/admin/search/<student_id>', methods=['GET'])
def search_student(student_id):
    cert = get_certificate_by_student_id(student_id)
    if cert:
        # Resolve URLs
        cert['photo_url'] = f"/photo/{cert['student_photo']}" if cert.get('student_photo') else None
        cert['pdf_url'] = f"/pdf/{cert['certificate_path']}" if cert.get('certificate_path') else None
        cert['qr_url'] = f"/qr/{cert['qr_code']}" if cert.get('qr_code') else None
        return jsonify(cert), 200
    return jsonify({"error": "Student ID not found"}), 404

@app.route('/admin/download/package/<student_id>', methods=['GET'])
def download_package(student_id):
    cert = get_certificate_by_student_id(student_id)
    if not cert:
        return jsonify({"error": "Student ID not found"}), 404
        
    memory_file = io.BytesIO()
    with zipfile.ZipFile(memory_file, 'w', zipfile.ZIP_DEFLATED) as zf:
        # Add Certificate
        if cert.get('certificate_path'):
            cert_path = os.path.join(app.config['UPLOAD_FOLDER'], cert['certificate_path'])
            if os.path.exists(cert_path):
                zf.write(cert_path, f"certificate/{cert['certificate_path']}")
                
        # Add Photo
        if cert.get('student_photo'):
            photo_path = os.path.join(app.config['PHOTO_FOLDER'], cert['student_photo'])
            if os.path.exists(photo_path):
                zf.write(photo_path, f"student_photo/{cert['student_photo']}")
                
        # Add QR
        if cert.get('qr_code'):
            qr_path = os.path.join(app.config['QR_FOLDER'], cert['qr_code'])
            if os.path.exists(qr_path):
                zf.write(qr_path, f"qr_code/{cert['qr_code']}")
                
        # Add Info File
        info_content = f"""VERIFICATION DETAILS
--------------------
Student Name: {cert.get('student_name')}
Student ID: {cert.get('student_id')}
Course Name: {cert.get('course')}
Certificate ID: {cert.get('certificate_id')}
SHA-256 Hash: {cert.get('hash')}
Blockchain Transaction Hash: {cert.get('blockchain_tx')}
Verification URL: http://localhost:5173/verify?id={cert.get('certificate_id')}
"""
        zf.writestr('verification_details/verification_info.txt', info_content)
        
    memory_file.seek(0)
    return send_file(
        memory_file,
        mimetype='application/zip',
        as_attachment=True,
        download_name=f"{student_id}_VerificationPackage.zip"
    )

@app.route('/admin/download/certificate/<student_id>', methods=['GET'])
def download_certificate(student_id):
    cert = get_certificate_by_student_id(student_id)
    if not cert or not cert.get('certificate_path'):
        return jsonify({"error": "Certificate not found"}), 404
    return send_from_directory(app.config['UPLOAD_FOLDER'], cert['certificate_path'], as_attachment=True)

@app.route('/admin/download/photo/<student_id>', methods=['GET'])
def download_photo(student_id):
    cert = get_certificate_by_student_id(student_id)
    if not cert or not cert.get('student_photo'):
        return jsonify({"error": "Photo not found"}), 404
    return send_from_directory(app.config['PHOTO_FOLDER'], cert['student_photo'], as_attachment=True)

@app.route('/admin/download/qr/<student_id>', methods=['GET'])
def download_qr_admin(student_id):
    cert = get_certificate_by_student_id(student_id)
    if not cert or not cert.get('qr_code'):
        return jsonify({"error": "QR code not found"}), 404
    return send_from_directory(app.config['QR_FOLDER'], cert['qr_code'], as_attachment=True)

@app.route('/upload-qr', methods=['POST'])
def upload_qr():
    if 'file' not in request.files:
        return jsonify({"error": "No QR image uploaded"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    try:
        # Read the image and decode the QR
        image = PIL.Image.open(file.stream)
        decoded_objects = decode(image)
        
        if not decoded_objects:
            return jsonify({
                "status": "TAMPERED",
                "message": "No QR code found in the image or could not decode.",
                "hash": "UNKNOWN"
            }), 400
            
        decoded_text = decoded_objects[0].data.decode('utf-8')
        
        # Check if the QR contains URL or just ID
        cert_id = decoded_text
        if "?id=" in decoded_text:
            cert_id = decoded_text.split("?id=")[-1]
            
        # Verify the ID
        return verify_id(cert_id)
        
    except Exception as e:
        return jsonify({
            "status": "TAMPERED",
            "message": f"Error decoding QR image: {str(e)}",
            "hash": "UNKNOWN"
        }), 400

@app.route('/transactions', methods=['GET'])
def get_transactions():
    txs = get_all_transactions()
    return jsonify(txs), 200

@app.route('/stats', methods=['GET'])
def get_stats():
    stats = get_dashboard_stats()
    return jsonify(stats), 200

@app.route('/qr/<filename>', methods=['GET'])
def serve_qr(filename):
    return send_from_directory(QR_FOLDER, filename)

@app.route('/photo/<filename>', methods=['GET'])
def serve_photo(filename):
    return send_from_directory(PHOTO_FOLDER, filename)

@app.route('/pdf/<filename>', methods=['GET'])
def serve_pdf(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
