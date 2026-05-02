// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/*
Exam project: Certificate Registry

Deploy constructor example:
"Exam Certificate Authority"

Main idea:
- The deployer is the owner.
- Only the owner can issue and revoke certificates.
- Anyone can verify a certificate using its certificate ID.
*/
contract CertificateRegistry {
    struct Certificate {
        address student;
        string studentName;
        string courseName;
        string metadataURI;
        uint256 issuedAt;
        bool revoked;
    }

    address public owner;
    string public institutionName;
    bytes32[] private certificateIds;

    mapping(bytes32 => Certificate) private certificates;
    mapping(bytes32 => bool) private certificateExists;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event CertificateIssued(bytes32 indexed certificateId, address indexed student, string courseName);
    event CertificateRevoked(bytes32 indexed certificateId, string reason);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor(string memory institutionName_) {
        require(bytes(institutionName_).length > 0, "Institution name is required");

        owner = msg.sender;
        institutionName = institutionName_;

        emit OwnershipTransferred(address(0), msg.sender);
    }

    function certificateCount() external view returns (uint256) {
        return certificateIds.length;
    }

    function issueCertificate(
        address student,
        string calldata studentName,
        string calldata courseName,
        string calldata metadataURI
    ) external onlyOwner returns (bytes32 certificateId) {
        require(student != address(0), "Student address is required");
        require(bytes(studentName).length > 0, "Student name is required");
        require(bytes(courseName).length > 0, "Course name is required");

        certificateId = keccak256(
            abi.encodePacked(
                student,
                studentName,
                courseName,
                metadataURI,
                block.timestamp,
                certificateIds.length
            )
        );

        require(!certificateExists[certificateId], "Certificate already exists");

        certificates[certificateId] = Certificate({
            student: student,
            studentName: studentName,
            courseName: courseName,
            metadataURI: metadataURI,
            issuedAt: block.timestamp,
            revoked: false
        });
        certificateExists[certificateId] = true;
        certificateIds.push(certificateId);

        emit CertificateIssued(certificateId, student, courseName);
    }

    function revokeCertificate(bytes32 certificateId, string calldata reason) external onlyOwner {
        require(certificateExists[certificateId], "Certificate does not exist");
        require(!certificates[certificateId].revoked, "Certificate is already revoked");
        require(bytes(reason).length > 0, "Revocation reason is required");

        certificates[certificateId].revoked = true;

        emit CertificateRevoked(certificateId, reason);
    }

    function getCertificate(bytes32 certificateId) external view returns (Certificate memory) {
        require(certificateExists[certificateId], "Certificate does not exist");
        return certificates[certificateId];
    }

    function getCertificateIdAt(uint256 index) external view returns (bytes32) {
        require(index < certificateIds.length, "Certificate index is out of range");
        return certificateIds[index];
    }

    function verifyCertificate(bytes32 certificateId)
        external
        view
        returns (
            bool valid,
            address student,
            string memory studentName,
            string memory courseName,
            string memory metadataURI,
            uint256 issuedAt,
            bool revoked
        )
    {
        if (!certificateExists[certificateId]) {
            return (false, address(0), "", "", "", 0, false);
        }

        Certificate memory certificate = certificates[certificateId];
        return (
            !certificate.revoked,
            certificate.student,
            certificate.studentName,
            certificate.courseName,
            certificate.metadataURI,
            certificate.issuedAt,
            certificate.revoked
        );
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "New owner address is required");
        require(newOwner != owner, "New owner must be different");

        address previousOwner = owner;
        owner = newOwner;

        emit OwnershipTransferred(previousOwner, newOwner);
    }
}
