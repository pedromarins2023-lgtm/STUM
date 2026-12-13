import { 
  Component, 
  computed, 
  inject, 
  signal 
} from '@angular/core'; 
 
import { CommonModule } from '@angular/common'; 
import { RouterLink } from '@angular/router'; 
 
import { 
  Produto, 
  ProdutosService 
} from '../../../core/services/produtos.service'; 
 
import { AuthSessionService } from '../../../core/services/auth-session.service'; 

import { Footer } from '../../../shared/footer/footer';

import { Header } from '../../../shared/layout/header/header';



 
@Component({ 
  selector: 'app-admin', 
  standalone: true, 
 
  imports: [ 
    CommonModule, 
    RouterLink ,
    Header,
    Footer
  ], 
 
  templateUrl: './admin.html', 
  styleUrl: './admin.css' 
}) 
export class Admin { 
 
  // ========================================================= 
  // SERVIÇOS 
  // ========================================================= 
 
  readonly produtosService = inject(ProdutosService); 
 
  readonly authSession = inject(AuthSessionService); 
 
 
  // ========================================================= 
  // PRODUTOS 
  // ========================================================= 
 
  readonly produtos = this.produtosService.produtos; 
 
 
  // ========================================================= 
  // BUSCA 
  // ========================================================= 
 
  busca = signal(''); 
 
 
  readonly produtosFiltrados = computed(() => { 
 
    const texto = this.busca() 
      .trim() 
      .toLowerCase(); 
 
    const lista = this.produtos(); 
 
    if (!texto) { 
      return lista; 
    } 
 
    return lista.filter(produto => 
      produto.nome 
        .toLowerCase() 
        .includes(texto) 
    ); 
 
  }); 
 
 
  // ========================================================= 
  // EDIÇÃO DE PREÇO 
  // ========================================================= 
 
  jogoEditando = signal<string | null>(null); 
 
  novoPreco = signal<number | null>(null); 
 
 
  // ========================================================= 
  // MENSAGEM 
  // ========================================================= 
 
  mensagem = signal(''); 
 
  tipoMensagem = signal<'sucesso' | 'erro' | ''>(''); 
 
 
  // ========================================================= 
  // ESTATÍSTICAS 
  // ========================================================= 
 
  readonly quantidadeJogos = computed(() => { 
 
    return this.produtos().length; 
 
  }); 
 
 
  readonly precoMedio = computed(() => { 
 
    const lista = this.produtos(); 
 
    if (!lista.length) { 
      return 0; 
    } 
 
    const soma = lista.reduce( 
      (total, produto) => 
        total + produto.preco, 
      0 
    ); 
 
    return soma / lista.length; 
 
  }); 
 
 
  /* 
   * Como seu sistema ainda não possui um 
   * banco/lista de usuários, deixamos 
   * inicialmente como demonstração. 
   * 
   * Depois podemos criar um UsuariosService 
   * para registrar todos os usuários. 
   */ 
 
  readonly quantidadeUsuarios = signal(1); 
 
 
  // ========================================================= 
  // ABRIR EDIÇÃO 
  // ========================================================= 
 
  editarPreco(produto: Produto): void { 
 
    this.jogoEditando.set(produto.nome); 
 
    this.novoPreco.set(produto.preco); 
 
    this.limparMensagem(); 
 
  } 
 
 
  // ========================================================= 
  // CANCELAR EDIÇÃO 
  // ========================================================= 
 
  cancelarEdicao(): void { 
 
    this.jogoEditando.set(null); 
 
    this.novoPreco.set(null); 
 
  } 
 
 
  // ========================================================= 
  // ALTERAR VALOR DO INPUT 
  // ========================================================= 
 
  atualizarPreco(event: Event): void { 
 
    const input = 
      event.target as HTMLInputElement; 
 
    const valor = 
      Number(input.value); 
 
    this.novoPreco.set(valor); 
 
  } 
 
 
  // ========================================================= 
  // SALVAR PREÇO 
  // ========================================================= 
 
  salvarPreco(produto: Produto): void { 
 
    const preco = this.novoPreco(); 
 
 
    // Verificação 
    if ( 
      preco === null || 
      Number.isNaN(preco) || 
      preco < 0 
    ) { 
 
      this.mensagem.set( 
        'Informe um preço válido.' 
      ); 
 
      this.tipoMensagem.set('erro'); 
 
      return; 
 
    } 
 
 
    // Limita para duas casas decimais 
    const precoFinal = 
      Math.round(preco * 100) / 100; 
 
 
        // Atualiza o produto no banco de dados
    this.produtosService
      .alterarPreco(produto.nome, precoFinal)
      .subscribe({
        next: () => {
          this.mensagem.set(
            `Preço de ${produto.nome} atualizado com sucesso!`
          );

          this.tipoMensagem.set('sucesso');

          // Fecha edição
          this.jogoEditando.set(null);

          this.novoPreco.set(null);
        },
        error: () => {
          this.mensagem.set(
            'Não foi possível salvar o preço. Verifique se o servidor está ativo e se você está logado como administrador.'
          );

          this.tipoMensagem.set('erro');
        }
      });
    }
 
 
  // ========================================================= 
  // BUSCAR JOGO 
  // ========================================================= 
 
  atualizarBusca(event: Event): void { 
 
    const input = 
      event.target as HTMLInputElement; 
 
    this.busca.set(input.value); 
 
  } 
 
 
  // ========================================================= 
  // LIMPAR BUSCA 
  // ========================================================= 
 
  limparBusca(): void { 
 
    this.busca.set(''); 
 
  } 
 
 
  // ========================================================= 
  // LIMPAR MENSAGEM 
  // ========================================================= 
 
  limparMensagem(): void { 
 
    this.mensagem.set(''); 
 
    this.tipoMensagem.set(''); 
 
  } 
 
 
  // ========================================================= 
  // FORMATAÇÃO DE PREÇO 
  // ========================================================= 
 
  formatarPreco(preco: number): string { 
 
    return preco.toLocaleString( 
      'pt-BR', 
      { 
        style: 'currency', 
        currency: 'BRL' 
      } 
    ); 
 
  } 
 
}