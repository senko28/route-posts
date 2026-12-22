import api from './client';

/** POST /users/signup  JSON { name, username?, email, dateOfBirth, gender, password, rePassword } */
export async function signup(payload) {
  const { data } = await api.post('/users/signup', payload);
  return data; // { message, data: { token, user } }
}

/** POST /users/signin  JSON { email, password } -> data: { token, tokenType, expiresIn, user } */
export async function signin(payload) {
  const { data } = await api.post('/users/signin', payload);
  return data;
}

/** GET /users/profile-data -> data: { user } */
export async function getProfile() {
  const { data } = await api.get('/users/profile-data');
  return data.data.user;
}

/** PATCH /users/change-password  JSON { password, newPassword } -> data: { token } (old token is revoked) */
export async function changePassword({ password, newPassword }) {
  const { data } = await api.patch('/users/change-password', { password, newPassword });
  return data;
}

/** PUT /users/upload-photo  multipart { photo } -> data: { photo, postId } */
export async function uploadProfilePhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);
  const { data } = await api.put('/users/upload-photo', formData);
  return data;
}
