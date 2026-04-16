// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // ── Reset stale online statuses at startup ──────────────────────────────────
  // When the backend restarts, all WebSocket connections are lost.
  // Any user who was "online" is now actually offline — reset them.
  try {
    const dataSource = app.get(DataSource);
    await dataSource.query(`UPDATE "users" SET "isOnline" = false WHERE "isOnline" = true`);
    console.log('✅ Reset stale isOnline statuses');
  } catch (err) {
    console.warn('⚠️  Could not reset isOnline statuses:', err.message);
  }

  // Configuration globale
  app.setGlobalPrefix(configService.get('API_PREFIX', 'api'));
  
  // Validation globale
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Interceptor global
  app.useGlobalInterceptors(new TransformInterceptor());

  // CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGINS', '*').split(','),
    credentials: true,
  });

  // Documentation Swagger (optionnel)
  if (configService.get('NODE_ENV') !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Friend Locato API')
      .setDescription('API pour l\'application de partage de position')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  const port = configService.get('PORT', 3000);
  await app.listen(port);
  console.log(`🚀 Application running on: http://localhost:${port}`);
  console.log(`📚 Documentation: http://localhost:${port}/docs`);
}
bootstrap();