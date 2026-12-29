/**
 * The only place the contact address lives. It is stored reversed and put
 * together in the browser after a real interaction, so it never appears in the
 * HTML or as a literal string in the bundle. Do not print it anywhere else.
 */
const stored = 'moc.puorgsmetsysrialctnom ofni';
const address = () => [...stored].reverse().join('').replace(' ', String.fromCharCode(64));

let filled = false;
const fill = () => {
  if (filled) return;
  filled = true;
  document.querySelectorAll<HTMLAnchorElement>('a[data-mail]').forEach((link) => {
    const { subject, body } = link.dataset;
    const query = [
      subject && `subject=${encodeURIComponent(subject)}`,
      body && `body=${encodeURIComponent(body)}`,
    ].filter(Boolean);
    link.href = `mailto:${address()}${query.length ? `?${query.join('&')}` : ''}`;
    if ('address' in link.dataset) link.textContent = address();
  });
};

for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'focusin']) {
  addEventListener(type, fill, { once: true, passive: true, capture: true });
}
// Assistive tech can activate a link without any of the events above.
addEventListener('click', fill, { capture: true });

document.querySelectorAll<HTMLButtonElement>('[data-copy-mail]').forEach((button) => {
  const status = document.querySelector('[data-copy-status]');
  const label = button.textContent;
  button.addEventListener('click', async () => {
    let message = 'Email address copied';
    try {
      await navigator.clipboard.writeText(address());
    } catch {
      message = `Copy failed. The address is ${address()}`;
    }
    button.textContent = message;
    if (status) status.textContent = message;
    setTimeout(() => (button.textContent = label), 2500);
  });
});
