// Send traffic for the demo: node tools/load.js [seconds]
// With Docker only: docker compose run --rm load
const { setTimeout: wait } = require('node:timers/promises');

const target = process.env.TARGET ?? 'http://127.0.0.1:3000';
const seconds = Number(process.argv[2] ?? 60);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const stops = ['ain-diab', 'maarif', 'maarif', 'derb-sultan', 'derb-sultan', 'casa-port', 'ain-sebaa'];
const count = {};

async function traveller(end) {
  while (Date.now() < end) {
    const dice = Math.random();
    let request;
    if (dice < 0.75) request = fetch(`${target}/stops/${pick(stops)}/next-bus`);
    else if (dice < 0.88) request = fetch(`${target}/stops`);
    else if (dice < 0.94) request = fetch(`${target}/stops/rabat/next-bus`); // this stop does not exist
    else {
      const body = JSON.stringify({ stop: pick(stops), type: pick(['crowded', 'delay', 'wrong']) });
      request = fetch(`${target}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    }
    const { status } = await request;
    count[status] = (count[status] ?? 0) + 1;
    await wait(100 + Math.random() * 400);
  }
}

const end = Date.now() + seconds * 1000;
Promise.all(Array.from({ length: 5 }, () => traveller(end))).then(() => console.log('answers by status', count));
