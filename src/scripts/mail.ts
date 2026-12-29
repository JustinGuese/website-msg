/**
 * The only place the contact address and phone number live. Both are stored
 * reversed and put together in the browser after a real interaction, so neither
 * appears in the HTML or as a literal string in the bundle. Do not print them
 * anywhere else.
 */
const stored = 'moc.puorgsmetsysrialctnom ofni';
const address = () => [...stored].reverse().join('').replace(' ', String.fromCharCode(64));

const storedPhone = '9011 073 056 1';
const phoneNumber = () => String.fromCharCode(43) + [...storedPhone].reverse().join('');
const phoneHref = () => phoneNumber().replace(/ /g, '');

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
    const email = address();
    link.href = `mailto:${email}${query.length ? `?${query.join('&')}` : ''}`;
    if ('address' in link.dataset) link.textContent = email;
  });
  document.querySelectorAll<HTMLAnchorElement>('a[data-tel]').forEach((link) => {
    link.href = `tel:${phoneHref()}`;
    if ('number' in link.dataset) link.textContent = phoneNumber();
  });
};

for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'focusin']) {
  addEventListener(type, fill, { once: true, passive: true, capture: true });
}
// Assistive tech can activate a link without any of the events above.
addEventListener('click', fill, { capture: true });

const findStatus = (button: HTMLButtonElement): Element | null => {
  let node = button.parentElement;
  while (node) {
    const status = node.querySelector('[data-copy-status]');
    if (status) return status;
    node = node.parentElement;
  }
  return document.querySelector('[data-copy-status]');
};

const bindCopy = (
  selector: string,
  value: () => string,
  copiedMessage: string,
  fallbackMessage: () => string,
) => {
  document.querySelectorAll<HTMLButtonElement>(selector).forEach((button) => {
    const status = findStatus(button);
    const label = button.textContent;
    let timer: ReturnType<typeof setTimeout> | undefined;
    button.addEventListener('click', async () => {
      fill();
      let message = copiedMessage;
      try {
        await navigator.clipboard.writeText(value());
      } catch {
        message = fallbackMessage();
      }
      button.textContent = message;
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
      }, 2500);
    });
  });
};

bindCopy('[data-copy-mail]', address, 'Email address copied', () => `Copy failed. The address is ${address()}`);
bindCopy('[data-copy-tel]', phoneHref, 'Phone number copied', () => `Copy failed. The number is ${phoneNumber()}`);
