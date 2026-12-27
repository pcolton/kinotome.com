// Run before the stylesheet so a saved preference applies on the first paint.
(() => {
  const key = 'kinotome-theme'
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: light)')
  const themeColor = document.querySelector('meta[name="theme-color"]')
  let choice
  let button

  function apply() {
    const theme = choice === 'light' || choice === 'dark'
      ? choice
      : system.matches ? 'light' : 'dark'
    root.dataset.theme = theme
    themeColor.content = theme === 'light' ? '#fcfbf8' : '#0b0c0e'
    if (button) {
      button.title = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
      button.setAttribute('aria-label', button.title)
    }
  }

  try { choice = localStorage.getItem(key) } catch { /* Storage can be disabled. */ }
  apply()
  system.addEventListener('change', apply)
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue
      apply()
    }
  })

  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-toggle')
    button.innerHTML = `
      <svg class="sun" aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
      </svg>
      <svg class="moon" aria-hidden="true" viewBox="0 0 24 24">
        <path d="M20.8 14.3A9.1 9.1 0 0 1 9.7 3.2a9 9 0 1 0 11.1 11.1Z"/>
      </svg>`
    apply()
    button.hidden = false
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'light' ? 'dark' : 'light'
      apply()
      try { localStorage.setItem(key, choice) } catch { /* Keep this page's choice. */ }
    })
  })
})()
