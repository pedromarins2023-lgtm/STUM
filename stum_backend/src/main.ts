
import { setServers } from 'node:dns';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

// Utiliza os servidores DNS da Cloudflare para resolver o MongoDB Atlas.
setServers(['1.1.1.1', '1.0.0.1']);

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Libera o acesso do Angular em desenvolvimento.
app.enableCors({
  origin: [
    'http://localhost:4200',
    'https://stum-nu.vercel.app',
  ],
});

  // Recusa campos inválidos ou não previstos nos DTOs.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
