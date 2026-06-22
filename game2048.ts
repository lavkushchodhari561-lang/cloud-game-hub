import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

type Grid = number[][];

@Component({
  selector: 'app-game2048',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './game2048.html',
  styleUrls: ['./game2048.scss']
})
export class Game2048Component implements OnInit {
  grid: Grid = [];
  score = 0;
  best = 0;
  gameOver = false;
  won = false;
  keepPlaying = false;

  ngOnInit() {
    this.best = Number(localStorage.getItem('2048best') || 0);
    this.newGame();
  }

  constructor(private scoreService: ScoreService) {}

  newGame() {
    this.grid = Array.from({ length: 4 }, () => Array(4).fill(0));
    this.score = 0;
    this.gameOver = false;
    this.won = false;
    this.keepPlaying = false;
    this.addTile();
    this.addTile();
  }

  private addTile() {
    const empty: [number, number][] = [];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++)
        if (this.grid[r][c] === 0) empty.push([r, c]);
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    this.grid[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      this.move(e.key);
    }
  }

  move(dir: string) {
    if (this.gameOver || (this.won && !this.keepPlaying)) return;
    const prev = JSON.stringify(this.grid);

    if (dir === 'ArrowLeft') {
      this.grid = this.grid.map(r => this.mergeRow(r));
    } else if (dir === 'ArrowRight') {
      this.grid = this.grid.map(r => this.mergeRow([...r].reverse()).reverse());
    } else if (dir === 'ArrowUp') {
      let t = this.transpose(this.grid);
      t = t.map(r => this.mergeRow(r));
      this.grid = this.transpose(t);
    } else if (dir === 'ArrowDown') {
      let t = this.transpose(this.grid);
      t = t.map(r => this.mergeRow([...r].reverse()).reverse());
      this.grid = this.transpose(t);
    }

    if (JSON.stringify(this.grid) !== prev) {
      this.addTile();
      if (this.score > this.best) {
        this.best = this.score;
        localStorage.setItem('2048best', String(this.best));
        this.scoreService.setScore(this.best);
      }
      if (!this.won && this.grid.some(r => r.includes(2048))) this.won = true;
      if (!this.canMove()) this.gameOver = true;
    }
  }

  private mergeRow(row: number[]): number[] {
    const filtered = row.filter(v => v !== 0);
    for (let i = 0; i < filtered.length - 1; i++) {
      if (filtered[i] === filtered[i + 1]) {
        filtered[i] *= 2;
        this.score += filtered[i];
        filtered.splice(i + 1, 1);
      }
    }
    while (filtered.length < 4) filtered.push(0);
    return filtered;
  }

  private transpose(g: Grid): Grid {
    return g[0].map((_, c) => g.map(r => r[c]));
  }

  private canMove(): boolean {
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        if (this.grid[r][c] === 0) return true;
        if (c < 3 && this.grid[r][c] === this.grid[r][c+1]) return true;
        if (r < 3 && this.grid[r][c] === this.grid[r+1][c]) return true;
      }
    return false;
  }

  swipe(dir: string) { this.move(dir); }

  getTileClass(val: number): string {
    if (!val) return 'empty';
    return `t${val <= 2048 ? val : 'super'}`;
  }

  // Touch swipe support
  private touchStartX = 0;
  private touchStartY = 0;

  onTouchStart(e: TouchEvent) {
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  }

  onTouchEnd(e: TouchEvent) {
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    const dy = e.changedTouches[0].clientY - this.touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.move(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    } else {
      this.move(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    }
  }
}
