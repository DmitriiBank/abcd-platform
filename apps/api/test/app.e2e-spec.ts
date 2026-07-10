import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { PurchaseStatus, PaymentProvider } from '@prisma/client';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { ResponseInterceptor } from './../src/common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter';

/**
 * End-to-end flow against a real PostgreSQL database.
 * Requires a reachable DATABASE_URL and the auth/stripe env vars (see .env.example).
 * In CI this runs against a disposable Postgres service container.
 */
describe('API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());

  const stamp = Date.now();
  const user = {
    email: `e2e-user-${stamp}@test.com`,
    name: 'E2E User',
    password: 'Password123!',
  };
  const admin = {
    email: `e2e-admin-${stamp}@test.com`,
    name: 'E2E Admin',
    password: 'Password123!',
  };
  const slug = `e2e-course-${stamp}`;

  let userToken: string;
  let adminToken: string;
  let courseId: string;
  let paidLessonId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api', { exclude: ['health', 'ready', 'metrics'] });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    prisma = moduleFixture.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.lead.deleteMany({ where: { source: `e2e-${stamp}` } });
      await prisma.course.deleteMany({ where: { slug } });
      await prisma.user.deleteMany({
        where: { email: { in: [user.email, admin.email] } },
      });
    }
    await app?.close();
  });

  describe('observability', () => {
    it('root / redirects browsers to the frontend URL', async () => {
      const res = await http()
        .get('/')
        .set('Accept', 'text/html')
        .expect(302);

      expect(res.headers.location).toBeDefined();
    });

    it('root / returns API info for JSON clients', async () => {
      const res = await http()
        .get('/')
        .set('Accept', 'application/json')
        .expect(200);

      expect(res.body.service).toBe('ABCD API');
      expect(res.body.api.docs).toContain('/api/docs');
    });

    it('liveness /health returns ok', async () => {
      const res = await http().get('/health').expect(200);
      expect(res.body.status).toBe('ok');
    });

    it('readiness /ready reports the database is up', async () => {
      const res = await http().get('/ready').expect(200);
      expect(res.body.database).toBe('up');
    });

    it('/metrics exposes Prometheus text (unwrapped)', async () => {
      const res = await http().get('/metrics').expect(200);
      expect(res.headers['content-type']).toContain('text/plain');
      expect(res.text).toContain('http_request_duration_seconds');
      // must NOT be wrapped by the response interceptor
      expect(res.text.startsWith('{"status"')).toBe(false);
    });
  });

  describe('leads', () => {
    const leadSource = `e2e-${stamp}`;

    it('accepts a public lead submission', async () => {
      const res = await http()
        .post('/api/leads')
        .send({
          name: 'E2E Lead',
          contact: `e2e-lead-${stamp}@test.com`,
          message: 'hello',
          source: leadSource,
        })
        .expect(201);
      expect(res.body.data.accepted).toBe(true);
      expect(res.body.data.id).toEqual(expect.any(String));
    });

    it('rejects a lead without required fields', async () => {
      await http().post('/api/leads').send({ name: 'no contact' }).expect(400);
    });

    it('silently drops a honeypot submission', async () => {
      const res = await http()
        .post('/api/leads')
        .send({
          name: 'Bot',
          contact: 'bot@x.io',
          company: 'spam',
          source: leadSource,
        })
        .expect(201);
      expect(res.body.data.id).toBeNull();
    });

    it('requires admin auth to list leads', async () => {
      await http().get('/api/leads').expect(401);
    });
  });

  describe('auth', () => {
    it('registers a new user and returns an access token', async () => {
      const res = await http()
        .post('/api/auth/register')
        .send(user)
        .expect(201);
      expect(res.body.data.accessToken).toEqual(expect.any(String));
      userToken = res.body.data.accessToken;
    });

    it('rejects duplicate registration', async () => {
      await http().post('/api/auth/register').send(user).expect(409);
    });

    it('logs in with valid credentials', async () => {
      const res = await http()
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })
        .expect(200);
      expect(res.body.data.accessToken).toEqual(expect.any(String));
      userToken = res.body.data.accessToken;
    });

    it('rejects login with a wrong password', async () => {
      await http()
        .post('/api/auth/login')
        .send({ email: user.email, password: 'wrong-password' })
        .expect(401);
    });

    it('returns the current user from /me', async () => {
      const res = await http()
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(res.body.data.email).toBe(user.email);
      expect(res.body.data.password).toBeUndefined();
    });

    it('refreshes and rotates the token, then revokes it on logout', async () => {
      const login = await http()
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })
        .expect(200);
      const cookie = login.headers['set-cookie'];
      expect(cookie).toBeDefined();

      const refreshed = await http()
        .post('/api/auth/refresh')
        .set('Cookie', cookie)
        .expect(200);
      expect(refreshed.body.data.accessToken).toEqual(expect.any(String));

      const rotatedCookie = refreshed.headers['set-cookie'];
      await http()
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`)
        .set('Cookie', rotatedCookie)
        .expect(200);

      // after logout the old refresh cookie must no longer work
      await http()
        .post('/api/auth/refresh')
        .set('Cookie', rotatedCookie)
        .expect(401);
    });
  });

  describe('rbac + course publishing', () => {
    beforeAll(async () => {
      await http().post('/api/auth/register').send(admin).expect(201);
      await prisma.user.update({
        where: { email: admin.email },
        data: { role: 'ADMIN' },
      });
      const res = await http()
        .post('/api/auth/login')
        .send({ email: admin.email, password: admin.password })
        .expect(200);
      adminToken = res.body.data.accessToken;
    });

    it('forbids a non-admin from creating a course', async () => {
      await http()
        .post('/api/courses')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'X',
          slug: `${slug}-nope`,
          description: 'd',
          price: 1000,
        })
        .expect(403);
    });

    it('lets an admin create and publish a course', async () => {
      const res = await http()
        .post('/api/courses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'E2E Course',
          slug,
          description: 'desc',
          price: 1000,
          isPublished: true,
        })
        .expect(201);
      courseId = res.body.data.id;
      expect(courseId).toEqual(expect.any(String));
    });

    it('exposes the published course publicly by slug with catalog relations', async () => {
      const res = await http().get(`/api/courses/${slug}`).expect(200);
      expect(res.body.data.slug).toBe(slug);
      // PDF price-list structure is included in the public detail payload.
      expect(Array.isArray(res.body.data.modules)).toBe(true);
      expect(Array.isArray(res.body.data.packages)).toBe(true);
      expect(Array.isArray(res.body.data.addOns)).toBe(true);
    });

    it('assigns sequential lesson order', async () => {
      const first = await http()
        .post(`/api/courses/${courseId}/lessons`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Lesson 1', videoAssetId: 'asset-1', isFree: false })
        .expect(201);
      paidLessonId = first.body.data.id;
      expect(first.body.data.order).toBe(1);

      const second = await http()
        .post(`/api/courses/${courseId}/lessons`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Lesson 2', videoAssetId: 'asset-2', isFree: false })
        .expect(201);
      expect(second.body.data.order).toBe(2);
    });
  });

  describe('paid content access', () => {
    it('denies playback for a paid lesson without a purchase', async () => {
      await http()
        .get(`/api/video/lessons/${paidLessonId}/playback`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });

    it('grants playback after a PAID purchase exists', async () => {
      const userRow = await prisma.user.findUnique({
        where: { email: user.email },
      });
      await prisma.purchase.create({
        data: {
          userId: userRow!.id,
          courseId,
          amount: 1000,
          currency: 'USD',
          status: PurchaseStatus.PAID,
          provider: PaymentProvider.STRIPE,
          idempotencyKey: `e2e-idem-${stamp}`,
        },
      });

      const res = await http()
        .get(`/api/video/lessons/${paidLessonId}/playback`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(res.body.data.playbackUrl).toEqual(expect.any(String));
    });

    it('lists the purchase for the buyer', async () => {
      const res = await http()
        .get('/api/payments/purchases/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].status).toBe('PAID');
    });
  });
});
