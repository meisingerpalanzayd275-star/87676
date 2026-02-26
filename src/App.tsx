import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, Zap, Eye, RefreshCcw, Info, ChevronRight, Share2 } from 'lucide-react';
import { GameState, Color } from './types';
import { generateRandomColor, getDiffColor, colorToCss } from './utils/colorUtils';

const GRID_SIZE = 5;
const INITIAL_TIME = 15;

export default function App() {
  const [game, setGame] = useState<GameState>({
    status: 'START',
    score: 0,
    level: 1,
    timeLeft: INITIAL_TIME,
    baseColor: { h: 0, s: 0, l: 0 },
    targetColor: { h: 0, s: 0, l: 0 },
    targetIndex: -1,
    diffDescription: '',
  });

  const [highScore, setHighScore] = useState<number>(0);
  const [lastClickResult, setLastClickResult] = useState<'correct' | 'wrong' | null>(null);
  const [showShareToast, setShowShareToast] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('color-challenge-highscore');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  useEffect(() => {
    if (game.score > highScore) {
      setHighScore(game.score);
      localStorage.setItem('color-challenge-highscore', game.score.toString());
    }
  }, [game.score, highScore]);

  const startNewLevel = useCallback((currentScore: number) => {
    const base = generateRandomColor();
    const { color: target, desc } = getDiffColor(base, currentScore);
    const index = Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE));
    
    setGame(prev => ({
      ...prev,
      baseColor: base,
      targetColor: target,
      targetIndex: index,
      diffDescription: desc,
      status: 'PLAYING',
    }));
  }, []);

  const startGame = () => {
    setGame({
      status: 'PLAYING',
      score: 0,
      level: 1,
      timeLeft: INITIAL_TIME,
      baseColor: { h: 0, s: 0, l: 0 },
      targetColor: { h: 0, s: 0, l: 0 },
      targetIndex: -1,
      diffDescription: '',
    });
    startNewLevel(0);
  };

  const handleBlockClick = (index: number) => {
    if (game.status !== 'PLAYING') return;

    if (index === game.targetIndex) {
      setLastClickResult('correct');
      setTimeout(() => setLastClickResult(null), 300);
      
      const newScore = game.score + 1;
      // Add time bonus based on speed, max 3s
      setGame(prev => ({
        ...prev,
        score: newScore,
        level: prev.level + 1,
        timeLeft: Math.min(30, prev.timeLeft + 2),
      }));
      startNewLevel(newScore);
    } else {
      setLastClickResult('wrong');
      setTimeout(() => setLastClickResult(null), 500);
      
      // Penalty for wrong click
      setGame(prev => ({
        ...prev,
        timeLeft: Math.max(0, prev.timeLeft - 3),
      }));
    }
  };

  const handleShare = () => {
    const text = `🎨 我在 ColorChallenge 色彩挑战中获得了 ${game.score} 分！我的最高等级是 Lv.${game.level}。快来挑战你的色彩敏感度吧！\n${window.location.href}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'ColorChallenge 成绩单',
        text: text,
        url: window.location.href,
      }).catch(() => {
        copyToClipboard(text);
      });
    } else {
      copyToClipboard(text);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
    });
  };

  useEffect(() => {
    if (game.status === 'PLAYING') {
      timerRef.current = window.setInterval(() => {
        setGame(prev => {
          if (prev.timeLeft <= 0.1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return { ...prev, timeLeft: 0, status: 'GAMEOVER' };
          }
          return { ...prev, timeLeft: prev.timeLeft - 0.1 };
        });
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [game.status]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <header className="mb-8 text-center">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-display font-black tracking-tight mb-2 text-stone-900"
          >
            Color<span className="text-indigo-600">Challenge</span>
          </motion.h1>
          <p className="text-stone-500 font-medium">色彩敏感度挑战 — 专为艺术生设计的视觉训练</p>
        </header>

        <AnimatePresence mode="wait">
          {game.status === 'START' && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-stone-200 text-center"
            >
              <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Eye className="w-10 h-10 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">准备好测试你的双眼了吗？</h2>
              {highScore > 0 && (
                <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-full text-sm font-bold border border-amber-100">
                  <Trophy className="w-4 h-4" /> 最高得分: {highScore}
                </div>
              )}
              <p className="text-stone-500 mb-8 leading-relaxed">
                在 5×5 的色块矩阵中，找出那个颜色稍有不同的方块。<br/>
                随着得分增加，差异会越来越细微。
              </p>
              <button 
                onClick={startGame}
                className="w-full md:w-auto px-12 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-lg transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 mx-auto"
              >
                开始挑战 <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {game.status === 'PLAYING' && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 flex items-center gap-4 shadow-sm">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-stone-400 font-bold">Score</p>
                    <p className="text-xl font-black">{game.score}</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-stone-200 flex items-center gap-4 shadow-sm">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${game.timeLeft < 5 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-indigo-100 text-indigo-600'}`}>
                    <Timer className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-stone-400 font-bold">Time</p>
                    <p className="text-xl font-black">{game.timeLeft.toFixed(1)}s</p>
                  </div>
                </div>
              </div>

              {/* Grid */}
              <motion.div 
                animate={lastClickResult === 'wrong' ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
                className="aspect-square w-full max-w-md mx-auto bg-white p-3 rounded-3xl shadow-inner border border-stone-200 grid grid-cols-5 gap-2 relative"
              >
                <AnimatePresence>
                  {lastClickResult === 'correct' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.2 }}
                      className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center"
                    >
                      <div className="bg-green-500/20 w-full h-full rounded-3xl border-4 border-green-500/50" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {[...Array(GRID_SIZE * GRID_SIZE)].map((_, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBlockClick(i)}
                    className="w-full h-full rounded-lg shadow-sm transition-colors"
                    style={{ 
                      backgroundColor: i === game.targetIndex 
                        ? colorToCss(game.targetColor) 
                        : colorToCss(game.baseColor) 
                    }}
                  />
                ))}
              </motion.div>

              <div className="text-center text-stone-400 text-sm flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" /> 找出那个“与众不同”的色块
              </div>
            </motion.div>
          )}

          {game.status === 'GAMEOVER' && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-stone-200 text-center"
            >
              <h2 className="text-3xl font-black mb-2">挑战结束！</h2>
              <p className="text-stone-500 mb-8">你的色彩感知力非常出色。</p>
              
              <div className="bg-stone-50 rounded-2xl p-6 mb-8 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-1">最终得分</p>
                  <p className="text-4xl font-black text-indigo-600">{game.score}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-1">最高等级</p>
                  <p className="text-4xl font-black text-amber-500">Lv.{game.level}</p>
                </div>
              </div>

              {/* Visual Explanation */}
              <div className="bg-indigo-50 rounded-2xl p-6 mb-8 text-left border border-indigo-100">
                <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4" /> 最后的色彩差异分析
                </h3>
                <p className="text-stone-700 text-sm leading-relaxed mb-4">
                  在最后一关中，目标色块与背景色的差异在于：
                  <span className="block mt-2 font-bold text-indigo-900 bg-white px-3 py-2 rounded-lg border border-indigo-200">
                    {game.diffDescription}
                  </span>
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-12 rounded-xl shadow-sm" style={{ backgroundColor: colorToCss(game.baseColor) }} />
                  <div className="text-stone-400">vs</div>
                  <div className="flex-1 h-12 rounded-xl shadow-sm" style={{ backgroundColor: colorToCss(game.targetColor) }} />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <button 
                  onClick={startGame}
                  className="flex-1 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100"
                >
                  <RefreshCcw className="w-5 h-5" /> 再次挑战
                </button>
                <button 
                  onClick={handleShare}
                  className="flex-1 px-8 py-4 bg-white hover:bg-stone-50 text-stone-600 border border-stone-200 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 relative"
                >
                  <Share2 className="w-5 h-5" /> 分享成绩
                  <AnimatePresence>
                    {showShareToast && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: -40 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-0 top-0 bg-stone-800 text-white text-xs py-2 rounded-lg pointer-events-none"
                      >
                        已复制到剪贴板
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <footer className="mt-12 text-center">
          <div className="inline-flex items-center gap-6 text-stone-400 text-xs font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> 视觉训练</span>
            <span className="w-1 h-1 bg-stone-200 rounded-full" />
            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> 反应速度</span>
            <span className="w-1 h-1 bg-stone-200 rounded-full" />
            <span className="flex items-center gap-1.5"><Info className="w-3.5 h-3.5" /> 艺术生必备</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
