const test = require('node:test');
const assert = require('node:assert/strict');
const { nextBus } = require('../src/timetable');

const lineA = { first: '06:00', last: '22:00', every: 12 };
const at = (hours, minutes) => hours * 60 + minutes;

test('gives the next bus in the middle of the day', () => {
  assert.deepEqual(nextBus(lineA, 14, at(8, 0)), { time: '08:02', wait_minutes: 2 });
});

test('a bus that comes now has no waiting time', () => {
  assert.deepEqual(nextBus(lineA, 0, at(6, 12)), { time: '06:12', wait_minutes: 0 });
});

test('early in the morning, gives the first bus', () => {
  assert.deepEqual(nextBus(lineA, 0, at(5, 0)), { time: '06:00', wait_minutes: 60 });
});

test('after the last bus, gives the first bus of tomorrow', () => {
  assert.equal(nextBus(lineA, 0, at(22, 0)).time, '22:00');
  assert.deepEqual(nextBus(lineA, 0, at(23, 0)), { time: '06:00', wait_minutes: 420 });
});
