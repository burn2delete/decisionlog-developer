# `@decision-log/sdk`

Typed transport primitives for the Decision Log REST facade. The REST surface is generated from the canonical GraphQL schema; consult the live [OpenAPI document](https://www.decisionlog.ai/openapi.json) for operation paths and payloads.

```ts
import { DecisionLogClient } from "@decision-log/sdk";

const client = new DecisionLogClient({ apiKey: process.env.DECISION_LOG_API_KEY });
const decisions = await client.get("/decisions", { query: { limit: 20 } });
```
