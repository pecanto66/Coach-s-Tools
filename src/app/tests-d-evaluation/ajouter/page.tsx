'use client';

import { useState } from 'react';

interface TestScore {
  name: string;
  date: string;
  score: number | null;
}

interface PlayerData {
  playerName: string;
  test1: TestScore;
  test2: TestScore;
  averageScore: number | null; // Add this field
}

export default function AddPlayerPage() {
  const [playerData, setPlayerData] = useState<PlayerData>({
    playerName: '',
    test1: { name: '', date: '', score: null },
    test2: { name: '', date: '', score: null },
    averageScore: null, // Initialize averageScore
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'playerName') {
      setPlayerData({ ...playerData, [name]: value });
    } else {
      const [testKey, field] = name.split('.');
      setPlayerData({
        ...playerData,
        [testKey]: {
          ...playerData[testKey as keyof Omit<PlayerData, 'playerName'>],
          [field]: field === 'score' ? (value === '' ? null : parseFloat(value)) : value,
        },
      });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Here you would typically handle the submission of the player data,
    // such as sending it to an API or updating a state management solution.const score1 = playerData.test1.score;
    const score1 = playerData.test1.score;
    const score2 = playerData.test2.score;
    let averageScore: number | null = null;

    if (score1 !== null && score2 !== null) {
      averageScore = (score1 + score2) / 2;
    }
    console.log('Player Data Submitted:', { ...playerData, averageScore });
    // Reset the form
    setPlayerData({
      playerName: '',
      test1: { name: '', date: '', score: null },
      test2: { name: '', date: '', score: null },
      averageScore: null, // Reset averageScore
    });
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Add New Player and Test Scores</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="playerName" className="block text-sm font-medium text-gray-700">
            Player Name
          </label>
          <input
            type="text"
            name="playerName"
            id="playerName"
            value={playerData.playerName}
            onChange={handleInputChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Test 1</h2>
            <div>
              <label htmlFor="test1.name" className="block text-sm font-medium text-gray-700">
                Test Name
              </label>
              <input
                type="text"
                name="test1.name"
                id="test1.name"
                value={playerData.test1.name}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="test1.date" className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                name="test1.date"
                id="test1.date"
                value={playerData.test1.date}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="test1.score" className="block text-sm font-medium text-gray-700">
                Score
              </label>
              <input
                type="number"
                name="test1.score"
                id="test1.score"
                value={playerData.test1.score === null ? '' : playerData.test1.score}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                step="0.01"
                required
              />
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Test 2</h2>
            <div>
              <label htmlFor="test2.name" className="block text-sm font-medium text-gray-700">
                Test Name
              </label>
              <input
                type="text"
                name="test2.name"
                id="test2.name"
                value={playerData.test2.name}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="test2.date" className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                name="test2.date"
                id="test2.date"
                value={playerData.test2.date}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="test2.score" className="block text-sm font-medium text-gray-700">
                Score
              </label>
              <input
                type="number"
                name="test2.score"
                id="test2.score"
                value={playerData.test2.score === null ? '' : playerData.test2.score}
                onChange={handleInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                step="0.01"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Add Player
          </button>
        </div>
      </form>
    </div>
  );
}