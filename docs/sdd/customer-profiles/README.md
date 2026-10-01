# Customer profiles — SDD

Internal customer accounts with a unique **usuario**. The first sale asks for the WhatsApp number once; later sales search the usuario and fill name + WhatsApp automatically when assigning a PGSharp slot. The profile shows purchase count, total spent, and active KEYs.

**Status:** written 2026-09-29 before implementation on `feat/customer-profiles`.

## Read this first

| File | What it answers |
|------|-----------------|
| [proposal.md](./proposal.md) | Why, scope, locked business rules |
| [design.md](./design.md) | How it is built (Prisma, API, UI) |
| [spec.md](./spec.md) | Short mirror of every requirement |
| [specs/customer-profiles/spec.md](./specs/customer-profiles/spec.md) | Full Given/When/Then contract |
| [tasks.md](./tasks.md) | Implementation checklist |

## Why not detect the number from the WhatsApp name

WhatsApp usernames (2026) hide the phone number on purpose. The Business API only exposes an opaque business-scoped ID (BSUID) that cannot be converted to a number, and the personal WhatsApp app has no API at all. The only reliable path is asking the customer once (typed or via "compartir contacto") and storing it on their profile.
