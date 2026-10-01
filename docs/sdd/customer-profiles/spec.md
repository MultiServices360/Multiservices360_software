# Spec: customer-profiles (concat mirror)

Locked proposal: `docs/sdd/customer-profiles/proposal.md`. Full spec: `specs/customer-profiles/spec.md`.

**Baseline:** `Customer` auto-created by WhatsApp on assign; no usuario, no UI, no picker.

| Req | Rule |
|-----|------|
| Usuario | MUST be unique; trim, strip `@`, lowercase, `[a-z0-9._]{3,30}` |
| Create | MUST require usuario + name + E.164 WhatsApp; MUST reject a WhatsApp owned by another customer |
| Search | MUST paginate; `q` matches usuario / name / WhatsApp (digits too); filter with/without usuario |
| Profile | MUST show purchases, total Bs, last purchase, active slots, recent purchases from `Sale` |
| Assign pick | Picked customer MUST drive slot + Sale WhatsApp and customerId |
| Assign manual | MUST keep legacy behavior; optional usuario set on the resolved customer; taken usuario MUST abort with no Sale |

**Scenarios:** normalize `@JuanPogo`; duplicate usuario 409; create happy; WhatsApp in use; find `juanp`; find `71200401`; 2×22 = 44 Bs; empty profile; repeat sale by pick; first sale creates usuario; usuario taken aborts assign.
