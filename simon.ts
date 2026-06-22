import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

@Component({
  selector: 'app-simon',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './simon.html',
  styleUrls: ['./simon.scss']
})
export class SimonComponent {
  sequence: number[] = [];
  playerSequence: number[] = [];
  level = 0;
  bestLevel = 0;
  gameStarted = false;
  gameOver = false;
  isNewBest = false;
  flashing: number | null = null;
  playerTurn = false;

  constructor(private scoreService: ScoreService) {
    this.bestLevel = Number(localStorage.getItem('simonBest') || 0);
  }

  async startGame() {
    this.sequence = [];
    this.playerSequence = [];
    this.level = 0;
    this.gameStarted = true;
    this.gameOver = false;
    this.isNewBest = false;
    this.nextRound();
  }

  restartGame() {
    this.startGame();
  }

  async nextRound() {
    this.level++;
    this.playerTurn = false;
    this.sequence.push(Math.floor(Math.random() * 4));
    await this.playSequence();
    this.playerSequence = [];
    this.playerTurn = true;
  }

  async playSequence() {
    for (const color of this.sequence) {
      await this.flashColor(color);
      await this.delay(200);
    }
  }

  async flashColor(color: number) {
    this.flashing = color;
    await this.delay(400);
    this.flashing = null;
  }

  async playerClick(color: number) {
    if (!this.playerTurn || this.gameOver) return;

    this.playerSequence.push(color);
    await this.flashColor(color);

    const index = this.playerSequence.length - 1;
    if (this.playerSequence[index] !== this.sequence[index]) {
      this.endGame();
      return;
    }

    if (this.playerSequence.length === this.sequence.length) {
      this.playerTurn = false;
      await this.delay(1000);
      this.nextRound();
    }
  }

  endGame() {
    this.gameOver = true;
    this.playerTurn = false;
    if (this.level > this.bestLevel) {
      this.bestLevel = this.level;
      this.isNewBest = true;
      localStorage.setItem('simonBest', String(this.bestLevel));
    }
    this.scoreService.setScore(this.level);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
