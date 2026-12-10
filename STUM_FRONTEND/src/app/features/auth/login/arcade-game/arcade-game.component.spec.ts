import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';

import { ArcadeGameComponent } from './arcade-game.component';

describe('ArcadeGameComponent', () => {
  let component: ArcadeGameComponent;
  let fixture: ComponentFixture<ArcadeGameComponent>;

  let canvas: HTMLCanvasElement;
  let contextMock: any;

  beforeEach(async () => {
    contextMock = {
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),

      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      bezierCurveTo: vi.fn(),
      arc: vi.fn(),

      fill: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),

      createLinearGradient: vi.fn(() => ({
        addColorStop: vi.fn(),
      })),

      fillStyle: '',
      strokeStyle: '',
      shadowColor: '',
      shadowBlur: 0,
      lineWidth: 1,
      globalAlpha: 1,

      imageSmoothingEnabled: false,

      textAlign: 'center',
      font: '',
    };

    await TestBed.configureTestingModule({
      imports: [ArcadeGameComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ArcadeGameComponent);
    component = fixture.componentInstance;

    canvas = fixture.nativeElement.querySelector('canvas');

    if (!canvas) {
      const createdCanvas = document.createElement('canvas');

      Object.defineProperty(createdCanvas, 'clientWidth', {
        configurable: true,
        value: 720,
      });

      Object.defineProperty(createdCanvas, 'clientHeight', {
        configurable: true,
        value: 440,
      });

      createdCanvas.getContext = vi.fn().mockReturnValue(contextMock);

      fixture.nativeElement.appendChild(createdCanvas);

      canvas = createdCanvas;
    }

    Object.defineProperty(canvas, 'clientWidth', {
      configurable: true,
      value: 720,
    });

    Object.defineProperty(canvas, 'clientHeight', {
      configurable: true,
      value: 440,
    });

    vi.spyOn(canvas, 'getContext').mockReturnValue(
      contextMock as CanvasRenderingContext2D,
    );

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);

    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ============================================================
  // CRIAÇÃO
  // ============================================================

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve possuir o título correto', () => {
    expect(component.title).toBe('STUM // ARCADE NEXUS');
  });

  // ============================================================
  // ESTADO INICIAL
  // ============================================================

  it('deve iniciar com energia 116900', () => {
    expect(component.energy).toBe(116900);
  });

  it('deve iniciar com score 0', () => {
    expect(component.score).toBe(0);
  });

  it('deve iniciar com 3 vidas', () => {
    expect(component.lives).toBe(3);
  });

  it('deve iniciar sem vitória', () => {
    expect(component.victory).toBe(false);
  });

  it('deve iniciar sem game over', () => {
    expect(component.gameOver).toBe(false);
  });

  it('deve possuir 18 colunas', () => {
    expect(component.cols).toBe(18);
  });

  it('deve possuir 11 linhas', () => {
    expect(component.rows).toBe(11);
  });

  // ============================================================
  // GETTERS
  // ============================================================

  it('deve formatar a energia corretamente', () => {
    component.energy = 116900;

    expect(component.formattedEnergy).toBe('116.900');
  });

  it('deve formatar score com quatro dígitos', () => {
    component.score = 100;

    expect(component.formattedScore).toBe('0100');
  });

  it('deve formatar score zero com quatro dígitos', () => {
    component.score = 0;

    expect(component.formattedScore).toBe('0000');
  });

  it('deve retornar os símbolos das vidas', () => {
    component.lives = 3;

    expect(component.livesSymbols).toBe('♥ ♥ ♥');
  });

  it('deve retornar dois símbolos quando houver duas vidas', () => {
    component.lives = 2;

    expect(component.livesSymbols).toBe('♥ ♥');
  });

  it('deve retornar um símbolo quando houver uma vida', () => {
    component.lives = 1;

    expect(component.livesSymbols).toBe('♥');
  });

  it('deve retornar vazio quando não houver vidas', () => {
    component.lives = 0;

    expect(component.livesSymbols).toBe('');
  });

  // ============================================================
  // DIREÇÃO POR TOQUE
  // ============================================================

  it('deve alterar a direção ao usar setTouchDirection', () => {
    const c = component as any;

    component.setTouchDirection('up');

    expect(c.queuedDirection).toBe('up');
  });

  it('deve aceitar direção down', () => {
    const c = component as any;

    component.setTouchDirection('down');

    expect(c.queuedDirection).toBe('down');
  });

  it('deve aceitar direção left', () => {
    const c = component as any;

    component.setTouchDirection('left');

    expect(c.queuedDirection).toBe('left');
  });

  it('deve aceitar direção right', () => {
    const c = component as any;

    component.setTouchDirection('right');

    expect(c.queuedDirection).toBe('right');
  });

  // ============================================================
  // TECLADO
  // ============================================================

  it('deve movimentar para cima com W', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'w',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('up');
  });

  it('deve movimentar para baixo com S', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 's',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('down');
  });

  it('deve movimentar para esquerda com A', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'a',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('left');
  });

  it('deve movimentar para direita com D', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'd',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('right');
  });

  it('deve aceitar ArrowUp', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowUp',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('up');
  });

  it('deve aceitar ArrowDown', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('down');
  });

  it('deve aceitar ArrowLeft', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('left');
  });

  it('deve aceitar ArrowRight', () => {
    const c = component as any;

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
    });

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('right');
  });

  it('deve ignorar teclado quando o alvo for um input', () => {
    const c = component as any;

    const input = document.createElement('input');

    const event = new KeyboardEvent('keydown', {
      key: 'w',
    });

    Object.defineProperty(event, 'target', {
      configurable: true,
      value: input,
    });

    c.queuedDirection = 'right';

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('right');
  });

  it('deve ignorar teclado quando o alvo for textarea', () => {
    const c = component as any;

    const textarea = document.createElement('textarea');

    const event = new KeyboardEvent('keydown', {
      key: 'w',
    });

    Object.defineProperty(event, 'target', {
      configurable: true,
      value: textarea,
    });

    c.queuedDirection = 'right';

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('right');
  });

  it('deve ignorar teclado quando o alvo for select', () => {
    const c = component as any;

    const select = document.createElement('select');

    const event = new KeyboardEvent('keydown', {
      key: 'w',
    });

    Object.defineProperty(event, 'target', {
      configurable: true,
      value: select,
    });

    c.queuedDirection = 'right';

    component.onWindowKeydown(event);

    expect(c.queuedDirection).toBe('right');
  });

  // ============================================================
  // isTypingTarget
  // ============================================================

  it('deve retornar false para div', () => {
    const div = document.createElement('div');

    expect(
      (component as any).isTypingTarget(div),
    ).toBe(false);
  });

  it('deve retornar false para null', () => {
    expect(
      (component as any).isTypingTarget(null),
    ).toBe(false);
  });

  it('deve retornar false para objeto que não é HTMLElement', () => {
    expect(
      (component as any).isTypingTarget({}),
    ).toBe(false);
  });

  it('deve retornar true para input', () => {
    const input = document.createElement('input');

    expect(
      (component as any).isTypingTarget(input),
    ).toBe(true);
  });

  it('deve retornar true para textarea', () => {
    const textarea = document.createElement('textarea');

    expect(
      (component as any).isTypingTarget(textarea),
    ).toBe(true);
  });

  it('deve retornar true para select', () => {
    const select = document.createElement('select');

    expect(
      (component as any).isTypingTarget(select),
    ).toBe(true);
  });

  // ============================================================
  // RESET / RESTART
  // ============================================================

  it('deve reiniciar o estado do jogo', () => {
    component.energy = 500;
    component.score = 900;
    component.lives = 1;
    component.victory = true;
    component.gameOver = true;

    component.restart();

    expect(component.energy).toBe(116900);
    expect(component.score).toBe(0);
    expect(component.lives).toBe(3);
    expect(component.victory).toBe(false);
    expect(component.gameOver).toBe(false);
  });

  it('deve restaurar a posição inicial do jogador', () => {
    const c = component as any;

    c.player = {
      x: 10,
      y: 8,
    };

    component.restart();

    expect(c.player).toEqual({
      x: 1,
      y: 1,
    });
  });

  it('deve restaurar a direção inicial do jogador', () => {
    const c = component as any;

    c.playerDirection = 'down';
    c.queuedDirection = 'down';

    component.restart();

    expect(c.playerDirection).toBe('right');
    expect(c.queuedDirection).toBe('right');
  });

  it('deve restaurar os inimigos', () => {
    const c = component as any;

    c.enemies = [];

    component.restart();

    expect(c.enemies.length).toBe(2);
  });

  // ============================================================
  // ARENA
  // ============================================================

  it('deve construir paredes na borda da arena', () => {
    const c = component as any;

    expect(c.wallSet.has('0:0')).toBe(true);
    expect(c.wallSet.has('17:0')).toBe(true);
    expect(c.wallSet.has('0:10')).toBe(true);
    expect(c.wallSet.has('17:10')).toBe(true);
  });

  it('deve possuir paredes internas', () => {
    const c = component as any;

    expect(c.wallSet.has('4:2')).toBe(true);
    expect(c.wallSet.has('5:2')).toBe(true);
    expect(c.wallSet.has('8:3')).toBe(true);
  });

  it('não deve considerar a posição inicial do jogador como bolinha', () => {
    const c = component as any;

    expect(c.dotSet.has('1:1')).toBe(false);
  });

  it('não deve considerar a posição inicial dos inimigos como bolinha', () => {
    const c = component as any;

    expect(c.dotSet.has('16:9')).toBe(false);
    expect(c.dotSet.has('16:1')).toBe(false);
  });

  it('deve criar o coração na posição 9:5', () => {
    const c = component as any;

    expect(c.heart).toEqual({
      x: 9,
      y: 5,
    });
  });

  it('não deve criar bolinha na posição do coração', () => {
    const c = component as any;

    expect(c.dotSet.has('9:5')).toBe(false);
  });

  // ============================================================
  // MOVIMENTO
  // ============================================================

  it('deve mover o jogador para a direita quando o caminho estiver livre', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.playerDirection = 'right';
    c.queuedDirection = 'right';

    c.movePlayer();

    expect(c.player).toEqual({
      x: 2,
      y: 1,
    });
  });

  it('não deve mover jogador contra parede', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.playerDirection = 'left';
    c.queuedDirection = 'left';

    c.movePlayer();

    expect(c.player).toEqual({
      x: 1,
      y: 1,
    });
  });

  it('deve impedir movimento para uma parede interna', () => {
    const c = component as any;

    c.player = {
      x: 3,
      y: 2,
    };

    c.playerDirection = 'right';
    c.queuedDirection = 'right';

    c.movePlayer();

    expect(c.player).toEqual({
      x: 3,
      y: 2,
    });
  });

  it('deve mudar a direção quando a direção enfileirada for possível', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.playerDirection = 'down';
    c.queuedDirection = 'right';

    c.movePlayer();

    expect(c.playerDirection).toBe('right');
  });

  it('deve manter a posição quando a direção atual estiver bloqueada', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.playerDirection = 'left';
    c.queuedDirection = 'left';

    c.movePlayer();

    expect(c.player).toEqual({
      x: 1,
      y: 1,
    });
  });

  // ============================================================
  // canMove
  // ============================================================

  it('deve permitir movimento em uma posição livre', () => {
    const c = component as any;

    expect(
      c.canMove(
        {
          x: 1,
          y: 1,
        },
        'right',
      ),
    ).toBe(true);
  });

  it('não deve permitir movimento para parede', () => {
    const c = component as any;

    expect(
      c.canMove(
        {
          x: 3,
          y: 2,
        },
        'right',
      ),
    ).toBe(false);
  });

  it('não deve permitir movimento para fora da arena', () => {
    const c = component as any;

    expect(
      c.canMove(
        {
          x: 1,
          y: 1,
        },
        'left',
      ),
    ).toBe(false);
  });

  // ============================================================
  // DIREÇÃO INVERSA
  // ============================================================

  it('deve retornar down como inverso de up', () => {
    expect(
      (component as any).reverseDirection('up'),
    ).toBe('down');
  });

  it('deve retornar up como inverso de down', () => {
    expect(
      (component as any).reverseDirection('down'),
    ).toBe('up');
  });

  it('deve retornar right como inverso de left', () => {
    expect(
      (component as any).reverseDirection('left'),
    ).toBe('right');
  });

  it('deve retornar left como inverso de right', () => {
    expect(
      (component as any).reverseDirection('right'),
    ).toBe('left');
  });

  // ============================================================
  // WALKABLE DIRECTIONS
  // ============================================================

  it('deve encontrar direções possíveis', () => {
    const directions = (component as any).getWalkableDirections({
      x: 1,
      y: 1,
    });

    expect(directions).toContain('right');
    expect(directions).toContain('down');
  });

  // ============================================================
  // KEY
  // ============================================================

  it('deve criar chave de posição corretamente', () => {
    expect(
      (component as any).key(5, 8),
    ).toBe('5:8');
  });

  // ============================================================
  // COLETA DE BOLINHA
  // ============================================================

  it('deve coletar uma bolinha', () => {
    const c = component as any;

    c.player = {
      x: 2,
      y: 1,
    };

    component.score = 0;
    component.energy = 0;

    c.collectAtPlayer();

    expect(component.score).toBe(10);
    expect(component.energy).toBe(10);
  });

  it('deve remover a bolinha coletada', () => {
    const c = component as any;

    c.player = {
      x: 2,
      y: 1,
    };

    c.collectAtPlayer();

    expect(c.dotSet.has('2:1')).toBe(false);
  });

  it('deve coletar o coração', () => {
    const c = component as any;

    c.player = {
      x: 9,
      y: 5,
    };

    c.heart = {
      x: 9,
      y: 5,
    };

    c.dotSet.delete('9:5');

    component.score = 0;
    component.energy = 0;

    c.collectAtPlayer();

    expect(c.heart).toBeNull();
    expect(component.score).toBe(100);
    expect(component.energy).toBe(100);
  });

  it('não deve coletar coração quando estiver em outra posição', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.heart = {
      x: 9,
      y: 5,
    };

    component.score = 0;

    c.collectAtPlayer();

    expect(c.heart).toEqual({
      x: 9,
      y: 5,
    });

    expect(component.score).toBe(0);
  });

  it('deve retornar false quando não houver bolinha próxima', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.dotSet.clear();

    expect(
      c.collectDotNearPlayer(0.42),
    ).toBe(false);
  });

  // ============================================================
  // COLISÃO COM INIMIGO
  // ============================================================

  it('deve reduzir uma vida ao colidir com inimigo', () => {
    const c = component as any;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    component.lives = 3;

    c.checkEnemyCollision();

    expect(component.lives).toBe(2);
  });

  it('deve ativar efeito de dano ao colidir', () => {
    const c = component as any;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    c.checkEnemyCollision();

    expect(c.damageFlash).toBe(1);
    expect(c.shakeFrames).toBe(7);
    expect(c.hurtFrames).toBe(7);
  });

  it('deve reiniciar jogador após perder uma vida', () => {
    const c = component as any;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    c.checkEnemyCollision();

    expect(c.player).toEqual({
      x: 1,
      y: 1,
    });
  });

  it('deve ativar game over ao perder a última vida', () => {
    const c = component as any;

    component.lives = 1;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    c.checkEnemyCollision();

    expect(component.lives).toBe(0);
    expect(component.gameOver).toBe(true);
  });

  it('não deve alterar vidas quando não houver colisão', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    component.lives = 3;

    c.checkEnemyCollision();

    expect(component.lives).toBe(3);
  });

  // ============================================================
  // PARTÍCULAS
  // ============================================================

  it('deve criar partículas', () => {
    const c = component as any;

    c.particles = [];

    c.spawnParticles(
      5,
      5,
      '#28e7ff',
      10,
      1,
    );

    expect(c.particles.length).toBe(10);
  });

  it('deve criar quantidade zero de partículas quando count for zero', () => {
    const c = component as any;

    c.particles = [];

    c.spawnParticles(
      5,
      5,
      '#28e7ff',
      0,
      1,
    );

    expect(c.particles.length).toBe(0);
  });

  it('deve atualizar partículas', () => {
    const c = component as any;

    c.particles = [
      {
        x: 1,
        y: 1,
        vx: 10,
        vy: 5,
        life: 1,
        size: 2,
        color: '#fff',
      },
    ];

    c.updateParticles(0.1);

    expect(c.particles[0].x).toBe(2);
    expect(c.particles[0].y).toBe(1.5);
  });

  it('deve remover partículas sem vida', () => {
    const c = component as any;

    c.particles = [
      {
        x: 1,
        y: 1,
        vx: 0,
        vy: 0,
        life: 0.01,
        size: 2,
        color: '#fff',
      },
    ];

    c.updateParticles(1);

    expect(c.particles.length).toBe(0);
  });

  // ============================================================
  // SPRITES
  // ============================================================

  it('deve retornar frame 0 quando sprite for null', () => {
    expect(
      (component as any).getSpriteFrameIndex(null),
    ).toBe(0);
  });

  it('deve retornar frame 0 para sprite com apenas um frame', () => {
    const sprite = {
      image: new Image(),
      frames: 1,
      speedMs: 100,
    };

    expect(
      (component as any).getSpriteFrameIndex(sprite),
    ).toBe(0);
  });

  it('deve retornar frame 0 quando speedMs for zero', () => {
    const sprite = {
      image: new Image(),
      frames: 4,
      speedMs: 0,
    };

    expect(
      (component as any).getSpriteFrameIndex(sprite),
    ).toBe(0);
  });

  it('deve calcular o frame da animação', () => {
    const c = component as any;

    c.playerAnimationMs = 200;

    const sprite = {
      image: new Image(),
      frames: 4,
      speedMs: 100,
    };

    expect(
      c.getSpriteFrameIndex(sprite),
    ).toBe(2);
  });

  it('deve voltar ao frame inicial após completar a animação', () => {
    const c = component as any;

    c.playerAnimationMs = 400;

    const sprite = {
      image: new Image(),
      frames: 4,
      speedMs: 100,
    };

    expect(
      c.getSpriteFrameIndex(sprite),
    ).toBe(0);
  });

  // ============================================================
  // PLAYER SPRITE
  // ============================================================

  it('deve retornar sprite de derrota quando estiver em game over', () => {
    const c = component as any;

    const defeatedSprite = {
      image: new Image(),
      frames: 1,
      speedMs: 9999,
    };

    c.defeatedPlayerSprite = defeatedSprite;
    component.gameOver = true;

    expect(
      c.getPlayerSprite(),
    ).toBe(defeatedSprite);
  });

  it('deve retornar sprite de dano quando estiver machucado', () => {
    const c = component as any;

    const damagedSprite = {
      image: new Image(),
      frames: 1,
      speedMs: 9999,
    };

    c.damagedPlayerSprite = damagedSprite;
    component.gameOver = false;
    c.hurtFrames = 5;

    expect(
      c.getPlayerSprite(),
    ).toBe(damagedSprite);
  });

  it('deve retornar sprite da direção atual', () => {
    const c = component as any;

    const sprite = {
      image: new Image(),
      frames: 4,
      speedMs: 90,
    };

    c.playerSprites = {
      up: sprite,
      down: sprite,
      left: sprite,
      right: sprite,
    };

    component.gameOver = false;
    c.hurtFrames = 0;
    c.playerDirection = 'right';

    expect(
      c.getPlayerSprite(),
    ).toBe(sprite);
  });

  // ============================================================
  // UPDATE STEP
  // ============================================================

  it('deve atualizar o jogo normalmente', () => {
    const c = component as any;

    c.player = {
      x: 1,
      y: 1,
    };

    c.playerDirection = 'right';
    c.queuedDirection = 'right';

    c.updateStep();

    expect(c.player.x).toBe(2);
  });

  it('não deve atualizar movimento quando estiver em vitória', () => {
    const c = component as any;

    component.victory = true;

    const originalPlayer = {
      ...c.player,
    };

    c.updateStep();

    expect(c.player).toEqual(originalPlayer);
  });

  it('não deve atualizar movimento quando estiver em game over', () => {
    const c = component as any;

    component.gameOver = true;

    const originalPlayer = {
      ...c.player,
    };

    c.updateStep();

    expect(c.player).toEqual(originalPlayer);
  });

  it('deve reduzir damageFlash durante update', () => {
    const c = component as any;

    c.damageFlash = 1;

    c.updateStep();

    expect(c.damageFlash).toBeLessThan(1);
  });

  it('deve reduzir hurtFrames durante update', () => {
    const c = component as any;

    c.hurtFrames = 5;

    c.updateStep();

    expect(c.hurtFrames).toBe(4);
  });

  it('deve reduzir shakeFrames durante update', () => {
    const c = component as any;

    c.shakeFrames = 5;

    c.updateStep();

    expect(c.shakeFrames).toBe(4);
  });

  // ============================================================
  // UPDATE ENEMY STEP
  // ============================================================

  it('deve atualizar inimigos normalmente', () => {
    const c = component as any;

    const originalEnemies = c.enemies.map((enemy: any) => ({
      ...enemy,
    }));

    c.updateEnemyStep();

    expect(c.enemies.length).toBe(originalEnemies.length);
  });

  it('não deve mover inimigos durante vitória', () => {
    const c = component as any;

    component.victory = true;

    const originalEnemies = c.enemies.map((enemy: any) => ({
      ...enemy,
    }));

    c.updateEnemyStep();

    expect(c.enemies).toEqual(originalEnemies);
  });

  it('não deve mover inimigos durante game over', () => {
    const c = component as any;

    component.gameOver = true;

    const originalEnemies = c.enemies.map((enemy: any) => ({
      ...enemy,
    }));

    c.updateEnemyStep();

    expect(c.enemies).toEqual(originalEnemies);
  });

  // ============================================================
  // RENDER
  // ============================================================

  it('deve desenhar o coração sem erro', () => {
    expect(() => {
      (component as any).drawHeart(
        contextMock,
        100,
        100,
        20,
        '#ff43d0',
      );
    }).not.toThrow();

    expect(contextMock.scale).toHaveBeenCalled();
    expect(contextMock.fill).toHaveBeenCalled();
  });

  it('deve executar o render sem erro', () => {
    expect(() => {
      (component as any).render(0);
    }).not.toThrow();
  });

  it('deve executar render durante dano', () => {
    const c = component as any;

    c.damageFlash = 1;

    expect(() => {
      c.render(1);
    }).not.toThrow();

    expect(contextMock.fillRect).toHaveBeenCalled();
  });

  it('deve executar render durante vitória', () => {
    component.victory = true;

    expect(() => {
      (component as any).render(2);
    }).not.toThrow();

    expect(contextMock.fillText).toHaveBeenCalled();
  });

  it('deve executar render durante game over', () => {
    component.gameOver = true;

    expect(() => {
      (component as any).render(3);
    }).not.toThrow();

    expect(contextMock.fillText).toHaveBeenCalled();
  });

  it('deve executar render durante shake', () => {
    const c = component as any;

    c.shakeFrames = 5;

    expect(() => {
      c.render(4);
    }).not.toThrow();

    expect(contextMock.translate).toHaveBeenCalled();
  });

  // ============================================================
  // LIFECYCLE
  // ============================================================

  it('deve executar ngAfterViewInit sem erro', () => {
    expect(() => {
      component.ngAfterViewInit();
    }).not.toThrow();
  });

  it('deve executar ngOnDestroy sem erro', () => {
    expect(() => {
      component.ngOnDestroy();
    }).not.toThrow();
  });

  // ============================================================
  // RESTART PELO TECLADO
  // ============================================================

  it('deve reiniciar com Enter quando estiver em game over', () => {
    component.gameOver = true;

    const restartSpy = vi.spyOn(component, 'restart');

    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
    });

    component.onWindowKeydown(event);

    expect(restartSpy).toHaveBeenCalled();
  });

  it('deve reiniciar com espaço quando estiver em game over', () => {
    component.gameOver = true;

    const restartSpy = vi.spyOn(component, 'restart');

    const event = new KeyboardEvent('keydown', {
      key: ' ',
    });

    component.onWindowKeydown(event);

    expect(restartSpy).toHaveBeenCalled();
  });

  it('deve reiniciar com Enter quando estiver em vitória', () => {
    component.victory = true;

    const restartSpy = vi.spyOn(component, 'restart');

    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
    });

    component.onWindowKeydown(event);

    expect(restartSpy).toHaveBeenCalled();
  });

  // ============================================================
  // CASOS EXTRAS
  // ============================================================

  it('deve limitar vidas a zero', () => {
    const c = component as any;

    component.lives = 1;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    c.checkEnemyCollision();

    expect(component.lives).toBe(0);
  });

  it('não deve permitir vida negativa', () => {
    const c = component as any;

    component.lives = 0;

    c.player = {
      x: 16,
      y: 9,
    };

    c.enemies = [
      {
        x: 16,
        y: 9,
        dir: 'left',
        color: '#ff43d0',
      },
    ];

    c.checkEnemyCollision();

    expect(component.lives).toBe(0);
  });

  it('deve retornar false para elemento contenteditable falso', () => {
    const c = component as any;

    const div = document.createElement('div');

    Object.defineProperty(div, 'isContentEditable', {
      configurable: true,
      value: false,
    });

    expect(
      c.isTypingTarget(div),
    ).toBe(false);
  });

  it('deve retornar true para elemento contenteditable', () => {
    const c = component as any;

    const div = document.createElement('div');

    Object.defineProperty(div, 'isContentEditable', {
      configurable: true,
      value: true,
    });

    expect(
      c.isTypingTarget(div),
    ).toBe(true);
  });

  it('deve manter o estado quando não houver contexto Canvas', () => {
    const originalGetContext = canvas.getContext;

    vi.spyOn(canvas, 'getContext').mockReturnValue(null);

    expect(() => {
      (component as any).render(0);
    }).not.toThrow();

    canvas.getContext = originalGetContext;
  });
});