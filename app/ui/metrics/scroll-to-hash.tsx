'use client';

import { useEffect } from 'react';

/**
 * Scrolls to the `#<fact key>` entry once the streamed guide is on the page. The browser jumps to
 * the hash before the entries arrive, so without this `/metrics#operating_income` stays at the top.
 */
export default function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) {
      document.getElementById(id)?.scrollIntoView();
    }
  }, []);
  return null;
}
