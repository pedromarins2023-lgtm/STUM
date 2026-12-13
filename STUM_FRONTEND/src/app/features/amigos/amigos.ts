import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { forkJoin, interval, Subscription } from 'rxjs';
import { AuthSessionService } from '../../core/services/auth-session.service';
import { ChatService, type MensagemChat } from '../../core/services/chat.service';
import { NotificacoesService } from '../../core/services/notificacoes.service';
import { obterIniciais } from '../../core/utils/iniciais-nome';
import {
  AmigosService,
  type PerfilPublico,
  type ResultadoBuscaAmigo,
  type SolicitacaoAmizade,
  type SolicitacoesAmizade,
  type UsuarioAmigo,
} from '../../core/services/amigos.service';
import { Footer } from '../../shared/footer/footer';
import { Header } from '../../shared/layout/header/header';

@Component({
  selector: 'app-amigos',
  standalone: true,
  imports: [CommonModule, FormsModule, Header, Footer],
  templateUrl: './amigos.html',
  styleUrl: './amigos.css',
})
export class Amigos implements OnInit {
  private readonly amigosService = inject(AmigosService);
  private readonly chatService = inject(ChatService);
  private readonly destroyRef = inject(DestroyRef);
  readonly authSession = inject(AuthSessionService);
  readonly notificacoes = inject(NotificacoesService);

  readonly extrairIniciais = obterIniciais;
  nomeBusca = '';
  buscando = signal(false);
  carregandoDados = signal(true);
  carregandoPerfil = signal(false);
  solicitacaoEmAndamento = signal('');
  usuariosEncontrados = signal<ResultadoBuscaAmigo[]>([]);
  amigos = signal<UsuarioAmigo[]>([]);
  solicitacoes = signal<SolicitacoesAmizade>({
    recebidas: [],
    enviadas: [],
  });
  perfilSelecionado = signal<PerfilPublico | null>(null);
  mensagem = signal('');
  tipoMensagem = signal<'sucesso' | 'erro' | ''>('');
  chatAberto = signal(false);
  amigoChatSelecionado = signal<UsuarioAmigo | null>(null);
  mensagensChat = signal<MensagemChat[]>([]);
  carregandoMensagens = signal(false);
  enviandoMensagem = signal(false);
  erroChat = signal('');
  textoMensagem = '';

  @ViewChild('chatMensagens')
  private chatMensagens?: ElementRef<HTMLDivElement>;

  private pollingChat?: Subscription;
  private requisicaoMensagens?: Subscription;
  private consultaChatEmAndamento = false;

  ngOnInit(): void {
    this.notificacoes.iniciarAtualizacao();
    this.carregarDados();
  }

