import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

interface CreateItemBody {
	id?: string;
	name?: string;
	[key: string]: unknown;
}

interface LambdaContext {
	requestId: string;
	traceId: string;
	functionArn: string;
	deadlineMs: number;
	event: CreateItemBody;
}

/**
 * Create item in DynamoDB - Bun fetch format
 */
export async function fetch(request: Request): Promise<Response> {
	const context = (await request.json()) as LambdaContext;
	const body = context.event;
	const { name, ...rest } = body;

	if (!name) {
		return Response.json({ error: "Missing 'name' parameter" }, { status: 400 });
	}

	const item = {
		id: body.id || crypto.randomUUID(),
		name,
		...rest,
		createdAt: new Date().toISOString(),
	};

	await docClient.send(
		new PutCommand({
			TableName: process.env.TABLE_NAME,
			Item: item,
		}),
	);

	return Response.json({
		item,
		runtime: "Bun",
		bunVersion: Bun.version,
	});
}
