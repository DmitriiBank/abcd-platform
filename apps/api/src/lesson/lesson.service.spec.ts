import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { LessonService } from './lesson.service';
import { PrismaService } from '../prisma/prisma.service';

describe('LessonService', () => {
  let service: LessonService;
  let prisma: {
    course: { findUnique: jest.Mock };
    lesson: {
      findFirst: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      course: { findUnique: jest.fn() },
      lesson: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [LessonService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(LessonService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('create', () => {
    it('throws when the course does not exist', async () => {
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(
        service.create('c1', { title: 'L', videoAssetId: 'v' } as any),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('assigns order 1 for the first lesson', async () => {
      prisma.course.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.lesson.findFirst.mockResolvedValue(null);
      prisma.lesson.create.mockImplementation(({ data }) => data);

      const result = await service.create('c1', {
        title: 'L',
        videoAssetId: 'v',
      } as any);

      expect(result.order).toBe(1);
    });

    it('assigns the next order after the last lesson', async () => {
      prisma.course.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.lesson.findFirst.mockResolvedValue({ order: 4 });
      prisma.lesson.create.mockImplementation(({ data }) => data);

      const result = await service.create('c1', {
        title: 'L',
        videoAssetId: 'v',
      } as any);

      expect(result.order).toBe(5);
    });
  });

  describe('update / remove ownership', () => {
    it('update throws when the lesson belongs to another course', async () => {
      prisma.lesson.findUnique.mockResolvedValue({ courseId: 'other' });

      await expect(
        service.update('c1', 'l1', { title: 'x' } as any),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.lesson.update).not.toHaveBeenCalled();
    });

    it('remove deletes a lesson that belongs to the course', async () => {
      prisma.lesson.findUnique.mockResolvedValue({ courseId: 'c1' });
      prisma.lesson.delete.mockResolvedValue({ id: 'l1' });

      await service.remove('c1', 'l1');

      expect(prisma.lesson.delete).toHaveBeenCalledWith({
        where: { id: 'l1' },
      });
    });
  });

  describe('move', () => {
    it('throws when the lesson is missing', async () => {
      prisma.lesson.findUnique.mockResolvedValue(null);

      await expect(service.move('l1', 'c2')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('throws when the target course is missing', async () => {
      prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(service.move('l1', 'c2')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('translates a P2002 unique violation into a ConflictException', async () => {
      prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
      prisma.course.findUnique.mockResolvedValue({ id: 'c2' });
      prisma.lesson.findFirst.mockResolvedValue({ order: 2 });
      prisma.lesson.update.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('dup', {
          code: 'P2002',
          clientVersion: '5',
        }),
      );

      await expect(service.move('l1', 'c2')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('moves a lesson to the end of the target course', async () => {
      prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
      prisma.course.findUnique.mockResolvedValue({ id: 'c2' });
      prisma.lesson.findFirst.mockResolvedValue({ order: 2 });
      prisma.lesson.update.mockImplementation(({ data }) => data);

      const result = await service.move('l1', 'c2');

      expect(result).toEqual({ courseId: 'c2', order: 3 });
    });
  });
});
