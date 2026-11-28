import { describe, expect, it, vi } from 'vitest';
import { Busy } from './busy.svelte.js';

function deferred<T = void>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => ((resolve = res), (reject = rej)));
  return { promise, resolve, reject };
}

describe('Busy (double-submit guard)', () => {
  it('ignores repeated taps while the request is in flight', async () => {
    const busy = new Busy();
    const d = deferred<string>();
    const send = vi.fn(() => d.promise);
    const first = busy.run(send);
    const taps = [busy.run(send), busy.run(send), busy.run(send)];
    expect(send).toHaveBeenCalledTimes(1);
    expect(busy.on).toBe(true);
    expect(await Promise.all(taps)).toEqual([undefined, undefined, undefined]);
    d.resolve('ok');
    expect(await first).toBe('ok');
    expect(busy.on).toBe(false);
    await busy.run(send);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('frees the button after an error and passes the error on', async () => {
    const busy = new Busy();
    await expect(busy.run(() => Promise.reject(new Error('too_many_attempts')))).rejects.toThrow('too_many_attempts');
    expect(busy.on).toBe(false);
  });

  it('keys: different task cards can be reported at the same time, the same one only once', async () => {
    const busy = new Busy();
    const a = deferred();
    const send = vi.fn(() => a.promise);
    void busy.run(send, 'task-1');
    void busy.run(send, 'task-2');
    void busy.run(send, 'task-1');
    expect(send).toHaveBeenCalledTimes(2);
    expect(busy.is('task-1')).toBe(true);
    expect(busy.is('task-3')).toBe(false);
    a.resolve();
    await a.promise;
    await Promise.resolve();
    expect(busy.on).toBe(false);
  });
});

describe('Busy.runSolo', () => {
  it('ignores a different button while another request is in flight', async () => {
    const busy = new Busy();
    const d = deferred();
    const scan = vi.fn(() => d.promise);
    const code = vi.fn(async () => {});
    void busy.runSolo(scan, 'scan');
    await busy.runSolo(code, 'code');
    expect(code).not.toHaveBeenCalled();
    expect(busy.is('scan')).toBe(true);
    d.resolve();
    await d.promise;
    await Promise.resolve();
    await busy.runSolo(code, 'code');
    expect(code).toHaveBeenCalledTimes(1);
  });
});
