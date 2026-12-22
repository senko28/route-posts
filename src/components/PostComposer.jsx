import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { createPost } from '../api/posts';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/authContext';
import useObjectUrl from '../hooks/useObjectUrl';
import { normalizeCreatedPost } from '../utils/posts';
import { validateImageFile } from '../utils/validation';
import Avatar from './Avatar';
import ImagePreview from './ImagePreview';
import Spinner from './Spinner';
import { PhotoIcon } from './icons';

const MAX_LENGTH = 5000;

export default function PostComposer({ onCreated }) {
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const previewUrl = useObjectUrl(image);

  const canSubmit = (body.trim() || image) && !submitting;

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    const error = validateImageFile(file);
    if (error) return toast.error(error);
    if (file) setImage(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const res = await createPost({ body, image });
      onCreated?.(normalizeCreatedPost(res.data.post, user));
      setBody('');
      setImage(null);
      toast.success('Post published!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not create the post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-4">
      <div className="flex gap-3">
        <Avatar src={user?.photo} name={user?.name} />
        <div className="min-w-0 flex-1">
          <label htmlFor="composer" className="sr-only">
            What's on your mind?
          </label>
          <textarea
            id="composer"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={`What's on your mind, ${user?.name?.split(' ')[0] ?? 'friend'}?`}
            rows={3}
            maxLength={MAX_LENGTH}
            disabled={submitting}
            className="w-full resize-none rounded-xl border-0 bg-slate-50 px-4 py-3 text-[15px] placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
          <ImagePreview src={previewUrl} onRemove={() => setImage(null)} disabled={submitting} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFile} />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={submitting}
          className="btn-ghost text-emerald-600 hover:bg-emerald-50"
        >
          <PhotoIcon />
          {image ? 'Change photo' : 'Photo'}
        </button>
        <button type="submit" className="btn-primary min-w-24" disabled={!canSubmit}>
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
