from web3 import Web3
import json
import os

# Connect to local Ganache instance
ganache_url = "http://127.0.0.1:7545"
web3 = Web3(Web3.HTTPProvider(ganache_url))

def get_contract():
    if not web3.is_connected():
        print("Failed to connect to Ethereum node.")
        return None, None

    # We expect the deploy script to write the address here
    contract_info_path = os.path.join(
        os.path.dirname(__file__), 
        '..', 
        'smart_contract', 
        'scripts', 
        'deployedAddress.json'
    )
    
    # And the ABI from compiled artifacts
    abi_path = os.path.join(
        os.path.dirname(__file__), 
        '..', 
        'smart_contract', 
        'artifacts', 
        'contracts', 
        'CertificateVerification.sol', 
        'CertificateVerification.json'
    )

    try:
        with open(contract_info_path, 'r') as f:
            address_info = json.load(f)
            contract_address = address_info['address']
            
        with open(abi_path, 'r') as f:
            contract_json = json.load(f)
            contract_abi = contract_json['abi']
            
        contract = web3.eth.contract(address=contract_address, abi=contract_abi)
        # Setup an account (use the first Ganache account for sending transactions)
        account = web3.eth.accounts[0]
        return contract, account
    except Exception as e:
        print(f"Error loading contract: {e}")
        return None, None

def store_certificate_hash(cert_hash, student_name):
    contract, account = get_contract()
    if not contract:
        return None
        
    try:
        # Build transaction
        tx_hash = contract.functions.addCertificate(cert_hash, student_name).transact({'from': account})
        # Wait for receipt
        receipt = web3.eth.wait_for_transaction_receipt(tx_hash)
        return receipt.transactionHash.hex()
    except Exception as e:
        print(f"Blockchain storage error: {e}")
        return None

def verify_certificate_hash(cert_hash):
    contract, _ = get_contract()
    if not contract:
        return False, None, 0
        
    try:
        # returns (bool isValid, string studentName, uint timestamp)
        is_valid, student_name, timestamp = contract.functions.verifyCertificate(cert_hash).call()
        return is_valid, student_name, timestamp
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Blockchain verification error: {e}")
        return False, None, 0
