// This file must be loaded before express, or the requests are not traced.
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');

const QUIET = ['/health', '/metrics']; // called every few seconds by Docker and Prometheus

// The service name and the address of Jaeger are in docker-compose.yml (OTEL_... variables).
const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter(),
  instrumentations: [
    new HttpInstrumentation({ ignoreIncomingRequestHook: (req) => QUIET.includes(req.url) }),
    new ExpressInstrumentation({ ignoreLayersType: ['middleware'] }),
  ],
});
sdk.start();

module.exports = sdk;
