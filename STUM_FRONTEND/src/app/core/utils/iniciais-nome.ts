export function obterIniciais(nome: string | null | undefined): string {
  const palavras = nome?.trim().split(/\s+/).filter(Boolean) ?? [];

  if (palavras.length === 0) {
    return '?';
  }

  const primeira = palavras[0];
  const ultima = palavras.length > 1 ? palavras[palavras.length - 1] : '';

  return `${primeira[0]}${ultima[0] ?? ''}`.toLocaleUpperCase('pt-BR');
}
