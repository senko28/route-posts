const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export function timeAgo(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  if (Math.abs(seconds) < 45) return 'just now';
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(Math.round(seconds / 60), 'minute');
}

export function formatDateTime(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatDate(dateInput) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en', { dateStyle: 'long', timeZone: 'UTC' });
}

/** Returns the populated author object of a post (or a stub if the API returned an id). */
export function getAuthorId(entity) {
  if (!entity) return null;
  return typeof entity === 'string' ? entity : entity._id;
}

/** Whether there is another page, based on the API's meta.pagination object. */
export function hasNextPage(pagination) {
  if (!pagination) return false;
  if (pagination.nextPage) return true;
  return pagination.currentPage < pagination.numberOfPages;
}

/** Appends items while dropping duplicates (pages can shift when new posts are created). */
export function mergeUnique(existing, incoming) {
  const seen = new Set(existing.map((item) => item._id));
  return [...existing, ...incoming.filter((item) => !seen.has(item._id))];
}
