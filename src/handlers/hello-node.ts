import type { Context } from "aws-lambda";

/**
 * Hello World - Node.js runtime (pour comparer avec Bun)
 */
export async function handler(event: unknown, context: Context) {
	console.log("Event:", JSON.stringify(event, null, 2));

	return {
		message: "Hello from Node.js!",
		runtime: "Node.js",
		nodeVersion: process.version,
		requestId: context.awsRequestId,
		timestamp: new Date().toISOString(),
	};
}
