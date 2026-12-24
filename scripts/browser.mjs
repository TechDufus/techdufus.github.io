// A headless Chrome or Chromium over its own debugging protocol, for the scripts that draw pictures
// and the one that checks pages.
// Set CHROME to pick a browser.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'techdufus-pictures-'));
  const names = [process.env.CHROME, 'chromium', 'google-chrome', 'google-chrome-stable', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  // The software renderer gives the same pixels on every machine.
  const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'];
  let child, address;
  for (const name of names) {
    child = spawn(name, flags, { stdio: ['ignore', 'ignore', 'pipe'] });
    address = await new Promise((done) => {
      let text = '';
      child.once('error', () => done(null));
      child.once('exit', () => done(null));
      child.stderr.on('data', (chunk) => {
        const found = (text += chunk).match(/ws:\/\/\S+/);
        if (found) done(found[0]);
      });
    });
    if (address) break;
  }
  if (!address) throw new Error('No Chrome or Chromium found. Set CHROME to one.');

  const socket = new WebSocket(address);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  const waiting = new Map(), events = new Map();
  let id = 0, session;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { done, fail } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) fail(new Error(message.error.message)); else done(message.result);
    } else events.get(message.method)?.(message.params);
  };
  const send = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++id, { done, fail });
    socket.send(JSON.stringify({ id, method, params, sessionId: session }));
  });
  const { targetInfos } = await send('Target.getTargets');
  session = (await send('Target.attachToTarget', { targetId: targetInfos.find((t) => t.type === 'page').targetId, flatten: true })).sessionId;
  await send('Page.enable');

  return {
    send,
    on: (method, run) => events.set(method, run),
    open: async (url) => {
      const loaded = new Promise((done) => events.set('Page.loadEventFired', done));
      const { errorText } = await send('Page.navigate', { url });
      if (errorText) throw new Error(`${url}: ${errorText}`);
      await loaded;
    },
    run: async (fn, ...args) => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    },
    close: () => {
      socket.close();
      child.once('exit', () => rmSync(profile, { recursive: true, force: true }));
      child.kill();
    }
  };
}
