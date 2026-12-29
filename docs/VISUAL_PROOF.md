# Visual Proof — Phase 1 (design review)

Media-first UI behind `NEXT_PUBLIC_FF_VISUAL_PROOF=true` (default off).
The value is inlined at build time: rebuild after changing it.

## Run locally

```bash
NEXT_PUBLIC_FF_VISUAL_PROOF=true NEXT_PUBLIC_FF_DEMO_DATA=true npm run dev
NEXT_PUBLIC_FF_VISUAL_PROOF=true npx playwright test tests/e2e/visual-proof.spec.ts
```

Screens: `/`, `/waitlist`, `/professionals`, `/professional/1`, `/demo/visual-proof`.

## Rules

- No persistence, uploads, migrations or new APIs. Media comes from local fixtures.
- `public/visual-proof-demo/` holds self-made illustrations and one silent clip. They show no real work.
- Product screens show fixtures only in demo mode. The landing page shows one labeled illustration.
- Outside demo mode, mock and seed profiles are hidden from these screens.
- Sample profiles never show ratings, reviews, verification, metrics or prices.
- Performance facts need at least 5 completed jobs (`lib/visual-proof/trust.ts`).
- `toPublicMedia` drops evidence, unapproved, unconsented and signed media.
- Region state in the UI is a hint; `POST /api/requests` still enforces the gate.

## Rollback

Unset `NEXT_PUBLIC_FF_VISUAL_PROOF` and rebuild/redeploy. There is no data to remove.
