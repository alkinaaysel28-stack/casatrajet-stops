const { setTimeout: wait } = require('node:timers/promises');
const { trace, SpanStatusCode } = require('@opentelemetry/api');
const config = require('./config');
const { timetableReads } = require('./metrics');
const { lines } = require('./network.json');

const tracer = trace.getTracer('timetable');

class TimetableTimeout extends Error {
  constructor(line) {
    super(`timetable of line ${line} did not answer in ${config.timetableTimeoutMs} ms`);
    this.line = line;
  }
}

function answerTime() {
  const slow = Math.random() < config.slowShare;
  return slow ? 500 + Math.random() * 1400 : 20 + Math.random() * 40;
}

/**
 * Read the timetable of one line. The bus operator has no public API, so the data is
 * in network.json and the time of a network call is simulated.
 */
function readTimetable(line, delay = answerTime()) {
  return tracer.startActiveSpan(`read timetable ${line}`, async (span) => {
    try {
      await wait(Math.min(delay, config.timetableTimeoutMs));
      if (delay > config.timetableTimeoutMs) throw new TimetableTimeout(line);
      timetableReads.inc({ result: 'ok' });
      return lines[line];
    } catch (error) {
      timetableReads.inc({ result: 'timeout' });
      span.recordException(error);
      span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
      throw error;
    } finally {
      span.end();
    }
  });
}

const DAY = 24 * 60;
const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const toClock = (min) =>
  `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/**
 * Next bus of a line at a stop.
 * @param timetable first and last departure, and minutes between two buses
 * @param offset minutes between the first stop of the line and this stop
 * @param now minutes since midnight
 */
function nextBus(timetable, offset, now) {
  const first = toMinutes(timetable.first) + offset;
  const last = toMinutes(timetable.last) + offset;
  if (now > last) return { time: toClock(first), wait_minutes: first + DAY - now }; // tomorrow
  const gone = Math.max(0, Math.ceil((now - first) / timetable.every));
  const bus = first + gone * timetable.every;
  return { time: toClock(bus), wait_minutes: bus - now };
}

function casablancaMinutes(date = new Date()) {
  const clock = date.toLocaleTimeString('en-GB', { timeZone: 'Africa/Casablanca' });
  return toMinutes(clock);
}

module.exports = { readTimetable, nextBus, casablancaMinutes, TimetableTimeout };
