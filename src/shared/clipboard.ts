// Internal, not exported from any barrel. Used by the shared copy button, which
// CodeBlock and CopyField both render.
/**
 * The clipboard API needs a secure context, so it is missing on plain HTTP
 * (an app on a LAN address, inside Home Assistant). There, copy through a
 * selected, off-screen textarea and the legacy copy command, then give focus
 * back to whatever had it. Returns whether the command reported success.
 */
const legacyCopy = (text: string): boolean => {
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  Object.assign(area.style, { position: 'fixed', top: '0', left: '-9999px', opacity: '0' });
  document.body.appendChild(area);
  area.focus();
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    previous?.focus();
  }
};

/** The clipboard API, or the legacy command where that is missing or refuses. */
export const writeClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    if (!legacyCopy(text)) throw error;
  }
};
