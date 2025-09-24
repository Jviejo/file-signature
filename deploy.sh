#!/bin/bash

# Script to deploy the file-signature repository to GitHub
# Usage: ./deploy.sh

set -e

echo "🚀 Deploying file-signature repository to GitHub..."

# Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI (gh) is not installed. Please install it first:"
    echo "   brew install gh"
    echo "   or visit: https://cli.github.com/"
    exit 1
fi

# Check if user is authenticated with GitHub
if ! gh auth status &> /dev/null; then
    echo "❌ Not authenticated with GitHub. Please run:"
    echo "   gh auth login"
    exit 1
fi

# Add all files to git
echo "📁 Adding files to git..."
git add .

# Check if there are any changes to commit
if git diff --staged --quiet; then
    echo "ℹ️  No changes to commit."
else
    # Create initial commit
    echo "💾 Creating initial commit..."
    git commit -m "Initial commit: File Hash Registry DApp

- Smart contract for file hash registration and verification
- Next.js frontend with file upload and blockchain verification
- Complete development setup with Foundry and Next.js
- Comprehensive documentation and deployment scripts"
fi

# Create repository on GitHub
echo "🌐 Creating repository on GitHub..."
gh repo create file-signature --public --description "A decentralized application for registering and verifying file hashes on the blockchain using Ethereum smart contracts" --source=. --remote=origin --push

echo "✅ Repository successfully created and pushed to GitHub!"
echo "🔗 Repository URL: https://github.com/$(gh api user --jq .login)/file-signature"
echo ""
echo "📋 Next steps:"
echo "   1. Visit the repository URL to verify the upload"
echo "   2. Set up GitHub Pages if needed"
echo "   3. Configure any necessary secrets or environment variables"
echo "   4. Add collaborators if needed"
