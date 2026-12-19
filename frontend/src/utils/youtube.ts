export interface YouTubeEmbedInfo {
  embedUrl: string;
  chave: string;
  ehPlaylist: boolean;
}

/**
 * Converte URLs (watch, youtu.be, playlist, shorts, live, embed) ou IDs diretos do YouTube
 * em uma URL de embed com autoplay e loop compatível com desktop, mobile e Smart TV.
 */
export function extrairYouTubeEmbed(entrada: string | null | undefined, mudo = false): YouTubeEmbedInfo | null {
  const bruto = (entrada ?? '').trim();
  if (!bruto) return null;

  let videoId: string | null = null;
  let listId: string | null = null;

  if (/^https?:\/\//i.test(bruto)) {
    try {
      const url = new URL(bruto);
      const host = url.hostname.replace(/^www\./i, '').toLowerCase();
      listId = url.searchParams.get('list');

      if (host === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] ?? null;
      } else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
        if (url.pathname === '/watch') {
          videoId = url.searchParams.get('v');
        } else {
          const partes = url.pathname.split('/').filter(Boolean);
          if (['embed', 'shorts', 'live'].includes(partes[0] ?? '') && partes[1]) {
            videoId = partes[1];
          }
        }
      }
    } catch {
      return null;
    }
  } else if (/^[a-zA-Z0-9_-]{11}$/.test(bruto)) {
    videoId = bruto;
  } else if (/^(PL|UU|OL|RD)[a-zA-Z0-9_-]{10,}$/.test(bruto)) {
    listId = bruto;
  }

  const params = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    playsinline: '1',
    controls: '1',
  });
  if (mudo) params.set('mute', '1');

  if (videoId && listId) {
    params.set('list', listId);
    params.set('loop', '1');
    return {
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`,
      chave: `v:${videoId}:l:${listId}`,
      ehPlaylist: true,
    };
  }

  if (listId) {
    params.set('listType', 'playlist');
    params.set('list', listId);
    params.set('loop', '1');
    return {
      embedUrl: `https://www.youtube.com/embed/videoseries?${params.toString()}`,
      chave: `l:${listId}`,
      ehPlaylist: true,
    };
  }

  if (videoId) {
    params.set('loop', '1');
    params.set('playlist', videoId);
    return {
      embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`,
      chave: `v:${videoId}`,
      ehPlaylist: false,
    };
  }

  return null;
}
