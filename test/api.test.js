const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const config = require('../src/config');

let server;
let url;
test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (body) =>
  fetch(`${url}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });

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

test('a notice is saved and shown at its stop', async () => {
  assert.equal((await post('{"stop": "casa-port", "type": "crowded"}')).status, 201);
  const { notices } = await (await fetch(`${url}/stops/casa-port/next-bus`)).json();
  assert.equal(notices[0].type, 'crowded');
});

test('a bad notice is refused', async () => {
  assert.equal((await post('{"stop": "casa-port", "type": "hello"}')).status, 400);
  assert.equal((await post('this is not json')).status, 400);
});

test('GET /metrics has the response time with the route, not the full address', async () => {
  const text = await (await fetch(`${url}/metrics`)).text();
  assert.match(text, /casatrajet_response_seconds_count\{[^}]*route="\/stops\/:id\/next-bus"[^}]*status="200"/);
  assert.doesNotMatch(text, /route="[^"]*maarif/);
});

test('when the timetable is too slow, the answer is 504 and it is counted', async (t) => {
  config.slowShare = 1;
  t.mock.method(Math, 'random', () => 0.99); // the slowest answer possible
  t.after(() => { config.slowShare = 0; });
  assert.equal((await fetch(`${url}/stops/ain-diab/next-bus`)).status, 504);
  const text = await (await fetch(`${url}/metrics`)).text();
  assert.match(text, /casatrajet_timetable_reads_total\{result="timeout"\} 1/);
});
