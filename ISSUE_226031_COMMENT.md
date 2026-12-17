Thanks to the maintainers for the review and for the recommendation to ship TransRouter as an independent provider plugin rather than in core. We are following that route.

The plugin is being developed at https://github.com/studentrohman/transrouter-openclaw (package `openclaw-transrouter`). It uses `registerProvider` with API-key auth, `liveModelDiscovery` against `GET /v1/models`, and the existing `openai-completions` transport.

Current state: type-check and mocked unit tests pass against `openclaw@2026.12.14`. It has not yet been verified with a live key or a real Gateway turn, and it is not yet published to ClawHub; we plan to publish there once those checks are done.

Do you have any additional recommendations before we publish?
