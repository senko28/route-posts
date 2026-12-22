import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getComments } from '../api/comments';
import { getErrorMessage } from '../api/client';
import { getPost } from '../api/posts';
import CommentForm from '../components/CommentForm';
import CommentItem from '../components/CommentItem';
import DeletePostDialog from '../components/DeletePostDialog';
import EditPostModal from '../components/EditPostModal';
import PostCard from '../components/PostCard';
import { PostSkeleton } from '../components/PostSkeleton';
import Spinner from '../components/Spinner';
import { ArrowLeftIcon } from '../components/icons';
import { getAuthorId, hasNextPage, mergeUnique } from '../utils/format';

const COMMENTS_LIMIT = 10;

/** Keyed by the route id so navigating between posts starts from a fresh state. */
export default function PostDetails() {
  const { id } = useParams();
  return <PostDetailsView key={id} id={id} />;
}

function PostDetailsView({ id }) {
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  // Fetch the post and its first page of comments in parallel.
  useEffect(() => {
    let ignore = false;
    Promise.all([getPost(id), getComments(id, { page: 1, limit: COMMENTS_LIMIT })])
      .then(([postData, commentData]) => {
        if (ignore) return;
        setPost(postData);
        setComments(commentData.comments ?? []);
        setPagination(commentData.pagination ?? null);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err, 'Could not load this post.'));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id, reloadKey]);

  const retry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const loadMoreComments = async () => {
    setLoadingMore(true);
    try {
      const res = await getComments(id, { page: (pagination?.currentPage ?? 1) + 1, limit: COMMENTS_LIMIT });
      setComments((prev) => mergeUnique(prev, res.comments ?? []));
      setPagination(res.pagination ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load more comments.'));
    } finally {
      setLoadingMore(false);
    }
  };

  const changeCount = (delta) => setPost((prev) => (prev ? { ...prev, commentsCount: Math.max(0, (prev.commentsCount ?? 0) + delta) } : prev));

  const handleCommentCreated = (comment) => {
    setComments((prev) => [comment, ...prev]);
    changeCount(1);
  };

  const handleCommentUpdated = (comment) => {
    setComments((prev) => prev.map((c) => (c._id === comment._id ? comment : c)));
  };

  const handleCommentDeleted = (commentId) => {
    setComments((prev) => prev.filter((c) => c._id !== commentId));
    changeCount(-1);
  };

  const backLink = (
    <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))} className="btn-ghost -ml-3 mb-4">
      <ArrowLeftIcon /> Back
    </button>
  );

  if (loading) {
    return (
      <div>
        {backLink}
        <PostSkeleton />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div>
        {backLink}
        <div className="card p-8 text-center">
          <p className="font-semibold text-slate-900">This post couldn't be loaded</p>
          <p className="mt-1 text-sm text-red-600">{error ?? 'Post not found.'}</p>
          <div className="mt-5 flex justify-center gap-2">
            <button type="button" className="btn-secondary" onClick={retry}>
              Try again
            </button>
            <Link to="/" className="btn-primary">
              Go home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {backLink}
      <PostCard post={post} variant="details" onEdit={setEditingPost} onDelete={setDeletingPost} />

      <section className="card mt-4 p-4 sm:p-5" aria-labelledby="comments-heading">
        <h2 id="comments-heading" className="mb-4 text-base font-bold text-slate-900">
          Comments <span className="font-medium text-slate-500">({post.commentsCount ?? comments.length})</span>
        </h2>

        <CommentForm postId={post._id} onCreated={handleCommentCreated} />

        {comments.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No comments yet. Start the conversation!</p>
        ) : (
          <ul className="mt-5 space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                postId={post._id}
                postOwnerId={getAuthorId(post.user)}
                onUpdated={handleCommentUpdated}
                onDeleted={handleCommentDeleted}
              />
            ))}
          </ul>
        )}

        {hasNextPage(pagination) && (
          <div className="mt-5 flex justify-center">
            <button type="button" onClick={loadMoreComments} disabled={loadingMore} className="btn-secondary">
              {loadingMore && <Spinner className="h-4 w-4" />}
              {loadingMore ? 'Loading…' : 'Load more comments'}
            </button>
          </div>
        )}
      </section>

      <EditPostModal post={editingPost} onClose={() => setEditingPost(null)} onUpdated={setPost} />
      <DeletePostDialog post={deletingPost} onClose={() => setDeletingPost(null)} onDeleted={() => navigate('/', { replace: true })} />
    </div>
  );
}
