import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Client-side navigation keeps the old scroll position; start each new page at the top. */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}

export default ScrollToTop;
