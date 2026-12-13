
import { API_URL } from '../api.config';
import { HttpClient } from '@angular/common/http';
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';


// =========================================================
// USUÁRIO
// =========================================================

export interface AuthUser {

  id: string;

  nome: string;

  email: string;

  tipo: 'usuario' | 'admin';

  // Foto de perfil
  fotoPerfil?: string | null;

}


// =========================================================
// SESSÃO
// =========================================================

export interface AuthSession {

  user: AuthUser;

  accessToken: string | null;

  expiresAt: number;

}

export interface AuthMessage {
  message: string;
}


// =========================================================
// CONFIGURAÇÕES
// =========================================================+



const SESSION_STORAGE_KEY =
  'stum.auth.session';

const FOTO_PERFIL_STORAGE_KEY =
  'stum.foto.perfil';

const FOTO_PADRAO =
  'assets/perfil/admin.jpg';


// =========================================================
// SERVIÇO DE AUTENTICAÇÃO
// =========================================================

@Injectable({
  providedIn: 'root',
})
export class AuthSessionService {

  private readonly http =
    inject(HttpClient);


  // =======================================================
  // ESTADO DA SESSÃO
  // =======================================================

  private readonly sessionState =
    signal<AuthSession | null>(
      this.readInitialSession()
    );


  // =======================================================
  // SESSÃO COMPLETA
  // =======================================================

  readonly session =
    computed(() => this.sessionState());


  // =======================================================
  // USUÁRIO LOGADO
  // =======================================================

  readonly user =
    computed(() => this.sessionState()?.user ?? null);


  // =======================================================
  // NOME DO USUÁRIO
  // =======================================================

  readonly userName =
    computed(() => this.sessionState()?.user.nome ?? null);


  // =======================================================
  // EMAIL DO USUÁRIO
  // =======================================================

  readonly userEmail =
    computed(() => this.sessionState()?.user.email ?? null);


  // =======================================================
  // TIPO DO USUÁRIO
  // =======================================================

  readonly userType =
    computed(() => this.sessionState()?.user.tipo ?? null);


  // =======================================================
  // FOTO DE PERFIL
  // =======================================================

  readonly fotoPerfil =
    computed(() => this.sessionState()?.user.fotoPerfil ?? null);


  // =======================================================
  // VERIFICA SE ESTÁ AUTENTICADO
  // =======================================================

  readonly isAuthenticated =
    computed(() => {

      const session =
        this.sessionState();

      if (!session) {

        return false;

      }

      return session.expiresAt > Date.now();

    });


  // =======================================================
  // VERIFICA SE É ADMINISTRADOR
  // =======================================================

  readonly isAdmin =
    computed(() => this.sessionState()?.user.tipo === 'admin');


  // =========================================================
  // FOTO PERSONALIZADA SALVA NESTE COMPUTADOR
  // =========================================================

  private getFotoPersonalizada(
    usuarioId: string
  ): string | null {

    if (typeof localStorage === 'undefined') {

      return null;

    }

    return localStorage.getItem(
      `${FOTO_PERFIL_STORAGE_KEY}_${usuarioId}`
    );

  }


  // =========================================================
  // FOTO FINAL DA CONTA
  // =========================================================

  private getFotoDaConta(
    user: AuthUser
  ): string | null {
    const foto =
      user.fotoPerfil
      ?? this.getFotoPersonalizada(user.id);

    return foto === FOTO_PADRAO ? null : foto;
  }


  // =========================================================
  // LOGIN (API NESTJS)
  // =========================================================

  login(
    email: string,
    senha: string
  ): Observable<void> {

    return this.http
      .post<AuthSession>(
        `${API_URL}/auth/login`,
        { email, senha }
      )
      .pipe(
        map((resposta) => {

          const session: AuthSession = {

            ...resposta,

            user: {

              ...resposta.user,

              fotoPerfil:
                this.getFotoDaConta(resposta.user),

            },

          };

          this.sessionState.set(session);

          this.persistSession(session);

        })
      );

  }


  // =========================================================
  // CADASTRO (API NESTJS) E LOGIN AUTOMÁTICO
  // =========================================================

