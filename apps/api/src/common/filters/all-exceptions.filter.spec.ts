import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { logger } from '../logger/logger';

function buildHost(): {
  host: ArgumentsHost;
  json: jest.Mock;
  status: jest.Mock;
} {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const request = {
    url: '/api/thing',
    method: 'GET',
    ip: '127.0.0.1',
    correlationId: 'corr-1',
  };
  const host = {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;
  return { host, json, status };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();
  const OLD_ENV = process.env.NODE_ENV;

  beforeEach(() => {
    jest.spyOn(logger, 'error').mockReturnValue(logger);
    jest.spyOn(logger, 'warn').mockReturnValue(logger);
    jest.spyOn(logger, 'debug').mockReturnValue(logger);
  });

  afterEach(() => {
    process.env.NODE_ENV = OLD_ENV;
    jest.restoreAllMocks();
  });

  it('maps an HttpException to its status and message', () => {
    process.env.NODE_ENV = 'production';
    const { host, json, status } = buildHost();

    filter.catch(new BadRequestException('bad input'), host);

    expect(status).toHaveBeenCalledWith(400);
    const payload = json.mock.calls[0][0];
    expect(payload.status).toBe('ERROR');
    expect(payload.message).toBe('bad input');
  });

  it('does not leak a stack trace in production', () => {
    process.env.NODE_ENV = 'production';
    const { host, json } = buildHost();

    filter.catch(new Error('boom'), host);

    const payload = json.mock.calls[0][0];
    expect(payload.stack).toBeUndefined();
    expect(payload.message).toBe('Internal Server Error');
  });

  it('includes the stack trace in development', () => {
    process.env.NODE_ENV = 'development';
    const { host, json } = buildHost();

    filter.catch(new Error('boom'), host);

    const payload = json.mock.calls[0][0];
    expect(payload.stack).toContain('boom');
    expect(payload.correlationId).toBe('corr-1');
  });

  it('defaults an unknown exception to a 500', () => {
    process.env.NODE_ENV = 'production';
    const { host, status } = buildHost();

    filter.catch('some string error', host);

    expect(status).toHaveBeenCalledWith(500);
  });
});
