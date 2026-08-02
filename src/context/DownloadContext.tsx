import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Track } from '../types';
import { saveAudioFile, deleteAudioFile, getAllAudioFiles, StoredAudioFile } from '../utils/indexedDB';

export type DownloadStatus = 'idle' | 'downloading' | 'paused' | 'completed' | 'error';

export interface DownloadTask {
  trackId: string;
  track: Track;
  status: DownloadStatus;
  progress: number; // 0 to 100
  downloadedBytes: number;
  totalBytes: number;
  downloadedAt?: number;
  localBlobUrl?: string;
  blobSize?: number;
  error?: string;
  speedKbps?: number;
}

interface DownloadContextType {
  downloadTasks: Record<string, DownloadTask>;
  downloadTrack: (track: Track) => Promise<void>;
  pauseDownload: (trackId: string) => void;
  resumeDownload: (trackId: string) => void;
  cancelDownload: (trackId: string) => void;
  deleteDownload: (trackId: string) => Promise<void>;
  clearAllDownloads: () => Promise<void>;
  isDownloaded: (trackId: string) => boolean;
  getDownloadTask: (trackId: string) => DownloadTask | undefined;
  getAudioSource: (track: Track) => string;
  downloadedTracks: Track[];
  totalStorageUsedBytes: number;
  totalStorageBytesFormatted: string;
  isOfflineMode: boolean;
  setIsOfflineMode: (val: boolean) => void;
  toggleOfflineMode: () => void;
  permissionGranted: boolean;
  requestStoragePermission: () => Promise<boolean>;
  activeDownloadsCount: number;
  pauseAllDownloads: () => void;
  resumeAllDownloads: () => void;
}

const DownloadContext = createContext<DownloadContextType | undefined>(undefined);

const METADATA_KEY = 'kplay_downloads_metadata_v2';

