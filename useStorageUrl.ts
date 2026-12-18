import { useEffect, useState } from 'react';
import { getLocalBlobUrl } from './localPreviewStore';
import { getStoragePublicUrl } from './supabase';

/**
 * Resolves either a Supabase `memories` bucket path or a `local://` IndexedDB key
 * into a displayable URL, cleaning up object URLs on unmount.
 */
export function useStorageUrl(path: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() => {
    if (!path || path.startsWith('local://')) return null;
    return getStoragePublicUrl(path);
  });

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;

    if (!path) {
      setUrl(null);
      return;
    }

    if (!path.startsWith('local://')) {
      setUrl(getStoragePublicUrl(path));
      return;
    }

    getLocalBlobUrl(path).then((resolved) => {
      if (!active) {
        if (resolved) URL.revokeObjectURL(resolved);
        return;
      }
      createdObjectUrl = resolved;
      setUrl(resolved);
    });

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [path]);

  return url;
}
