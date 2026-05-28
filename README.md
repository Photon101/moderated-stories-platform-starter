# Moderated Stories Platform Starter

This is a small proof-of-work starter for a non-WordPress community platform where members submit uplifting stories, save stories that resonate with them, and interact through moderated reactions and comments.

It focuses on the product rules that matter before a full UI build:

- Profiles can submit stories and keep their own submission history.
- Submitted stories start in moderation and are not public until approved.
- Rejected or draft stories stay out of the public feed.
- Users can save stories without exposing direct messaging.
- Reactions and comments can be kept positive by requiring moderation.
- Moderators get a clear queue and audit trail.

## Included

- `src/community-core.mjs`: in-memory domain core for profiles, stories, moderation, saved stories, reactions, and comments.
- `src/routes-blueprint.mjs`: route map for a custom web app or API implementation.
- `examples/sample-handoff.md`: phase-one build handoff for a buyer.
- `tools/demo.mjs`: demo flow that generates the sample handoff.
- `test/community-core.test.mjs`: executable acceptance tests.

## Validation

```bash
npm test
npm run demo
```

## Intended Buyer Use

Use this as a starting point for a custom MVP build with authentication, a real database, content moderation screens, and a front-end matching a supplied visual direction. It is deliberately not a WordPress template.
