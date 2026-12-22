import { useState } from 'react';
import toast from 'react-hot-toast';
import { deletePost } from '../api/posts';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from './ConfirmDialog';

export default function DeletePostDialog({ post, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await deletePost(post._id);
      toast.success('Post deleted.');
      onDeleted(post._id);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the post.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(post)}
      title="Delete post?"
      message="This post and its comments will be permanently removed. This action cannot be undone."
      confirmLabel="Delete post"
      loading={loading}
      onConfirm={handleConfirm}
      onCancel={onClose}
    />
  );
}
