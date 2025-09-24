# DApp Application Specification

## Overview
This is a decentralized application (DApp) built with Next.js and TypeScript for interacting with smart contracts.

## Architecture
- **Frontend**: Next.js with TypeScript
- **Smart Contracts**: Located in ../sc directory
- **Styling**: PostCSS configuration present

## Key Features
- Web3 integration for blockchain interaction
- Modern React-based user interface
- TypeScript for type safety
- ESLint configuration for code quality

## Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint checks
- `npm run typecheck` - Run TypeScript checks

## Project Structure
```
dapp/
├── src/                 # Source code
├── public/             # Static assets
├── package.json        # Dependencies and scripts
├── next.config.ts      # Next.js configuration
├── tsconfig.json       # TypeScript configuration
└── eslint.config.mjs   # ESLint configuration
```

## Smart Contract Integration
The application connects to smart contracts deployed via the deployment scripts in the ../sc directory.