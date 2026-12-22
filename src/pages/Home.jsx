import { useCallback } from 'react';
import { getPosts } from '../api/posts';
import PostComposer from '../components/PostComposer';
import PostFeed from '../components/PostFeed';
import usePaginatedPosts from '../hooks/usePaginatedPosts';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client';

export default function Home() {
  const fetchPage = useCallback((params) => getPosts(params), []);
  const feed = usePaginatedPosts(fetchPage, { limit: 10 });

  const handleLoadMore = () => feed.loadMore().catch((error) => toast.error(getErrorMessage(error)));

  return (
    <div className="space-y-5">
      <PostComposer onCreated={feed.addPost} />
      <div className="flex items-center justify-between px-1">
        <h1 className="text-lg font-bold text-slate-900">Latest posts</h1>
        {feed.pagination?.total != null && <span className="text-xs text-slate-500">{feed.pagination.total.toLocaleString()} posts</span>}
      </div>
      <PostFeed
        posts={feed.posts}
        loading={feed.loading}
        error={feed.error}
        onRetry={feed.reload}
        hasMore={feed.hasMore}
        loadingMore={feed.loadingMore}
        onLoadMore={handleLoadMore}
        onPostUpdated={feed.replacePost}
        onPostDeleted={feed.removePost}
        emptyMessage="No posts yet. Be the first to share something!"
      />
    </div>
  );
}
