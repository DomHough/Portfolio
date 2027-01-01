import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

const send = async (FORWARD_TO, broken = []) => {
  const delivered = [];
  const message = {
    forward(inbox) {
      if (broken.includes(inbox)) throw new Error('rejected ' + inbox);
      delivered.push(inbox);
      return Promise.resolve();
    }
  };
  await worker.email(message, { FORWARD_TO });
  return delivered;
};

test('forwards to every inbox', async () => {
  assert.deepEqual(await send('a@example.com, b@example.com'), ['a@example.com', 'b@example.com']);
});

test('accepts the email when one inbox fails, without logging the address', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  assert.deepEqual(await send('a@example.com,b@example.com', ['a@example.com']), ['b@example.com']);
  assert.equal(log.mock.callCount(), 1);
  assert.doesNotMatch(String(log.mock.calls[0].arguments), /@/);
});

test('asks the sender to retry when every inbox fails', async () => {
  await assert.rejects(send('a@example.com', ['a@example.com']), /any inbox/);
});

test('asks the sender to retry when the secret is missing', async () => {
  await assert.rejects(send(undefined), /FORWARD_TO is not set/);
});
