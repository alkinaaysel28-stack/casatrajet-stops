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

module.exports = { nextBus, casablancaMinutes };
