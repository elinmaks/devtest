import React from 'react';
import PussyMinoLogo from './PussyMinoLogo';

interface AgeGateProps {
  onConfirm: () => void;
}

const AgeGate: React.FC<AgeGateProps> = ({ onConfirm }) => {
  return (
    <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50">
      <div className="text-center">
        <PussyMinoLogo className="w-24 h-24 mx-auto mb-4 text-pink-500" />
        <h2 className="text-3xl font-bold mb-2">Are you 18 or older?</h2>
        <p className="text-gray-400 mb-8">You must be 18+ to enter.</p>
        <button
          onClick={onConfirm}
          className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition-colors"
        >
          I Confirm
        </button>
      </div>
    </div>
  );
};

export default AgeGate;
