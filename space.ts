import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

@Component({
  selector: 'app-space',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './space.html',
  styleUrls: ['./space.scss']
})
export class SpaceComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private loop: any;

  player = { x: 275, y: 450, width: 50, height: 30, speed: 6 };
  bullets: { x: number; y: number; width: number; height: number }[] = [];
  enemies: { x: number; y: number; width: number; height: number; speed: number }[] = [];
  
  score = 0;
  lives = 3;
  bestScore = 0;
  gameStarted = false;
  gameOver = false;
  isNewBest = false;

  private keys: any = {};
  private frameCount = 0;

  constructor(private scoreService: ScoreService) {}

  ngAfterViewInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.bestScore = Number(localStorage.getItem('spaceBest') || 0);
    this.drawIdle();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.loop);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) {
    this.keys[e.key] = true;
    if (e.key === ' ' && this.gameStarted && !this.gameOver) {
      e.preventDefault();
      this.shoot();
    }
    if (!this.gameStarted && !this.gameOver) {
      this.startGame();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent) {
    this.keys[e.key] = false;
  }

  startGame() {
    this.player.x = 275;
    this.bullets = [];
    this.enemies = [];
    this.score = 0;
    this.lives = 3;
    this.gameStarted = true;
    this.gameOver = false;
    this.isNewBest = false;
    this.frameCount = 0;
    this.tick();
  }

  restartGame() {
    this.startGame();
  }

  shoot() {
    this.bullets.push({
      x: this.player.x + this.player.width / 2 - 3,
      y: this.player.y,
      width: 6,
      height: 15
    });
  }

  private tick() {
    if (this.gameOver) return;

    this.frameCount++;

    // Player movement
    if ((this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) && this.player.x > 0) {
      this.player.x -= this.player.speed;
    }
    if ((this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) && this.player.x < 600 - this.player.width) {
      this.player.x += this.player.speed;
    }

    // Spawn enemies
    if (this.frameCount % 60 === 0) {
      this.enemies.push({
        x: Math.random() * (600 - 40),
        y: -40,
        width: 40,
        height: 40,
        speed: 2 + Math.random()
      });
    }

    // Move bullets
    this.bullets.forEach(b => b.y -= 8);
    this.bullets = this.bullets.filter(b => b.y > -b.height);

    // Move enemies
    this.enemies.forEach(e => e.y += e.speed);

    // Check bullet-enemy collisions
    this.bullets.forEach((b, bi) => {
      this.enemies.forEach((e, ei) => {
        if (
          b.x < e.x + e.width &&
          b.x + b.width > e.x &&
          b.y < e.y + e.height &&
          b.y + b.height > e.y
        ) {
          this.bullets.splice(bi, 1);
          this.enemies.splice(ei, 1);
          this.score += 10;
        }
      });
    });

    // Check player-enemy collisions
    this.enemies.forEach((e, ei) => {
      if (
        this.player.x < e.x + e.width &&
        this.player.x + this.player.width > e.x &&
        this.player.y < e.y + e.height &&
        this.player.y + this.player.height > e.y
      ) {
        this.enemies.splice(ei, 1);
        this.lives--;
        if (this.lives === 0) {
          this.endGame();
          return;
        }
      }
    });

    // Remove enemies that passed
    this.enemies = this.enemies.filter(e => e.y < 500);

    this.draw();
    this.loop = requestAnimationFrame(() => this.tick());
  }

  private endGame() {
    this.gameOver = true;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      localStorage.setItem('spaceBest', String(this.bestScore));
    }
    this.scoreService.setScore(this.score);
    this.drawGameOver();
  }

  private draw() {
    const c = this.ctx;

    // Background
    const grad = c.createLinearGradient(0, 0, 0, 500);
    grad.addColorStop(0, '#000814');
    grad.addColorStop(1, '#001d3d');
    c.fillStyle = grad;
    c.fillRect(0, 0, 600, 500);

    // Stars
    c.fillStyle = '#fff';
    for (let i = 0; i < 50; i++) {
      c.fillRect((i * 37) % 600, (i * 53) % 500, 2, 2);
    }

    // Player
    c.fillStyle = '#00f5ff';
    c.shadowColor = '#00f5ff';
    c.shadowBlur = 15;
    c.beginPath();
    c.moveTo(this.player.x + this.player.width / 2, this.player.y);
    c.lineTo(this.player.x, this.player.y + this.player.height);
    c.lineTo(this.player.x + this.player.width, this.player.y + this.player.height);
    c.closePath();
    c.fill();

    // Bullets
    c.fillStyle = '#fbbf24';
    c.shadowColor = '#fbbf24';
    c.shadowBlur = 10;
    this.bullets.forEach(b => {
      c.fillRect(b.x, b.y, b.width, b.height);
    });

    // Enemies
    c.fillStyle = '#ef4444';
    c.shadowColor = '#ef4444';
    c.shadowBlur = 15;
    this.enemies.forEach(e => {
      c.fillRect(e.x, e.y, e.width, e.height);
    });

    c.shadowBlur = 0;

    // Score
    c.fillStyle = '#fff';
    c.font = 'bold 24px Orbitron, monospace';
    c.fillText(`Score: ${this.score}`, 20, 30);
    c.fillText(`Lives: ${this.lives}`, 480, 30);
  }

  private drawIdle() {
    const c = this.ctx;
    const grad = c.createLinearGradient(0, 0, 0, 500);
    grad.addColorStop(0, '#000814');
    grad.addColorStop(1, '#001d3d');
    c.fillStyle = grad;
    c.fillRect(0, 0, 600, 500);
  }

  private drawGameOver() {
    this.draw();
    const c = this.ctx;
    c.fillStyle = 'rgba(0, 8, 20, 0.8)';
    c.fillRect(0, 0, 600, 500);
  }
}
