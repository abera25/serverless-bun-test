#!/usr/bin/env bun

/**
 * Build script pour AWS Lambda
 *
 * Le layer Bun est géré par @serverless-bun/layer
 * On ne compile que le code des fonctions
 */

import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { $ } from "bun";

const FUNCTIONS_DIR = "./dist/functions";

// Fonctions à builder
const BUN_FUNCTIONS = ["hello", "get-item", "create-item"];
const NODE_FUNCTIONS = ["hello-node"];

console.log("🚀 Building Lambda functions...\n");

// 1. Nettoyer
console.log("📁 Cleaning dist...");
if (existsSync(FUNCTIONS_DIR)) {
	await rm(FUNCTIONS_DIR, { recursive: true });
}
await mkdir(FUNCTIONS_DIR, { recursive: true });

// 2. Build des fonctions Bun
console.log("⚡ Bundling Bun functions...");
for (const fn of BUN_FUNCTIONS) {
	await mkdir(`${FUNCTIONS_DIR}/${fn}`, { recursive: true });
	await $`bun build ./src/handlers/${fn}.ts --outfile=${FUNCTIONS_DIR}/${fn}/index.js --target=bun --minify`;
	await $`cd ${FUNCTIONS_DIR}/${fn} && zip -r ../${fn}.zip .`;

	const size = Bun.file(`${FUNCTIONS_DIR}/${fn}.zip`).size;
	console.log(`   ${fn}: ${(size / 1024).toFixed(2)} KB`);
}

// 3. Build des fonctions Node.js (CommonJS format)
console.log("\n⚡ Bundling Node.js functions...");
for (const fn of NODE_FUNCTIONS) {
	await mkdir(`${FUNCTIONS_DIR}/${fn}`, { recursive: true });
	await $`bun build ./src/handlers/${fn}.ts --outfile=${FUNCTIONS_DIR}/${fn}/index.js --target=node --minify --format=cjs`;
	await $`cd ${FUNCTIONS_DIR}/${fn} && zip -r ../${fn}.zip .`;

	const size = Bun.file(`${FUNCTIONS_DIR}/${fn}.zip`).size;
	console.log(`   ${fn}: ${(size / 1024).toFixed(2)} KB`);
}

console.log("\n✅ Build complete!");
