import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Screen } from '../App';

type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
};

type Period = 'daily' | 'weekly' | 'alltime';

// This function would fetch data from our backend
const fetchLeaderboard = async (period: Period): Promise<LeaderboardEntry[]> => {
  // In a real app, the base URL would come from an env variable
  const response = await fetch(`http://localhost:3001/api/leaderboard?period=${period}`);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

const LeaderboardScreen: React.FC<{ setScreen: (screen: Screen) => void }> = ({ setScreen }) => {
  const [period, setPeriod] = useState<Period>('alltime');

  const { data, isLoading, error } = useQuery({
    queryKey: ['leaderboard', period],
    queryFn: () => fetchLeaderboard(period),
  });

  const renderContent = () => {
    if (isLoading) {
      return <div className="text-center p-8">Loading...</div>;
    }
    if (error) {
      return <div className="text-center p-8 text-red-500">Error: {error.message}</div>;
    }
    if (!data || data.length === 0) {
      return <div className="text-center p-8">No data available.</div>;
    }
    return (
      <ul className="space-y-2">
        {data.map((entry) => (
          <li key={entry.rank} className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
            <div className="flex items-center">
              <span className="text-lg font-bold w-8 text-gray-400">{entry.rank}</span>
              <span className="text-white">{entry.username}</span>
            </div>
            <span className="font-bold text-lg text-pink-500">{entry.score.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="w-full h-full flex flex-col text-white">
      <div className="relative flex justify-center items-center py-2 px-4 border-b border-gray-700">
        <button
          onClick={() => setScreen('game')}
          className="absolute left-4 bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full text-xl leading-none"
        >
          &lt;
        </button>
        <h1 className="text-2xl font-bold text-center">Leaderboard</h1>
      </div>
      <div className="flex justify-center space-x-2 my-4">
        {(['daily', 'weekly', 'alltime'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              period === p ? 'bg-pink-600 text-white' : 'bg-gray-700 text-gray-300'
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
};

export default LeaderboardScreen;
