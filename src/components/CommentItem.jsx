import { useState } from 'react';
import toast from 'react-hot-toast';
import { deleteComment, updateComment } from '../api/comments';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContext';
import { formatDateTime, getAuthorId, timeAgo } from '../utils/format';
import Avatar from './Avatar';
import ConfirmDialog from './ConfirmDialog';
import Spinner from './Spinner';
import { PencilIcon, TrashIcon } from './icons';

/**
 * A single comment. Its author can edit it inline; its author (or the post owner,
 * which the API also allows) can delete it.
 */
export default function CommentItem({ comment, postId, postOwnerId, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const author = comment.commentCreator;
  const isAuthor = Boolean(user?._id) && getAuthorId(author) === user._id;
  const canDelete = isAuthor || (Boolean(user?._id) && postOwnerId === user._id);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content ?? '');
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const startEdit = () => {
    setDraft(comment.content ?? '');
    setEditing(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!draft.trim()) return toast.error('Comment cannot be empty.');
    if (draft.trim() === comment.content) return setEditing(false);
    setSaving(true);
    try {
      const res = await updateComment(postId, comment._id, { content: draft });
      onUpdated({ ...comment, ...res.data.comment, commentCreator: comment.commentCreator });
      setEditing(false);
      toast.success('Comment updated.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update the comment.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteComment(postId, comment._id);
      setConfirmOpen(false);
      toast.success('Comment deleted.');
      onDeleted(comment._id);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the comment.'));
      setDeleting(false);
    }
  };

  return (
    <li className="group flex gap-3">
      <Avatar src={author?.photo} name={author?.name ?? 'User'} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-2">
            <label htmlFor={`edit-${comment._id}`} className="sr-only">
              Edit comment
            </label>
            <textarea
              id={`edit-${comment._id}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && !saving && setEditing(false)}
              rows={2}
              maxLength={2000}
              disabled={saving}
              className="input resize-y"
              autoFocus
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary px-3 py-1.5 text-xs" disabled={saving || !draft.trim()}>
                {saving && <Spinner className="h-3.5 w-3.5" />}
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setEditing(false)} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="inline-block max-w-full rounded-2xl bg-slate-100 px-4 py-2.5">
              <p className="text-sm font-semibold text-slate-900">{author?.name ?? 'Unknown user'}</p>
              {comment.content && <p className="text-sm whitespace-pre-wrap break-words text-slate-700">{comment.content}</p>}
            </div>
            {comment.image && <img src={comment.image} alt="" loading="lazy" className="mt-2 max-h-60 rounded-xl" />}
            <div className="mt-1 flex items-center gap-3 px-2 text-xs text-slate-500">
              <span title={formatDateTime(comment.createdAt)}>{timeAgo(comment.createdAt)}</span>
              {isAuthor && (
                <button type="button" onClick={startEdit} className="flex items-center gap-1 font-semibold hover:text-brand-600">
                  <PencilIcon className="h-3.5 w-3.5" /> Edit
                </button>
              )}
              {canDelete && (
                <button type="button" onClick={() => setConfirmOpen(true)} className="flex items-center gap-1 font-semibold hover:text-red-600">
                  <TrashIcon className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete comment?"
        message="This comment will be permanently removed."
        confirmLabel="Delete comment"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}
