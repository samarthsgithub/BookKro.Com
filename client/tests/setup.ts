import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement scrolling; ScrollToTop calls it on every navigation.
window.scrollTo = () => {};
