/** Keeps the populated author when the API returns `user` as a plain id (create/update responses). */
export function toAuthor(user) {
  if (!user) return null;
  return { _id: user._id, name: user.name, username: user.username, photo: user.photo };
}

/** Normalises the post returned by POST /posts so it renders like feed items. */
export function normalizeCreatedPost(post, currentUser) {
  return {
    commentsCount: 0,
    likesCount: 0,
    sharesCount: 0,
    ...post,
    user: post.user && typeof post.user === 'object' ? post.user : toAuthor(currentUser),
  };
}

/** Merges the post returned by PUT /posts/:id into the existing (populated) one. */
export function mergeUpdatedPost(previous, updated) {
  return {
    ...previous,
    ...updated,
    user: updated.user && typeof updated.user === 'object' ? updated.user : previous.user,
  };
}
