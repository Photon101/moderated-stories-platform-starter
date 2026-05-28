const nowIso = () => new Date().toISOString();

export function createCommunityStore() {
  return {
    profiles: new Map(),
    stories: new Map(),
    comments: new Map(),
    audit: [],
    nextProfile: 1,
    nextStory: 1,
    nextComment: 1,
  };
}

export function createProfile(store, { displayName, ageBand = "unknown" }) {
  if (!displayName || displayName.trim().length < 2) {
    throw new Error("displayName must be at least 2 characters");
  }

  const id = `profile_${store.nextProfile++}`;
  const profile = {
    id,
    displayName: displayName.trim(),
    ageBand,
    savedStoryIds: new Set(),
    createdAt: nowIso(),
  };
  store.profiles.set(id, profile);
  store.audit.push({ type: "profile.created", profileId: id, at: profile.createdAt });
  return profile;
}

export function submitStory(store, { authorId, title, body, category = "personal-win", anonymous = false }) {
  assertProfile(store, authorId);
  if (!title || title.trim().length < 4) throw new Error("title must be at least 4 characters");
  if (!body || body.trim().length < 40) throw new Error("body must be at least 40 characters");

  const id = `story_${store.nextStory++}`;
  const story = {
    id,
    authorId,
    title: title.trim(),
    body: body.trim(),
    category,
    anonymous,
    status: "pending",
    moderationNote: "",
    reactions: new Map(),
    createdAt: nowIso(),
    publishedAt: null,
  };
  store.stories.set(id, story);
  store.audit.push({ type: "story.submitted", storyId: id, authorId, at: story.createdAt });
  return story;
}

export function moderateStory(store, { storyId, moderatorId, decision, note = "" }) {
  const story = assertStory(store, storyId);
  if (!["approved", "rejected", "needs_edits"].includes(decision)) {
    throw new Error("decision must be approved, rejected, or needs_edits");
  }

  story.status = decision;
  story.moderationNote = note.trim();
  if (decision === "approved" && !story.publishedAt) story.publishedAt = nowIso();
  store.audit.push({ type: `story.${decision}`, storyId, moderatorId, at: nowIso() });
  return story;
}

export function saveStory(store, { profileId, storyId }) {
  const profile = assertProfile(store, profileId);
  const story = assertStory(store, storyId);
  if (story.status !== "approved") throw new Error("only approved stories can be saved");

  profile.savedStoryIds.add(storyId);
  store.audit.push({ type: "story.saved", profileId, storyId, at: nowIso() });
  return [...profile.savedStoryIds];
}

export function reactToStory(store, { profileId, storyId, reaction }) {
  assertProfile(store, profileId);
  const story = assertStory(store, storyId);
  if (story.status !== "approved") throw new Error("only approved stories can receive reactions");
  if (!["proud", "inspired", "respect"].includes(reaction)) {
    throw new Error("reaction must be proud, inspired, or respect");
  }

  story.reactions.set(profileId, reaction);
  store.audit.push({ type: "story.reacted", profileId, storyId, reaction, at: nowIso() });
  return reactionSummary(story);
}

export function submitComment(store, { profileId, storyId, body }) {
  assertProfile(store, profileId);
  const story = assertStory(store, storyId);
  if (story.status !== "approved") throw new Error("comments require an approved story");
  if (!body || body.trim().length < 8) throw new Error("comment body must be at least 8 characters");

  const id = `comment_${store.nextComment++}`;
  const comment = {
    id,
    profileId,
    storyId,
    body: body.trim(),
    status: "pending",
    createdAt: nowIso(),
    publishedAt: null,
  };
  store.comments.set(id, comment);
  store.audit.push({ type: "comment.submitted", commentId: id, storyId, profileId, at: comment.createdAt });
  return comment;
}

export function moderateComment(store, { commentId, moderatorId, decision }) {
  const comment = store.comments.get(commentId);
  if (!comment) throw new Error(`Unknown comment: ${commentId}`);
  if (!["approved", "rejected"].includes(decision)) throw new Error("comment decision must be approved or rejected");

  comment.status = decision;
  if (decision === "approved" && !comment.publishedAt) comment.publishedAt = nowIso();
  store.audit.push({ type: `comment.${decision}`, commentId, moderatorId, at: nowIso() });
  return comment;
}

export function publicFeed(store) {
  return [...store.stories.values()]
    .filter((story) => story.status === "approved")
    .map((story) => ({
      id: story.id,
      title: story.title,
      category: story.category,
      authorLabel: story.anonymous ? "Anonymous" : store.profiles.get(story.authorId)?.displayName,
      reactions: reactionSummary(story),
      commentCount: [...store.comments.values()].filter(
        (comment) => comment.storyId === story.id && comment.status === "approved",
      ).length,
      publishedAt: story.publishedAt,
    }));
}

export function moderationQueue(store) {
  return {
    stories: [...store.stories.values()].filter((story) => ["pending", "needs_edits"].includes(story.status)),
    comments: [...store.comments.values()].filter((comment) => comment.status === "pending"),
  };
}

function reactionSummary(story) {
  return [...story.reactions.values()].reduce(
    (summary, reaction) => {
      summary[reaction] += 1;
      return summary;
    },
    { proud: 0, inspired: 0, respect: 0 },
  );
}

function assertProfile(store, profileId) {
  const profile = store.profiles.get(profileId);
  if (!profile) throw new Error(`Unknown profile: ${profileId}`);
  return profile;
}

function assertStory(store, storyId) {
  const story = store.stories.get(storyId);
  if (!story) throw new Error(`Unknown story: ${storyId}`);
  return story;
}
