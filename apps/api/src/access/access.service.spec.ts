import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { AccessService } from './access.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AccessService', () => {
  let service: AccessService;
  let prisma: {
    course: { findUnique: jest.Mock };
    lesson: { findUnique: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      course: { findUnique: jest.fn() },
      lesson: { findUnique: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [AccessService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(AccessService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('canAccessCourse', () => {
    it('throws when the course does not exist', async () => {
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(service.canAccessCourse('u1', 'c1')).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('grants access to a free course', async () => {
      prisma.course.findUnique.mockResolvedValue({
        isFree: true,
        purchases: [],
      });

      await expect(service.canAccessCourse('u1', 'c1')).resolves.toBe(true);
    });

    it('grants access when the user has a paid purchase', async () => {
      prisma.course.findUnique.mockResolvedValue({
        isFree: false,
        purchases: [{ id: 'p1' }],
      });

      await expect(service.canAccessCourse('u1', 'c1')).resolves.toBe(true);
    });

    it('denies access to a paid course without a purchase', async () => {
      prisma.course.findUnique.mockResolvedValue({
        isFree: false,
        purchases: [],
      });

      await expect(service.canAccessCourse('u1', 'c1')).resolves.toBe(false);
    });
  });

  describe('canWatchLesson', () => {
    it('throws when the lesson does not exist', async () => {
      prisma.lesson.findUnique.mockResolvedValue(null);

      await expect(service.canWatchLesson('u1', 'l1')).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('allows a free lesson regardless of purchase', async () => {
      prisma.lesson.findUnique.mockResolvedValue({
        isFree: true,
        course: { id: 'c1', isFree: false, purchases: [] },
      });

      await expect(service.canWatchLesson('u1', 'l1')).resolves.toBe(true);
    });

    it('allows any lesson inside a free course', async () => {
      prisma.lesson.findUnique.mockResolvedValue({
        isFree: false,
        course: { id: 'c1', isFree: true, purchases: [] },
      });

      await expect(service.canWatchLesson('u1', 'l1')).resolves.toBe(true);
    });

    it('allows a paid lesson when the course was purchased', async () => {
      prisma.lesson.findUnique.mockResolvedValue({
        isFree: false,
        course: { id: 'c1', isFree: false, purchases: [{ id: 'p1' }] },
      });

      await expect(service.canWatchLesson('u1', 'l1')).resolves.toBe(true);
    });

    it('throws when a paid lesson has no matching purchase', async () => {
      prisma.lesson.findUnique.mockResolvedValue({
        isFree: false,
        course: { id: 'c1', isFree: false, purchases: [] },
      });

      await expect(service.canWatchLesson('u1', 'l1')).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });
  });
});
