const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let url;
test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test('GET /health says up', async () => {
  const answer = await fetch(`${url}/health`);
  assert.equal(answer.status, 200);
  assert.equal((await answer.json()).status, 'up');
});

test('GET /stops can be filtered by line', async () => {
  const stops = await (await fetch(`${url}/stops?line=C`)).json();
  assert.deepEqual(stops.map((stop) => stop.id), ['derb-sultan', 'hay-hassani', 'ain-sebaa']);
});

test('GET next-bus gives one bus for each line, the closest first', async () => {
  const { buses } = await (await fetch(`${url}/stops/maarif/next-bus`)).json();
  assert.deepEqual(buses.map((bus) => bus.line).sort(), ['A', 'B']);
  assert.match(buses[0].time, /^\d\d:\d\d$/);
  assert.ok(buses[0].wait_minutes <= buses[1].wait_minutes);
});

test('an unknown stop is 404', async () => {
  assert.equal((await fetch(`${url}/stops/paris/next-bus`)).status, 404);
});
