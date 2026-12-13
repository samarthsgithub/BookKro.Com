import { useEffect } from 'react';

const SITE_NAME = 'Ticketly';

/** Sets the browser tab title for the current page, e.g. "My bookings · Ticketly". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Live events near you`;
  }, [title]);
}
