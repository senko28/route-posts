import { useState } from 'react';
import toast from 'react-hot-toast';
import { createComment } from '../api/comments';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContext';
import Avatar from './Avatar';
import Spinner from './Spinner';
import { SendIcon } from './icons';

export default function CommentForm({ postId, onCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await createComment(postId, { content });
      onCreated(res.data.comment);
      setContent('');
      toast.success('Comment added.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add the comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3">
      <Avatar src={user?.photo} name={user?.name} size="sm" className="mt-1" />
      <div className="flex flex-1 items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 pl-4 focus-within:border-brand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100">
        <label htmlFor="new-comment" className="sr-only">
          Write a comment
        </label>
        <textarea
          id="new-comment"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e);
          }}
          placeholder="Write a comment…"
          rows={1}
          maxLength={2000}
          disabled={submitting}
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm focus:outline-none"
        />
        <button type="submit" disabled={!content.trim() || submitting} className="btn-primary h-9 w-9 shrink-0 rounded-xl p-0" aria-label="Post comment">
          {submitting ? <Spinner className="h-4 w-4" /> : <SendIcon className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}
