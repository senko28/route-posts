import { useEffect, useMemo } from 'react';

/** Creates a temporary preview URL for a File and revokes it when the file changes / unmounts. */
export default function useObjectUrl(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    if (!url) return undefined;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return url;
}
