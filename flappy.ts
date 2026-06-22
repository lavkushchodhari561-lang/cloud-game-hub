import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

@Component({
  selector: 'app-flappy',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './flappy.html',
  styleUrls: ['./flappy.scss']
})
export class FlappyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private loop: any;

  bird = { y: 200, vy: 0, size: 24 };
  pipes: { x: number; gap: number; y: number }[] = [];
  score = 0;
  bestScore = 0;
  gameStarted = false;
  gameOver = false;
  isNewBest = false;

  private gravity = 0.5;
  private jumpPower = -8;
  private pipeSpeed = 3;
  private pipeWidth = 60;
  private pipeGap = 150;
  private frameCount = 0;

  constructor(private scoreService: ScoreService) {}

  ngAfterViewInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.bestScore = Number(localStorage.getItem('flappyBest') || 0);
    this.drawIdle();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.loop);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) {
    if (this.gameOver) {
      this.restartGame();
      return;
    }
    if (!this.gameStarted) {
      this.startGame();
    } else {
      this.bird.vy = this.jumpPower;
    }
  }

  @HostListener('click')
  onClick() {
    if (this.gameOver) {
      this.restartGame();
      return;
    }
    if (!this.gameStarted) {
      this.startGame();
    } else {
      this.bird.vy = this.jumpPower;
    }
  }

  startGame() {
    this.bird = { y: 200, vy: 0, size: 24 };
    this.pipes = [];
    this.score = 0;
    this.gameStarted = true;
    this.gameOver = false;
    this.isNewBest = false;
    this.frameCount = 0;
    this.tick();
  }

  restartGame() {
    this.startGame();
  }

  private tick() {
    if (this.gameOver) return;

    this.frameCount++;
    this.bird.vy += this.gravity;
    this.bird.y += this.bird.vy;

    // Spawn pipes
    if (this.frameCount % 90 === 0) {
      const gapY = Math.random() * 200 + 100;
      this.pipes.push({ x: 500, gap: this.pipeGap, y: gapY });
    }

    // Move pipes
    this.pipes.forEach(p => {
      p.x -= this.pipeSpeed;
      // Score when bird passes pipe
      if (p.x + this.pipeWidth === 100) {
        this.score++;
      }
    });

    // Remove off-screen pipes
    this.pipes = this.pipes.filter(p => p.x > -this.pipeWidth);

    // Collision detection
    if (this.bird.y < 0 || this.bird.y + this.bird.size > 400) {
      this.endGame();
      return;
    }

    for (const p of this.pipes) {
      if (100 + this.bird.size > p.x && 100 < p.x + this.pipeWidth) {
        if (this.bird.y < p.y - this.pipeGap / 2 || this.bird.y + this.bird.size > p.y + this.pipeGap / 2) {
          this.endGame();
          return;
        }
      }
    }

    this.draw();
    this.loop = requestAnimationFrame(() => this.tick());
  }

  private endGame() {
    this.gameOver = true;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      localStorage.setItem('flappyBest', String(this.bestScore));
    }
    this.scoreService.setScore(this.score);
    this.drawGameOver();
  }

  private draw() {
    const c = this.ctx;

    // Background gradient
    const grad = c.createLinearGradient(0, 0, 0, 400);
    grad.addColorStop(0, '#020817');
    grad.addColorStop(1, '#0c1838');
    c.fillStyle = grad;
    c.fillRect(0, 0, 500, 400);

    // Pipes
    c.fillStyle = '#10b981';
    c.strokeStyle = '#059669';
    c.lineWidth = 3;
    this.pipes.forEach(p => {
      // Top pipe
      c.fillRect(p.x, 0, this.pipeWidth, p.y - this.pipeGap / 2);
      c.strokeRect(p.x, 0, this.pipeWidth, p.y - this.pipeGap / 2);
      // Bottom pipe
      c.fillRect(p.x, p.y + this.pipeGap / 2, this.pipeWidth, 400);
      c.strokeRect(p.x, p.y + this.pipeGap / 2, this.pipeWidth, 400);
    });

    // Bird
    c.shadowColor = '#fbbf24';
    c.shadowBlur = 15;
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.arc(100 + this.bird.size / 2, this.bird.y + this.bird.size / 2, this.bird.size / 2, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    // Score
    c.fillStyle = '#fff';
    c.font = 'bold 28px Orbitron, monospace';
    c.fillText(String(this.score), 20, 40);
  }

  private drawIdle() {
    const c = this.ctx;
    const grad = c.createLinearGradient(0, 0, 0, 400);
    grad.addColorStop(0, '#020817');
    grad.addColorStop(1, '#0c1838');
    c.fillStyle = grad;
    c.fillRect(0, 0, 500, 400);
  }

  private drawGameOver() {
    this.draw();
    const c = this.ctx;
    c.fillStyle = 'rgba(2, 8, 23, 0.8)';
    c.fillRect(0, 0, 500, 400);
  }
}
