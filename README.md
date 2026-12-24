# CasaTrajet - next bus

Small web application: choose a stop in Casablanca and see when the next bus comes.

Rihab Ezzwine, 20222022651 - ESOF401 final assignment

It is a small part of the CasaTrajet app that I described in my ESOF201 project. The lines and
the times are examples, they are not the official timetable of the city.

## Start

1. Install Docker Desktop (or Docker Engine with Compose) and get the code:
   `git clone https://github.com/alkinaaysel28-stack/casatrajet-stops`
2. Copy `.env.example` to `.env` and choose a password for Grafana.
3. Run:

   ```
   docker compose up --build --wait
   ```

Then open:

- the application: http://localhost:3000
- Grafana: http://localhost:3001, user `rihab` with your password, dashboard *CasaTrajet - next bus*
- Prometheus: http://localhost:9090/alerts
- Jaeger: http://localhost:16686

To stop: `docker compose down`

## Demo

`SLOW_SHARE=0.3` in `.env` makes 30% of the timetable reads slow. After 1.5 seconds the
application stops waiting and answers 504.

```
docker compose run --rm load
```

This sends requests for one minute, some of them wrong. After that you can see:

- **Grafana:** the p95 line goes over the limit of 1 second.
- **Prometheus:** the alert `NextBusTooSlow` is firing.
- **Jaeger:** choose the service `casatrajet-stops`, write `1s` in *Min Duration* and open a trace.
  You see which timetable was slow.
- **Logs:** `docker compose logs web`. Each line has a `trace_id`, paste it in Jaeger to find the
  same request.

## API

- `GET /stops` - all the stops, or only one line with `?line=A`
- `GET /stops/maarif/next-bus` - next bus of each line at this stop
- `POST /notices` - a traveller says that a bus is `crowded`, has a `delay` or was `not_served`:
  `{"stop": "maarif", "type": "crowded"}`
- `GET /health` - is the application up, and which version
- `GET /metrics` - numbers for Prometheus

## Files

| Tool | Files |
| --- | --- |
| Docker | `Dockerfile`, `docker-compose.yml` |
| GitHub Actions | `.github/workflows/pipeline.yml` |
| Prometheus | `observability/prometheus.yml`, `observability/alert-rules.yml` |
| Grafana | `observability/grafana/` |
| OpenTelemetry and Jaeger | `src/tracing.js`, `OTEL_` variables in `docker-compose.yml` |

## Tests

With Node.js 22 or 24: `npm ci`, then `npm run lint` and `npm test`.
