import api from './client';

/** GET /posts/:postId/comments?page=&limit= -> data: { comments }, meta: { pagination } */
export async function getComments(postId, { page = 1, limit = 10 } = {}) {
  const { data } = await api.get(`/posts/${postId}/comments`, { params: { page, limit } });
  return { comments: data.data.comments, pagination: data.meta?.pagination };
}

/** POST /posts/:postId/comments  multipart { content?, image? } -> data: { comment } */
export async function createComment(postId, { content }) {
  const formData = new FormData();
  formData.append('content', content.trim());
  const { data } = await api.post(`/posts/${postId}/comments`, formData);
  return data;
}

/** PUT /posts/:postId/comments/:commentId  multipart { content?, image? } -> data: { comment } */
export async function updateComment(postId, commentId, { content }) {
  const formData = new FormData();
  formData.append('content', content.trim());
  const { data } = await api.put(`/posts/${postId}/comments/${commentId}`, formData);
  return data;
}

/** DELETE /posts/:postId/comments/:commentId (comment owner or post owner) */
export async function deleteComment(postId, commentId) {
  const { data } = await api.delete(`/posts/${postId}/comments/${commentId}`);
  return data;
}
