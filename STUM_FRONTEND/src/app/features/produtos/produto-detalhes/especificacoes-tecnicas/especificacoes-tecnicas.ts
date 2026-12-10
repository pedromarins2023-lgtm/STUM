import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

type AbaEspecificacao = 'consoles' | 'pc';

type ModoConsole = {
  plataforma: string;
  qualidade: string;
  desempenho: string;
};

type PerfilPc = {
  nivel: string;
  meta: string;
  cpu: string;
  gpu: string;
  ram: string;
  armazenamento: string;
};

@Component({
  selector: 'app-especificacoes-tecnicas',
  imports: [CommonModule],
  templateUrl: './especificacoes-tecnicas.html',
  styleUrls: ['./especificacoes-tecnicas.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EspecificacoesTecnicas {
  readonly plataformas = [
    'PS5',
    'PS4',
    'Xbox Series X|S',
    'Xbox One',
    'PC Windows',
  ];

  readonly modosConsole: ModoConsole[] = [
    {
      plataforma: 'PS5 / Xbox Series X',
      qualidade: 'Modo Qualidade: 4K @ 60 FPS',
      desempenho: 'Modo Desempenho: 1440p @ 120 FPS',
    },
    {
      plataforma: 'PS4 / Xbox One',
      qualidade: 'Resolução alvo: 1080p @ 30 FPS',
      desempenho: 'Estabilidade otimizada para 30 FPS',
    },
  ];

  readonly perfisPc: PerfilPc[] = [
    {
      nivel: 'Economia',
      meta: 'Minimo - 1080p @ 30 FPS',
      cpu: 'Intel Core i5-7400 / Ryzen 3 1200',
      gpu: 'NVIDIA GTX 1050 Ti / AMD RX 570',
      ram: '8 GB',
      armazenamento: 'SSD (70 GB livres)',
    },
    {
      nivel: 'Equilibrado',
      meta: 'Medio - 1080p @ 60 FPS',
      cpu: 'Intel Core i5-10400F / Ryzen 5 3600',
      gpu: 'NVIDIA GTX 1660 Super / AMD RX 5600 XT',
      ram: '12 GB',
      armazenamento: 'SSD (70 GB livres)',
    },
    {
      nivel: 'Alta Performance',
      meta: 'Qualidade - 1440p ou 4K @ 60+ FPS',
      cpu: 'Intel Core i7-12700K / Ryzen 7 5800X',
      gpu: 'NVIDIA RTX 3060 Ti / AMD RX 6700 XT',
      ram: '16 GB',
      armazenamento: 'NVMe SSD (70 GB livres)',
    },
  ];

  readonly abaAtiva = signal<AbaEspecificacao>('consoles');

  selecionarAba(aba: AbaEspecificacao): void {
    this.abaAtiva.set(aba);
  }
}
