'use client';

export default function ThemeButton() {
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('fitcam-theme', next);
  }

  return (
    <button className="icon-button" type="button" onClick={toggleTheme}>
      <svg className="moon" width="21" height="21" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16.8 12A7.2 7.2 0 1 1 8 3.2 5.8 5.8 0 0 0 16.8 12z" /></svg>
      <svg className="sun" width="21" height="21" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="3.4" /><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" /></svg>
      <span className="visually-hidden theme-label-light">Switch to dark mode</span>
      <span className="visually-hidden theme-label-dark">Switch to light mode</span>
    </button>
  );
}
