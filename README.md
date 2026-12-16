# CasaTrajet - next bus

Small web application: choose a stop in Casablanca and see when the next bus comes.

Rihab Ezzwine, 20222022651 - ESOF401 final assignment

It is a small part of the CasaTrajet app that I described in my ESOF201 project. The lines and
the times are examples, they are not the official timetable of the city.

## Start

```
docker compose up --build --wait
```

Then open http://localhost:3000

## Tests

With Node.js 22 or 24: `npm ci`, then `npm run lint` and `npm test`.
