from pymongo import MongoClient
from datetime import datetime
import uuid

# Connect to local MongoDB instance
client = MongoClient('mongodb://localhost:27017/')
db = client['certificate_db']

certificates_col = db['certificates']
admins_col = db['admins']

def get_certificate_by_id(cert_id):
    cert = certificates_col.find_one({"certificate_id": cert_id}, {'_id': 0})
    return cert

def get_certificate_by_student_id(student_id):
    cert = certificates_col.find_one({"student_id": student_id}, {'_id': 0})
    return cert

def get_all_transactions():
    # Return all certificates with their transaction hashes
    return list(certificates_col.find({}, {'_id': 0}).sort('upload_date', -1))

def get_dashboard_stats():
    total_certs = certificates_col.count_documents({})
    verified_certs = total_certs 
    
    recent = list(certificates_col.find({}, {'_id': 0}).sort('upload_date', -1).limit(10))
    
    return {
        "total_certificates": total_certs,
        "verified_certificates": verified_certs,
        "fraud_attempts": 0, # Placeholder
        "recent_uploads": recent
    }
