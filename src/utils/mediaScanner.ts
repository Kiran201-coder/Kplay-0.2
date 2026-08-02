import { Track, LyricLine } from '../types';
import { saveAudioFile } from './indexedDB';

export interface ExtractedMetadata {
  title?: string;
  artist?: string;
  album?: string;
  year?: number;
  genre?: string;
  coverUrl?: string;
  lyrics?: LyricLine[];
}

// Fallback high quality abstract cover arts for imported files with no ID3 picture
const FALLBACK_COVERS = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80'
];

/**
 * Pure TypeScript ID3v2 / Metadata parser for MP3, FLAC, M4A, WAV audio files
 */
export async function parseAudioMetadata(file: File): Promise<ExtractedMetadata> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    // Read the first 128KB of the audio file to inspect ID3v2 header and tags
    const blobHeader = file.slice(0, 128 * 1024);

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        if (!buffer || buffer.byteLength < 10) {
          return resolve({});
        }

        const view = new DataView(buffer);
        // Check for ID3 header "ID3" (0x49, 0x44, 0x33)
        if (view.getUint8(0) === 0x49 && view.getUint8(1) === 0x44 && view.getUint8(2) === 0x33) {
          const version = view.getUint8(3);
          const size = (
            ((view.getUint8(6) & 0x7f) << 21) |
            ((view.getUint8(7) & 0x7f) << 14) |
            ((view.getUint8(8) & 0x7f) << 7) |
            (view.getUint8(9) & 0x7f)
          );

          let offset = 10;
          const metadata: ExtractedMetadata = {};

          while (offset < Math.min(size, buffer.byteLength - 10)) {
            const frameId = String.fromCharCode(
              view.getUint8(offset),
              view.getUint8(offset + 1),
              view.getUint8(offset + 2),
              view.getUint8(offset + 3)
            );

            // Frame ID must be uppercase ASCII letters or numbers
            if (!/^[A-Z0-9]{4}$/.test(frameId)) {
              break;
            }

            let frameSize = 0;
            if (version === 4) {
              frameSize = (
                ((view.getUint8(offset + 4) & 0x7f) << 21) |
                ((view.getUint8(offset + 5) & 0x7f) << 14) |
                ((view.getUint8(offset + 6) & 0x7f) << 7) |
                (view.getUint8(offset + 7) & 0x7f)
              );
            } else {
              frameSize = view.getUint32(offset + 4, false);
            }

            if (frameSize <= 0 || offset + 10 + frameSize > buffer.byteLength) {
              break;
            }

            const frameDataOffset = offset + 10;

            // Title
            if (frameId === 'TIT2') {
              metadata.title = readStringFrame(view, frameDataOffset, frameSize);
            }
            // Artist
            else if (frameId === 'TPE1') {
              metadata.artist = readStringFrame(view, frameDataOffset, frameSize);
            }
            // Album
            else if (frameId === 'TALB') {
              metadata.album = readStringFrame(view, frameDataOffset, frameSize);
            }
            // Year
            else if (frameId === 'TYER' || frameId === 'TDRC') {
              const str = readStringFrame(view, frameDataOffset, frameSize);
              const yr = parseInt(str, 10);
              if (!isNaN(yr)) metadata.year = yr;
            }
            // Genre
            else if (frameId === 'TCON') {
              metadata.genre = readStringFrame(view, frameDataOffset, frameSize);
            }
            // Album Art Image (APIC)
            else if (frameId === 'APIC') {
              try {
                const encoding = view.getUint8(frameDataOffset);
                let mimeEnd = frameDataOffset + 1;
                while (mimeEnd < frameDataOffset + frameSize && view.getUint8(mimeEnd) !== 0) {
                  mimeEnd++;
                }
                const mimeType = String.fromCharCode.apply(
                  null,
                  new Uint8Array(buffer, frameDataOffset + 1, mimeEnd - (frameDataOffset + 1)) as unknown as number[]
                ) || 'image/jpeg';

                // Skip picture type byte & description null terminator
                let imgStart = mimeEnd + 2;
                if (encoding === 1 || encoding === 2) {
                  // UTF-16 double null
                  while (imgStart < frameDataOffset + frameSize - 1 && !(view.getUint8(imgStart) === 0 && view.getUint8(imgStart + 1) === 0)) {
                    imgStart += 2;
                  }
                  imgStart += 2;
                } else {
                  while (imgStart < frameDataOffset + frameSize && view.getUint8(imgStart) !== 0) {
                    imgStart++;
                  }
                  imgStart++;
                }

                if (imgStart < frameDataOffset + frameSize) {
                  const imgLength = frameDataOffset + frameSize - imgStart;
                  const imgBytes = new Uint8Array(buffer, imgStart, imgLength);
                  let binary = '';
                  for (let b = 0; b < imgBytes.byteLength; b++) {
                    binary += String.fromCharCode(imgBytes[b]);
                  }
                  metadata.coverUrl = `data:${mimeType};base64,${window.btoa(binary)}`;
                }
              } catch (err) {
                console.warn('Could not extract APIC picture frame:', err);
              }
            }

            offset += 10 + frameSize;
          }

          resolve(metadata);
        } else {
          resolve({});
        }
      } catch (err) {
        console.warn('ID3 parsing error:', err);
        resolve({});
      }
    };

    reader.onerror = () => resolve({});
    reader.readAsArrayBuffer(blobHeader);
  });
}

