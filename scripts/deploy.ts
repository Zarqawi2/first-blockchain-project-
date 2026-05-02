import { network } from "hardhat";

const { ethers, networkName } = await network.create();
const [deployer, sampleStudent] = await ethers.getSigners();

console.log(`Deploying CertificateRegistry to ${networkName}...`);
console.log("Deployer:", deployer.address);

const registry = await ethers.deployContract("CertificateRegistry", [
  "Exam Certificate Authority",
]);

await registry.waitForDeployment();

console.log("CertificateRegistry address:", await registry.getAddress());

const studentAddress = sampleStudent?.address ?? deployer.address;
const issueTx = await registry.issueCertificate(
  studentAddress,
  "Demo Student",
  "Solidity Exam Project",
  "ipfs://demo-certificate",
);

await issueTx.wait();

const certificateId = await registry.getCertificateIdAt(0);

console.log("Sample certificate issued to:", studentAddress);
console.log("Sample certificate id:", certificateId);
console.log("Deployment finished.");
