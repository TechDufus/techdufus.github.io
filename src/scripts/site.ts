/**
 * Copy buttons, on every page. [data-copy="text"] copies that text; an empty value inside a
 * .code-block copies its <pre>. The button's [data-copy-label] (or the button itself) says so.
 * Content added after load can be wired with `enhance(root)`.
 */
const doc = document;

let live: HTMLElement | null = null;
function announce(message: string): void {
  if (!live) {
    live = doc.createElement('div');
    live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite');
    doc.body.append(live);
  }
  const el = live;
  el.textContent = '';
  setTimeout(() => (el.textContent = message), 60);
}

export function enhance(scope: ParentNode = doc): void {
  scope.querySelectorAll<HTMLElement>('[data-copy]:not([data-copy-wired])').forEach((button) => {
    button.setAttribute('data-copy-wired', '');
    const label = button.querySelector<HTMLElement>('[data-copy-label]') ?? button;
    const resting = label.textContent;
    let timer = 0;
    button.addEventListener('click', async () => {
      const code = button.closest('.code-block')?.querySelector('pre');
      let said = 'Copied';
      try {
        await navigator.clipboard.writeText(button.dataset.copy || code?.innerText || '');
      } catch {
        said = 'Copy failed';
      }
      label.textContent = said;
      button.classList.toggle('is-copied', said === 'Copied');
      announce(said);
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        label.textContent = resting;
        button.classList.remove('is-copied');
      }, 1600);
    });
  });
}

enhance();