  buscar(): void {
    const termo = this.nomeBusca.trim();
    this.mensagem.set('');
    this.tipoMensagem.set('');

    if (termo.length < 2) {
      this.usuariosEncontrados.set([]);
      this.mensagem.set('Digite pelo menos 2 caracteres para pesquisar.');
      this.tipoMensagem.set('erro');
      return;
    }

    this.buscando.set(true);
    this.amigosService.buscar(termo).subscribe({
      next: (usuarios) => {
        this.usuariosEncontrados.set(usuarios);
        this.buscando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          this.mensagemErro(
            erro,
            'Não foi possível pesquisar usuários. Tente novamente.',
          ),
        );
        this.tipoMensagem.set('erro');
        this.buscando.set(false);
      },
    });
  }

  carregarDados(): void {
    this.carregandoDados.set(true);
    forkJoin({
      amigos: this.amigosService.listar(),
      solicitacoes: this.amigosService.listarSolicitacoes(),
    }).subscribe({
      next: ({ amigos, solicitacoes }) => {
        this.amigos.set(amigos);
        this.solicitacoes.set(solicitacoes);
        this.carregandoDados.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          this.mensagemErro(
            erro,
            'Não foi possível carregar amigos e solicitações.',
          ),
        );
        this.tipoMensagem.set('erro');
        this.carregandoDados.set(false);
      },
    });
  }

  abrirPerfil(usuario: UsuarioAmigo): void {
    this.perfilSelecionado.set(null);
    this.carregandoPerfil.set(true);
    this.amigosService.verPerfil(usuario.id).subscribe({
      next: (perfil) => {
        this.perfilSelecionado.set(perfil);
        this.carregandoPerfil.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          this.mensagemErro(erro, 'Não foi possível carregar esse perfil.'),
        );
        this.tipoMensagem.set('erro');
        this.carregandoPerfil.set(false);
      },
    });
  }

  fecharPerfil(): void {
    this.perfilSelecionado.set(null);
  }

  abrirChat(): void {
    this.perfilSelecionado.set(null);
    this.chatAberto.set(true);
  }

  fecharChat(): void {
    this.pararPollingChat();
    this.requisicaoMensagens?.unsubscribe();
    this.consultaChatEmAndamento = false;
    this.chatAberto.set(false);
    this.amigoChatSelecionado.set(null);
    this.mensagensChat.set([]);
    this.erroChat.set('');
  }

  abrirConversa(amigo: UsuarioAmigo): void {
    this.abrirChat();
    this.selecionarAmigoChat(amigo);
  }

  selecionarAmigoChat(amigo: UsuarioAmigo): void {
    this.pararPollingChat();
    this.requisicaoMensagens?.unsubscribe();
    this.consultaChatEmAndamento = false;
    this.amigoChatSelecionado.set(amigo);
    this.mensagensChat.set([]);
    this.erroChat.set('');
    this.textoMensagem = '';
    this.carregarMensagens(true);
    this.pollingChat = interval(4000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.carregarMensagens(false));
  }

  enviarMensagem(): void {
    const amigo = this.amigoChatSelecionado();
    const texto = this.textoMensagem.trim();
    if (!amigo || !texto || this.enviandoMensagem()) {
      return;
    }

    this.enviandoMensagem.set(true);
    this.erroChat.set('');
    this.chatService
      .enviar(amigo.id, texto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (mensagem) => {
          if (this.amigoChatSelecionado()?.id === amigo.id) {
            this.adicionarMensagens([mensagem]);
            this.textoMensagem = '';
            this.rolarChatAteOFim();
          }
          this.enviandoMensagem.set(false);
        },
        error: (erro: HttpErrorResponse) => {
          this.erroChat.set(
            this.mensagemErro(erro, 'Não foi possível enviar a mensagem.'),
          );
          this.enviandoMensagem.set(false);
        },
      });
  }

  formatarHora(data: string): string {
    return new Date(data).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  solicitar(usuario: ResultadoBuscaAmigo): void {
    this.executarAcao(
      usuario.id,
      this.amigosService.solicitar(usuario.id),
      'Solicitação enviada.',
    );
  }

  aceitar(solicitacao: SolicitacaoAmizade): void {
    this.executarAcao(
      solicitacao.id,
      this.amigosService.aceitar(solicitacao.id),
      'Solicitação aceita. Vocês agora são amigos.',
    );
  }

  recusar(solicitacao: SolicitacaoAmizade): void {
    this.executarAcao(
      solicitacao.id,
      this.amigosService.recusar(solicitacao.id),
      'Solicitação recusada.',
    );
  }

  private executarAcao(
    id: string,
    requisicao: ReturnType<AmigosService['solicitar']>,
    sucesso: string,
  ): void {
    if (this.solicitacaoEmAndamento()) {
      return;
    }

    this.solicitacaoEmAndamento.set(id);
    this.mensagem.set('');
    this.tipoMensagem.set('');

    requisicao.subscribe({
      next: () => {
        this.solicitacaoEmAndamento.set('');
        this.notificacoes.atualizar();
        this.carregarDados();
        if (this.nomeBusca.trim().length >= 2) {
          this.buscar();
        }
        this.mensagem.set(sucesso);
        this.tipoMensagem.set('sucesso');
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          this.mensagemErro(erro, 'Não foi possível concluir a solicitação.'),
        );
        this.tipoMensagem.set('erro');
        this.solicitacaoEmAndamento.set('');
      },
    });
  }

  private carregarMensagens(inicial: boolean): void {
    const amigo = this.amigoChatSelecionado();
    if (!amigo || this.consultaChatEmAndamento) {
      return;
    }

    const mensagensAtuais = this.mensagensChat();
    const ultimaMensagem = mensagensAtuais[mensagensAtuais.length - 1];
    this.consultaChatEmAndamento = true;
    if (inicial) {
      this.carregandoMensagens.set(true);
    }
    this.erroChat.set('');

    this.requisicaoMensagens = this.chatService
      .listar(amigo.id, inicial ? undefined : ultimaMensagem?.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (mensagens) => {
          if (this.amigoChatSelecionado()?.id === amigo.id) {
            this.adicionarMensagens(mensagens);
            this.rolarChatAteOFim();
            const ultimaMensagem = mensagens[mensagens.length - 1];
            if (ultimaMensagem) {
              this.marcarMensagensLidas(amigo.id, ultimaMensagem.id);
            }
          }
          this.carregandoMensagens.set(false);
          this.consultaChatEmAndamento = false;
        },
        error: (erro: HttpErrorResponse) => {
          if (this.amigoChatSelecionado()?.id === amigo.id) {
            this.erroChat.set(
              this.mensagemErro(
                erro,
                'Não foi possível carregar as mensagens.',
              ),
            );
            this.carregandoMensagens.set(false);
          }
          this.consultaChatEmAndamento = false;
        },
      });
  }

  private marcarMensagensLidas(amigoId: string, ate: string): void {
    this.chatService
      .marcarLidas(amigoId, ate)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ marcadasLidas }) => {
          if (marcadasLidas > 0) {
            this.notificacoes.atualizar();
          }
        },
        error: (erro: HttpErrorResponse) => {
          this.erroChat.set(
            this.mensagemErro(erro, 'Não foi possível atualizar as mensagens lidas.'),
          );
        },
      });
  }

  private adicionarMensagens(novasMensagens: MensagemChat[]): void {
    this.mensagensChat.update((atuais) => {
      const porId = new Map(atuais.map((mensagem) => [mensagem.id, mensagem]));
      for (const mensagem of novasMensagens) {
        porId.set(mensagem.id, mensagem);
      }

      return [...porId.values()].sort(
        (a, b) => Date.parse(a.enviadoEm) - Date.parse(b.enviadoEm),
      );
    });
  }

  private pararPollingChat(): void {
    this.pollingChat?.unsubscribe();
    this.pollingChat = undefined;
  }

  private rolarChatAteOFim(): void {
    requestAnimationFrame(() => {
      const elemento = this.chatMensagens?.nativeElement;
      if (elemento) {
        elemento.scrollTop = elemento.scrollHeight;
      }
    });
  }

  private mensagemErro(erro: HttpErrorResponse, fallback: string): string {
    if (erro.status === 401) {
      return 'Sua sessão expirou. Entre novamente para continuar.';
    }

    const mensagemServidor = erro.error?.message;
    return typeof mensagemServidor === 'string' ? mensagemServidor : fallback;
  }
}
