import { Controller, Get, Post, Body, Param, Sse, MessageEvent } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { TarotService, SpreadType } from '../tarot/tarot.service';
import { AIInterpretationService } from './ai-interpretation.service';

@Controller('api/v1/divination')
export class DivinationController {
  private sessions: Record<string, any> = {};

  constructor(
    private readonly tarotService: TarotService,
    private readonly aiService: AIInterpretationService,
  ) {}

  @Post('start')
  startDivination(@Body() body: { question: string; category: string }) {
    const recordId = Math.random().toString(36).substring(7);
    const cards = this.tarotService.drawCards(SpreadType.TIME_FLOW);
    
    this.sessions[recordId] = {
      question: body.question,
      cards: cards,
      history: []
    };

    return {
      recordId,
      spreadType: SpreadType.TIME_FLOW,
      cards: cards,
    };
  }

  @Sse('stream/:recordId')
  streamInterpretation(@Param('recordId') recordId: string): Observable<MessageEvent> {
    const session = this.sessions[recordId];
    if (!session) throw new Error('Session not found');

    return this.aiService.generateMockStream(session.question, session.cards).pipe(
      map(char => ({ data: { text: char } } as MessageEvent))
    );
  }

  @Post('follow-up')
  addFollowUp(@Body() body: { recordId: string; question: string }) {
    const session = this.sessions[body.recordId];
    if (!session) throw new Error('Session not found');
    
    // 生成一個臨時的 follow-up ID
    const followUpId = `fu_${Math.random().toString(36).substring(7)}`;
    session.history.push({ id: followUpId, question: body.question });
    
    return { followUpId };
  }

  @Sse('stream-follow-up/:recordId/:followUpId')
  streamFollowUp(
    @Param('recordId') recordId: string,
    @Param('followUpId') followUpId: string
  ): Observable<MessageEvent> {
    const session = this.sessions[recordId];
    if (!session) throw new Error('Session not found');
    
    const followUp = session.history.find((h: any) => h.id === followUpId);
    if (!followUp) throw new Error('Follow-up not found');

    return this.aiService.generateFollowUpStream(followUp.question, session.history).pipe(
      map(char => ({ data: { text: char } } as MessageEvent))
    );
  }
}
