import { writeFile, mkdir } from "node:fs/promises";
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
import { routeChecklist } from "../src/routes-blueprint.mjs";

const store = createCommunityStore();
const sam = createProfile(store, { displayName: "Sam", ageBand: "teen" });
const lee = createProfile(store, { displayName: "Lee", ageBand: "mentor" });

const story = submitStory(store, {
  authorId: sam.id,
  title: "First week at the gym",
  body: "I showed up for three sessions this week even though I felt nervous walking in. It felt like a small win, but I want to keep going.",
  category: "growth",
  anonymous: true,
});

moderateStory(store, {
  storyId: story.id,
  moderatorId: "moderator_1",
  decision: "approved",
  note: "Positive, specific, and suitable for public feed.",
});

saveStory(store, { profileId: lee.id, storyId: story.id });
reactToStory(store, { profileId: lee.id, storyId: story.id, reaction: "respect" });

const comment = submitComment(store, {
  profileId: lee.id,
  storyId: story.id,
  body: "Respect for showing up even when it felt awkward.",
});
moderateComment(store, { commentId: comment.id, moderatorId: "moderator_1", decision: "approved" });

const report = [
  "# Sample Moderated Stories Handoff",
  "",
  "## Public Feed",
  "",
  "```json",
  JSON.stringify(publicFeed(store), null, 2),
  "```",
  "",
  "## Moderation Queue",
  "",
  "```json",
  JSON.stringify(moderationQueue(store), null, 2),
  "```",
  "",
  "## Route Checklist",
  "",
  ...routeChecklist().map((line) => `- ${line}`),
  "",
].join("\n");

await mkdir(new URL("../examples/", import.meta.url), { recursive: true });
await writeFile(new URL("../examples/sample-handoff.md", import.meta.url), report);
console.log("Wrote examples/sample-handoff.md");
