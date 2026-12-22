import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { uploadProfilePhoto } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { formatDate } from '../utils/format';
import { validateImageFile } from '../utils/validation';
import Avatar from './Avatar';
import Spinner from './Spinner';
import { CameraIcon } from './icons';

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="text-lg font-bold text-slate-900">{value ?? 0}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden" aria-hidden="true">
      <div className="h-32 bg-slate-200" />
      <div className="px-6 pb-6">
        <div className="-mt-14 h-28 w-28 rounded-full border-4 border-white bg-slate-300" />
        <div className="mt-4 h-5 w-40 rounded bg-slate-200" />
        <div className="mt-2 h-3 w-24 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default function ProfileHeader({ profile, postsCount, onPhotoUpdated }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const error = validateImageFile(file);
    if (error) return toast.error(error);

    setUploading(true);
    try {
      const res = await uploadProfilePhoto(file);
      onPhotoUpdated(res.data.photo);
      toast.success('Profile photo updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not upload the photo.'));
    } finally {
      setUploading(false);
    }
  };

  const details = [
    profile.email && ['Email', profile.email],
    profile.gender && ['Gender', profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)],
    profile.dateOfBirth && ['Birthday', formatDate(profile.dateOfBirth)],
    profile.createdAt && ['Joined', formatDate(profile.createdAt)],
  ].filter(Boolean);

  return (
    <section className="card overflow-hidden">
      <div
        className="h-32 bg-gradient-to-r from-brand-600 via-violet-500 to-fuchsia-500 bg-cover bg-center"
        style={profile.cover ? { backgroundImage: `url(${profile.cover})` } : undefined}
      />
      <div className="px-5 pb-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="relative -mt-14">
            <Avatar src={profile.photo} name={profile.name} size="xl" className="ring-4" />
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFile} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute right-1 bottom-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-white shadow transition hover:bg-brand-600 disabled:opacity-80"
              title="Change profile photo"
              aria-label="Change profile photo"
            >
              {uploading ? <Spinner className="h-4 w-4" /> : <CameraIcon className="h-4 w-4" />}
            </button>
          </div>
          <div className="flex gap-6 pb-1">
            <Stat value={postsCount} label="Posts" />
            <Stat value={profile.followersCount} label="Followers" />
            <Stat value={profile.followingCount} label="Following" />
          </div>
        </div>

        <div className="mt-3">
          <h1 className="text-2xl font-bold text-slate-900">{profile.name}</h1>
          {profile.username && <p className="text-sm text-slate-500">@{profile.username}</p>}
        </div>

        {details.length > 0 && (
          <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="shrink-0 text-slate-500">{label}:</dt>
                <dd className="min-w-0 break-all font-medium text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
