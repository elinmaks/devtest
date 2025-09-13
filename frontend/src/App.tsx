import { useState, useEffect } from 'react';
import AgeGate from './components/AgeGate';
import GameScreen from './screens/GameScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import ShopScreen from './screens/ShopScreen';

export type Screen = 'game' | 'leaderboard' | 'shop';

function App() {
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('game');

  useEffect(() => {
    const isConfirmed = localStorage.getItem('age_confirmed') === 'true';
    if (isConfirmed) {
      setAgeConfirmed(true);
    }
  }, []);

  const handleConfirm = () => {
    localStorage.setItem('age_confirmed', 'true');
    setAgeConfirmed(true);
  };

  const renderScreen = () => {
    // A simple router
    switch (currentScreen) {
      case 'game':
        return <GameScreen setScreen={setCurrentScreen} />;
      case 'leaderboard':
        return <LeaderboardScreen setScreen={setCurrentScreen} />;
      case 'shop':
        return <ShopScreen setScreen={setCurrentScreen} />;
      default:
        return <GameScreen setScreen={setCurrentScreen} />;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center font-sans">
      <div className="relative w-full max-w-md mx-auto h-[80vh] bg-gray-800 rounded-lg shadow-lg flex flex-col">
        {!ageConfirmed ? (
          <AgeGate onConfirm={handleConfirm} />
        ) : (
          <div className="p-4 flex-1 flex flex-col">
            {renderScreen()}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
