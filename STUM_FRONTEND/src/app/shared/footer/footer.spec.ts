import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  // =========================================================
  // CRIAÇÃO
  // =========================================================

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  // =========================================================
  // FEEDBACK VAZIO
  // =========================================================

  it('não deve enviar feedback quando estiver vazio', () => {
    component.feedback = '';

    component.enviarFeedback();

    expect(localStorage.getItem('stum.feedbacks')).toBeNull();
    expect(component.mensagemSucesso()).toBe('');
  });

  it('não deve enviar feedback quando tiver apenas espaços', () => {
    component.feedback = '     ';

    component.enviarFeedback();

    expect(localStorage.getItem('stum.feedbacks')).toBeNull();
    expect(component.mensagemSucesso()).toBe('');
  });

  // =========================================================
  // ENVIO DE FEEDBACK
  // =========================================================

  it('deve salvar um feedback no localStorage', () => {
    const randomUUID = 'teste-id-123';

    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => randomUUID),
    });

    component.feedback = 'Gostei muito da loja!';

    component.enviarFeedback();

    const dados = JSON.parse(
      localStorage.getItem('stum.feedbacks') || '[]'
    );

    expect(dados).toHaveLength(1);
    expect(dados[0].id).toBe(randomUUID);
    expect(dados[0].mensagem).toBe('Gostei muito da loja!');
    expect(dados[0].data).toBeTruthy();
  });

  it('deve remover os espaços do início e do fim do feedback', () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'id-teste'),
    });

    component.feedback = '   Excelente site!   ';

    component.enviarFeedback();

    const dados = JSON.parse(
      localStorage.getItem('stum.feedbacks') || '[]'
    );

    expect(dados[0].mensagem).toBe('Excelente site!');
  });

  // =========================================================
  // FEEDBACKS EXISTENTES
  // =========================================================

  it('deve manter feedbacks existentes no localStorage', () => {
    const feedbackExistente = {
      id: 'id-antigo',
      mensagem: 'Feedback antigo',
      data: '2026-01-01T00:00:00.000Z',
    };

    localStorage.setItem(
      'stum.feedbacks',
      JSON.stringify([feedbackExistente])
    );

    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'id-novo'),
    });

    component.feedback = 'Novo feedback';

    component.enviarFeedback();

    const dados = JSON.parse(
      localStorage.getItem('stum.feedbacks') || '[]'
    );

    expect(dados).toHaveLength(2);
    expect(dados[0]).toEqual(feedbackExistente);
    expect(dados[1].id).toBe('id-novo');
    expect(dados[1].mensagem).toBe('Novo feedback');
  });

  // =========================================================
  // LIMPAR CAMPO
  // =========================================================

  it('deve limpar o campo de feedback após enviar', () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'id-teste'),
    });

    component.feedback = 'Meu feedback';

    component.enviarFeedback();

    expect(component.feedback).toBe('');
  });

  // =========================================================
  // MENSAGEM DE SUCESSO
  // =========================================================

  it('deve mostrar mensagem de sucesso após enviar', () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'id-teste'),
    });

    component.feedback = 'Ótimo projeto!';

    component.enviarFeedback();

    expect(component.mensagemSucesso()).toBe(
      'Feedback enviado com sucesso! Obrigado por ajudar a melhorar a STUM.'
    );
  });

  // =========================================================
  // LIMPEZA DA MENSAGEM APÓS 4 SEGUNDOS
  // =========================================================

  it('deve limpar a mensagem de sucesso após 4 segundos', () => {
    vi.useFakeTimers();

    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => 'id-teste'),
    });

    component.feedback = 'Muito bom!';

    component.enviarFeedback();

    expect(component.mensagemSucesso()).toBe(
      'Feedback enviado com sucesso! Obrigado por ajudar a melhorar a STUM.'
    );

    vi.advanceTimersByTime(4000);

    expect(component.mensagemSucesso()).toBe('');
  });
});