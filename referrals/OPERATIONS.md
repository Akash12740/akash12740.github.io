# Referral Hub operations

Public registry: referrals/platforms.js. Edit in repository and deploy to publish changes. The browser manager saves drafts and rewards only on the current device; export the registry to publish reviewed changes. It is not a multiuser admin console.

The Worker exposes /referrals/platforms, /referrals/stats and /referrals/go/:slug. Redirects use registered destinations only. Daily click counts are aggregate and may include bots; they do not prove applications or rewards. No visitor identifiers are stored. If the Worker is unavailable, the hub uses direct links.

Scheduled checks run with the existing six-hour career feed schedule. HEAD response status is not proof of eligibility, referral validity or reward entitlement. Some platforms reject HEAD requests; review flagged results manually.

Deployment uses the existing Worker workflow and additive D1 schema. The workflow runs registry and Worker tests before migration and deployment. Verify the workflow and /health after merge. The shared statistics endpoint is public. Rewards remain local and are not synced across devices.

Not implemented: authenticated shared editing and publishing, role-enforced multiuser management, automated discovery of new referral programs, conversion attribution, notifications and deep Career Autopilot integration. These require additional implementation and, for private shared administration, an identity provider and deployment configuration. Never put credentials in the public repository.
