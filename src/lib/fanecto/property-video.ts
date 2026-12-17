/**
 * Listing walkthroughs are uploaded files (`video_url` = the public object URL).
 * Older rows may still store a YouTube or Vimeo page, which a `<video>` element
 * cannot play.
 */

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

function isTourHost(host: string): boolean {
  if (
    host === "youtu.be" ||
    host === "youtube.com" ||
    host.endsWith(".youtube.com")
  )
    return true;
  if (host === "youtube-nocookie.com" || host.endsWith(".youtube-nocookie.com"))
    return true;
  if (host === "vimeo.com" || host.endsWith(".vimeo.com")) return true;
  return false;
}

/** True for a YouTube/Vimeo page, or a string that is not an absolute URL. */
export function isExternalTourLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  const host = hostnameOf(trimmed);
  if (!host) return true;
  return isTourHost(host);
}

/** True when the URL can be handed to a native video element. */
export function isDirectVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !isExternalTourLink(trimmed);
}
