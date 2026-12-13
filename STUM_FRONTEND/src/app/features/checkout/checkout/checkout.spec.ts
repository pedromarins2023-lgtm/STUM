import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Checkout } from './checkout';
import { CarrinhoService } from '../../../core/services/carrinho.service';
import { PedidosService } from '../../../core/services/pedidos.service';
import { AuthSessionService } from '../../../core/services/auth-session.service';

describe('Checkout - Angular Testing Library', () => {

  const jogoMock = {
    id: '1',
    nome: 'GTA V',
    preco: 99.90,
    imagem: 'gta.jpg',
    plataforma: 'PC',
    edicao: 'Standard'
  };

  function criarCarrinhoMock(vazio = false) {
    const itens = signal(vazio ? [] : [jogoMock]);

    return {
      itens,
      quantidade: signal(vazio ? 0 : 1),
      total: signal(vazio ? 0 : 99.90),
      limpar: vi.fn()
    };
  }

  function criarPedidosMock() {
    return {
      criar: vi.fn().mockReturnValue(of({}))
    };
  }

  function criarAuthMock() {
    return {
      session: signal(null),
      isAuthenticated: vi.fn(() => true),
      isAdmin: vi.fn(() => false),
      userEmail: vi.fn(() => 'usuario@stum.local'),
      userName: vi.fn(() => 'Usuário'),
      fotoPerfil: vi.fn(() => '')
    };
  }

  async function renderCheckout(
    carrinhoVazio = false
  ) {
    const carrinhoMock = criarCarrinhoMock(carrinhoVazio);
    const pedidosMock = criarPedidosMock();
    const authMock = criarAuthMock();

    const resultado = await render(Checkout, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        },
        { provide: PedidosService, useValue: pedidosMock },
        {
          provide: AuthSessionService,
          useValue: authMock
        }
      ]
    });

    return {
      ...resultado,
      carrinhoMock,
      pedidosMock,
      authMock
    };
  }

  // =========================================================
  // TELA
  // =========================================================

  it('deve mostrar a tela de checkout', async () => {
    await renderCheckout();

    expect(
      screen.getByText('Onde devemos enviar sua chave?')
    ).toBeTruthy();

    expect(
      screen.getByText('Escolha como pagar')
    ).toBeTruthy();

    expect(
      screen.getByText('Resumo do pedido')
    ).toBeTruthy();
  });

  it('deve mostrar os campos de nome e e-mail', async () => {
    await renderCheckout();

    expect(
      screen.getByPlaceholderText('Seu nome completo')
    ).toBeTruthy();

    expect(
      screen.getByPlaceholderText('voce@email.com')
    ).toBeTruthy();
  });

  it('deve mostrar os métodos de pagamento', async () => {
    await renderCheckout();

    expect(
      screen.getByRole('button', {
        name: /Pix/i
      })
    ).toBeTruthy();

    expect(
      screen.getByRole('button', {
        name: /Cartão de crédito/i
      })
    ).toBeTruthy();
  });

  it('deve mostrar os métodos ativos corretamente', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.metodosAtivos.length).toBe(2);
    expect(componente.metodosAtivos[0].key).toBe('pix');
    expect(componente.metodosAtivos[0].label).toBe('Pix');
    expect(componente.metodosAtivos[0].badge).toBe('Recomendado');

    expect(componente.metodosAtivos[1].key).toBe('cartao');
    expect(componente.metodosAtivos[1].label).toBe(
      'Cartão de crédito'
    );
  });

  it('deve abrir os dados de faturamento', async () => {
    await renderCheckout();

    const botao = screen.getByRole('button', {
      name: /Dados de faturamento/i
    });

    expect(
      screen.queryByPlaceholderText('STUM Soluções Digitais')
    ).toBeNull();

    fireEvent.click(botao);

    expect(
      screen.getByPlaceholderText('STUM Soluções Digitais')
    ).toBeTruthy();

    expect(
      screen.getByPlaceholderText('00.000.000/0001-00')
    ).toBeTruthy();
  });

  // =========================================================
  // PAGAMENTO
  // =========================================================

  it('deve selecionar Pix e mostrar os detalhes do pagamento', async () => {
    await renderCheckout();

    const pix = screen.getByRole('button', {
      name: /Pix/i
    });

    fireEvent.click(pix);

    expect(
      screen.getByText(
        'O QR Code será gerado na próxima etapa.'
      )
    ).toBeTruthy();
  });

  it('deve selecionar cartão e mostrar o formulário do cartão', async () => {
    await renderCheckout();

    const cartao = screen.getByRole('button', {
      name: /Cartão de crédito/i
    });

    fireEvent.click(cartao);

    expect(
      screen.getByPlaceholderText('1234 5678 9012 3456')
    ).toBeTruthy();

    expect(
      screen.getByPlaceholderText('Nome como no cartão')
    ).toBeTruthy();

    expect(
      screen.getByPlaceholderText('MM/AA')
    ).toBeTruthy();

    expect(
      screen.getByPlaceholderText('123')
    ).toBeTruthy();
  });

  it('deve selecionar nenhum método de pagamento corretamente', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.metodoPagamento()).toBeNull();
    expect(componente.textoBotao).toContain(
      'Continuar para pagamento'
    );
  });

  it('deve atualizar a mensagem ao selecionar um método', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.mensagemErro.set('Erro anterior');

    componente.selecionarMetodo('pix');

    expect(componente.metodoPagamento()).toBe('pix');
    expect(componente.mensagemErro()).toBeNull();

    expect(componente.textoBotao).toContain('Pagar');
    expect(componente.textoBotao).toContain('99,90');
  });

  it('deve mostrar o texto correto para cartão', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.selecionarMetodo('cartao');

    expect(componente.textoBotao).toContain(
      'Confirmar pagamento'
    );

    expect(componente.textoBotao).toContain('99,90');
  });

  // =========================================================
  // FORMATAÇÕES
  // =========================================================

  it('deve formatar o número do cartão ao digitar', async () => {
    await renderCheckout();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Cartão de crédito/i
      })
    );

    const input = screen.getByPlaceholderText(
      '1234 5678 9012 3456'
    ) as HTMLInputElement;

    fireEvent.input(input, {
      target: {
        value: '1234567890123456'
      }
    });

    expect(input.value).toBe(
      '1234 5678 9012 3456'
    );
  });

  it('deve remover letras e limitar o número do cartão a 16 dígitos', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(
      componente.formatarNumeroCartao(
        '12ab34cd567890123456789'
      )
    ).toBe('1234 5678 9012 3456');

    expect(
      componente.formatarNumeroCartao('')
    ).toBe('');
  });

  it('deve formatar a validade do cartão', async () => {
    await renderCheckout();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Cartão de crédito/i
      })
    );

    const input = screen.getByPlaceholderText(
      'MM/AA'
    ) as HTMLInputElement;

    fireEvent.input(input, {
      target: {
        value: '1228'
      }
    });

    expect(input.value).toBe('12/28');
  });

  it('deve tratar validade com até dois dígitos', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(
      componente.formatarValidade('')
    ).toBe('');

    expect(
      componente.formatarValidade('1')
    ).toBe('1');

    expect(
      componente.formatarValidade('12')
    ).toBe('12');

    expect(
      componente.formatarValidade('12ab28')
    ).toBe('12/28');
  });

  it('deve formatar CPF corretamente', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(
      componente.formatarCpfOuCnpj('12345678901')
    ).toBe('123.456.789-01');
  });

  it('deve formatar CNPJ corretamente', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(
      componente.formatarCpfOuCnpj('12345678000199')
    ).toBe('12.345.678/0001-99');
  });

  it('deve remover caracteres não numéricos do CPF e CNPJ', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(
      componente.formatarCpfOuCnpj('abc12345678901xyz')
    ).toBe('123.456.789-01');

    expect(
      componente.formatarCpfOuCnpj('')
    ).toBe('');
  });

  it('deve limitar o CVV a quatro números', async () => {
    await renderCheckout();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Cartão de crédito/i
      })
    );

    const input = screen.getByPlaceholderText(
      '123'
    ) as HTMLInputElement;

    fireEvent.input(input, {
      target: {
        value: '12345abc'
      }
    });

    expect(input.value).toBe('1234');
  });

  // =========================================================
  // EVENTOS DOS INPUTS
  // =========================================================

  it('deve formatar o número do cartão pelo evento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const input = document.createElement(
      'input'
    );

    input.value = '1234567890123456';

    componente.onCardNumberInput({
      target: input
    } as unknown as Event);

    expect(input.value).toBe(
      '1234 5678 9012 3456'
    );
  });

  it('deve formatar a validade pelo evento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const input = document.createElement(
      'input'
    );

    input.value = '1228';

    componente.onVisaDateInput({
      target: input
    } as unknown as Event);

    expect(input.value).toBe('12/28');
  });

  it('deve formatar o CVV pelo evento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const input = document.createElement(
      'input'
    );

    input.value = '12345abc';

    componente.onCnnInput({
      target: input
    } as unknown as Event);

    expect(input.value).toBe('1234');
  });

  it('deve formatar CNPJ pelo evento de faturamento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const input = document.createElement(
      'input'
    );

    input.value = '12345678000199';

    componente.onBillingInput(
      {
        target: input
      } as unknown as Event,
      'cnpj'
    );

    expect(input.value).toBe(
      '12.345.678/0001-99'
    );
  });

  it('não deve alterar o campo de nome de faturamento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const input = document.createElement(
      'input'
    );

    input.value = 'STUM Soluções Digitais';

    componente.onBillingInput(
      {
        target: input
      } as unknown as Event,
      'faturamentoNome'
    );

    expect(input.value).toBe(
      'STUM Soluções Digitais'
    );
  });

  // =========================================================
  // VALIDAÇÃO DE E-MAIL
  // =========================================================

  it('deve marcar e-mail inválido ao sair do campo', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const email = componente.formulario.get('email');

    email?.setValue('email-invalido');

    componente.validarEmailAoSair();

    expect(email?.touched).toBe(true);
    expect(componente.mensagemErro()).toContain(
      'e-mail válido'
    );
    expect(componente.emailInvalido).toBe(true);
  });

  it('deve limpar erro quando o e-mail for válido', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    const email = componente.formulario.get('email');

    email?.setValue('teste@email.com');

    componente.mensagemErro.set(
      'ACCESS DENIED // informe um e-mail válido para receber sua chave.'
    );

    componente.validarEmailAoSair();

    expect(email?.valid).toBe(true);
    expect(componente.mensagemErro()).toBeNull();
    expect(componente.emailInvalido).toBe(false);
  });

  it('deve indicar quando o formulário ainda não é válido', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.formularioValido).toBe(false);
  });

  it('deve considerar o formulário válido com nome, e-mail e pagamento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    componente.selecionarMetodo('pix');

    expect(componente.formularioValido).toBe(true);
  });

  // =========================================================
  // QUANTIDADE / CARRINHO
  // =========================================================

  it('deve mostrar texto de um item no pedido', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.quantidadeTexto()).toBe(
      '1 item no pedido'
    );
  });

  it('deve mostrar texto de vários itens no pedido', async () => {
    const carrinhoMock = criarCarrinhoMock();

    carrinhoMock.quantidade.set(3);

    const resultado = await render(Checkout, {
      providers: [
        provideRouter([]),
        {
          provide: CarrinhoService,
          useValue: carrinhoMock
        },
        { provide: PedidosService, useValue: criarPedidosMock() },
        {
          provide: AuthSessionService,
          useValue: criarAuthMock()
        }
      ]
    });

    expect(
      resultado.fixture.componentInstance.quantidadeTexto()
    ).toBe('3 itens no pedido');
  });

  it('deve retornar os itens do pedido', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.itemsPedido.length).toBe(1);
    expect(componente.itemsPedido[0].nome).toBe('GTA V');
  });

  it('deve retornar o preço total corretamente', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    expect(componente.precoTotal).toBe(99.90);
    expect(componente.formatarMoeda(99.90)).toContain(
      '99,90'
    );
  });

  // =========================================================
  // FINALIZAÇÃO - CARRINHO VAZIO
  // =========================================================

  it('deve mostrar erro quando o carrinho estiver vazio', async () => {
    const { fixture } = await renderCheckout(true);

    const componente = fixture.componentInstance;

    await componente.finalizar();

    expect(componente.mensagemErro()).toBe(
      'Seu carrinho está vazio. Adicione itens antes de continuar.'
    );

    expect(componente.compraFinalizada()).toBe(false);
  });

  // =========================================================
  // FINALIZAÇÃO - FORMULÁRIO
  // =========================================================

  it('deve mostrar erro quando nome e e-mail forem inválidos', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    await componente.finalizar();

    expect(componente.mensagemErro()).toContain(
      'informe um e-mail válido'
    );

    expect(componente.compraFinalizada()).toBe(false);
  });

  it('deve mostrar erro quando não houver método de pagamento', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    await componente.finalizar();

    expect(componente.mensagemErro()).toBe(
      'Selecione um método de pagamento para continuar.'
    );

    expect(componente.compraFinalizada()).toBe(false);
  });

  // =========================================================
  // FINALIZAÇÃO - CARTÃO
  // =========================================================

  it('deve rejeitar cartão com número incompleto', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    componente.selecionarMetodo('cartao');

    componente.formulario
      .get('numeroCartao')
      ?.setValue('1234');

    await componente.finalizar();

    expect(componente.mensagemErro()).toBe(
      'Informe o número do cartão corretamente.'
    );
  });

  it('deve rejeitar cartão sem todos os dados', async () => {
    const { fixture } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    componente.selecionarMetodo('cartao');

    componente.formulario
      .get('numeroCartao')
      ?.setValue('1234567812345678');

    await componente.finalizar();

    expect(componente.mensagemErro()).toBe(
      'Complete os dados do cartão antes de confirmar.'
    );
  });

  // =========================================================
  // FINALIZAÇÃO - PIX
  // =========================================================

  it('deve finalizar uma compra com Pix', async () => {
    const {
      fixture,
      carrinhoMock,
      pedidosMock
    } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    componente.selecionarMetodo('pix');

    await componente.finalizar();

    expect(pedidosMock.criar).toHaveBeenCalledWith(['1'], 'pix');

    expect(
      carrinhoMock.limpar
    ).toHaveBeenCalledTimes(1);

    expect(componente.compraFinalizada()).toBe(true);
    expect(componente.processando()).toBe(false);
  });

  // =========================================================
  // FINALIZAÇÃO - CARTÃO COMPLETO
  // =========================================================

  it('deve finalizar uma compra com cartão', async () => {
    const {
      fixture,
      carrinhoMock,
      pedidosMock
    } = await renderCheckout();

    const componente = fixture.componentInstance;

    componente.formulario
      .get('nome')
      ?.setValue('Pedro');

    componente.formulario
      .get('email')
      ?.setValue('pedro@email.com');

    componente.selecionarMetodo('cartao');

    componente.formulario
      .get('numeroCartao')
      ?.setValue('1234567812345678');

    componente.formulario
      .get('nomeCartao')
      ?.setValue('PEDRO MARINS');

    componente.formulario
      .get('validadeCartao')
      ?.setValue('12/28');

    componente.formulario
      .get('cvvCartao')
      ?.setValue('123');

    componente.formulario
      .get('parcelas')
      ?.setValue('1x');

    await componente.finalizar();

    expect(pedidosMock.criar).toHaveBeenCalledWith(['1'], 'cartao');

    expect(
      carrinhoMock.limpar
    ).toHaveBeenCalledTimes(1);

    expect(componente.compraFinalizada()).toBe(true);
    expect(componente.processando()).toBe(false);
  });

  it('mantém o carrinho e mostra o erro se a API rejeitar o pedido', async () => {
    const { fixture, carrinhoMock, pedidosMock } = await renderCheckout();
    const componente = fixture.componentInstance;

    componente.formulario.get('nome')?.setValue('Pedro');
    componente.formulario.get('email')?.setValue('pedro@email.com');
    componente.selecionarMetodo('pix');
    pedidosMock.criar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { message: 'Você já possui GTA V.' },
          }),
      ),
    );

    await componente.finalizar();

    expect(componente.mensagemErro()).toBe('Você já possui GTA V.');
    expect(carrinhoMock.limpar).not.toHaveBeenCalled();
    expect(componente.compraFinalizada()).toBe(false);
    expect(componente.processando()).toBe(false);
  });

  // =========================================================
  // SEGURANÇA / LINKS
  // =========================================================

  it('deve mostrar o link para voltar ao carrinho', async () => {
    await renderCheckout();

    expect(
      screen.getByRole('link', {
        name: /Voltar ao carrinho/i
      })
    ).toBeTruthy();

    expect(
      screen.getByRole('link', {
        name: /Editar carrinho/i
      })
    ).toBeTruthy();
  });

  it('deve mostrar as informações de segurança', async () => {
    await renderCheckout();

    expect(
      screen.getByText('Pagamento demonstrativo')
    ).toBeTruthy();

    expect(
      screen.getByText(
        'Esta versão registra o pedido sem processar uma cobrança real.'
      )
    ).toBeTruthy();

    expect(
      screen.getByText(
        'Suporte STUM disponível caso tenha qualquer problema.'
      )
    ).toBeTruthy();
  });

});