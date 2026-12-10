import {
  Injectable,
  computed,
  signal
} from '@angular/core';


// =========================================================
// USUÁRIO
// =========================================================

export interface AuthUser {

  id: string;

  nome: string;

  email: string;

  tipo: 'usuario' | 'admin';

  // Foto de perfil
  fotoPerfil?: string;

}


// =========================================================
// SESSÃO
// =========================================================

export interface AuthSession {

  user: AuthUser;

  accessToken: string | null;

  expiresAt: number;

}


// =========================================================
// CONFIGURAÇÕES
// =========================================================

const SESSION_STORAGE_KEY =
  'stum.auth.session';

const FOTO_PERFIL_STORAGE_KEY =
  'stum.foto.perfil';

const SESSION_DURATION_MS =
  30 * 60 * 1000;


// =========================================================
// CREDENCIAIS DO ADMINISTRADOR
// =========================================================

const ADMIN_EMAIL =
  'admin@stum.com';

const ADMIN_PASSWORD =
  '12345678';


// =========================================================
// USUÁRIOS DE DEMONSTRAÇÃO
// =========================================================

interface DemoAccount {

  id: string;

  nome: string;

  email: string;

  senha: string;

}


// =========================================================
// CONTAS DO STUM
// =========================================================

const DEMO_ACCOUNTS: DemoAccount[] = [

  {
    id: 'usuario-pedro',
    nome: 'Pedro',
    email: 'pedro@stum.com',
    senha: '12345678'
  },

  {
    id: 'usuario-bruno',
    nome: 'Bruno',
    email: 'bruno@stum.com',
    senha: '12345678'
  },

  {
    id: 'usuario-juan',
    nome: 'Juan',
    email: 'juan@stum.com',
    senha: '12345678'
  },

  {
    id: 'usuario-carlos',
    nome: 'Carlos',
    email: 'carlos@stum.com',
    senha: '12345678'
  },

  {
    id: 'usuario-malcolm',
    nome: 'Malcolm',
    email: 'malcolm@stum.com',
    senha: '12345678'
  },

  {
    id: 'usuario-ian',
    nome: 'Ian',
    email: 'ian@stum.com',
    senha: '12345678'
  }

];


// =========================================================
// SERVIÇO DE AUTENTICAÇÃO
// =========================================================

@Injectable({
  providedIn: 'root',
})
export class AuthSessionService {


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
    computed(() => {

      return this.sessionState();

    });


  // =======================================================
  // USUÁRIO LOGADO
  // =======================================================

  readonly user =
    computed(() => {

      return (
        this.sessionState()?.user
        ?? null
      );

    });


  // =======================================================
  // NOME DO USUÁRIO
  // =======================================================

  readonly userName =
    computed(() => {

      return (
        this.sessionState()?.user.nome
        ?? null
      );

    });


  // =======================================================
  // EMAIL DO USUÁRIO
  // =======================================================

  readonly userEmail =
    computed(() => {

      return (
        this.sessionState()?.user.email
        ?? null
      );

    });


  // =======================================================
  // TIPO DO USUÁRIO
  // =======================================================

  readonly userType =
    computed(() => {

      return (
        this.sessionState()?.user.tipo
        ?? null
      );

    });


  // =======================================================
  // FOTO DE PERFIL
  // =======================================================

  readonly fotoPerfil =
    computed(() => {

      return (
        this.sessionState()?.user.fotoPerfil
        ?? null
      );

    });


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

      if (
        session.expiresAt <=
        Date.now()
      ) {

        this.clearSession();

        return false;

      }

