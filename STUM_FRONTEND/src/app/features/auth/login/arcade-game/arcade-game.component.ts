import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
} from '@angular/core';

type Direction = 'up' | 'down' | 'left' | 'right';

interface SpriteSheet {
  image: HTMLImageElement;
  frames: number;
  speedMs: number;
}

type SpriteMap = Record<Direction, SpriteSheet>;

interface GridPoint {
  x: number;
  y: number;
}

interface Enemy extends GridPoint {
  dir: Direction;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

@Component({
  selector: 'app-arcade-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './arcade-game.component.html',
  styleUrl: './arcade-game.component.css',
})
export class ArcadeGameComponent implements AfterViewInit, OnDestroy {
  @ViewChild('arenaCanvas', { static: true })
  private arenaCanvasRef!: ElementRef<HTMLCanvasElement>;

  readonly title = 'STUM // ARCADE NEXUS';

  private readonly assetRoot = '/pacman-js-assets';

  private readonly playerSpritePaths: Record<Direction, string> = {
    up: `${this.assetRoot}/characters/pacman/pacman_up.svg`,
    down: `${this.assetRoot}/characters/pacman/pacman_down.svg`,
    left: `${this.assetRoot}/characters/pacman/pacman_left.svg`,
    right: `${this.assetRoot}/characters/pacman/pacman_right.svg`,
  };

  private readonly damagedPlayerSpritePath =
    `${this.assetRoot}/characters/pacman/pacman_error.svg`;

  private readonly defeatedPlayerSpritePath =
    `${this.assetRoot}/characters/pacman/pacman_death.svg`;

  private readonly ghostSpritePaths: Array<Record<Direction, string>> = [
    {
      up: `${this.assetRoot}/characters/ghosts/blinky/blinky_up.svg`,
      down: `${this.assetRoot}/characters/ghosts/blinky/blinky_down.svg`,
      left: `${this.assetRoot}/characters/ghosts/blinky/blinky_left.svg`,
      right: `${this.assetRoot}/characters/ghosts/blinky/blinky_right.svg`,
    },
    {
      up: `${this.assetRoot}/characters/ghosts/pinky/pinky_up.svg`,
      down: `${this.assetRoot}/characters/ghosts/pinky/pinky_down.svg`,
      left: `${this.assetRoot}/characters/ghosts/pinky/pinky_left.svg`,
      right: `${this.assetRoot}/characters/ghosts/pinky/pinky_right.svg`,
    },
  ];

  private readonly mazeSpritePath =
    `${this.assetRoot}/maze/maze_blue.svg`;

  private playerSprites: SpriteMap | null = null;
  private damagedPlayerSprite: SpriteSheet | null = null;
  private defeatedPlayerSprite: SpriteSheet | null = null;
  private ghostSprites: SpriteMap[] = [];
  private mazeSprite: HTMLImageElement | null = null;

  energy = 116900;
  score = 0;
  lives = 3;

  victory = false;
  gameOver = false;

  readonly cols = 18;
  readonly rows = 11;

  private readonly initialEnergy = 116900;

  private readonly playerStart: GridPoint = {
    x: 1,
    y: 1,
  };

  private readonly enemyStarts: Array<{
    x: number;
    y: number;
    dir: Direction;
    color: string;
  }> = [
    {
      x: 16,
      y: 9,
      dir: 'left',
      color: '#ff43d0',
    },
    {
      x: 16,
      y: 1,
      dir: 'down',
      color: '#28e7ff',
    },
  ];

  private readonly wallSet = new Set<string>();
  private readonly dotSet = new Set<string>();

  private enemies: Enemy[] = [];

  private player: GridPoint = {
    ...this.playerStart,
  };

  private playerDirection: Direction = 'right';
  private queuedDirection: Direction = 'right';

  private heart: GridPoint | null = null;

  private particles: Particle[] = [];

  private rafId: number | null = null;

  private lastFrameMs = 0;

  private playerStepAccumulator = 0;
  private enemyStepAccumulator = 0;

  private readonly playerStepMs = 180;
  private readonly enemyStepMs = 280;

  private readonly directionDelta: Record<
    Direction,
    GridPoint
  > = {
    up: {
      x: 0,
      y: -1,
    },
    down: {
      x: 0,
      y: 1,
    },
    left: {
      x: -1,
      y: 0,
    },
    right: {
      x: 1,
      y: 0,
    },
  };

