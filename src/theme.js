try {
  if (localStorage.getItem('tsp-theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch {
  /* Browsers can block storage independently of IndexedDB. */
}
