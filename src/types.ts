export interface Color {
  h: number;
  s: number;
  l: number;
}

export interface GameState {
  status: 'START' | 'PLAYING' | 'GAMEOVER';
  score: number;
  level: number;
  timeLeft: number;
  baseColor: Color;
  targetColor: Color;
  targetIndex: number;
  diffDescription: string;
}
