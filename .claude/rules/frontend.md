---
paths:
  - "client/**"
---
# Frontend rules
- Organise by feature (auth, events, bookings, admin). API calls live in one client module, not in components.
- Every data view handles loading, empty, error and success states.
- Sold-out and started events have a disabled Book button with a visible reason.
- Show server error messages to the user in readable form.
- Accessible by default: labelled inputs, keyboard support, visible focus, sufficient contrast.
- Mobile-first responsive layout with Tailwind.
- Test behaviour through the UI (roles and text), not implementation details.
- UI checks are a convenience. The server enforces every rule.