      return true;

    });


  // =======================================================
  // VERIFICA SE É ADMINISTRADOR
  // =======================================================

  readonly isAdmin =
    computed(() => {

      return (
        this.sessionState()
          ?.user.tipo === 'admin'
      );

    });


  // =========================================================
  // FOTO PADRÃO DE CADA CONTA
  // =========================================================

  private getFotoPadrao(
    usuarioId: string
  ): string {

    const fotos: Record<string, string> = {

      'usuario-pedro':
        'pedro.jpg',

      'usuario-bruno':
        'bruno.jpg',

      'usuario-juan':
        'juan.jpg',

      'usuario-carlos':
        'carlos.jpg',

      'usuario-malcolm':
        'malcolm.jpg',

      'usuario-ian':
        'ian.jpg',

      'admin-user':
        'adm.jpg'

    };


    return (
      fotos[usuarioId]
      ?? 'assets/perfil/admin.jpg'
    );

  }


  // =========================================================
  // FOTO PERSONALIZADA SALVA NO COMPUTADOR
  // =========================================================

  private getFotoPersonalizada(
    usuarioId: string
  ): string | null {

    if (
      typeof localStorage ===
      'undefined'
    ) {

      return null;

    }


    const chave =
      `${FOTO_PERFIL_STORAGE_KEY}_${usuarioId}`;


    return localStorage.getItem(
      chave
    );

  }


  // =========================================================
  // FOTO FINAL DA CONTA
  // =========================================================

  private getFotoDaConta(
    usuarioId: string
  ): string {

    const fotoPersonalizada =
      this.getFotoPersonalizada(
        usuarioId
      );


    if (fotoPersonalizada) {

      return fotoPersonalizada;

    }


    return this.getFotoPadrao(
      usuarioId
    );

  }


  // =========================================================
  // LOGIN
  // =========================================================

  loginDemo(
    email: string,
    senha: string
  ): boolean {

    const normalizedEmail =
      email
        .trim()
        .toLowerCase();


    // =====================================================
    // LOGIN DO ADMINISTRADOR
    // =====================================================

    if (
      normalizedEmail ===
      ADMIN_EMAIL
    ) {

      if (
        senha !==
        ADMIN_PASSWORD
      ) {

        return false;

      }


      const id =
        'admin-user';


      const session: AuthSession = {

        user: {

          id:
            id,

          nome:
            'Administrador',

          email:
            ADMIN_EMAIL,

          tipo:
            'admin',

          fotoPerfil:
            this.getFotoDaConta(id),

        },

        accessToken:
          null,

        expiresAt:
          Date.now() +
          SESSION_DURATION_MS,

      };


      this.sessionState.set(
        session
      );


      this.persistSession(
        session
      );


      return true;

    }


    // =====================================================
    // PROCURA A CONTA DO USUÁRIO
    // =====================================================

    const conta =
      DEMO_ACCOUNTS.find(
        usuario =>
          usuario.email ===
          normalizedEmail
      );


    // =====================================================
    // E-MAIL OU SENHA INCORRETOS
    // =====================================================

    if (
      !conta ||
      conta.senha !== senha
    ) {

      return false;

    }


    // =====================================================
    // FOTO DA CONTA
    // =====================================================

    const foto =
      this.getFotoDaConta(
        conta.id
      );


    // =====================================================
    // CRIA A SESSÃO DO USUÁRIO
    // =====================================================

    const session: AuthSession = {

      user: {

        id:
          conta.id,

        nome:
          conta.nome,

        email:
          conta.email,

        tipo:
          'usuario',

        fotoPerfil:
          foto,

      },

      accessToken:
        null,

      expiresAt:
        Date.now() +
        SESSION_DURATION_MS,

    };


    // =====================================================
    // SALVA A SESSÃO
    // =====================================================

    this.sessionState.set(
      session
    );


    this.persistSession(
      session
    );


    return true;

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


    // =======================================================
    // SALVA A FOTO SOMENTE NESTE COMPUTADOR
    // =======================================================

    if (
      typeof localStorage !==
      'undefined'
    ) {

      const chave =
        `${FOTO_PERFIL_STORAGE_KEY}_${session.user.id}`;


      localStorage.setItem(
        chave,
        foto
      );

    }


    // =======================================================
    // ATUALIZA A SESSÃO ATUAL
    // =======================================================

    const novaSession: AuthSession = {

      ...session,

      user: {

        ...session.user,

        fotoPerfil:
          foto,

      },

    };


    this.sessionState.set(
      novaSession
    );


    this.persistSession(
      novaSession
    );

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


    const nomeLimpo =
      novoNome.trim();


    const novaSession: AuthSession = {

      ...session,

      user: {

        ...session.user,

        nome:
          nomeLimpo,

      },

    };


    this.sessionState.set(
      novaSession
    );


    this.persistSession(
      novaSession
    );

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

    if (
      typeof sessionStorage ===
      'undefined'
    ) {

      return null;

    }


    const raw =
      sessionStorage.getItem(
        SESSION_STORAGE_KEY
      );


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

        parsed.expiresAt <=
          Date.now()

      ) {

        sessionStorage.removeItem(
          SESSION_STORAGE_KEY
        );

        return null;

      }


      // =====================================================
      // GARANTE A FOTO CORRETA AO REABRIR O SITE
      // =====================================================

      const foto =
        this.getFotoDaConta(
          parsed.user.id
        );


      parsed.user.fotoPerfil =
        foto;


      return parsed;

    } catch {

      sessionStorage.removeItem(
        SESSION_STORAGE_KEY
      );

      return null;

    }

  }


  // =========================================================
  // SALVA A SESSÃO
  // =========================================================

  private persistSession(
    session: AuthSession
  ): void {

    if (
      typeof sessionStorage ===
      'undefined'
    ) {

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

    this.sessionState.set(
      null
    );


    if (
      typeof sessionStorage !==
      'undefined'
    ) {

      sessionStorage.removeItem(
        SESSION_STORAGE_KEY
      );

    }

  }

}