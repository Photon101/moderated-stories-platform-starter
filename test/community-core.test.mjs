import test from "node:test";
import assert from "node:assert/strict";
import {
  createCommunityStore,
  createProfile,
  submitStory,
  moderateStory,
  saveStory,
  reactToStory,
  submitComment,
  moderateComment,
  publicFeed,
  moderationQueue,
} from "../src/community-core.mjs";

test("stories stay private until moderation approval", () => {
  const store = createCommunityStore();
  const profile = createProfile(store, { displayName: "Ari" });

  const story = submitStory(store, {
    authorId: profile.id,
    title: "Passed my exam",
    body: "I studied every evening for a month and finally passed the exam that had been worrying me.",
  });

  assert.equal(publicFeed(store).length, 0);
  assert.equal(moderationQueue(store).stories.length, 1);

  moderateStory(store, { storyId: story.id, moderatorId: "mod_1", decision: "approved" });

  assert.equal(publicFeed(store).length, 1);
  assert.equal(moderationQueue(store).stories.length, 0);
});

test("approved stories can be saved and reacted to without direct messaging", () => {
  const store = createCommunityStore();
  const author = createProfile(store, { displayName: "Mika" });
  const reader = createProfile(store, { displayName: "Noah" });

  const story = submitStory(store, {
    authorId: author.id,
    title: "First team talk",
    body: "I spoke up in front of the team and shared a practical idea that helped us finish the session well.",
  });
  moderateStory(store, { storyId: story.id, moderatorId: "mod_1", decision: "approved" });

  assert.deepEqual(saveStory(store, { profileId: reader.id, storyId: story.id }), [story.id]);
  assert.deepEqual(reactToStory(store, { profileId: reader.id, storyId: story.id, reaction: "proud" }), {
    proud: 1,
    inspired: 0,
    respect: 0,
  });
});

test("comments require moderation before appearing on public feed", () => {
  const store = createCommunityStore();
  const author = createProfile(store, { displayName: "Jay" });
  const reader = createProfile(store, { displayName: "Kai" });
  const story = submitStory(store, {
    authorId: author.id,
    title: "Morning routine",
    body: "I kept a simple morning routine for two weeks and noticed I was calmer before school.",
  });
  moderateStory(store, { storyId: story.id, moderatorId: "mod_1", decision: "approved" });

  const comment = submitComment(store, {
    profileId: reader.id,
    storyId: story.id,
    body: "This is a strong routine to keep building.",
  });

  assert.equal(publicFeed(store)[0].commentCount, 0);
  assert.equal(moderationQueue(store).comments.length, 1);

  moderateComment(store, { commentId: comment.id, moderatorId: "mod_1", decision: "approved" });

  assert.equal(publicFeed(store)[0].commentCount, 1);
});
