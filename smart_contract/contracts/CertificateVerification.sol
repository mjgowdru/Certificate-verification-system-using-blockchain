// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CertificateVerification {

    struct Certificate {
        string certHash;
        string studentName;
        uint timestamp;
        address issuer;
        bool isValid;
    }

    mapping(string => Certificate) public certificates;
    
    event CertificateAdded(string certHash, string studentName, uint timestamp);
    
    // Only the contract deployer (Admin) might add certificates, 
    // but for simplicity, we allow any address to add certificates in this MVP
    // We could add an owner check here.
    
    function addCertificate(string memory _certHash, string memory _studentName) public {
        require(!certificates[_certHash].isValid, "Certificate already exists!");
        
        certificates[_certHash] = Certificate({
            certHash: _certHash,
            studentName: _studentName,
            timestamp: block.timestamp,
            issuer: msg.sender,
            isValid: true
        });
        
        emit CertificateAdded(_certHash, _studentName, block.timestamp);
    }
    
    function verifyCertificate(string memory _certHash) public view returns (bool, string memory, uint) {
        if(certificates[_certHash].isValid) {
            return (true, certificates[_certHash].studentName, certificates[_certHash].timestamp);
        } else {
            return (false, "", 0);
        }
    }
    
    function getCertificate(string memory _certHash) public view returns (Certificate memory) {
        return certificates[_certHash];
    }
}
