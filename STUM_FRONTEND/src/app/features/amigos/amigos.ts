import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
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

  ngOnInit(): void {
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

  private mensagemErro(erro: HttpErrorResponse, fallback: string): string {
    if (erro.status === 401) {
      return 'Sua sessão expirou. Entre novamente para continuar.';
    }

    const mensagemServidor = erro.error?.message;
    return typeof mensagemServidor === 'string' ? mensagemServidor : fallback;
  }
}
