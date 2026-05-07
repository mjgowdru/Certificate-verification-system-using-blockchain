import os
import sys

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from blockchain import store_certificate_hash, verify_certificate_hash
import uuid

cert_hash = "testhash_" + str(uuid.uuid4())
student_name = "Test Student"

print(f"Storing hash: {cert_hash}")
tx_hash = store_certificate_hash(cert_hash, student_name)
print(f"Tx hash: {tx_hash}")

print(f"Verifying hash: {cert_hash}")
print(f"Contract address: {contract.address}")
code = __import__('backend.blockchain', fromlist=['web3']).web3.eth.get_code(contract.address)
print(f"Contract code length: {len(code)}")

