#!/usr/bin/env node
import { DecisionLogClient, DecisionLogError } from "@decision-log/sdk";

const [method, path, jsonBody] = process.argv.slice(2);
if (!method || !path || method === "help" || method === "--help") {
  console.log(`decision-log <GET|POST> <REST path> [JSON body]\n\nEnvironment:\n  DECISION_LOG_API_KEY\n  DECISION_LOG_API_URL (default https://www.decisionlog.ai/api/v1)`);
  process.exit(0);
}

const client = new DecisionLogClient({
  apiKey: process.env.DECISION_LOG_API_KEY,
  baseUrl: process.env.DECISION_LOG_API_URL
});

try {
  const result = await client.request(method.toUpperCase(), path, {
    body: jsonBody === undefined ? undefined : JSON.parse(jsonBody),
    idempotencyKey: process.env.DECISION_LOG_IDEMPOTENCY_KEY
  });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  if (error instanceof DecisionLogError) {
    console.error(JSON.stringify({ error: error.code ?? "request_failed", message: error.message, status: error.status, requestId: error.requestId }));
    process.exit(error.status === 429 ? 75 : error.status === 401 || error.status === 403 ? 77 : 1);
  }
  throw error;
}
