
import React, { useState } from 'react';
import { ShareCardModal } from '../components/ShareCardModal';
import { CameraIcon, CalendarIcon, TrophyIcon } from '../components/icons';

export const SocialView: React.FC = () => {
    const [mode, setMode] = useState<'match' | 'fixture'>('match');
    const [homeName, setHomeName] = useState('');
    const [awayName, setAwayName] = useState('');
    const [homeScore, setHomeScore] = useState('');
    const [awayScore, setAwayScore] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleGenerate = () => {
        setIsModalOpen(true);
    };

    const data = {
        homeTeamName: homeName || 'Home Team',
        awayTeamName: awayName || 'Away Team',
        legs_home: homeScore,
        legs_away: awayScore,
        date: date
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
             <div className="flex items-center gap-3 mb-8">
                 <CameraIcon className="w-8 h-8 text-red-600" />
                 <h1 className="text-3xl font-black uppercase tracking-tighter text-white">Social Media Generator</h1>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex border-b border-slate-800">
                    <button
                        onClick={() => setMode('match')}
                        className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 ${mode === 'match' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    >
                        <TrophyIcon className="w-4 h-4" />
                        Match Result
                    </button>
                    <button
                        onClick={() => setMode('fixture')}
                        className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 ${mode === 'fixture' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    >
                        <CalendarIcon className="w-4 h-4" />
                        Upcoming Fixture
                    </button>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Home Team</label>
                            <input
                                type="text"
                                value={homeName}
                                onChange={(e) => setHomeName(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                                placeholder="e.g. DC Darter"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Away Team</label>
                            <input
                                type="text"
                                value={awayName}
                                onChange={(e) => setAwayName(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                                placeholder="e.g. Bullseye Club"
                            />
                        </div>
                    </div>

                    {mode === 'match' && (
                        <div className="grid grid-cols-2 gap-6">
                             <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Home Score</label>
                                <input
                                    type="number"
                                    value={homeScore}
                                    onChange={(e) => setHomeScore(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white text-center font-mono font-bold focus:outline-none focus:border-red-500 transition-colors"
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Away Score</label>
                                <input
                                    type="number"
                                    value={awayScore}
                                    onChange={(e) => setAwayScore(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white text-center font-mono font-bold focus:outline-none focus:border-red-500 transition-colors"
                                    placeholder="0"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={!homeName || !awayName}
                        className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-bold uppercase tracking-widest py-4 rounded-lg shadow-lg shadow-red-900/30 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Generate Graphic
                    </button>
                </div>
            </div>

            <ShareCardModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                type={mode}
                data={data}
            />
        </div>
    );
};
