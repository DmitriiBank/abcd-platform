import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UserService', () => {
  let service: UserService;
  let prisma: {
    user: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(UserService);
  });

  afterEach(() => jest.clearAllMocks());

  it('findAll never selects password or refreshToken', async () => {
    prisma.user.findMany.mockResolvedValue([]);

    await service.findAll();

    const select = prisma.user.findMany.mock.calls[0][0].select;
    expect(select.password).toBeUndefined();
    expect(select.refreshToken).toBeUndefined();
    expect(select.id).toBe(true);
  });

  it('findOne returns a user without sensitive fields', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.c' });

    await expect(service.findOne('u1')).resolves.toEqual({
      id: 'u1',
      email: 'a@b.c',
    });
    const select = prisma.user.findUnique.mock.calls[0][0].select;
    expect(select.password).toBeUndefined();
  });

  it('findOne throws NotFoundException when missing', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('update only writes name and email (no privilege escalation via role)', async () => {
    prisma.user.update.mockResolvedValue({ id: 'u1' });

    await service.update('u1', {
      name: 'New',
      email: 'new@test.com',
      role: 'ADMIN',
    } as any);

    const data = prisma.user.update.mock.calls[0][0].data;
    expect(data).toEqual({ name: 'New', email: 'new@test.com' });
    expect(data.role).toBeUndefined();
  });

  it('remove deletes the user', async () => {
    prisma.user.delete.mockResolvedValue({ id: 'u1' });

    await service.remove('u1');

    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 'u1' } });
  });
});