  cadastrar(
    nome: string,
    email: string,
    senha: string
  ): Observable<void> {

    return this.http
      .post(
        `${API_URL}/auth/register`,
        { nome, email, senha }
      )
      .pipe(
        switchMap(() => this.login(email, senha))
      );

  }

  alterarSenha(
    senhaAtual: string,
    novaSenha: string
  ): Observable<AuthMessage> {

    return this.http.post<AuthMessage>(
      `${API_URL}/auth/change-password`,
      { senhaAtual, novaSenha }
    );

  }

  atualizarPerfil(
    dados: Partial<Pick<AuthUser, 'nome' | 'fotoPerfil'>>
  ): Observable<AuthUser> {

    return this.http
      .patch<AuthUser>(
        `${API_URL}/auth/profile`,
        dados
      )
      .pipe(
        map((usuario) => {
          const session = this.sessionState();

          if (session) {
            const usuarioAtualizado: AuthUser = {
              ...session.user,
              ...usuario,
              fotoPerfil:
                usuario.fotoPerfil ?? session.user.fotoPerfil,
            };
            const novaSessao: AuthSession = {
              ...session,
              user: usuarioAtualizado,
            };

            if (
              usuario.fotoPerfil &&
              typeof localStorage !== 'undefined'
            ) {
              localStorage.setItem(
                `${FOTO_PERFIL_STORAGE_KEY}_${usuario.id}`,
                usuario.fotoPerfil
              );
            }

            this.sessionState.set(novaSessao);
            this.persistSession(novaSessao);
          }

          return usuario;
        })
      );

  }


  // =========================================================
  // ATUALIZAR FOTO DE PERFIL
  // =========================================================

  atualizarFotoPerfil(
    foto: string
  ): void {

    const session =
      this.sessionState();

    if (!session) {

      return;

    }

    // Salva a foto somente neste computador
    if (typeof localStorage !== 'undefined') {

      localStorage.setItem(
        `${FOTO_PERFIL_STORAGE_KEY}_${session.user.id}`,
        foto
      );

    }

    const novaSession: AuthSession = {

      ...session,

      user: {

        ...session.user,

        fotoPerfil: foto,

      },

    };

    this.sessionState.set(novaSession);

    this.persistSession(novaSession);

  }


  // =========================================================
  // ATUALIZAR NOME DO USUÁRIO
  // =========================================================

  atualizarNome(
    novoNome: string
  ): void {

    const session =
      this.sessionState();

    if (!session) {

      return;

    }

    const novaSession: AuthSession = {

      ...session,

      user: {

        ...session.user,

        nome: novoNome.trim(),

      },

    };

    this.sessionState.set(novaSession);

    this.persistSession(novaSession);

  }


  // =========================================================
  // LOGOUT
  // =========================================================

  logout(): void {

    this.clearSession();

  }


  // =========================================================
  // RECUPERA A SESSÃO SALVA
  // =========================================================

  private readInitialSession():
    AuthSession | null {

    if (typeof sessionStorage === 'undefined') {

      return null;

    }

    const raw =
      sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (!raw) {

      return null;

    }

    try {

      const parsed: AuthSession =
        JSON.parse(raw);

      if (

        !parsed?.user?.id ||

        !parsed?.user?.tipo ||

        !parsed?.user?.email ||

        !parsed.expiresAt ||

        parsed.expiresAt <= Date.now()

      ) {

        sessionStorage.removeItem(SESSION_STORAGE_KEY);

        return null;

      }

      // Garante a foto correta ao reabrir o site
      parsed.user.fotoPerfil =
        this.getFotoDaConta(parsed.user);

      return parsed;

    } catch {

      sessionStorage.removeItem(SESSION_STORAGE_KEY);

      return null;

    }

  }


  // =========================================================
  // SALVA A SESSÃO
  // =========================================================

  private persistSession(
    session: AuthSession
  ): void {

    if (typeof sessionStorage === 'undefined') {

      return;

    }

    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(session)
    );

  }


  // =========================================================
  // LIMPA A SESSÃO
  // =========================================================

  private clearSession(): void {

    this.sessionState.set(null);

    if (typeof sessionStorage !== 'undefined') {

      sessionStorage.removeItem(SESSION_STORAGE_KEY);

    }

  }

}