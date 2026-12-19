const REGEX_DRIVE_FILE = /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i;
const REGEX_DRIVE_QUERY = /^https?:\/\/drive\.google\.com\/(?:open|uc)\?.*?\bid=([a-zA-Z0-9_-]+)/i;

/**
 * Converte links de compartilhamento do Google Drive (/file/d/ID/view, /open?id=ID, /uc?id=ID)
 * para o endpoint de imagem direta (/thumbnail?id=ID&sz=w1600), mantendo demais URLs inalteradas.
 */
export function normalizarUrlImagem(url: string): string {
  const limpa = url.trim();
  if (!limpa) return limpa;

  const matchFile = REGEX_DRIVE_FILE.exec(limpa);
  if (matchFile?.[1]) {
    return `https://drive.google.com/thumbnail?id=${matchFile[1]}&sz=w1600`;
  }

  const matchQuery = REGEX_DRIVE_QUERY.exec(limpa);
  if (matchQuery?.[1]) {
    return `https://drive.google.com/thumbnail?id=${matchQuery[1]}&sz=w1600`;
  }

  return limpa;
}
