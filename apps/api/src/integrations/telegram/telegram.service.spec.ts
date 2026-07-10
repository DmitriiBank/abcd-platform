import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TelegramService } from './telegram.service';

describe('TelegramService', () => {
  async function build(env: Record<string, string | undefined>) {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelegramService,
        { provide: ConfigService, useValue: { get: (k: string) => env[k] } },
      ],
    }).compile();
    return module.get(TelegramService);
  }

  afterEach(() => jest.restoreAllMocks());

  it('is disabled and does not call the API without credentials', async () => {
    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response('{}'));
    const service = await build({});

    expect(service.enabled).toBe(false);
    await expect(service.notifyAdmin('hi')).resolves.toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('calls the Telegram Bot API when configured', async () => {
    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    const service = await build({
      TELEGRAM_BOT_TOKEN: 'tok',
      TELEGRAM_ADMIN_CHAT_ID: '123',
    });

    expect(service.enabled).toBe(true);
    await expect(service.notifyAdmin('hi')).resolves.toBe(true);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.telegram.org/bottok/sendMessage',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('returns false when the API responds with an error', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockResolvedValue(new Response('nope', { status: 500 }));
    const service = await build({
      TELEGRAM_BOT_TOKEN: 'tok',
      TELEGRAM_ADMIN_CHAT_ID: '123',
    });

    await expect(service.notifyAdmin('hi')).resolves.toBe(false);
  });
});
