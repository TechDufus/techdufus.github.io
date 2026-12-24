/**
 * /blog/: finding a post. The page is the full list without this script; here
 *   search   every word must appear in the title, description or tags
 *   topics   one at a time, from the filter line or ?tag= (posts link to it)
 *   URL      ?q=&tag= round-trips: typing replaces history, a topic pushes, Back restores
 *   land     the range lights the posts that match, and the one you point at or focus
 */
const $$ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

const page = document.querySelector<HTMLElement>('[data-writing]')!;
const form = page.querySelector('form')!;
const input = page.querySelector<HTMLInputElement>('#q')!;
const found = page.querySelector<HTMLElement>('.found')!;
const topics = $$<HTMLButtonElement>('[data-tag]', page);
const years = $$('section', page);
const rows = $$('[data-post]', page).map((el) => ({
  el,
  date: el.dataset.post!,
  tags: el.dataset.tags!.split(' '),
  text: `${el.querySelector('h3')!.textContent} ${el.dataset.about} ${el.dataset.tags}`.toLowerCase()
}));

let q = '';
let tag = '';
let matches: string[] | null = null;

const light = (dates: string[] | null) => document.dispatchEvent(new CustomEvent('land:light', { detail: dates }));

function render(): void {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = rows.filter((row) => {
    const hit = (!tag || row.tags.includes(tag)) && words.every((word) => row.text.includes(word));
    row.el.hidden = !hit;
    return hit;
  });
  years.forEach((year) => (year.hidden = !year.querySelector('[data-post]:not([hidden])')));
  topics.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tag === tag)));

  const filtering = !!(q || tag);
  found.hidden = !filtering;
  if (filtering) {
    const count = hits.length ? `${hits.length} ${hits.length === 1 ? 'post' : 'posts'}` : 'Nothing';
    const where = q && !hits.length ? ' in a title, summary or tag' : '';
    found.firstElementChild!.textContent = `${count}${tag ? ` about ${tag}` : ''}${q ? ` with “${q}”` : ''}${where}.`;
  }
  matches = filtering ? hits.map((row) => row.date) : null;
  light(matches);
}

function read(): void {
  const params = new URLSearchParams(location.search);
  q = (params.get('q') ?? '').trim().slice(0, 80);
  tag = (params.get('tag') ?? '').trim().toLowerCase().slice(0, 40);
  input.value = q;
  render();
}

function write(push: boolean): void {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (tag) params.set('tag', tag);
  const query = params.toString();
  history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + (query ? `?${query}` : ''));
  render();
  look();
}

/** Where the first match is below the screen, bring the search row to the top. Once there, it stays put. */
function look(): void {
  if (!matches) return;
  const answer = rows.find((row) => !row.el.hidden)?.el.querySelector('h3') ?? found;
  if (answer.getBoundingClientRect().bottom > (window.visualViewport?.height ?? innerHeight)) form.scrollIntoView();
}

let typing = 0;
input.addEventListener('input', () => {
  clearTimeout(typing);
  typing = window.setTimeout(() => {
    q = input.value.trim();
    write(false);
  }, 120);
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearTimeout(typing);
  q = input.value.trim();
  write(false);
});
topics.forEach((button) =>
  button.addEventListener('click', () => {
    tag = tag === button.dataset.tag ? '' : button.dataset.tag!;
    write(true);
  })
);
page.querySelector('[data-clear]')!.addEventListener('click', () => {
  q = tag = input.value = '';
  write(true);
  input.focus({ preventScroll: true });
});
addEventListener('popstate', read);

rows.forEach(({ el, date }) => {
  for (const on of ['pointerenter', 'focusin']) el.addEventListener(on, () => light([date]));
  for (const off of ['pointerleave', 'focusout']) el.addEventListener(off, () => light(matches));
});

if (location.search) read();
