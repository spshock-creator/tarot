import { Module } from '@nestjs/common';
import { DivinationController } from './divination.controller';
import { AIInterpretationService } from './ai-interpretation.service';
import { TarotModule } from '../tarot/tarot.module';

@Module({
  imports: [TarotModule],
  controllers: [DivinationController],
  providers: [AIInterpretationService],
})
export class AIModule {}
