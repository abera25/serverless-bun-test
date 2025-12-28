/**
 * Hello World - Bun runtime (format fetch)
 */
export function fetch(request: Request): Response {
	const url = new URL(request.url);
	const name = url.searchParams.get("name") || "World";

	return Response.json({
		message: `Hello, ${name}!`,
		runtime: "Bun",
		bunVersion: Bun.version,
		timestamp: new Date().toISOString(),
	});
}
