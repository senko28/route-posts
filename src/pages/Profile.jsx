import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getProfile } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { getUserPosts } from '../api/posts';
import ChangePasswordForm from '../components/ChangePasswordForm';
import PostComposer from '../components/PostComposer';
import PostFeed from '../components/PostFeed';
import ProfileHeader, { ProfileHeaderSkeleton } from '../components/ProfileHeader';
import { useAuth } from '../context/authContext';
import usePaginatedPosts from '../hooks/usePaginatedPosts';

const TABS = [
  { id: 'posts', label: 'My posts' },
  { id: 'password', label: 'Change password' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [tab, setTab] = useState('posts');

  const userId = user?._id;
  const fetchPage = useCallback((params) => getUserPosts(userId, params), [userId]);
  const posts = usePaginatedPosts(fetchPage, { limit: 10, enabled: Boolean(userId) });

  const [profileReloadKey, setProfileReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    getProfile()
      .then((data) => {
        if (ignore) return;
        setProfile(data);
        setProfileError(null);
        // Keep the cached navbar/composer user in sync with the server.
        updateUser({ _id: data._id, name: data.name, username: data.username, email: data.email, photo: data.photo });
      })
      .catch((error) => {
        if (!ignore) setProfileError(getErrorMessage(error, 'Could not load your profile.'));
      });
    return () => {
      ignore = true;
    };
  }, [updateUser, profileReloadKey]);

  const handlePhotoUpdated = (photo) => {
    setProfile((prev) => ({ ...prev, photo }));
    updateUser({ photo });
    // Uploading a photo creates a "profile photo" post and changes the author photo on existing posts.
    posts.reload();
  };

  const handleLoadMore = () => posts.loadMore().catch((error) => toast.error(getErrorMessage(error)));

  return (
    <div className="space-y-5">
      {profile ? (
        <ProfileHeader profile={profile} postsCount={posts.pagination?.total ?? posts.posts.length} onPhotoUpdated={handlePhotoUpdated} />
      ) : profileError ? (
        <div className="card p-8 text-center">
          <p className="text-sm text-red-600">{profileError}</p>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => {
              setProfileError(null);
              setProfileReloadKey((key) => key + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <ProfileHeaderSkeleton />
      )}

      <div className="card flex gap-1 p-1" role="tablist" aria-label="Profile sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.id ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'posts' ? (
        <div className="space-y-5" role="tabpanel">
          <PostComposer onCreated={posts.addPost} />
          <PostFeed
            posts={posts.posts}
            loading={posts.loading}
            error={posts.error}
            onRetry={posts.reload}
            hasMore={posts.hasMore}
            loadingMore={posts.loadingMore}
            onLoadMore={handleLoadMore}
            onPostUpdated={posts.replacePost}
            onPostDeleted={posts.removePost}
            emptyMessage="You haven't posted anything yet. Share your first post above!"
          />
        </div>
      ) : (
        <div role="tabpanel">
          <ChangePasswordForm />
        </div>
      )}
    </div>
  );
}
