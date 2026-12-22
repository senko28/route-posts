import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { hasNextPage, mergeUnique } from '../utils/format';

/**
 * Loads a paginated post list (`fetchPage({ page, limit })` -> { posts, pagination })
 * and exposes helpers to keep it in sync after create / update / delete.
 * `fetchPage` must be memoised by the caller.
 */
export default function usePaginatedPosts(fetchPage, { limit = 10, enabled = true } = {}) {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const [reloadKey, setReloadKey] = useState(0);

  // Load the first page (again whenever `reload()` bumps the key). Stale responses are ignored.
  useEffect(() => {
    if (!enabled) return;
    const id = ++requestId.current;
    fetchPage({ page: 1, limit })
      .then((res) => {
        if (id !== requestId.current) return;
        setPosts(res.posts ?? []);
        setPagination(res.pagination ?? null);
        setError(null);
      })
      .catch((err) => {
        if (id === requestId.current) setError(getErrorMessage(err, 'Could not load posts.'));
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [enabled, fetchPage, limit, reloadKey]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasNextPage(pagination) || loadingMore) return;
    const id = requestId.current;
    setLoadingMore(true);
    try {
      const res = await fetchPage({ page: (pagination?.currentPage ?? 1) + 1, limit });
      if (id !== requestId.current) return;
      setPosts((prev) => mergeUnique(prev, res.posts ?? []));
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load more posts.'));
      throw err;
    } finally {
      setLoadingMore(false);
    }
  }, [fetchPage, limit, pagination, loadingMore]);

  const addPost = useCallback((post) => {
    setPosts((prev) => [post, ...prev.filter((p) => p._id !== post._id)]);
    setPagination((prev) => (prev ? { ...prev, total: (prev.total ?? 0) + 1 } : prev));
  }, []);

  const replacePost = useCallback((post) => {
    setPosts((prev) => prev.map((p) => (p._id === post._id ? post : p)));
  }, []);

  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    setPagination((prev) => (prev ? { ...prev, total: Math.max(0, (prev.total ?? 1) - 1) } : prev));
  }, []);

  return {
    posts,
    pagination,
    loading,
    loadingMore,
    error,
    hasMore: hasNextPage(pagination),
    reload,
    loadMore,
    addPost,
    replacePost,
    removePost,
  };
}
