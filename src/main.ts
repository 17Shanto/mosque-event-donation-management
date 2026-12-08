import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { TransformInterceptor } from './common/interceptors/transform.interceptors.js';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalFilters(new GlobalExceptionFilter());
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(
    new TransformInterceptor(reflector),
    // new ClassSerializerInterceptor(app.get(Reflector), {
    //   strategy: 'excludeAll', // Only serialize properties with @Expose()
    //   excludeExtraneousValues: true, // Strip properties not defined in the DTO
    // }),
  );

  app.enableShutdownHooks();

  await app.listen(process.env.PORT || 3000, '0.0.0.0');
}
await bootstrap();
