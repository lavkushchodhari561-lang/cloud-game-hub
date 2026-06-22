import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScoreService } from '../../services/score.service';

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

const EMOJIS = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮'];

@Component({
  selector: 'app-memory',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './memory.html',
  styleUrls: ['./memory.scss']
})
export class MemoryComponent implements OnInit {
  cards: Card[] = [];
  flippedCards: Card[] = [];
  moves = 0;
  matches = 0;
  gameOver = false;
  gameStarted = false;
  timer = 0;
  bestTime = 0;
  isNewBest = false;
  private timerInterval: any;
  private lockBoard = false;

  constructor(private scoreService: ScoreService) {}

  ngOnInit() {
    this.bestTime = Number(localStorage.getItem('memoryBest') || 0);
    this.initBoard();
  }

  initBoard() {
    const selected = EMOJIS.slice(0, 8);
    const doubled = [...selected, ...selected];
    this.cards = doubled
      .sort(() => Math.random() - 0.5)
      .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
    this.moves = 0;
    this.matches = 0;
    this.gameOver = false;
    this.gameStarted = false;
    this.timer = 0;
    this.isNewBest = false;
    clearInterval(this.timerInterval);
  }

  flipCard(card: Card) {
    if (this.lockBoard || card.flipped || card.matched) return;

    if (!this.gameStarted) {
      this.gameStarted = true;
      this.timerInterval = setInterval(() => this.timer++, 1000);
    }

    card.flipped = true;
    this.flippedCards.push(card);

    if (this.flippedCards.length === 2) {
      this.moves++;
      this.checkMatch();
    }
  }

  checkMatch() {
    const [a, b] = this.flippedCards;
    if (a.emoji === b.emoji) {
      a.matched = true;
      b.matched = true;
      this.matches++;
      this.flippedCards = [];
      if (this.matches === 8) this.endGame();
    } else {
      this.lockBoard = true;
      setTimeout(() => {
        a.flipped = false;
        b.flipped = false;
        this.flippedCards = [];
        this.lockBoard = false;
      }, 900);
    }
  }

  endGame() {
    clearInterval(this.timerInterval);
    this.gameOver = true;
    if (this.bestTime === 0 || this.timer < this.bestTime) {
      this.bestTime = this.timer;
      this.isNewBest = true;
      localStorage.setItem('memoryBest', String(this.bestTime));
    }
    // Score = 100 - moves penalty (min 10)
    const score = Math.max(10, 100 - this.moves);
    this.scoreService.setScore(score);
  }

  restart() { this.initBoard(); }

  formatTime(s: number): string {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }
}
