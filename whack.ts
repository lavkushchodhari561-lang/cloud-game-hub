import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

@Component({
  selector: 'app-whack',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './whack.html',
  styleUrls: ['./whack.scss']
})
export class WhackComponent implements OnDestroy {
  holes: boolean[] = Array(9).fill(false);
  score = 0;
  best = 0;
  timeLeft = 30;
  gameStarted = false;
  gameOver = false;
  isNewBest = false;
  lastHit = -1;

  private moleInterval: any;
  private timerInterval: any;
  private moleTimeout: any;

  constructor(private scoreService: ScoreService) {
    this.best = Number(localStorage.getItem('whackBest') || 0);
  }

  startGame() {
    this.holes = Array(9).fill(false);
    this.score = 0;
    this.timeLeft = 30;
    this.gameStarted = true;
    this.gameOver = false;
    this.isNewBest = false;
    this.lastHit = -1;

    this.spawnMole();

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) this.endGame();
    }, 1000);
  }

  private spawnMole() {
    // Hide all
    this.holes = Array(9).fill(false);

    // Show 1-2 random moles
    const count = Math.random() > 0.5 ? 2 : 1;
    const indices = this.shuffle([0,1,2,3,4,5,6,7,8]).slice(0, count);
    indices.forEach(i => this.holes[i] = true);

    const delay = Math.max(600, 1200 - this.score * 15);
    this.moleTimeout = setTimeout(() => {
      if (this.gameStarted && !this.gameOver) this.spawnMole();
    }, delay);
  }

  whack(i: number) {
    if (!this.gameStarted || this.gameOver || !this.holes[i]) return;
    this.holes[i] = false;
    this.score++;
    this.lastHit = i;
    setTimeout(() => this.lastHit = -1, 300);
  }

  private endGame() {
    clearInterval(this.timerInterval);
    clearTimeout(this.moleTimeout);
    this.holes = Array(9).fill(false);
    this.gameStarted = false;
    this.gameOver = true;
    if (this.score > this.best) {
      this.best = this.score;
      this.isNewBest = true;
      localStorage.setItem('whackBest', String(this.best));
    }
    this.scoreService.setScore(this.score);
  }

  private shuffle(arr: number[]): number[] {
    return arr.sort(() => Math.random() - 0.5);
  }

  ngOnDestroy() {
    clearInterval(this.timerInterval);
    clearTimeout(this.moleTimeout);
  }
}
