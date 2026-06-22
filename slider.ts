import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

@Component({
  selector: 'app-slider',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './slider.html',
  styleUrls: ['./slider.scss']
})
export class SliderComponent {
  tiles: number[] = [];
  emptyIndex = 15;
  moves = 0;
  time = 0;
  bestMoves = 0;
  gameStarted = false;
  gameWon = false;
  isNewBest = false;

  private interval: any;

  constructor(private scoreService: ScoreService) {
    this.bestMoves = Number(localStorage.getItem('sliderBest') || 0);
    this.initBoard();
  }

  initBoard() {
    this.tiles = Array.from({ length: 15 }, (_, i) => i + 1);
    this.tiles.push(0); // 0 = empty space
    this.emptyIndex = 15;
  }

  startGame() {
    this.initBoard();
    this.shuffle();
    this.moves = 0;
    this.time = 0;
    this.gameStarted = true;
    this.gameWon = false;
    this.isNewBest = false;
    
    clearInterval(this.interval);
    this.interval = setInterval(() => {
      if (!this.gameWon) this.time++;
    }, 1000);
  }

  shuffle() {
    // Shuffle with valid moves to ensure solvable puzzle
    for (let i = 0; i < 200; i++) {
      const validMoves = this.getValidMoves();
      const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
      this.swap(randomMove, this.emptyIndex);
    }
  }

  getValidMoves(): number[] {
    const moves: number[] = [];
    const row = Math.floor(this.emptyIndex / 4);
    const col = this.emptyIndex % 4;

    if (row > 0) moves.push(this.emptyIndex - 4); // up
    if (row < 3) moves.push(this.emptyIndex + 4); // down
    if (col > 0) moves.push(this.emptyIndex - 1); // left
    if (col < 3) moves.push(this.emptyIndex + 1); // right

    return moves;
  }

  clickTile(index: number) {
    if (!this.gameStarted || this.gameWon) return;

    const validMoves = this.getValidMoves();
    if (validMoves.includes(index)) {
      this.swap(index, this.emptyIndex);
      this.moves++;
      
      if (this.checkWin()) {
        this.win();
      }
    }
  }

  swap(i: number, j: number) {
    [this.tiles[i], this.tiles[j]] = [this.tiles[j], this.tiles[i]];
    this.emptyIndex = i;
  }

  checkWin(): boolean {
    for (let i = 0; i < 15; i++) {
      if (this.tiles[i] !== i + 1) return false;
    }
    return this.tiles[15] === 0;
  }

  win() {
    this.gameWon = true;
    clearInterval(this.interval);
    
    const score = this.moves;
    if (this.bestMoves === 0 || score < this.bestMoves) {
      this.bestMoves = score;
      this.isNewBest = true;
      localStorage.setItem('sliderBest', String(this.bestMoves));
    }
    
    this.scoreService.setScore(score);
  }

  formatTime(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  getTileClass(tile: number): string {
    return tile === 0 ? 'tile empty' : 'tile';
  }
}