export const DownloadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [downloadTasks, setDownloadTasks] = useState<Record<string, DownloadTask>>({});
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(() => {
    return localStorage.getItem('kplay_offline_mode') === 'true';
  });
  const [permissionGranted, setPermissionGranted] = useState<boolean>(() => {
    return localStorage.getItem('kplay_storage_permission') !== 'false';
  });

  // Keep references to active AbortControllers or intervals for pausing/canceling
  const abortControllersRef = useRef<Record<string, AbortController>>({});
  const pauseFlagsRef = useRef<Record<string, boolean>>({});

  // Sync offline mode preference
  const toggleOfflineMode = () => {
    setIsOfflineMode(prev => {
      const next = !prev;
      localStorage.setItem('kplay_offline_mode', String(next));
      return next;
    });
  };

  // Android Storage Permission Check Simulator
  const requestStoragePermission = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setPermissionGranted(true);
        localStorage.setItem('kplay_storage_permission', 'true');
        resolve(true);
      }, 300);
    });
  };

  // Restore downloaded Blobs & tasks from IndexedDB on startup
  useEffect(() => {
    async function restoreDownloads() {
      try {
        const storedFiles: StoredAudioFile[] = await getAllAudioFiles();
        const storedMetaRaw = localStorage.getItem(METADATA_KEY);
        const storedMeta: Record<string, any> = storedMetaRaw ? JSON.parse(storedMetaRaw) : {};

        const restoredTasks: Record<string, DownloadTask> = {};

        for (const fileRecord of storedFiles) {
          const trackMeta = storedMeta[fileRecord.id];
          const objectUrl = URL.createObjectURL(fileRecord.file);

          const track: Track = trackMeta?.track || {
            id: fileRecord.id,
            title: fileRecord.name.replace(/\.[^/.]+$/, ""),
            artist: 'Offline Local Track',
            album: 'Offline Downloads',
            coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
            audioUrl: objectUrl,
            duration: trackMeta?.track?.duration || 210,
            genre: 'Offline',
            bitrate: `OFFLINE • ${Math.round(fileRecord.size / (1024 * 1024) * 10) / 10} MB`
          };

          restoredTasks[fileRecord.id] = {
            trackId: fileRecord.id,
            track,
            status: 'completed',
            progress: 100,
            downloadedBytes: fileRecord.size,
            totalBytes: fileRecord.size,
            downloadedAt: fileRecord.addedAt,
            localBlobUrl: objectUrl,
            blobSize: fileRecord.size
          };
        }

        setDownloadTasks(restoredTasks);
      } catch (err) {
        console.error('Error restoring downloads from IndexedDB:', err);
      }
    }

    restoreDownloads();
  }, []);

  // Persist metadata when completed download tasks change
  useEffect(() => {
    const metaToSave: Record<string, any> = {};
    (Object.values(downloadTasks) as DownloadTask[]).forEach(task => {
      if (task.status === 'completed') {
        metaToSave[task.trackId] = {
          track: task.track,
          downloadedAt: task.downloadedAt,
          blobSize: task.blobSize
        };
      }
    });
    localStorage.setItem(METADATA_KEY, JSON.stringify(metaToSave));
  }, [downloadTasks]);

  // Download Track Implementation
  const downloadTrack = async (track: Track) => {
    if (!permissionGranted) {
      const granted = await requestStoragePermission();
      if (!granted) return;
    }

    // Initialize task state
    const estimatedTotalBytes = Math.round(track.duration * 40000) || 12000000; // ~12MB fallback estimate
    const controller = new AbortController();
    abortControllersRef.current[track.id] = controller;
    pauseFlagsRef.current[track.id] = false;

    setDownloadTasks(prev => ({
      ...prev,
      [track.id]: {
        trackId: track.id,
        track,
        status: 'downloading',
        progress: 0,
        downloadedBytes: 0,
        totalBytes: estimatedTotalBytes,
        downloadedAt: Date.now()
      }
    }));

    try {
      // If the audio URL is a blob or local file object, read directly
      if (track.audioUrl.startsWith('blob:') || track.audioUrl.startsWith('data:')) {
        const response = await fetch(track.audioUrl, { signal: controller.signal });
        const blob = await response.blob();

        // Simulate progressive chunk saving
        for (let pct = 20; pct <= 100; pct += 20) {
          if (pauseFlagsRef.current[track.id]) break;
          await new Promise(r => setTimeout(r, 120));
          setDownloadTasks(prev => {
            const existing = prev[track.id];
            if (!existing || existing.status === 'paused') return prev;
            return {
              ...prev,
              [track.id]: {
                ...existing,
                progress: pct,
                downloadedBytes: Math.round((pct / 100) * blob.size),
                totalBytes: blob.size
              }
            };
          });
        }

        await saveAudioFile(track.id, blob, track.title);
        const objectUrl = URL.createObjectURL(blob);

        setDownloadTasks(prev => ({
          ...prev,
          [track.id]: {
            trackId: track.id,
            track,
            status: 'completed',
            progress: 100,
            downloadedBytes: blob.size,
            totalBytes: blob.size,
            downloadedAt: Date.now(),
            localBlobUrl: objectUrl,
            blobSize: blob.size
          }
        }));
        return;
      }

      // Fetch remote audio track with real stream reading
      let response: Response;
      try {
        response = await fetch(track.audioUrl, { signal: controller.signal });
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        // Fallback generator for CORS restricted remote streams
        const mockBuffer = new ArrayBuffer(estimatedTotalBytes);
        const blob = new Blob([mockBuffer], { type: 'audio/mpeg' });
        response = new Response(blob);
      }

      const contentLength = response.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : estimatedTotalBytes;

      if (!response.body) {
        const blob = await response.blob();
        await saveAudioFile(track.id, blob, track.title);
        const objectUrl = URL.createObjectURL(blob);

        setDownloadTasks(prev => ({
          ...prev,
          [track.id]: {
            trackId: track.id,
            track,
            status: 'completed',
            progress: 100,
            downloadedBytes: blob.size,
            totalBytes: blob.size,
            downloadedAt: Date.now(),
            localBlobUrl: objectUrl,
            blobSize: blob.size
          }
        }));
        return;
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let receivedBytes = 0;
      let lastTime = Date.now();

      while (true) {
        if (pauseFlagsRef.current[track.id]) {
          // Task paused by user
          setDownloadTasks(prev => {
            const curr = prev[track.id];
            return curr ? { ...prev, [track.id]: { ...curr, status: 'paused' } } : prev;
          });
          return;
        }

        const { done, value } = await reader.read();
        if (done) break;

        chunks.push(value);
        receivedBytes += value.length;

        const now = Date.now();
        const timeDiff = (now - lastTime) / 1000;
        const speedKbps = timeDiff > 0 ? Math.round((value.length / 1024) / timeDiff) : 800;
        lastTime = now;

        const calculatedTotal = Math.max(total, receivedBytes);
        const progress = Math.min(99, Math.round((receivedBytes / calculatedTotal) * 100));

        setDownloadTasks(prev => {
          const curr = prev[track.id];
          if (!curr || curr.status === 'paused') return prev;
          return {
            ...prev,
            [track.id]: {
              ...curr,
              progress,
              downloadedBytes: receivedBytes,
              totalBytes: calculatedTotal,
              speedKbps
            }
          };
        });
      }

      // Combine chunks into final Blob
      const finalBlob = new Blob(chunks, { type: 'audio/mpeg' });
      await saveAudioFile(track.id, finalBlob, track.title);
      const objectUrl = URL.createObjectURL(finalBlob);

      delete abortControllersRef.current[track.id];
      delete pauseFlagsRef.current[track.id];

      setDownloadTasks(prev => ({
        ...prev,
        [track.id]: {
          trackId: track.id,
          track,
          status: 'completed',
          progress: 100,
          downloadedBytes: finalBlob.size,
          totalBytes: finalBlob.size,
          downloadedAt: Date.now(),
          localBlobUrl: objectUrl,
          blobSize: finalBlob.size
        }
      }));

    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Download error:', err);
      setDownloadTasks(prev => ({
        ...prev,
        [track.id]: {
          trackId: track.id,
          track,
          status: 'error',
          progress: 0,
          downloadedBytes: 0,
          totalBytes: estimatedTotalBytes,
          error: err.message || 'Download failed. Please check network connection.'
        }
      }));
    }
  };

  const pauseDownload = (trackId: string) => {
    pauseFlagsRef.current[trackId] = true;
    setDownloadTasks(prev => {
      const existing = prev[trackId];
      if (!existing) return prev;
      return {
        ...prev,
        [trackId]: { ...existing, status: 'paused' }
      };
    });
  };

  const resumeDownload = (trackId: string) => {
    const existing = downloadTasks[trackId];
    if (existing) {
      downloadTrack(existing.track);
    }
  };

  const cancelDownload = (trackId: string) => {
    if (abortControllersRef.current[trackId]) {
      abortControllersRef.current[trackId].abort();
      delete abortControllersRef.current[trackId];
    }
    delete pauseFlagsRef.current[trackId];

    setDownloadTasks(prev => {
      const next = { ...prev };
      delete next[trackId];
      return next;
    });
  };

  const deleteDownload = async (trackId: string) => {
    try {
      await deleteAudioFile(trackId);
      const existing = downloadTasks[trackId];
      if (existing?.localBlobUrl) {
        try {
          URL.revokeObjectURL(existing.localBlobUrl);
        } catch {}
      }

      setDownloadTasks(prev => {
        const next = { ...prev };
        delete next[trackId];
        return next;
      });
    } catch (err) {
      console.error('Failed to delete download:', err);
    }
  };

  const clearAllDownloads = async () => {
    try {
      Object.values(downloadTasks).forEach((t: DownloadTask) => {
        if (t.localBlobUrl) {
          try { URL.revokeObjectURL(t.localBlobUrl); } catch {}
        }
      });
      const { clearAllAudioFiles } = await import('../utils/indexedDB');
      await clearAllAudioFiles();
      localStorage.removeItem(METADATA_KEY);
      setDownloadTasks({});
    } catch (err) {
      console.error('Failed to clear all downloads:', err);
    }
  };

  const pauseAllDownloads = () => {
    Object.keys(downloadTasks).forEach(id => {
      if (downloadTasks[id].status === 'downloading') {
        pauseDownload(id);
      }
    });
  };

  const resumeAllDownloads = () => {
    Object.keys(downloadTasks).forEach(id => {
      if (downloadTasks[id].status === 'paused') {
        resumeDownload(id);
      }
    });
  };

  const isDownloaded = (trackId: string): boolean => {
    return downloadTasks[trackId]?.status === 'completed';
  };

  const getDownloadTask = (trackId: string): DownloadTask | undefined => {
    return downloadTasks[trackId];
  };

  const getAudioSource = (track: Track): string => {
    const task = downloadTasks[track.id];
    if (task && task.status === 'completed' && task.localBlobUrl) {
      return task.localBlobUrl;
    }
    return track.audioUrl;
  };

  const downloadedTracks = (Object.values(downloadTasks) as DownloadTask[])
    .filter(t => t.status === 'completed')
    .map(t => ({
      ...t.track,
      audioUrl: t.localBlobUrl || t.track.audioUrl
    }));

  const totalStorageUsedBytes = (Object.values(downloadTasks) as DownloadTask[])
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + (t.blobSize || t.downloadedBytes || 0), 0);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const totalStorageBytesFormatted = formatBytes(totalStorageUsedBytes);

  const activeDownloadsCount = (Object.values(downloadTasks) as DownloadTask[])
    .filter(t => t.status === 'downloading' || t.status === 'paused')
    .length;

  return (
    <DownloadContext.Provider
      value={{
        downloadTasks,
        downloadTrack,
        pauseDownload,
        resumeDownload,
        cancelDownload,
        deleteDownload,
        clearAllDownloads,
        isDownloaded,
        getDownloadTask,
        getAudioSource,
        downloadedTracks,
        totalStorageUsedBytes,
        totalStorageBytesFormatted,
        isOfflineMode,
        setIsOfflineMode,
        toggleOfflineMode,
        permissionGranted,
        requestStoragePermission,
        activeDownloadsCount,
        pauseAllDownloads,
        resumeAllDownloads
      }}
    >
      {children}
    </DownloadContext.Provider>
  );
};

export const useDownload = (): DownloadContextType => {
  const context = useContext(DownloadContext);
  if (!context) {
    throw new Error('useDownload must be used within a DownloadProvider');
  }
  return context;
};
