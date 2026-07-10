import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CourseRepository } from './course.repository';
import { PrismaService } from '../prisma/prisma.service';

describe('CourseRepository', () => {
  let repo: CourseRepository;
  let prisma: {
    course: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      course: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CourseRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repo = module.get(CourseRepository);
  });

  afterEach(() => jest.clearAllMocks());

  describe('save', () => {
    it('converts an ISO startDate string into a Date', async () => {
      prisma.course.create.mockResolvedValue({ id: 'c1' });

      await repo.save({
        title: 'T',
        slug: 't',
        description: 'd',
        price: 1000,
        startDate: '2026-09-01T00:00:00.000Z',
      } as never);

      const data = prisma.course.create.mock.calls[0][0].data;
      expect(data.startDate).toBeInstanceOf(Date);
      expect(data.title).toBe('T');
    });

    it('omits startDate when not provided', async () => {
      prisma.course.create.mockResolvedValue({ id: 'c1' });

      await repo.save({
        title: 'T',
        slug: 't',
        description: 'd',
        price: 1000,
      } as never);

      const data = prisma.course.create.mock.calls[0][0].data;
      expect('startDate' in data).toBe(false);
    });
  });

  it('findAll only returns published courses ordered by createdAt desc', async () => {
    prisma.course.findMany.mockResolvedValue([]);

    await repo.findAll();

    const arg = prisma.course.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ isPublished: true });
    expect(arg.orderBy).toEqual({ createdAt: 'desc' });
  });

  describe('findPublicBySlug', () => {
    it('returns a published course', async () => {
      const course = { id: 'c1', slug: 's', isPublished: true };
      prisma.course.findUnique.mockResolvedValue(course);

      await expect(repo.findPublicBySlug('s')).resolves.toEqual(course);
    });

    it('includes modules, packages and add-ons ordered', async () => {
      prisma.course.findUnique.mockResolvedValue({ isPublished: true });

      await repo.findPublicBySlug('s');

      const arg = prisma.course.findUnique.mock.calls[0][0];
      expect(arg.include.modules.orderBy).toEqual({ order: 'asc' });
      expect(arg.include.packages.orderBy).toEqual({ order: 'asc' });
      expect(arg.include.addOns.orderBy).toEqual({ order: 'asc' });
    });

    it('throws for an unpublished course', async () => {
      prisma.course.findUnique.mockResolvedValue({ isPublished: false });

      await expect(repo.findPublicBySlug('s')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('throws when not found', async () => {
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(repo.findPublicBySlug('s')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('throws ConflictException when changing to an existing slug', async () => {
      prisma.course.findUnique
        .mockResolvedValueOnce({ id: 'c1', slug: 'old' }) // findOne
        .mockResolvedValueOnce({ id: 'other', slug: 'taken' }); // slug check

      await expect(
        repo.update('c1', { slug: 'taken' } as any),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(prisma.course.update).not.toHaveBeenCalled();
    });

    it('updates when the slug is unchanged', async () => {
      prisma.course.findUnique.mockResolvedValueOnce({ id: 'c1', slug: 'old' });
      prisma.course.update.mockResolvedValue({ id: 'c1', title: 'New' });

      await expect(repo.update('c1', { title: 'New' } as any)).resolves.toEqual(
        { id: 'c1', title: 'New' },
      );
    });

    it('throws NotFoundException when the course is missing', async () => {
      prisma.course.findUnique.mockResolvedValueOnce(null);

      await expect(
        repo.update('missing', { title: 'x' } as any),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes an existing course', async () => {
      prisma.course.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.course.delete.mockResolvedValue({ id: 'c1' });

      await repo.remove('c1');

      expect(prisma.course.delete).toHaveBeenCalledWith({
        where: { id: 'c1' },
      });
    });

    it('throws NotFoundException when the course is missing', async () => {
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(repo.remove('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.course.delete).not.toHaveBeenCalled();
    });
  });
});
