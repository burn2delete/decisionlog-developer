# `@decision-log/cli`

Automation-friendly access to the Decision Log REST API.

```sh
export DECISION_LOG_API_KEY='...'
decision-log GET /decisions
decision-log POST /decisions '{"input":{"title":"Choose queue provider","decisionText":"Use Vercel Queues","rationale":"Native durable delivery"}}'
```

The command never stores credentials locally. Use the live [OpenAPI document](https://www.decisionlog.ai/openapi.json) for paths and request schemas.
