#!/usr/bin/env node
// Fails if something private about the homelab is in here or about to be pushed. The whole repo is
// public, so this reads the source, not the built pages.
//
//   Shapes  what an address, an ID, a port number or a credential looks like, in everything the lab
//           pages and the posts' figures are made of.
//   Names   hosts, serials, buckets and vaults, read from the homelab repo beside this one (or
//           $HOMELAB), so this file names none of them. Looked for in every line GitHub doesn't have
//           yet: edits, new files, unpushed commits and their messages. A value one commit adds and
//           the next removes still goes public. CI has no homelab, so there it only checks shapes.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const LAB = ['src/data/lab', 'src/data/site.ts', 'src/components/drawing', 'src/pages/lab.astro', 'src/pages/lab'];
// What a published post already tells, one kind of value per file.
const TOLD = { 'src/components/drawing/post/operator/data.ts': 'secret or how it is kept' };
const SHAPES = {
  'IP address': /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
  'MAC address': /\b(?:[0-9a-f]{2}:){5}[0-9a-f]{2}\b/i,
  'hardware ID': /\b0x[0-9a-f]{8,}\b|\bwwn-/i,
  'VLAN ID': /\bvlan\s*\d/i,
  'VM ID': /\bvm_?id\b|\bvm\s*\d{3,4}\b/i,
  'port number': /\bports?\s*\d/i,
  'firmware version': /\b(?:firmware|bios|idrac)\b.{0,20}?\d\.\d/i,
  'secret or how it is kept': /op:\/\/|\bbucket\b|\b(?:passphrase|deploy key|service account|connect server|state encryption|autonomy)\b/i,
  'link to the homelab repo': /github\.com\/[\w-]+\/homelab\b/i
};

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 2 ** 29 });
const list = (...args) => git('ls-files', '-z', ...args).split('\0').filter(Boolean);
const read = (file) => (fs.statSync(file, { throwIfNoEntry: false })?.isFile() ? fs.readFileSync(file, 'utf8') : '');

const hits = [];
const labFiles = list('-co', '--exclude-standard', '--', ...LAB);
for (const file of labFiles) {
  read(file).split('\n').forEach((line, i) => {
    for (const [what, shape] of Object.entries(SHAPES)) if (shape.test(line) && TOLD[file] !== what) hits.push([what, `${file}:${i + 1}`, line]);
  });
}

const homelab = process.env.HOMELAB ?? '../homelab';
const names = fs.existsSync(homelab) ? privateNames(homelab) : [];
if (names.length) {
  for (const [where, line] of unpublished()) if (names.some((name) => name.test(line))) hits.push(['homelab name', where, line]);
}

/** Every line GitHub doesn't have yet, as [where, line]. */
function* unpublished() {
  for (const message of git('log', '-z', '--format=%h %B', 'origin/main..HEAD').split('\0')) {
    for (const line of message.split('\n')) yield [`message of ${message.slice(0, 7)}`, line];
  }
  let where = '';
  const patches = [git('log', '-p', '-U0', '--format=', 'origin/main..HEAD'), git('diff', '-U0', 'HEAD')];
  for (const line of patches.join('\n').split('\n')) {
    if (line.startsWith('+++ ')) where = line.slice(6);
    else if (line.startsWith('+')) yield [where, line.slice(1)];
  }
  for (const file of list('-o', '--exclude-standard')) {
    for (const line of read(file).split('\n')) yield [file, line];
  }
}

/** A pattern for each private name in the homelab repo. */
function privateNames(root) {
  const files = git('-C', root, 'ls-files', '-coz').split('\0');
  const text = (pattern) => files.filter((f) => pattern.test(f)).map((f) => read(path.join(root, f))).join('\n');
  const all = (source, pattern) => Array.from(source.matchAll(pattern), (m) => m[1]);
  const inventory = text(/^inventory\/.*\.yml$|^infra\/tofu\/[^/]+\.tf$|^hosts\/[^/]+\/[^/]+\.yml$/);
  const config = text(/\.(?:env|tf)$|^scripts\/[^/]+$|^hosts\//);
  const docs = text(/^[^/]+\.md$|^(?:docs|\.omp)\/.*\.md$|^kubernetes\/.*\.yaml$/);

  const ids = [
    ...all(inventory, /(?:serial|by_id|by_path|pci|firmware|option_rom|host|mac|ip)\s*[:=]\s*"?([^\s"#,}]{6,})/g),
    ...all(inventory, /^\s+([\w-]+):\s*\n\s+ansible_host:/gm),
    ...all(inventory, /^\s*([\w-]+)\s*=\s*\{\s*vmid/gm),
    ...all(config, /\bbucket\s*[=:]?\s*"?([a-z0-9][\w.-]{5,})/g)
  ].filter((id) => /[\d_:.-]/.test(id) && !/^(?:each|local|var)\./.test(id));

  const refs = [...config.matchAll(/op:\/\/([^/\s'"`]+)\/([^/\n'"`]+)\//g)];
  const vaults = new Set([...refs.map((m) => m[1]), ...all(config, /ALLOWED_VAULTS=\(([^)]*)\)/g).flatMap((v) => v.split(/\s+/))]);
  for (const placeholder of ['', '*', 'Vault']) vaults.delete(placeholder);
  const accounts = [
    ...vaults,
    ...refs.map((m) => m[2]),
    ...all(docs, /(?:service account|token|server)\s+`([^`]+)`/g),
    ...[...vaults].flatMap((v) => all(docs, new RegExp(`${RegExp.escape(v)}/([^/\`'"\\n|)]{3,}?)(?=[\`'"\\n|)])`, 'g')))
  ];

  // Not names: placeholders, and the vaults 1Password gives everyone.
  const ordinary = /[<>…]|^(?:Item|Vault|Private|Personal|Shared|Employee)$/;
  const names = [...new Set([...ids, ...accounts].map((n) => n.trim()))].filter((n) => n.length > 2 && /[a-z\d]/i.test(n) && !ordinary.test(n));
  if (!names.length) throw new Error(`No private names found in ${root}. Its layout changed: fix privateNames().`);
  const domains = new Set(names.filter((n) => /^[a-z][\w-]*(?:\.[\w-]+){2,}$/.test(n)).map((n) => n.slice(n.indexOf('.') + 1)));
  return [
    ...names.map((n) => new RegExp(`(?<![\\w-])${RegExp.escape(n)}(?![\\w-])`)),
    ...Array.from(domains, (d) => new RegExp(`\\b${RegExp.escape(d)}\\b`, 'i'))
  ];
}

for (const [what, where, line] of hits) console.error(`${what}: ${where}\n  ${line.trim().slice(0, 160)}`);
const checked = names.length ? `and ${names.length} names from the homelab` : `only: no homelab at ${homelab}, so no names (set HOMELAB)`;
console.log(`${hits.length ? `${hits.length} private lab value(s)` : 'Lab privacy check passed'}. Checked ${labFiles.length} files for shapes ${checked}.`);
process.exit(hits.length ? 1 : 0);
