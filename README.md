# File Hash Registry DApp

A decentralized application for registering and verifying file hashes on the blockchain using Ethereum smart contracts.

## Project Structure

```
.
├── dapp/                 # Next.js frontend application
├── sc/                   # Smart contracts (Solidity)
└── README.md
```

## Features

- **File Registration**: Upload files, generate hashes, sign with MetaMask, and register on blockchain
- **File Verification**: Upload files and verify if they were signed by a specific address
- **MetaMask Integration**: Connect wallet and sign transactions
- **Real-time Feedback**: Visual indicators for verification results

## Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask browser extension
- Anvil (from Foundry) for local blockchain

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd 2025/cc/24-sep
```

### 2. Install Smart Contract Dependencies
```bash
cd sc
forge install
```

### 3. Install Frontend Dependencies
```bash
cd ../dapp
npm install
```

## Setup

### 1. Start Local Blockchain
```bash
# Start Anvil on localhost:8545
anvil
```

### 2. Deploy Smart Contract
```bash
cd sc
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 --broadcast
```

Copy the deployed contract address from the output.

### 3. Configure Environment
```bash
cd ../dapp
# Update .env.local with your contract address
NEXT_PUBLIC_CONTRACT_ADDRESS=<YOUR_DEPLOYED_CONTRACT_ADDRESS>
NEXT_PUBLIC_RPC_URL=http://localhost:8545
```

### 4. Configure MetaMask
- Network: Localhost 8545
- Chain ID: 31337
- Currency: ETH
- Import one of Anvil's test accounts using private key

## Development

### Start Frontend Development Server
```bash
cd dapp
npm run dev
```

Visit `http://localhost:3000` to use the application.

### Build for Production
```bash
cd dapp
npm run build
```

## Usage

### File Registration
1. Connect MetaMask wallet
2. Select file to upload
3. Generate and sign file hash
4. Register on blockchain

### File Verification
1. Upload file to verify
2. Enter expected owner address
3. Click "Verify File" to check blockchain
4. View results with color-coded feedback:
   - 🟢 Green: Valid signature
   - 🔴 Red: Invalid/not found
   - 🟡 Orange: Processing

## Smart Contract

The `FileHashRegistry` contract includes:
- `registerFile()`: Register file hash with signature
- `getFileRecord()`: Get file record details
- `verifyFile()`: Verify file ownership
- `getUserFiles()`: Get all files for a user

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Blockchain**: Ethereum, Solidity, Ethers.js
- **Development**: Foundry, Anvil
- **Wallet**: MetaMask integration

## Default Test Configuration

- **Contract**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **RPC**: `http://localhost:8545`
- **Test Private Key**: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

## Troubleshooting

1. **MetaMask Connection Issues**: Ensure network is set to Localhost 8545
2. **Contract Not Found**: Verify contract address in `.env.local`
3. **Transaction Failures**: Check Anvil is running and has sufficient ETH
4. **Build Errors**: Run `npm run build` to check for TypeScript issues