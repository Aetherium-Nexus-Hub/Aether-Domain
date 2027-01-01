import DOMPurify from 'dompurify';

const FALLBACK_DESCRIPTION = 'No data stream available for this artifact.';

let hooksInstalled = false;

function installLinkHooks() {
  if (hooksInstalled) {
    return;
  }

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
  hooksInstalled = true;
}

export function sanitizeProductHtml(html: string | undefined | null): string {
  installLinkHooks();
  const source = html?.trim() ? html : FALLBACK_DESCRIPTION;
  return DOMPurify.sanitize(source, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target'],
  });
}