  private hurtFrames = 0;
  private playerAnimationMs = 0;

  private shakeFrames = 0;
  private damageFlash = 0;

  get formattedEnergy(): string {
    return new Intl.NumberFormat('pt-BR').format(
      this.energy,
    );
  }

  get formattedScore(): string {
    return String(this.score).padStart(4, '0');
  }

  get livesSymbols(): string {
    return Array.from(
      { length: this.lives },
      () => '♥',
    ).join(' ');
  }

  ngAfterViewInit(): void {
    this.prepareAssets();
    this.resetGameState();
    this.startLoop();
  }

  ngOnDestroy(): void {
    if (
      this.rafId !== null &&
      typeof window !== 'undefined'
    ) {
      window.cancelAnimationFrame(this.rafId);
    }
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if (this.isTypingTarget(event.target)) {
      return;
    }

    const key = event.key.toLowerCase();

    const map: Record<string, Direction> = {
      w: 'up',
      arrowup: 'up',
      s: 'down',
      arrowdown: 'down',
      a: 'left',
      arrowleft: 'left',
      d: 'right',
      arrowright: 'right',
    };

    if (map[key]) {
      event.preventDefault();

      this.queuedDirection = map[key];

      return;
    }

    if (
      (this.victory || this.gameOver) &&
      (key === 'enter' || key === ' ')
    ) {
      event.preventDefault();

      this.restart();
    }
  }

  setTouchDirection(direction: Direction): void {
    this.queuedDirection = direction;
  }

  restart(): void {
    this.resetGameState();
  }

  private prepareAssets(): void {
    this.playerSprites = this.createSpriteMap(
      this.playerSpritePaths,
      4,
      90,
    );

    this.damagedPlayerSprite =
      this.createSpriteSheet(
        this.damagedPlayerSpritePath,
        1,
        9999,
      );

    this.defeatedPlayerSprite =
      this.createSpriteSheet(
        this.defeatedPlayerSpritePath,
        1,
        9999,
      );

    this.ghostSprites =
      this.ghostSpritePaths.map((sprites) =>
        this.createSpriteMap(
          sprites,
          2,
          240,
        ),
      );

    this.mazeSprite =
      this.createImage(this.mazeSpritePath);
  }

  private createImage(
    src: string,
  ): HTMLImageElement {
    const image = new Image();

    image.decoding = 'async';
    image.loading = 'eager';
    image.src = src;

    return image;
  }

  private createSpriteMap(
    paths: Record<Direction, string>,
    frames = 4,
    speedMs = 120,
  ): SpriteMap {
    return {
      up: this.createSpriteSheet(
        paths.up,
        frames,
        speedMs,
      ),
      down: this.createSpriteSheet(
        paths.down,
        frames,
        speedMs,
      ),
      left: this.createSpriteSheet(
        paths.left,
        frames,
        speedMs,
      ),
      right: this.createSpriteSheet(
        paths.right,
        frames,
        speedMs,
      ),
    };
  }

  private createSpriteSheet(
    src: string,
    frames: number,
    speedMs: number,
  ): SpriteSheet {
    return {
      image: this.createImage(src),
      frames,
      speedMs,
    };
  }

  private startLoop(): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.lastFrameMs = performance.now();

    const loop = (now: number): void => {
      const deltaMs = Math.min(
        40,
        now - this.lastFrameMs,
      );

      this.lastFrameMs = now;

      this.playerStepAccumulator += deltaMs;
      this.enemyStepAccumulator += deltaMs;

      while (
        this.playerStepAccumulator >=
        this.playerStepMs
      ) {
        this.updateStep();

        this.playerStepAccumulator -=
          this.playerStepMs;
      }

      while (
        this.enemyStepAccumulator >=
        this.enemyStepMs
      ) {
        this.updateEnemyStep();

        this.enemyStepAccumulator -=
          this.enemyStepMs;
      }

      this.updateParticles(
        deltaMs / 1000,
      );

      this.playerAnimationMs += deltaMs;

      this.render(now / 1000);

      this.rafId =
        window.requestAnimationFrame(loop);
    };

    this.rafId =
      window.requestAnimationFrame(loop);
  }

