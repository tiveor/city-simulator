#!/bin/bash

# City Simulator - Deploy to tiveor.github.io
set -e

PROJECT_NAME="city-simulator"
DEPLOY_TARGET_DIR="$HOME/dev/tiveor/tiveor.github.io"

echo "Building $PROJECT_NAME..."
npm run build

if [ ! -d "dist" ]; then
    echo "Error: dist folder not generated"
    exit 1
fi

echo "Cleaning previous deployment..."
rm -rf "$DEPLOY_TARGET_DIR/public/$PROJECT_NAME"

echo "Copying files..."
mkdir -p "$DEPLOY_TARGET_DIR/public/$PROJECT_NAME"
cp -r dist/* "$DEPLOY_TARGET_DIR/public/$PROJECT_NAME/"

echo "Committing and pushing..."
cd "$DEPLOY_TARGET_DIR"
git add "public/$PROJECT_NAME"
git commit -m "Deploy: $PROJECT_NAME - $(date '+%Y-%m-%d %H:%M:%S')"
git push

echo "Done! Deployed to tiveor.github.io/$PROJECT_NAME"
