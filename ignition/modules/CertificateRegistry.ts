import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const CertificateRegistryModule = buildModule("CertificateRegistryModule", (m) => {
  const institutionName = m.getParameter(
    "institutionName",
    "Exam Certificate Authority",
  );

  const registry = m.contract("CertificateRegistry", [institutionName]);

  return { registry };
});

export default CertificateRegistryModule;