  private resetGameState(): void {
    this.energy = this.initialEnergy;
    this.score = 0;
    this.lives = 3;

    this.victory = false;
    this.gameOver = false;

    this.shakeFrames = 0;
    this.damageFlash = 0;
    this.hurtFrames = 0;
    this.playerAnimationMs = 0;

    this.particles = [];

    this.player = {
      ...this.playerStart,
    };

    this.playerDirection = 'right';
    this.queuedDirection = 'right';

    this.enemies = this.enemyStarts.map(
      (enemy) => ({
        ...enemy,
      }),
    );

    this.buildArena();
  }

  private buildArena(): void {
    this.wallSet.clear();
    this.dotSet.clear();

    for (
      let y = 0;
      y < this.rows;
      y += 1
    ) {
      for (
        let x = 0;
        x < this.cols;
        x += 1
      ) {
        const isBorder =
          x === 0 ||
          y === 0 ||
          x === this.cols - 1 ||
          y === this.rows - 1;

        if (isBorder) {
          this.wallSet.add(
            this.key(x, y),
          );
        }
      }
    }

    const innerWalls: GridPoint[] = [
      { x: 4, y: 2 },
      { x: 5, y: 2 },
      { x: 6, y: 2 },

      { x: 4, y: 3 },

      { x: 12, y: 2 },
      { x: 13, y: 2 },
      { x: 14, y: 2 },

      { x: 14, y: 3 },

      { x: 8, y: 3 },
      { x: 9, y: 3 },

      { x: 8, y: 7 },
      { x: 9, y: 7 },

      { x: 3, y: 6 },
      { x: 4, y: 6 },
      { x: 5, y: 6 },

      { x: 12, y: 6 },
      { x: 13, y: 6 },
      { x: 14, y: 6 },

      { x: 6, y: 8 },
      { x: 11, y: 8 },
    ];

    innerWalls.forEach((wall) => {
      this.wallSet.add(
        this.key(wall.x, wall.y),
      );
    });

    for (
      let y = 1;
      y < this.rows - 1;
      y += 1
    ) {
      for (
        let x = 1;
        x < this.cols - 1;
        x += 1
      ) {
        const cellKey = this.key(x, y);

        if (this.wallSet.has(cellKey)) {
          continue;
        }

        const isPlayerStart =
          x === this.playerStart.x &&
          y === this.playerStart.y;

        const isEnemyStart =
          this.enemyStarts.some(
            (enemy) =>
              enemy.x === x &&
              enemy.y === y,
          );

        if (
          isPlayerStart ||
          isEnemyStart
        ) {
          continue;
        }

        this.dotSet.add(cellKey);
      }
    }

    const heartSpot: GridPoint = {
      x: 9,
      y: 5,
    };

    this.heart = this.wallSet.has(
      this.key(
        heartSpot.x,
        heartSpot.y,
      ),
    )
      ? null
      : heartSpot;

    if (this.heart) {
      this.dotSet.delete(
        this.key(
          this.heart.x,
          this.heart.y,
        ),
      );
    }
  }

  private updateStep(): void {
    if (
      this.victory ||
      this.gameOver
    ) {
      if (this.damageFlash > 0) {
        this.damageFlash = Math.max(
          0,
          this.damageFlash - 0.08,
        );
      }

      if (this.hurtFrames > 0) {
        this.hurtFrames -= 1;
      }

      if (this.shakeFrames > 0) {
        this.shakeFrames -= 1;
      }

      return;
    }

    this.movePlayer();
    this.collectAtPlayer();
    this.checkEnemyCollision();

    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(
        0,
        this.damageFlash - 0.12,
      );
    }

    if (this.hurtFrames > 0) {
      this.hurtFrames -= 1;
    }

    if (this.shakeFrames > 0) {
      this.shakeFrames -= 1;
    }

