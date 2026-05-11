#!/bin/bash
# CalcAI Pro Build Script - Obfuscation & Minification
#
# Model: opencode/minimax-m2.5-free
# Tool: opencode
# Prompt: Build script for obfuscating Chrome extension

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD_DIR="$SCRIPT_DIR/dist"
SRC_DIR="$SCRIPT_DIR"

echo "=== CalcAI Pro Build Script ==="
echo ""

# Clean build directory
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

# Check for required tools
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 not found. Installing..."
        npm install -g $2
    fi
}

# Install dependencies if needed
if [ ! -d "$SCRIPT_DIR/node_modules" ]; then
    echo "📦 Installing dependencies..."
    cd "$SCRIPT_DIR"
    npm init -y
    npm install javascript-obfuscator terser --save-dev
fi

# Copy manifest
cp "$SRC_DIR/manifest.json" "$BUILD_DIR/"

# Copy and obfuscate calculator.js
echo "🔒 Obfuscating calculator.js..."
npx javascript-obfuscator "$SRC_DIR/calculator.js" \
    --output "$BUILD_DIR/calculator.js" \
    --compact true \
    --control-flow-flattening true \
    --control-flow-flattening-threshold 0.75 \
    --dead-code-injection true \
    --dead-code-injection-threshold 0.4 \
    --string-array true \
    --string-array-encoding 'base64' \
    --string-array-threshold 0.75 \
    --split-strings true \
    --split-strings-chunk-length 3 \
    --disable-console-output false \
    --debug-protection false \
    --domain-lock [] \
    --identifier-names-generator 'hexadecimal' \
    --rename-globals false \
    --self-defending false \
    --force-transform-strings true \
    --reserved-names [] \
    --rotate-string-array true

# Minify HTML
echo "📦 Minifying popup.html..."
npx terser "$SRC_DIR/popup.html" \
    --output "$BUILD_DIR/popup.html" \
    --compress \
    --mangle \
    --format quote_style=1

# Copy icon
cp "$SRC_DIR/icon.png" "$BUILD_DIR/"

echo ""
echo "=== Build Complete ==="
echo "📁 Output: $BUILD_DIR"
echo ""
echo "Protected files:"
ls -la "$BUILD_DIR"
echo ""
echo "To test the extension:"
echo "1. Open chrome://extensions/"
echo "2. Enable Developer mode"
echo "3. Load unpacked: $BUILD_DIR"
