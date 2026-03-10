import { Engine } from './engine/Engine';
import { GameScene } from './scenes/GameScene';

const canvas = document.createElement('canvas');
canvas.width  = 800;
canvas.height = 500;
document.getElementById('app')!.appendChild(canvas);

const engine = new Engine({ canvas, maxDeltaMs: 50 });

engine
  .addScene('game', new GameScene());

void engine.start('game');
