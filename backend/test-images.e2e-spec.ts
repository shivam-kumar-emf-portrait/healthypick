import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './src/app.module';
import { JwtAuthGuard } from './src/auth/guards/jwt-auth.guard';
import { AdminGuard } from './src/auth/guards/admin.guard';
import * as path from 'path';

describe('ImagesController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard).useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/images/product-main (POST) - Valid Image', () => {
    return request(app.getHttpServer())
      .post('/images/product-main')
      .attach('file', path.join(__dirname, 'test-images/valid.jpg'))
      .expect(201)
      .expect((res) => {
        expect(res.body.url).toBeDefined();
        expect(res.body.path).toBeDefined();
      });
  }, 10000);

  it('/images/product-main (POST) - File too large (>5MB)', () => {
    return request(app.getHttpServer())
      .post('/images/product-main')
      .attach('file', path.join(__dirname, 'test-images/large.jpg'))
      .expect(422);
  }, 10000);

  it('/images/product-main (POST) - Invalid format', () => {
    return request(app.getHttpServer())
      .post('/images/product-main')
      .attach('file', path.join(__dirname, 'test-images/invalid.txt'))
      .expect(422);
  });
});
