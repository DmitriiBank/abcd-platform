import { collectDefaultMetrics, Histogram, Registry } from 'prom-client';

export const registry = new Registry();

registry.setDefaultLabels({ service: 'abcd-api' });
collectDefaultMetrics({ register: registry });

/**
 * Request latency histogram, labelled by method / normalized route / status.
 * Populated from the HTTP logging middleware on response finish.
 */
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [registry],
});
