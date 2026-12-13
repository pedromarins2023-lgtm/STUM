import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, startWith } from 'rxjs';
import { AuthSessionService } from './auth-session.service';
import {
  ChatService,
  type ResumoNotificacoes,
} from './chat.service';

const RESUMO_VAZIO: ResumoNotificacoes = {
  mensagensNaoLidas: 0,
  mensagensPorAmigo: {},
  solicitacoesRecebidas: 0,
  total: 0,
};

@Injectable({
  providedIn: 'root',
})
export class NotificacoesService {
  private readonly chatService = inject(ChatService);
  private readonly authSession = inject(AuthSessionService);
  private readonly destroyRef = inject(DestroyRef);
  private iniciado = false;
  private atualizacaoEmAndamento = false;
  private usuarioCarregado: string | null = null;

  readonly resumo = signal(RESUMO_VAZIO);
  readonly erro = signal('');

  iniciarAtualizacao(): void {
    if (this.iniciado) {
      return;
    }

    this.iniciado = true;
    interval(5000)
      .pipe(startWith(0), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.atualizar());
  }

  atualizar(): void {
    const usuarioId = this.authSession.user()?.id;
    if (!this.authSession.isAuthenticated() || !usuarioId) {
      this.usuarioCarregado = null;
      this.resumo.set(RESUMO_VAZIO);
      this.erro.set('');
      return;
    }

    if (this.atualizacaoEmAndamento) {
      return;
    }

    if (this.usuarioCarregado !== usuarioId) {
      this.resumo.set(RESUMO_VAZIO);
      this.usuarioCarregado = usuarioId;
    }

    this.atualizacaoEmAndamento = true;
    this.chatService
      .notificacoes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resumo) => {
          if (this.authSession.user()?.id === usuarioId) {
            this.resumo.set(resumo);
            this.erro.set('');
          }
          this.atualizacaoEmAndamento = false;
        },
        error: () => {
          if (this.authSession.user()?.id === usuarioId) {
            this.erro.set('Não foi possível atualizar as notificações.');
          }
          this.atualizacaoEmAndamento = false;
        },
      });
  }
}
