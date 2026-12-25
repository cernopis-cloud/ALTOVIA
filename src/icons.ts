const paths = {
  menu: 'M2 8h20M2 16h20',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink: 'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
  arrow: 'M2 12h20m-8-8 8 8-8 8',
  ne: 'M5 19 19 5M6 5h13v13',
  down: 'M5 9l7 7 7-7',
  close: 'M4 4l16 16M20 4 4 20',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  back: 'M3 12h18m-9-9-9 9 9 9',
}
export function icon(name: keyof typeof paths, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
export const logo = `<svg viewBox="0 0 215 32" width="215" height="32" fill="currentColor" role="img" aria-label="ALTOVIA">
  <path d="M0 31 24 1h4L12 31zM30 1h3l8 30H29z"/>
  <path fill-rule="evenodd" d="M54 25 64 7h6l10 18h-5.8l-1.8-3.5H61.5L59.6 25zm9.5-7.3h6.9L67 11.2zM84 7h5v14h13v4H84zM102 7h21v4h-8v14h-5V11h-8zM136.8 6.6h2.4c8 0 11.1 3.2 11.1 9.4s-3.1 9.4-11.1 9.4h-2.4c-8 0-11.1-3.2-11.1-9.4s3.1-9.4 11.1-9.4zm.3 4.1c-4.9 0-6.1 1.9-6.1 5.3s1.2 5.3 6.1 5.3h1.8c4.9 0 6.1-1.9 6.1-5.3s-1.2-5.3-6.1-5.3zM152.5 7h5.9l6.9 13.3L172.4 7h5.6l-9.9 18h-5.8zM181.5 7h5.1v18h-5.1zM190 25l10-18h5l10 18h-5.6l-1.8-3.5h-10.4l-1.8 3.5zm9.2-7.3h6.5l-3.2-6.4z"/>
</svg>`
