export const routeBlueprint = [
  {
    method: "POST",
    path: "/profiles",
    purpose: "Create a member profile used for submissions, saves, and reactions.",
  },
  {
    method: "POST",
    path: "/stories",
    purpose: "Submit a story into the moderation queue.",
  },
  {
    method: "GET",
    path: "/stories/feed",
    purpose: "Return approved public stories only.",
  },
  {
    method: "POST",
    path: "/stories/:id/save",
    purpose: "Save an approved story to a member profile.",
  },
  {
    method: "POST",
    path: "/stories/:id/reactions",
    purpose: "Add or update a limited positive reaction.",
  },
  {
    method: "POST",
    path: "/stories/:id/comments",
    purpose: "Submit a comment into moderation.",
  },
  {
    method: "GET",
    path: "/moderation",
    purpose: "List pending stories and comments for moderator review.",
  },
  {
    method: "POST",
    path: "/moderation/stories/:id",
    purpose: "Approve, reject, or request edits for a story.",
  },
  {
    method: "POST",
    path: "/moderation/comments/:id",
    purpose: "Approve or reject a comment.",
  },
];

export function routeChecklist() {
  return routeBlueprint.map((route) => `${route.method} ${route.path} - ${route.purpose}`);
}
