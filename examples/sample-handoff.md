# Sample Moderated Stories Handoff

## Public Feed

```json
[
  {
    "id": "story_1",
    "title": "First week at the gym",
    "category": "growth",
    "authorLabel": "Anonymous",
    "reactions": {
      "proud": 0,
      "inspired": 0,
      "respect": 1
    },
    "commentCount": 1,
    "publishedAt": "2026-05-28T01:34:56.850Z"
  }
]
```

## Moderation Queue

```json
{
  "stories": [],
  "comments": []
}
```

## Route Checklist

- POST /profiles - Create a member profile used for submissions, saves, and reactions.
- POST /stories - Submit a story into the moderation queue.
- GET /stories/feed - Return approved public stories only.
- POST /stories/:id/save - Save an approved story to a member profile.
- POST /stories/:id/reactions - Add or update a limited positive reaction.
- POST /stories/:id/comments - Submit a comment into moderation.
- GET /moderation - List pending stories and comments for moderator review.
- POST /moderation/stories/:id - Approve, reject, or request edits for a story.
- POST /moderation/comments/:id - Approve or reject a comment.