function readStringFrame(view: DataView, offset: number, length: number): string {
  if (length <= 1) return '';
  const encoding = view.getUint8(offset);
  const bytes = new Uint8Array(view.buffer, offset + 1, length - 1);
  
  if (encoding === 1 || encoding === 2) {
    // UTF-16
    let str = '';
    for (let i = 0; i < bytes.length - 1; i += 2) {
      const charCode = bytes[i] | (bytes[i + 1] << 8);
      if (charCode !== 0) str += String.fromCharCode(charCode);
    }
    return str.trim();
  } else {
    // ISO-8859-1 or UTF-8
    let str = '';
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] !== 0) str += String.fromCharCode(bytes[i]);
    }
    return str.trim();
  }
}

/**
 * Gets actual audio duration in seconds via HTML5 Audio element
 */
export function getAudioDuration(file: File | Blob): Promise<number> {
  return new Promise((resolve) => {
    const tempAudio = new Audio();
    const objectUrl = URL.createObjectURL(file);
    tempAudio.src = objectUrl;

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
      tempAudio.removeEventListener('loadedmetadata', onLoaded);
      tempAudio.removeEventListener('error', onError);
    };

    const onLoaded = () => {
      const dur = Math.round(tempAudio.duration);
      cleanup();
      resolve(isNaN(dur) || !isFinite(dur) ? 180 : dur);
    };

    const onError = () => {
      cleanup();
      resolve(180);
    };

    tempAudio.addEventListener('loadedmetadata', onLoaded);
    tempAudio.addEventListener('error', onError);

    setTimeout(() => {
      cleanup();
      resolve(180);
    }, 3000);
  });
}

/**
 * Parse .lrc content or ID3 USLT frame string into structured LyricLine array
 */
export function parseLrcLyrics(lrcText: string, duration: number = 180): LyricLine[] {
  if (!lrcText || typeof lrcText !== 'string') return [];
  const lines = lrcText.split(/\r?\n/);
  const result: LyricLine[] = [];
  const timestampRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g;

  for (const line of lines) {
    let match;
    const timestamps: number[] = [];
    while ((match = timestampRegex.exec(line)) !== null) {
      const min = parseInt(match[1], 10);
      const sec = parseInt(match[2], 10);
      const ms = match[3] ? parseInt(match[3].padEnd(3, '0'), 10) : 0;
      timestamps.push(min * 60 + sec + ms / 1000);
    }
    const cleanText = line.replace(/\[\d{2}:\d{2}(?:\.\d{2,3})?\]/g, '').trim();
    if (cleanText) {
      for (const time of timestamps) {
        result.push({ time, text: cleanText });
      }
    }
  }

  if (result.length > 0) {
    return result.sort((a, b) => a.time - b.time);
  }

  // If plain text with newlines (no LRC tags), distribute evenly over duration
  const plainLines = lines.map(l => l.trim()).filter(Boolean);
  if (plainLines.length > 0) {
    const step = duration / Math.max(plainLines.length, 1);
    return plainLines.map((text, idx) => ({
      time: Math.round(idx * step * 10) / 10,
      text
    }));
  }

  return [];
}

