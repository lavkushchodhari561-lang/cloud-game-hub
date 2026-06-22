import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

@Component({
selector: 'app-snake',
templateUrl: './snake.html',
styleUrls: ['./snake.scss'],
standalone:true
})
export class SnakeComponent implements AfterViewInit{

@ViewChild('gameCanvas') canvas!:ElementRef;

ctx:any;

snake=[{x:200,y:200}];

food={x:100,y:100};

dx=20;
dy=0;

score=0;

ngAfterViewInit(){

this.ctx=this.canvas.nativeElement.getContext('2d');

document.addEventListener('keydown',(e)=>this.changeDirection(e));

setInterval(()=>this.gameLoop(),150);

}

gameLoop(){

this.update();

this.draw();

}

update(){

const head={
x:this.snake[0].x+this.dx,
y:this.snake[0].y+this.dy
};

this.snake.unshift(head);

if(head.x===this.food.x && head.y===this.food.y){

this.score++;

this.food={
x:Math.floor(Math.random()*20)*20,
y:Math.floor(Math.random()*20)*20
};

}else{

this.snake.pop();

}

}

draw(){

this.ctx.clearRect(0,0,400,400);

this.ctx.fillStyle="lime";

for(let part of this.snake){

this.ctx.fillRect(part.x,part.y,20,20);

}

this.ctx.fillStyle="red";

this.ctx.fillRect(this.food.x,this.food.y,20,20);

}

changeDirection(e:any){

if(e.key==="ArrowUp"){this.dx=0;this.dy=-20;}

if(e.key==="ArrowDown"){this.dx=0;this.dy=20;}

if(e.key==="ArrowLeft"){this.dx=-20;this.dy=0;}

if(e.key==="ArrowRight"){this.dx=20;this.dy=0;}

}

restartGame(){

location.reload();

}

}