import api from './client';

/** GET /posts?page=&limit= -> data: { posts }, meta: { pagination } */
export async function getPosts({ page = 1, limit = 10 } = {}) {
  const { data } = await api.get('/posts', { params: { page, limit } });
  return { posts: data.data.posts, pagination: data.meta?.pagination };
}

/** GET /users/:userId/posts?page=&limit= -> data: { posts }, meta: { pagination } */
export async function getUserPosts(userId, { page = 1, limit = 10 } = {}) {
  const { data } = await api.get(`/users/${userId}/posts`, { params: { page, limit } });
  return { posts: data.data.posts, pagination: data.meta?.pagination };
}

/** GET /posts/:postId -> data: { post } */
export async function getPost(postId) {
  const { data } = await api.get(`/posts/${postId}`);
  return data.data.post;
}

/**
 * POST /posts  multipart { body?, image? } (at least one is required).
 * Note: the returned post has `user` as an id string (not populated).
 */
export async function createPost({ body, image }) {
  const formData = new FormData();
  if (body?.trim()) formData.append('body', body.trim());
  if (image) formData.append('image', image);
  const { data } = await api.post('/posts', formData);
  return data; // { message, data: { post } }
}

/** PUT /posts/:postId  multipart { body?, image?, removeImage? } */
export async function updatePost(postId, { body, image, removeImage }) {
  const formData = new FormData();
  if (body?.trim()) formData.append('body', body.trim());
  if (image) formData.append('image', image);
  else if (removeImage) formData.append('removeImage', 'true');
  const { data } = await api.put(`/posts/${postId}`, formData);
  return data; // { message, data: { post } }
}

/** DELETE /posts/:postId */
export async function deletePost(postId) {
  const { data } = await api.delete(`/posts/${postId}`);
  return data;
}
