import { Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { formatDateTime, getAuthorId, timeAgo } from '../utils/format';
import Avatar from './Avatar';
import { ChatIcon, HeartIcon, PencilIcon, ShareIcon, TrashIcon } from './icons';

function AuthorLine({ author, createdAt, postId }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar src={author?.photo} name={author?.name ?? 'Unknown'} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-900">{author?.name ?? 'Unknown user'}</p>
        <p className="truncate text-xs text-slate-500">
          {author?.username && <span>@{author.username} · </span>}
          <Link to={`/posts/${postId}`} title={formatDateTime(createdAt)} className="hover:underline">
            {timeAgo(createdAt)}
          </Link>
        </p>
      </div>
    </div>
  );
}

function SharedPost({ post }) {
  if (!post || typeof post !== 'object') {
    return <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">The original post is unavailable.</p>;
  }
  return (
    <div className="mt-3 rounded-xl border border-slate-200 p-3">
      <AuthorLine author={post.user} createdAt={post.createdAt} postId={post._id} />
      {post.body && <p className="mt-2 text-sm whitespace-pre-wrap break-words text-slate-700">{post.body}</p>}
      {post.image && <img src={post.image} alt="" loading="lazy" className="mt-2 max-h-96 w-full rounded-lg object-cover" />}
    </div>
  );
}

/**
 * A single post. Edit/Delete actions only render for the post owner.
 * `variant="details"` shows the full post without the "view comments" link styling.
 */
export default function PostCard({ post, onEdit, onDelete, variant = 'feed' }) {
  const { user } = useAuth();
  const isOwner = Boolean(user?._id) && getAuthorId(post.user) === user._id;
  const detailsUrl = `/posts/${post._id}`;
  const commentsCount = post.commentsCount ?? 0;

  return (
    <article className="card overflow-hidden">
      <div className="flex items-start justify-between gap-3 p-4 pb-0">
        <AuthorLine author={post.user} createdAt={post.createdAt} postId={post._id} />
        {isOwner && (onEdit || onDelete) && (
          <div className="flex shrink-0 gap-1">
            {onEdit && (
              <button type="button" onClick={() => onEdit(post)} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-600" title="Edit post" aria-label="Edit post">
                <PencilIcon className="h-[18px] w-[18px]" />
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={() => onDelete(post)} className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600" title="Delete post" aria-label="Delete post">
                <TrashIcon className="h-[18px] w-[18px]" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="px-4 pt-3">
        {post.isShare && (
          <p className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-500">
            <ShareIcon className="h-3.5 w-3.5" /> Shared a post
          </p>
        )}
        {post.body && (
          <p className={`whitespace-pre-wrap break-words text-slate-800 ${variant === 'details' ? 'text-base' : 'text-[15px]'}`}>{post.body}</p>
        )}
        {post.isShare && <SharedPost post={post.sharedPost} />}
      </div>

      {post.image &&
        (variant === 'details' ? (
          <img src={post.image} alt="Post attachment" className="mt-3 max-h-[40rem] w-full bg-slate-100 object-contain" />
        ) : (
          <Link to={detailsUrl} className="mt-3 block bg-slate-100">
            <img src={post.image} alt="Post attachment" loading="lazy" className="max-h-[32rem] w-full object-cover" />
          </Link>
        ))}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-sm text-slate-500">
        <span className="flex items-center gap-1.5">
          <HeartIcon className="h-[18px] w-[18px]" />
          {post.likesCount ?? 0} {post.likesCount === 1 ? 'like' : 'likes'}
        </span>
        {variant === 'feed' ? (
          <Link to={detailsUrl} className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium transition hover:bg-slate-100 hover:text-brand-600">
            <ChatIcon className="h-[18px] w-[18px]" />
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </Link>
        ) : (
          <span className="flex items-center gap-1.5">
            <ChatIcon className="h-[18px] w-[18px]" />
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </span>
        )}
      </div>
    </article>
  );
}
