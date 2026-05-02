import { expect } from "chai";
import hre from "hardhat";

const { ethers } = await hre.network.create();

describe("CertificateRegistry", function () {
  async function deployRegistry() {
    const [owner, student, otherAccount] = await ethers.getSigners();
    const registry = await ethers.deployContract("CertificateRegistry", [
      "Baghdad Blockchain Institute",
    ]);

    return { registry, owner, student, otherAccount };
  }

  async function issueSampleCertificate() {
    const fixture = await deployRegistry();

    await fixture.registry.issueCertificate(
      fixture.student.address,
      "Ali Hassan",
      "Solidity Smart Contracts",
      "ipfs://certificate-ali-hassan",
    );

    const certificateId = await fixture.registry.getCertificateIdAt(0);
    return { ...fixture, certificateId };
  }

  it("sets the deployer as owner and stores the institution name", async function () {
    const { registry, owner } = await deployRegistry();

    expect(await registry.owner()).to.equal(owner.address);
    expect(await registry.institutionName()).to.equal("Baghdad Blockchain Institute");
  });

  it("issues a certificate and lets anyone verify it", async function () {
    const { registry, student } = await deployRegistry();

    await expect(
      registry.issueCertificate(
        student.address,
        "Ali Hassan",
        "Solidity Smart Contracts",
        "ipfs://certificate-ali-hassan",
      ),
    ).to.emit(registry, "CertificateIssued");

    const certificateId = await registry.getCertificateIdAt(0);
    const [valid, studentAddress, studentName, courseName, metadataURI, issuedAt, revoked] =
      await registry.verifyCertificate(certificateId);

    expect(await registry.certificateCount()).to.equal(1n);
    expect(valid).to.equal(true);
    expect(studentAddress).to.equal(student.address);
    expect(studentName).to.equal("Ali Hassan");
    expect(courseName).to.equal("Solidity Smart Contracts");
    expect(metadataURI).to.equal("ipfs://certificate-ali-hassan");
    expect(issuedAt).to.be.greaterThan(0n);
    expect(revoked).to.equal(false);
  });

  it("prevents non-owners from issuing certificates", async function () {
    const { registry, student, otherAccount } = await deployRegistry();
    const registryAsOtherAccount = registry.connect(otherAccount) as typeof registry;

    await expect(
      registryAsOtherAccount.issueCertificate(
        student.address,
        "Ali Hassan",
        "Solidity Smart Contracts",
        "ipfs://certificate-ali-hassan",
      ),
    ).to.be.revertedWith("Only owner can call this function");
  });

  it("revokes a certificate and makes verification return invalid", async function () {
    const { registry, certificateId } = await issueSampleCertificate();

    await expect(registry.revokeCertificate(certificateId, "Student record corrected")).to
      .emit(registry, "CertificateRevoked")
      .withArgs(certificateId, "Student record corrected");

    const [valid, , , , , , revoked] = await registry.verifyCertificate(certificateId);

    expect(valid).to.equal(false);
    expect(revoked).to.equal(true);
  });

  it("rejects invalid certificate input", async function () {
    const { registry, student } = await deployRegistry();

    await expect(
      registry.issueCertificate(
        ethers.ZeroAddress,
        "Ali Hassan",
        "Solidity Smart Contracts",
        "ipfs://certificate-ali-hassan",
      ),
    ).to.be.revertedWith("Student address is required");

    await expect(
      registry.issueCertificate(
        student.address,
        "",
        "Solidity Smart Contracts",
        "ipfs://certificate-ali-hassan",
      ),
    ).to.be.revertedWith("Student name is required");
  });

  it("transfers ownership to a new account", async function () {
    const { registry, owner, otherAccount } = await deployRegistry();

    await expect(registry.transferOwnership(otherAccount.address))
      .to.emit(registry, "OwnershipTransferred")
      .withArgs(owner.address, otherAccount.address);

    expect(await registry.owner()).to.equal(otherAccount.address);
  });
});
