import React, { useState, useRef, useEffect } from 'react';
import PussyMinoLogo from '../components/PussyMinoLogo';
import { WebApp } from '@twa-dev/sdk';
import useGameStore from '../store/gameStore';
import { Screen } from '../App';

// --- Types and Constants ---
type TrajectoryPoint = { x: number; y: number; t: number };

const AROUSAL_DECREASE_RATE = 1; // per 150ms of inactivity
const TAP_THRESHOLD_MS = 200;
const TAP_THRESHOLD_PX = 10;

const GameScreen: React.FC<{ setScreen: (screen: Screen) => void }> = ({ setScreen }) => {
  // --- State from Zustand Store ---
  const { score, combo, arousal, actions } = useGameStore();
  const { increaseScore, setArousal, increaseArousal, decreaseArousal } = actions;

  // --- Local UI State ---
  const [isInteracting, setIsInteracting] = useState(false);
  const trajectoryRef = useRef<TrajectoryPoint[]>([]);
  const arousalIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Arousal and Haptics ---
  const getArousalTier = (currentArousal: number) => {
    if (currentArousal <= 30) return 1;
    if (currentArousal <= 70) return 2;
    return 3;
  };
  const arousalTier = getArousalTier(arousal);
  const prevArousalTier = useRef(arousalTier);

  useEffect(() => {
    if (prevArousalTier.current !== arousalTier) {
      if (arousalTier === 2) WebApp.HapticFeedback.impactOccurred('medium');
      if (arousalTier === 3) WebApp.HapticFeedback.impactOccurred('heavy');
      prevArousalTier.current = arousalTier;
    }
  }, [arousalTier]);

  useEffect(() => {
    if (!isInteracting) {
      if (arousalIntervalRef.current) clearInterval(arousalIntervalRef.current);
      arousalIntervalRef.current = setInterval(() => {
        decreaseArousal(AROUSAL_DECREASE_RATE);
      }, 150);
    } else {
      if (arousalIntervalRef.current) clearInterval(arousalIntervalRef.current);
    }
    return () => {
      if (arousalIntervalRef.current) clearInterval(arousalIntervalRef.current);
    };
  }, [isInteracting, decreaseArousal]);

  // --- Gesture Processing & Scoring ---
  const processGesture = (trajectory: TrajectoryPoint[]) => {
    if (trajectory.length < 2) return;

    const duration = trajectory[trajectory.length - 1].t - trajectory[0].t;
    const distance = Math.hypot(
      trajectory[trajectory.length - 1].x - trajectory[0].x,
      trajectory[trajectory.length - 1].y - trajectory[0].y
    );

    if (duration < TAP_THRESHOLD_MS && distance < TAP_THRESHOLD_PX) {
      console.log('Gesture: TAP');
      const tapScore = 10 * combo * (arousalTier / 2 + 0.5);
      increaseScore(tapScore);
      WebApp.HapticFeedback.impactOccurred('light');
      return;
    }

    console.log('Gesture: SWIPE');
    let totalLength = 0;
    for (let i = 1; i < trajectory.length; i++) {
      totalLength += Math.hypot(trajectory[i].x - trajectory[i-1].x, trajectory[i].y - trajectory[i-1].y);
    }

    const cosines: number[] = [];
    for (let i = 1; i < trajectory.length - 1; i++) {
      const v1 = { x: trajectory[i].x - trajectory[i-1].x, y: trajectory[i].y - trajectory[i-1].y };
      const v2 = { x: trajectory[i+1].x - trajectory[i].x, y: trajectory[i+1].y - trajectory[i].y };
      const dot = v1.x * v2.x + v1.y * v2.y;
      const mag1 = Math.hypot(v1.x, v1.y);
      const mag2 = Math.hypot(v2.x, v2.y);
      if (mag1 > 0 && mag2 > 0) cosines.push(dot / (mag1 * mag2));
    }
    const avgCosine = cosines.length > 0 ? cosines.reduce((a, b) => a + b, 0) / cosines.length : 1;
    const S = (avgCosine + 1) / 2;

    const L = totalLength;
    const v_avg = totalLength / duration;

    const k = 50, L0 = 500;
    const fL = Math.min(1, L / L0);
    const gS = 1 + 0.3 * Math.max(0, (S - 0.7) / 0.3);
    const hV = v_avg > 0.5 && v_avg < 2 ? 1.2 : 0.8;
    const arousalMultiplier = arousalTier === 1 ? 1 : arousalTier === 2 ? 1.5 : 2;

    const swipeScore = k * fL * gS * hV * combo * arousalMultiplier;
    increaseScore(swipeScore);
    WebApp.HapticFeedback.notificationOccurred('success');
  };

  // --- Pointer Event Handlers ---
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsInteracting(true);
    trajectoryRef.current = [{ x: e.clientX, y: e.clientY, t: Date.now() }];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isInteracting) return;
    const newPoint = { x: e.clientX, y: e.clientY, t: Date.now() };
    trajectoryRef.current.push(newPoint);
    increaseArousal(0.4); // Simplified increase
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsInteracting(false);
    processGesture(trajectoryRef.current);
    trajectoryRef.current = [];
  };

  const handleShare = () => {
    const scoreValue = Math.round(useGameStore.getState().score);
    const text = `I just scored ${scoreValue} in PussyMino! Can you beat me?`;

    // This will open the chat picker to share content.
    // The bot needs to be configured to handle inline queries to present a nice result.
    WebApp.switchInlineQuery(text, ['users', 'groups', 'channels']);
  };

  // --- Render ---
  return (
    <div className="w-full h-full flex flex-col text-white select-none">
      <div className="flex justify-between items-center py-2 px-4 border-b border-gray-700">
        <div>
          <span className="text-gray-400">Score:</span>
          <span className="font-bold text-xl ml-2">{Math.round(score)}</span>
        </div>
        <div className="flex items-center">
          <button
            onClick={() => setScreen('leaderboard')}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full text-xl leading-none"
          >
            🏆
          </button>
          <button
            onClick={() => setScreen('shop')}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full text-xl leading-none ml-2"
          >
            🎁
          </button>
          <button
            onClick={handleShare}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full text-xl leading-none ml-2"
          >
            🔗
          </button>
        </div>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5 my-4">
        <div className="bg-pink-600 h-2.5 rounded-full transition-all duration-150" style={{ width: `${arousal}%` }}></div>
      </div>
      <div
        className="flex-1 bg-gray-900 rounded-lg touch-none relative"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <PussyMinoLogo className="w-48 h-48 text-gray-700" />
            <p className="absolute text-center text-gray-500">Interact with the logo</p>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;
