// Static documents retain native navigation without mounting the editor or its store.
const readingMenu = document.querySelector('[data-reading-menu]');
function closeReadingMenu(restoreFocus = false) {
  if (!readingMenu?.open) return;
  readingMenu.open = false;
  if (restoreFocus) readingMenu.querySelector('summary')?.focus();
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && readingMenu?.open) {
    event.preventDefault();
    closeReadingMenu(true);
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!readingMenu?.contains(event.target)) closeReadingMenu();
});
document.addEventListener('focusin', (event) => {
  if (!readingMenu?.contains(event.target)) closeReadingMenu();
});
readingMenu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeReadingMenu();
});

// Store only the interface preference. Static content never reads project data.
try {
  localStorage.setItem('storyboard-creator:lang', document.documentElement.lang);
} catch {
  /* Optional preference. */
}
const languageRoot = document.querySelector('[data-reading-language-paths]');
const readingLanguage = languageRoot?.querySelector('select');
const languagePaths = JSON.parse(languageRoot?.dataset.readingLanguagePaths ?? '{}');
if (readingLanguage && Object.keys(languagePaths).length > 1) readingLanguage.disabled = false;
readingLanguage?.addEventListener('change', () => {
  const destination = languagePaths[readingLanguage.value];
  if (typeof destination === 'string' && destination.startsWith('/')) location.assign(destination);
});