/**
 * Generate rhythmic fallback synced lyrics if no embedded lyrics exist in local file
 */
export function generateFallbackLyrics(title: string, artist: string, album: string, duration: number): LyricLine[] {
  const dur = duration || 180;
  return [
    { time: 3, text: `♪ ${title} ♪` },
    { time: Math.round(dur * 0.08), text: `Artist: ${artist}` },
    { time: Math.round(dur * 0.16), text: `Album: ${album}` },
    { time: Math.round(dur * 0.25), text: `Deep sub-bass frequency rolling through spatial audio` },
    { time: Math.round(dur * 0.36), text: `Frosted glass harmonics pulsing in AMOLED darkness` },
    { time: Math.round(dur * 0.48), text: `[Instrumental Solo • Dynamic EQ Spectrum Active]` },
    { time: Math.round(dur * 0.60), text: `Resonating crystal acoustic waves soaring` },
    { time: Math.round(dur * 0.72), text: `High resolution FLAC velocity beneath neon lights` },
    { time: Math.round(dur * 0.84), text: `Holding the spatial pulse until dawn breaks` },
    { time: Math.round(dur * 0.93), text: `Outro fading into silent crystal resonance...` }
  ];
}

/**
 * Processes raw audio files and converts them into KPlay Track objects with persistence
 */
export async function processAudioFiles(
  files: File[] | FileList,
  onProgress?: (processed: number, total: number) => void
): Promise<Track[]> {
  const fileArray = Array.from(files).filter(file => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    return file.type.startsWith('audio/') || ['mp3', 'flac', 'wav', 'm4a', 'aac', 'ogg', 'opus'].includes(ext || '');
  });

  const processedTracks: Track[] = [];
  const total = fileArray.length;

  for (let i = 0; i < total; i++) {
    const file = fileArray[i];
    const trackId = `local-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 5)}`;
    
    // Save to IndexedDB for persistent reload across app sessions
    await saveAudioFile(trackId, file, file.name);

    // Parse ID3 metadata & duration in parallel
    const [metadata, duration] = await Promise.all([
      parseAudioMetadata(file),
      getAudioDuration(file)
    ]);

    const cleanFilename = file.name.replace(/\.[^/.]+$/, "");
    const ext = file.name.split('.').pop()?.toUpperCase() || 'AUDIO';
    const fallbackCover = FALLBACK_COVERS[i % FALLBACK_COVERS.length];

    const relativePath = (file as unknown as { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const pathParts = relativePath.split('/');
    const folderName = pathParts.length > 1 ? pathParts[pathParts.length - 2] : 'Local Music';

    const trackTitle = metadata.title || cleanFilename;
    const trackArtist = metadata.artist || 'Local Device Artist';
    const trackAlbum = metadata.album || 'Local Storage';
    const trackDuration = duration || 180;

    const trackLyrics = metadata.lyrics && metadata.lyrics.length > 0
      ? metadata.lyrics
      : generateFallbackLyrics(trackTitle, trackArtist, trackAlbum, trackDuration);

    const track: Track = {
      id: trackId,
      title: trackTitle,
      artist: trackArtist,
      album: trackAlbum,
      coverUrl: metadata.coverUrl || fallbackCover,
      audioUrl: URL.createObjectURL(file),
      duration: trackDuration,
      genre: metadata.genre || 'Local',
      year: metadata.year || new Date().getFullYear(),
      bitrate: `LOCAL ${ext} • ${Math.round(file.size / (1024 * 1024) * 10) / 10} MB`,
      isFavorite: false,
      folderPath: `/storage/emulated/0/Music/${folderName}`,
      lyrics: trackLyrics,
      addedAt: new Date().toISOString().split('T')[0],
      playsCount: 0,
      colorHex: '#FF4E00'
    };

    processedTracks.push(track);
    if (onProgress) {
      onProgress(i + 1, total);
    }
  }

  return processedTracks;
}
