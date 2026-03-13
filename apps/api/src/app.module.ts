import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TarotModule } from './tarot/tarot.module';
import { AIModule } from './ai/ai.module';

@Module({
  imports: [TarotModule, AIModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
