import { useState } from 'react';
import DeletePostDialog from './DeletePostDialog';
import EditPostModal from './EditPostModal';
import PostCard from './PostCard';
import PostSkeletonList from './PostSkeleton';
import Spinner from './Spinner';

/** Renders a list of posts with owner-only edit/delete flows and "Load more" pagination. */
export default function PostFeed({
  posts,
  loading,
  error,
  onRetry,
  hasMore,
  loadingMore,
  onLoadMore,
  onPostUpdated,
  onPostDeleted,
  emptyMessage = 'No posts yet.',
}) {
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);

  if (loading) return <PostSkeletonList count={3} />;

  if (error && posts.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm text-red-600">{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-secondary mt-4">
            Try again
          </button>
        )}
      </div>
    );
  }

  if (posts.length === 0) {
    return <div className="card p-10 text-center text-sm text-slate-500">{emptyMessage}</div>;
  }

  return (
    <>
      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onEdit={setEditingPost} onDelete={setDeletingPost} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={onLoadMore} disabled={loadingMore} className="btn-secondary min-w-36">
            {loadingMore && <Spinner className="h-4 w-4" />}
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
      {!hasMore && posts.length > 0 && <p className="mt-6 text-center text-xs text-slate-400">You're all caught up ✨</p>}

      <EditPostModal post={editingPost} onClose={() => setEditingPost(null)} onUpdated={onPostUpdated} />
      <DeletePostDialog post={deletingPost} onClose={() => setDeletingPost(null)} onDeleted={onPostDeleted} />
    </>
  );
}