    if (
      this.dotSet.size === 0 &&
      this.heart === null
    ) {
      this.victory = true;

      this.spawnParticles(
        this.player.x,
        this.player.y,
        '#28e7ff',
        24,
        0.9,
      );
    }
  }

  private updateEnemyStep(): void {
    if (
      this.victory ||
      this.gameOver
    ) {
      return;
    }

    this.moveEnemies();
    this.checkEnemyCollision();
  }

  private movePlayer(): void {
    if (
      this.canMove(
        this.player,
        this.queuedDirection,
      )
    ) {
      this.playerDirection =
        this.queuedDirection;
    }

    if (
      !this.canMove(
        this.player,
        this.playerDirection,
      )
    ) {
      return;
    }

    const delta =
      this.directionDelta[
        this.playerDirection
      ];

    this.player = {
      x: this.player.x + delta.x,
      y: this.player.y + delta.y,
    };
  }

  private moveEnemies(): void {
    this.enemies = this.enemies.map(
      (enemy) => {
        const options =
          this.getWalkableDirections(
            enemy,
          );

        let direction = enemy.dir;

        if (
          !options.includes(direction) ||
          options.length > 2 ||
          Math.random() < 0.3
        ) {
          const reverse =
            this.reverseDirection(
              direction,
            );

          const candidates =
            options.filter(
              (option) =>
                option !== reverse,
            );

          const pool =
            candidates.length > 0
              ? candidates
              : options;

          direction =
            pool[
              Math.floor(
                Math.random() *
                  pool.length,
              )
            ] ?? direction;
        }

        if (
          !this.canMove(
            enemy,
            direction,
          )
        ) {
          return enemy;
        }

        const delta =
          this.directionDelta[
            direction
          ];

        return {
          ...enemy,
          dir: direction,
          x: enemy.x + delta.x,
          y: enemy.y + delta.y,
        };
      },
    );
  }

  private collectAtPlayer(): void {
    if (
      this.collectDotNearPlayer(0.42)
    ) {
      this.score += 10;
      this.energy += 10;
    }

    if (
      this.heart &&
      this.player.x ===
        this.heart.x &&
      this.player.y ===
        this.heart.y
    ) {
      this.heart = null;

      this.score += 100;
      this.energy += 100;
    }
  }

  private collectDotNearPlayer(
    maxDistance: number,
  ): boolean {
    const playerCenterX =
      this.player.x + 0.5;

    const playerCenterY =
      this.player.y + 0.5;

    const nearbyTiles: Array<
      [number, number]
    > = [
      [
        Math.floor(this.player.x),
        Math.floor(this.player.y),
      ],
      [
        Math.floor(this.player.x) - 1,
        Math.floor(this.player.y),
      ],
      [
        Math.floor(this.player.x) + 1,
        Math.floor(this.player.y),
      ],
      [
        Math.floor(this.player.x),
        Math.floor(this.player.y) - 1,
      ],
      [
        Math.floor(this.player.x),
        Math.floor(this.player.y) + 1,
      ],
    ];

    for (
      const [x, y] of nearbyTiles
    ) {
      const cellKey =
        this.key(x, y);

      if (
        !this.dotSet.has(cellKey)
      ) {
        continue;
      }

      const dotCenterX =
        x + 0.5;

      const dotCenterY =
        y + 0.5;

      const distance = Math.hypot(
        playerCenterX -
          dotCenterX,
        playerCenterY -
          dotCenterY,
      );

      if (
        distance <= maxDistance
      ) {
        this.dotSet.delete(
          cellKey,
        );

        return true;
      }
    }

    return false;
  }

  private checkEnemyCollision(): void {
    const touched =
      this.enemies.some(
        (enemy) =>
          enemy.x === this.player.x &&
          enemy.y === this.player.y,
      );

    if (!touched) {
      return;
    }

    this.lives = Math.max(
      0,
      this.lives - 1,
    );

    this.damageFlash = 1;
    this.shakeFrames = 7;
    this.hurtFrames = 7;

    this.spawnParticles(
      this.player.x,
      this.player.y,
      '#ff43d0',
      16,
      1.1,
    );

    if (this.lives === 0) {
      this.gameOver = true;

      return;
    }

    this.player = {
      ...this.playerStart,
    };

    this.playerDirection = 'right';
    this.queuedDirection = 'right';

    this.enemies =
      this.enemyStarts.map(
        (enemy) => ({
          ...enemy,
        }),
      );
  }

  private updateParticles(
    deltaSeconds: number,
  ): void {
    this.particles = this.particles
      .map((particle) => ({
        ...particle,

        x:
          particle.x +
          particle.vx *
            deltaSeconds,

        y:
          particle.y +
          particle.vy *
            deltaSeconds,

        life:
          particle.life -
          1.5 *
            deltaSeconds,
      }))
      .filter(
        (particle) =>
          particle.life > 0,
      );
  }

  private spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    speedMultiplier: number,
  ): void {
    for (
      let i = 0;
      i < count;
      i += 1
    ) {
      const angle =
        Math.random() *
        Math.PI *
        2;

      const speed =
        (22 +
          Math.random() *
            48) *
        speedMultiplier;

      this.particles.push({
        x: x + 0.5,
        y: y + 0.5,

        vx:
          Math.cos(angle) *
          speed,

        vy:
          Math.sin(angle) *
          speed,

        life:
          0.55 +
          Math.random() *
            0.4,

        size:
          1.4 +
          Math.random() *
            2.1,

        color,
      });
    }
  }

  private render(
    timeSeconds: number,
  ): void {
    const canvas =
      this.arenaCanvasRef
        .nativeElement;

    const context =
      canvas.getContext('2d');

    if (!context) {
      return;
    }

    const width =
      canvas.clientWidth;

    const height =
      canvas.clientHeight;

    if (
      canvas.width !== width ||
      canvas.height !== height
    ) {
      canvas.width = width;
      canvas.height = height;
    }

    const cellW =
      width / this.cols;

    const cellH =
      height / this.rows;

    context.save();

    if (this.shakeFrames > 0) {
      const dx =
        (Math.random() - 0.5) *
        6;

      const dy =
        (Math.random() - 0.5) *
        6;

      context.translate(
        dx,
        dy,
      );
    }

    const bgGradient =
      context.createLinearGradient(
        0,
        0,
        0,
        height,
      );

    bgGradient.addColorStop(
      0,
      'rgba(8, 7, 20, 0.96)',
    );

    bgGradient.addColorStop(
      1,
      'rgba(5, 4, 13, 0.98)',
    );

    context.fillStyle =
      bgGradient;

    context.fillRect(
      0,
      0,
      width,
      height,
    );

    if (
      this.mazeSprite?.complete &&
      this.mazeSprite.naturalWidth >
        0
    ) {
      context.save();

      context.globalAlpha =
        0.16;

      context.drawImage(
        this.mazeSprite,
        0,
        0,
        width,
        height,
      );

      context.restore();
    }

    context.strokeStyle =
      'rgba(40, 231, 255, 0.08)';

    context.lineWidth = 1;

    for (
      let x = 0;
      x <= this.cols;
      x += 1
    ) {
      context.beginPath();

      context.moveTo(
        x * cellW,
        0,
      );

      context.lineTo(
        x * cellW,
        height,
      );

      context.stroke();
    }

    for (
      let y = 0;
      y <= this.rows;
      y += 1
    ) {
      context.beginPath();

      context.moveTo(
        0,
        y * cellH,
      );

      context.lineTo(
        width,
        y * cellH,
      );

      context.stroke();
    }

    this.wallSet.forEach(
      (cellKey) => {
        const [
          xText,
          yText,
        ] = cellKey.split(':');

        const x = Number(xText);
        const y = Number(yText);

        const px =
          x * cellW;

        const py =
          y * cellH;

        context.fillStyle =
          'rgba(100, 44, 255, 0.2)';

        context.strokeStyle =
          'rgba(113, 73, 255, 0.55)';

        context.lineWidth = 1;

        this.roundRect(
          context,
          px + 1,
          py + 1,
          cellW - 2,
          cellH - 2,
          4,
        );

        context.fill();
        context.stroke();
      },
    );

    const dotPulse =
      0.8 +
      Math.sin(
        timeSeconds * 6,
      ) *
        0.2;

    this.dotSet.forEach(
      (cellKey) => {
        const [
          xText,
          yText,
        ] = cellKey.split(':');

        const x = Number(xText);
        const y = Number(yText);

        const cx =
          (x + 0.5) *
          cellW;

        const cy =
          (y + 0.5) *
          cellH;

        context.beginPath();

        context.arc(
          cx,
          cy,
          Math.max(
            2.4,
            Math.min(
              cellW,
              cellH,
            ) *
              0.14 *
              dotPulse,
          ),
          0,
          Math.PI * 2,
        );

        context.fillStyle =
          '#ffe51c';

        context.shadowColor =
          'rgba(255, 229, 28, 0.8)';

        context.shadowBlur = 10;

        context.fill();

        context.shadowBlur = 0;
      },
    );

    if (this.heart) {
      const cx =
        (this.heart.x + 0.5) *
        cellW;

      const cy =
        (this.heart.y + 0.5) *
        cellH;

      const scale =
        0.92 +
        Math.sin(
          timeSeconds * 4.8,
        ) *
          0.08;

      this.drawHeart(
        context,
        cx,
        cy,
        Math.min(
          cellW,
          cellH,
        ) *
          0.22 *
          scale,
        '#ff43d0',
      );
    }

    this.enemies.forEach(
      (enemy, index) => {
        const cx =
          (enemy.x + 0.5) *
          cellW;

        const cy =
          (enemy.y + 0.5) *
          cellH;

        const sprite =
          this.ghostSprites[
            index
          ]?.[enemy.dir] ??
          null;

        this.drawSpriteSheet(
          context,
          sprite,
          cx,
          cy,
          Math.min(
            cellW,
            cellH,
          ) *
            1.02,
          '#ff43d0',
          enemy.color,
          this.getSpriteFrameIndex(
            sprite,
          ),
        );
      },
    );

    const playerX =
      (this.player.x + 0.5) *
      cellW;

    const playerY =
      (this.player.y + 0.5) *
      cellH;

    const playerR =
      Math.min(
        cellW,
        cellH,
      ) *
      0.28;

    const pulse =
      0.92 +
      Math.sin(
        timeSeconds * 8,
      ) *
        0.08;

    const playerSprite =
      this.getPlayerSprite();

    if (
      playerSprite?.image
        .complete &&
      playerSprite.image
        .naturalWidth > 0
    ) {
      this.drawSpriteSheet(
        context,
        playerSprite,
        playerX,
        playerY,
        playerR *
          3.35 *
          pulse,
        '#28e7ff',
        '#28e7ff',
        this.getSpriteFrameIndex(
          playerSprite,
        ),
      );
    } else {
      context.beginPath();

      context.arc(
        playerX,
        playerY,
        playerR * pulse,
        0,
        Math.PI * 2,
      );

      context.fillStyle =
        '#28e7ff';

      context.shadowColor =
        '#28e7ff';

      context.shadowBlur = 16;

      context.fill();

      context.shadowBlur = 0;
    }

    this.particles.forEach(
      (particle) => {
        const px =
          (particle.x /
            this.cols) *
          width;

        const py =
          (particle.y /
            this.rows) *
          height;

        context.globalAlpha =
          Math.max(
            0,
            particle.life,
          );

        context.fillStyle =
          particle.color;

        context.beginPath();

        context.arc(
          px,
          py,
          particle.size,
          0,
          Math.PI * 2,
        );

        context.fill();

        context.globalAlpha = 1;
      },
    );

    if (this.damageFlash > 0) {
      context.fillStyle =
        `rgba(255, 67, 208, ${
          0.14 *
          this.damageFlash
        })`;

      context.fillRect(
        0,
        0,
        width,
        height,
      );
    }

    if (
      this.victory ||
      this.gameOver
    ) {
      context.fillStyle =
        'rgba(5, 5, 18, 0.72)';

      context.fillRect(
        0,
        0,
        width,
        height,
      );

      context.textAlign =
        'center';

      context.fillStyle =
        '#f6f2ff';

      context.font =
        "700 20px 'Courier New', monospace";

      context.fillText(
        this.victory
          ? 'ACCESS GRANTED'
          : 'SYSTEM BREACH',
        width / 2,
        height / 2 - 10,
      );

      context.font =
        "600 12px 'Courier New', monospace";

      context.fillStyle =
        this.victory
          ? '#28e7ff'
          : '#ff9adf';

      context.fillText(
        this.victory
          ? 'ENERGY CORE SYNCHRONIZED'
          : 'PRESS RESTART TO RETRY',
        width / 2,
        height / 2 + 16,
      );
    }

    context.restore();
  }

  private drawHeart(
    context: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    color: string,
  ): void {
    context.save();

    context.translate(
      cx,
      cy,
    );

    context.scale(
      size,
      size,
    );

    context.beginPath();

    context.moveTo(
      0,
      0.65,
    );

    context.bezierCurveTo(
      -1.2,
      -0.2,
      -0.8,
      -1.2,
      0,
      -0.5,
    );

    context.bezierCurveTo(
      0.8,
      -1.2,
      1.2,
      -0.2,
      0,
      0.65,
    );

    context.closePath();

    context.fillStyle = color;

    context.shadowColor =
      color;

    context.shadowBlur = 12;

    context.fill();

    context.restore();
  }

  private getPlayerSprite(): SpriteSheet | null {
    if (this.gameOver) {
      return this.defeatedPlayerSprite;
    }

    if (this.hurtFrames > 0) {
      return this.damagedPlayerSprite;
    }

    return (
      this.playerSprites?.[
        this.playerDirection
      ] ?? null
    );
  }

  private getSpriteFrameIndex(
    sprite: SpriteSheet | null,
  ): number {
    if (!sprite) {
      return 0;
    }

    if (
      sprite.frames <= 1 ||
      sprite.speedMs <= 0
    ) {
      return 0;
    }

    return (
      Math.floor(
        this.playerAnimationMs /
          sprite.speedMs,
      ) %
      sprite.frames
    );
  }

  private drawSpriteSheet(
    context: CanvasRenderingContext2D,
    sprite: SpriteSheet | null,
    centerX: number,
    centerY: number,
    size: number,
    glowColor: string,
    fallbackColor: string,
    frameIndex: number,
  ): void {
    const halfSize =
      size / 2;

    if (
      sprite?.image.complete &&
      sprite.image.naturalWidth > 0
    ) {
      const frameWidth =
        sprite.image.naturalWidth /
        sprite.frames;

      const frameHeight =
        sprite.image.naturalHeight;

      const ratio =
        frameWidth > 0 &&
        frameHeight > 0
          ? Math.min(
              size / frameWidth,
              size / frameHeight,
            )
          : 1;

      const drawWidth =
        frameWidth * ratio;

      const drawHeight =
        frameHeight * ratio;

      const sourceX =
        frameWidth *
        frameIndex;

      context.save();

      context.imageSmoothingEnabled =
        false;

      context.shadowColor =
        glowColor;

      context.shadowBlur =
        sprite.frames > 1
          ? 4
          : 6;

      context.drawImage(
        sprite.image,
        sourceX,
        0,
        frameWidth,
        frameHeight,
        centerX -
          drawWidth / 2,
        centerY -
          drawHeight / 2,
        drawWidth,
        drawHeight,
      );

      context.restore();

      return;
    }

    context.save();

    context.beginPath();

    context.arc(
      centerX,
      centerY,
      halfSize * 0.78,
      0,
      Math.PI * 2,
    );

    context.fillStyle =
      fallbackColor;

    context.shadowColor =
      glowColor;

    context.shadowBlur = 14;

    context.fill();

    context.restore();
  }

  private getWalkableDirections(
    position: GridPoint,
  ): Direction[] {
    return (
      Object.keys(
        this.directionDelta,
      ) as Direction[]
    ).filter(
      (direction) =>
        this.canMove(
          position,
          direction,
        ),
    );
  }

  private canMove(
    position: GridPoint,
    direction: Direction,
  ): boolean {
    const delta =
      this.directionDelta[
        direction
      ];

    const targetX =
      position.x + delta.x;

    const targetY =
      position.y + delta.y;

    return !this.wallSet.has(
      this.key(
        targetX,
        targetY,
      ),
    );
  }

  private reverseDirection(
    direction: Direction,
  ): Direction {
    const reverseMap: Record<
      Direction,
      Direction
    > = {
      up: 'down',
      down: 'up',
      left: 'right',
      right: 'left',
    };

    return reverseMap[
      direction
    ];
  }

  private key(
    x: number,
    y: number,
  ): string {
    return `${x}:${y}`;
  }

  private isTypingTarget(
    target: EventTarget | null,
  ): boolean {
    if (
      !(target instanceof HTMLElement)
    ) {
      return false;
    }

    const tag =
      target.tagName.toLowerCase();

    if (
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select'
    ) {
      return true;
    }

    return !!target.isContentEditable;
  }

  private roundRect(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ): void {
    const r = Math.min(
      radius,
      width / 2,
      height / 2,
    );

    context.beginPath();

    context.moveTo(
      x + r,
      y,
    );

    context.lineTo(
      x + width - r,
      y,
    );

    context.quadraticCurveTo(
      x + width,
      y,
      x + width,
      y + r,
    );

    context.lineTo(
      x + width,
      y + height - r,
    );

    context.quadraticCurveTo(
      x + width,
      y + height,
      x + width - r,
      y + height,
    );

    context.lineTo(
      x + r,
      y + height,
    );

    context.quadraticCurveTo(
      x,
      y + height,
      x,
      y + height - r,
    );

    context.lineTo(
      x,
      y + r,
    );

    context.quadraticCurveTo(
      x,
      y,
      x + r,
      y,
    );

    context.closePath();
  }
}