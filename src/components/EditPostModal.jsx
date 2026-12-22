import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { updatePost } from '../api/posts';
import { getErrorMessage } from '../api/client';
import useObjectUrl from '../hooks/useObjectUrl';
import { mergeUpdatedPost } from '../utils/posts';
import { validateImageFile } from '../utils/validation';
import ImagePreview from './ImagePreview';
import Modal from './Modal';
import Spinner from './Spinner';
import { PhotoIcon } from './icons';

/** Rendered only while a post is being edited, so the form state is initialised from that post. */
function EditPostForm({ post, onClose, onUpdated, setSaving, saving }) {
  const [body, setBody] = useState(post.body ?? '');
  const [newImage, setNewImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef(null);
  const newImageUrl = useObjectUrl(newImage);

  const currentImage = newImageUrl || (!removeImage ? post.image : null);
  const hasContent = Boolean(body.trim() || currentImage);
  const isDirty = body !== (post.body ?? '') || Boolean(newImage) || (removeImage && Boolean(post.image));

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    const error = validateImageFile(file);
    if (error) return toast.error(error);
    if (file) {
      setNewImage(file);
      setRemoveImage(false);
    }
  };

  const handleRemoveImage = () => {
    setNewImage(null);
    setRemoveImage(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!hasContent) return toast.error('A post needs text or an image.');
    if (!body.trim() && post.body) return toast.error('Post text cannot be emptied. Delete the post instead.');
    setSaving(true);
    try {
      const res = await updatePost(post._id, { body, image: newImage, removeImage: removeImage && Boolean(post.image) });
      onUpdated(mergeUpdatedPost(post, res.data.post));
      toast.success('Post updated.');
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update the post.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="edit-body" className="mb-1.5 block text-sm font-medium text-slate-700">
        Post text
      </label>
      <textarea
        id="edit-body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={5}
        maxLength={5000}
        disabled={saving}
        className="input resize-y"
        placeholder="What's on your mind?"
        autoFocus
      />

      <ImagePreview src={currentImage} onRemove={handleRemoveImage} disabled={saving} />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFile} />
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={saving} className="btn-ghost text-emerald-600 hover:bg-emerald-50">
          <PhotoIcon />
          {currentImage ? 'Replace photo' : 'Add photo'}
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving || !isDirty || !hasContent} className="btn-primary min-w-28">
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}

export default function EditPostModal({ post, onClose, onUpdated }) {
  const [saving, setSaving] = useState(false);
  return (
    <Modal open={Boolean(post)} onClose={onClose} title="Edit post" locked={saving}>
      {post && <EditPostForm key={post._id} post={post} onClose={onClose} onUpdated={onUpdated} saving={saving} setSaving={setSaving} />}
    </Modal>
  );
}
