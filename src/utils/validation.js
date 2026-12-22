// Rules mirror the API's Joi schemas (verified via live 400 responses).
export const PASSWORD_REGEX = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_HINT =
  'At least 8 characters with uppercase, lowercase, a number and a special character (#?!@$%^&*-).';

export const MAX_IMAGE_SIZE_MB = 10;

export function validateImageFile(file) {
  if (!file) return null;
  if (!file.type.startsWith('image/')) return 'Please choose an image file.';
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) return `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB.`;
  return null;
}

export function validateSignup(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  if (values.username && !/^[a-zA-Z0-9_.]{3,30}$/.test(values.username.trim())) {
    errors.username = 'Username must be 3–30 letters, numbers, dots or underscores.';
  }
  if (!EMAIL_REGEX.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!values.dateOfBirth) errors.dateOfBirth = 'Date of birth is required.';
  else if (new Date(values.dateOfBirth) > new Date()) errors.dateOfBirth = 'Date of birth cannot be in the future.';
  if (!['male', 'female'].includes(values.gender)) errors.gender = 'Please select your gender.';
  if (!PASSWORD_REGEX.test(values.password)) errors.password = PASSWORD_HINT;
  if (values.rePassword !== values.password) errors.rePassword = 'Passwords do not match.';
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  if (!EMAIL_REGEX.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!values.password) errors.password = 'Password is required.';
  return errors;
}

export function validateChangePassword(values) {
  const errors = {};
  if (!values.password) errors.password = 'Current password is required.';
  if (!PASSWORD_REGEX.test(values.newPassword)) errors.newPassword = PASSWORD_HINT;
  else if (values.newPassword === values.password) errors.newPassword = 'New password must differ from the current one.';
  if (values.confirmPassword !== values.newPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}
