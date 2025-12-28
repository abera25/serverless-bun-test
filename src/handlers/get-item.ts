import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

interface LambdaContext {
	requestId: string;
	event: { id?: string };
}

/**
 * Get item from DynamoDB - Bun fetch format
 */
export async function fetch(request: Request): Promise<Response> {
	const context = (await request.json()) as LambdaContext;
	const { id } = context.event;

	if (!id) {
		return Response.json({ error: "Missing 'id' parameter" }, { status: 400 });
	}

	const result = await docClient.send(
		new GetCommand({
			TableName: process.env.TABLE_NAME,
			Key: { id },
		}),
	);

	return Response.json({
		item: result.Item || null,
		runtime: "Bun",
		bunVersion: Bun.version,
	});
}
