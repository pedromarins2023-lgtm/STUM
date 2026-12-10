import { describe, it, expect } from 'vitest';

import { PrecoFormatadoPipe } from './preco-formatado-pipe';


describe('PrecoFormatadoPipe', () => {

  it('deve criar o pipe', () => {

    const pipe = new PrecoFormatadoPipe();

    expect(pipe).toBeTruthy();
  });


  it('deve formatar um preço corretamente', () => {

    const pipe = new PrecoFormatadoPipe();

    const resultado =
      pipe.transform(99.90);

    expect(resultado).toBe('R$ 99.90');
  });


  it('deve formatar preço inteiro com duas casas decimais', () => {

    const pipe = new PrecoFormatadoPipe();

    const resultado =
      pipe.transform(100);

    expect(resultado).toBe('R$ 100.00');
  });


  it('deve formatar preço zero', () => {

    const pipe = new PrecoFormatadoPipe();

    const resultado =
      pipe.transform(0);

    expect(resultado).toBe('R$ 0.00');
  });


  it('deve arredondar o preço para duas casas decimais', () => {

    const pipe = new PrecoFormatadoPipe();

    const resultado =
      pipe.transform(49.999);

    expect(resultado).toBe('R$ 50.00');
  });

});