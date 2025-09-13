import React from 'react';
import useGameStore from '../store/gameStore';
import { Screen } from '../App';

// Mock item data
const shopItems = [
  { id: 'skin_default', name: 'Default Skin', description: 'The classic look.', price: 0, type: 'skin' },
  { id: 'skin_pink', name: 'Pink Passion', description: 'A vibrant pink theme.', price: 500, type: 'skin' },
  { id: 'skin_gold', name: 'Golden Touch', description: 'Pure luxury.', price: 2000, type: 'skin' },
  { id: 'boost_combo', name: 'Combo Starter', description: 'Start your next game with a x2 combo.', price: 250, type: 'boost' },
];

const ShopScreen: React.FC<{ setScreen: (screen: Screen) => void }> = ({ setScreen }) => {
  const { squirtcoin, inventory, actions } = useGameStore();
  const { buyItem } = actions;

  return (
    <div className="w-full h-full flex flex-col text-white">
      {/* Header */}
      <div className="relative flex justify-center items-center py-2 px-4 border-b border-gray-700">
        <button
          onClick={() => setScreen('game')}
          className="absolute left-4 bg-gray-700 hover:bg-gray-600 text-white font-bold p-2 rounded-full text-xl leading-none"
        >
          &lt;
        </button>
        <h1 className="text-2xl font-bold text-center">PUSSY GIFT</h1>
      </div>

      {/* Balance */}
      <div className="p-4 text-center">
        <span className="text-lg text-gray-400">Your Balance: </span>
        <span className="text-2xl font-bold text-pink-500">{squirtcoin.toLocaleString()} 💧</span>
      </div>

      {/* Item List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {shopItems.map((item) => {
          const isOwned = inventory.includes(item.id);
          const canAfford = squirtcoin >= item.price;

          return (
            <div key={item.id} className="bg-gray-800 p-4 rounded-lg flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{item.name}</h3>
                <p className="text-sm text-gray-400">{item.description}</p>
              </div>
              <button
                onClick={() => buyItem(item.id, item.price)}
                disabled={isOwned || !canAfford}
                className={`font-bold py-2 px-4 rounded-lg transition-colors ${
                  isOwned
                    ? 'bg-gray-600 cursor-not-allowed'
                    : canAfford
                    ? 'bg-pink-600 hover:bg-pink-700'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isOwned ? 'Owned' : item.price === 0 ? 'Equip' : item.price.toLocaleString()}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ShopScreen;
