# Certificate Registry Solidity Project

This project is a small blockchain certificate verification system. An institution owner can issue certificates to student wallet addresses, revoke invalid certificates, and let anyone verify a certificate by its ID.

## Features

- Owner-only certificate issuing and revocation
- Certificate storage using structs and mappings
- Certificate ID list using an array
- Public verification without changing blockchain state
- Events for issuing, revoking, and ownership transfer
- Automated tests for success cases, access control, validation, revocation, and ownership transfer

## Smart Contract Concepts Used

- `struct` for certificate data
- `mapping` for fast certificate lookup
- `modifier` for owner-only access control
- `event` logs for important actions
- `require` validation
- `view` functions for read-only verification
- `keccak256` for unique certificate IDs

## Project Structure

```text
contracts/CertificateRegistry.sol       Main Solidity smart contract
test/CertificateRegistry.ts             Automated Hardhat tests
scripts/deploy.ts                       Simple deployment script
ignition/modules/CertificateRegistry.ts Hardhat Ignition deployment module
hardhat.config.ts                       Hardhat configuration
```

## Commands

Install dependencies:

```bash
npm install
```

Compile the contract:

```bash
npm run build
```

Run tests:

```bash
npm test
```

Deploy to the local Hardhat simulated network:

```bash
npm run deploy
```

## How It Works

1. The deployer becomes the contract owner.
2. The owner calls `issueCertificate` with the student address and course data.
3. The contract creates a unique certificate ID using `keccak256`.
4. Anyone can call `verifyCertificate` with the certificate ID.
5. If a certificate is revoked, verification returns `valid = false`.

## Exam Presentation Points

- Explain why certificates are stored on chain: public verification and tamper resistance.
- Explain why only the owner can issue or revoke: access control protects trust.
- Explain why events are useful: applications can listen for issued and revoked certificates.
- Explain why metadata is stored as a URI: large documents should be stored off chain, while the blockchain stores proof and references.
- Show `npm test` output to prove the contract behavior.
