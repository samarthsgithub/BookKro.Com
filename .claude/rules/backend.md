---
paths:
  - "server/**"
---
# Backend rules
- Layers: routes -> controllers -> services -> repositories. Business rules live in services only.
- Services receive repositories and a clock through their constructor, so tests can control time.
- Validate all input at the edge with Zod. No type coercion: `"2"` and `2.5` are not valid ticket counts.
- Seat changes are atomic conditional updates. Never read, calculate in code, then write.
- Booking creation and cancellation change seats and the booking in one transaction.
- Store dates in UTC. Money is an integer in the smallest currency unit.
- One central error handler with a single error shape: `{ error: { code, message } }`.
- Never return password hashes. Role is never taken from a request body.
- Escape user input used in search patterns.
- Configuration comes from environment variables, validated at startup.
