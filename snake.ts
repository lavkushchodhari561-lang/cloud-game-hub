import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

const GRID = 20;
const CELL = 20;

@Component({
  selector: 'app-snake',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './snake.html',
  styleUrls: ['./snake.scss']
})
export class SnakeComponent implements AfterViewInit, OnDestroy {

  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private loop: any;

  snake: { x: number; y: number }[] = [];
  food: { x: number; y: number } = { x: 0, y: 0 };
  dx = 1;
  dy = 0;
  private nextDx = 1;
  private nextDy = 0;

  score = 0;
  bestScore = 0;
  level = 1;
  gameStarted = false;
  gameOver = false;
  paused = false;
  isNewBest = false;

  constructor(private scoreService: ScoreService) {}

  ngAfterViewInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.bestScore = Number(localStorage.getItem('snakeBest') || 0);
    this.drawIdle();
  }

  ngOnDestroy() {
    clearInterval(this.loop);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowUp':    e.preventDefault(); this.setDir(0, -1); break;
      case 'ArrowDown':  e.preventDefault(); this.setDir(0, 1);  break;
      case 'ArrowLeft':  e.preventDefault(); this.setDir(-1, 0); break;
      case 'ArrowRight': e.preventDefault(); this.setDir(1, 0);  break;
      case ' ':          e.preventDefault(); this.togglePause(); break;
    }
  }

  setDir(dx: number, dy: number) {
    // Prevent reversing
    if (dx !== 0 && dx === -this.dx) return;
    if (dy !== 0 && dy === -this.dy) return;
    this.nextDx = dx;
    this.nextDy = dy;
    if (!this.gameStarted && !this.gameOver) this.startGame();
  }

  startGame() {
    clearInterval(this.loop);
    this.snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    this.dx = 1; this.dy = 0;
    this.nextDx = 1; this.nextDy = 0;
    this.score = 0;
    this.level = 1;
    this.gameOver = false;
    this.gameStarted = true;
    this.paused = false;
    this.isNewBest = false;
    this.spawnFood();
    this.loop = setInterval(() => this.tick(), this.getSpeed());
  }

  restartGame() {
    this.startGame();
  }

  togglePause() {
    if (!this.gameStarted || this.gameOver) return;
    this.paused = !this.paused;
  }

  private tick() {
    if (this.paused || this.gameOver) return;

    this.dx = this.nextDx;
    this.dy = this.nextDy;

    const head = {
      x: this.snake[0].x + this.dx,
      y: this.snake[0].y + this.dy
    };

    // Wall collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      this.endGame(); return;
    }

    // Self collision
    if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
      this.endGame(); return;
    }

    this.snake.unshift(head);

    if (head.x === this.food.x && head.y === this.food.y) {
      this.score++;
      this.level = Math.floor(this.score / 5) + 1;
      this.spawnFood();
      // Speed up every 5 points
      if (this.score % 5 === 0) {
        clearInterval(this.loop);
        this.loop = setInterval(() => this.tick(), this.getSpeed());
      }
    } else {
      this.snake.pop();
    }

    this.draw();
  }

  private endGame() {
    this.gameOver = true;
    clearInterval(this.loop);
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      localStorage.setItem('snakeBest', String(this.bestScore));
    }
    // Save to leaderboard
    this.scoreService.setScore(this.score);
    this.drawGameOver();
  }

  private spawnFood() {
    let pos: { x: number; y: number };
    do {
      pos = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID)
      };
    } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
    this.food = pos;
  }

  private getSpeed(): number {
    return Math.max(80, 200 - (this.level - 1) * 15);
  }

  private draw() {
    const c = this.ctx;
    const W = GRID * CELL;

    // Background
    c.fillStyle = '#020617';
    c.fillRect(0, 0, W, W);

    // Grid lines
    c.strokeStyle = 'rgba(255,255,255,0.03)';
    c.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      c.beginPath(); c.moveTo(i * CELL, 0); c.lineTo(i * CELL, W); c.stroke();
      c.beginPath(); c.moveTo(0, i * CELL); c.lineTo(W, i * CELL); c.stroke();
    }

    // Food
    const fx = this.food.x * CELL;
    const fy = this.food.y * CELL;
    c.shadowColor = '#ef4444';
    c.shadowBlur = 12;
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(fx + CELL / 2, fy + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    // Snake
    this.snake.forEach((seg, i) => {
      const x = seg.x * CELL;
      const y = seg.y * CELL;
      const ratio = 1 - (i / this.snake.length) * 0.5;

      if (i === 0) {
        // Head
        c.shadowColor = '#00f5ff';
        c.shadowBlur = 15;
        c.fillStyle = '#00f5ff';
      } else {
        c.shadowBlur = 0;
        const g = c.createLinearGradient(x, y, x + CELL, y + CELL);
        g.addColorStop(0, `rgba(0, 200, 220, ${ratio})`);
        g.addColorStop(1, `rgba(0, 137, 178, ${ratio})`);
        c.fillStyle = g;
      }

      const r = i === 0 ? 6 : 4;
      c.beginPath();
      c.roundRect(x + 1, y + 1, CELL - 2, CELL - 2, r);
      c.fill();
    });

    c.shadowBlur = 0;
  }

  private drawIdle() {
    const c = this.ctx;
    const W = GRID * CELL;
    c.fillStyle = '#020617';
    c.fillRect(0, 0, W, W);
    c.strokeStyle = 'rgba(255,255,255,0.03)';
    c.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      c.beginPath(); c.moveTo(i * CELL, 0); c.lineTo(i * CELL, W); c.stroke();
      c.beginPath(); c.moveTo(0, i * CELL); c.lineTo(W, i * CELL); c.stroke();
    }
  }

  private drawGameOver() {
    this.draw();
    const c = this.ctx;
    c.fillStyle = 'rgba(2, 6, 23, 0.7)';
    c.fillRect(0, 0, GRID * CELL, GRID * CELL);
  }
}
