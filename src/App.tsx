/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Trophy, ChevronRight, RefreshCcw, UserCircle, Globe } from 'lucide-react';
import { GameState, Host, Question } from './types';
import { HOSTS, CATEGORIES, DIFFICULTIES } from './constants';
import { generateQuestions, getHostReaction } from './services/geminiService';

export default function App() {
  const [state, setState] = useState<GameState>({
    score: 0,
    currentQuestionIndex: 0,
    questions: [],
    status: 'idle',
    selectedHost: null,
    history: [],
    hostCommentary: 'Welcome to Persona Trivia AI! Choose your host to begin.'
  });

  const [settings, setSettings] = useState({
    category: CATEGORIES[0],
    difficulty: DIFFICULTIES[0]
  });

  const handleStartGame = async () => {
    setState(s => ({ ...s, status: 'loading', hostCommentary: `Gathering questions for ${settings.category}...` }));
    const questions = await generateQuestions(settings.category, settings.difficulty);
    
    if (questions.length > 0) {
      if (state.selectedHost) {
        const intro = await getHostReaction(state.selectedHost, 'intro');
        setState(s => ({ 
          ...s, 
          questions, 
          status: 'playing', 
          currentQuestionIndex: 0, 
          score: 0, 
          history: [], 
          hostCommentary: intro 
        }));
      }
    } else {
      setState(s => ({ ...s, status: 'settings', hostCommentary: 'Oops, couldn\'t find any questions. Try again!' }));
    }
  };

  const handleAnswer = async (answer: string) => {
    const currentQ = state.questions[state.currentQuestionIndex];
    const isCorrect = answer === currentQ.correctAnswer;
    
    const newHistory = [...state.history, { questionId: currentQ.id, userAnswer: answer, isCorrect }];
    const newScore = isCorrect ? state.score + 1 : state.score;

    setState(s => ({ 
      ...s, 
      hostCommentary: 'Thinking...',
      history: newHistory,
      score: newScore
    }));

    if (state.selectedHost) {
      const commentary = await getHostReaction(
        state.selectedHost, 
        isCorrect ? 'correct' : 'wrong', 
        { question: currentQ, userAnswer: answer }
      );
      
      setState(s => ({ ...s, hostCommentary: commentary }));
    }

    // Wait a bit for the player to read the reaction
    setTimeout(() => {
      const nextIndex = state.currentQuestionIndex + 1;
      if (nextIndex < state.questions.length) {
        setState(s => ({ ...s, currentQuestionIndex: nextIndex }));
      } else {
        handleEndGame(newScore);
      }
    }, 4000);
  };

  const handleEndGame = async (finalScore: number) => {
    setState(s => ({ ...s, status: 'loading', hostCommentary: 'Calculating your results...' }));
    if (state.selectedHost) {
      const outro = await getHostReaction(
        state.selectedHost, 
        'outro', 
        { userScore: finalScore, totalQuestions: state.questions.length }
      );
      setState(s => ({ ...s, status: 'result', hostCommentary: outro }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 md:p-12 max-w-[1200px] mx-auto w-full">
      <AnimatePresence mode="wait">
        
        {/* IDLE / SPLASH */}
        {state.status === 'idle' && (
          <motion.div 
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-center"
          >
            <div className="label-caps mb-4">Foundation Trivia</div>
            <h1 className="text-6xl md:text-8xl font-light tracking-tighter mb-8 italic">
              AI TRIVIA <span className="font-medium not-italic">CHALLENGE</span>
            </h1>
            <p className="text-lg text-gray-400 mb-12 font-light max-w-lg mx-auto leading-relaxed">
              A minimalist trivia experience featuring dynamic hosts with distinct intellectual personalities.
            </p>
            <button 
              id="start-button"
              onClick={() => setState(s => ({ ...s, status: 'choosing_host' }))}
              className="px-10 py-5 bg-[#1a1a1a] text-white font-medium rounded-full hover:px-12 transition-all flex items-center gap-3 mx-auto tracking-wide text-sm"
            >
              CHOOSE YOUR HOST <ChevronRight size={16} />
            </button>
          </motion.div>
        )}

        {/* CHOOSING HOST */}
        {state.status === 'choosing_host' && (
          <motion.div 
            key="choosing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-gray-200 pb-6">
              <div>
                <span className="label-caps block mb-1">Step 01</span>
                <h2 className="text-3xl font-light tracking-tight">Select Host <span className="font-medium">Personality</span></h2>
              </div>
              <span className="text-gray-400 font-mono text-[10px] uppercase tracking-widest">[ Selection Phase ]</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {HOSTS.map(host => (
                <button 
                  key={host.id}
                  id={`host-${host.id}`}
                  onClick={() => setState(s => ({ ...s, selectedHost: host, status: 'settings' }))}
                  className="group relative flex flex-col text-left p-8 minimal-card hover:border-black hover:shadow-lg"
                >
                  <div className="w-14 h-14 bg-black text-white rounded-full mb-8 flex items-center justify-center font-serif italic text-xl group-hover:scale-105 transition-transform">
                    {host.name.charAt(0)}
                  </div>
                  <h3 className="text-xl font-medium mb-1 tracking-tight">{host.name}</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-4">{host.accent}</p>
                  <p className="text-gray-500 text-sm font-light leading-relaxed mb-6">{host.description}</p>
                  <div className="mt-auto text-[10px] font-bold text-black opacity-0 group-hover:opacity-100 transition-opacity tracking-widest uppercase">Select Host +</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* SETTINGS */}
        {state.status === 'settings' && (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="w-full max-w-xl minimal-card p-12"
          >
            <div className="mb-10 text-center">
              <span className="label-caps block mb-2">Configuration</span>
              <h2 className="text-3xl font-light tracking-tight">Arena Setup</h2>
            </div>
            
            <div className="space-y-10">
              <div>
                <label className="label-caps block mb-4">Topic Category</label>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      id={`cat-${cat}`}
                      onClick={() => setSettings(s => ({ ...s, category: cat }))}
                      className={`px-5 py-4 rounded-2xl text-xs font-medium transition-all border ${
                        settings.category === cat 
                          ? 'bg-black border-black text-white' 
                          : 'bg-gray-50 border-gray-100 hover:border-gray-300 text-gray-500'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-caps block mb-4">Difficulty Level</label>
                <div className="flex gap-3">
                  {DIFFICULTIES.map(diff => (
                    <button
                      key={diff}
                      id={`diff-${diff}`}
                      onClick={() => setSettings(s => ({ ...s, difficulty: diff as any }))}
                      className={`flex-1 px-5 py-4 rounded-2xl text-xs font-medium capitalize transition-all border ${
                        settings.difficulty === diff 
                          ? 'bg-black border-black text-white' 
                          : 'bg-gray-50 border-gray-100 hover:border-gray-300 text-gray-500'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                id="start-game-button"
                onClick={handleStartGame}
                className="w-full py-5 bg-black text-white font-medium rounded-2xl hover:brightness-125 transition-all flex items-center justify-center gap-3 tracking-widest text-xs font-bold"
              >
                GENERATE CHALLENGE <Sparkles size={14} />
              </button>
            </div>
          </motion.div>
        )}

        {/* LOADING */}
        {state.status === 'loading' && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-8"
          >
            <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center">
              <RefreshCcw size={20} className="text-white animate-spin" />
            </div>
            <p className="text-xl font-light italic text-gray-500 max-w-sm text-center">
              {state.hostCommentary}
            </p>
          </motion.div>
        )}

        {/* PLAYING */}
        {state.status === 'playing' && state.questions.length > 0 && (
          <motion.div 
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col gap-10"
          >
            {/* Header Rails */}
            <header className="flex justify-between items-center mb-4">
              <div className="flex flex-col">
                <span className="label-caps mb-1 leading-none">Current Session</span>
                <h1 className="text-2xl font-light tracking-tight lowercase">AI TRIVIA <span className="font-medium uppercase">CHALLENGE</span></h1>
              </div>
              <div className="flex gap-12 font-light">
                <div className="text-right">
                  <span className="label-caps block mb-1">Points</span>
                  <span className="text-2xl font-light tracking-tight">{state.score * 100}</span>
                </div>
                <div className="text-right">
                  <span className="label-caps block mb-1">Question</span>
                  <span className="text-2xl font-light tracking-tight">
                    {String(state.currentQuestionIndex + 1).padStart(2, '0')}
                    <span className="text-gray-300">/{state.questions.length}</span>
                  </span>
                </div>
              </div>
            </header>

            {/* Host Section */}
            <div className="flex items-start gap-8">
              <div className="w-20 h-20 rounded-full bg-black flex items-center justify-center flex-shrink-0 text-white text-2xl font-serif italic shadow-lg">
                {state.selectedHost?.name.charAt(0)}
              </div>
              <div className="bg-white rounded-[32px] rounded-tl-none p-8 shadow-sm border border-gray-100 flex-1 relative min-h-[120px]">
                <div className="text-[11px] uppercase tracking-[0.15em] text-gray-400 font-bold mb-3">{state.selectedHost?.name} • {state.selectedHost?.accent}</div>
                <p className="text-xl font-light leading-relaxed text-gray-700 italic">
                  "{state.hostCommentary}"
                </p>
              </div>
            </div>

            {/* Question Card */}
            <div className="minimal-card p-12 flex flex-col items-center">
              <div className="w-full max-w-3xl">
                <h2 className="text-4xl font-light text-center mb-16 tracking-tight leading-snug">
                  {state.questions[state.currentQuestionIndex].text}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.questions[state.currentQuestionIndex].options.map((option, idx) => (
                    <button
                      key={idx}
                      id={`option-${idx}`}
                      disabled={state.hostCommentary === 'Thinking...'}
                      onClick={() => handleAnswer(option)}
                      className="w-full py-6 px-10 rounded-2xl border border-gray-100 bg-gray-50 text-left hover:bg-black hover:text-white hover:border-black transition-all group flex justify-between items-center disabled:opacity-50"
                    >
                      <span className="text-lg font-light">{option}</span>
                      <span className="text-[10px] font-bold opacity-0 group-hover:opacity-60 uppercase tracking-widest">Select {String.fromCharCode(65 + idx)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Footer Rails */}
            <footer className="mt-4 flex justify-between items-end border-t border-gray-200 pt-8">
              <div className="flex gap-16">
                <div>
                  <div className="label-caps mb-3">Streak</div>
                  <div className="flex gap-2">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i < state.score ? 'bg-black' : 'bg-gray-200'}`}></div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="label-caps mb-2">Category</div>
                  <div className="text-sm font-medium">{settings.category}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="label-caps mb-1">Host AI Active</div>
                <div className="text-xs font-mono text-green-600 bg-green-50 px-2 py-1 rounded inline-block">SYSTEM_NOMINAL</div>
              </div>
            </footer>
          </motion.div>
        )}

        {/* RESULTS */}
        {state.status === 'result' && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl minimal-card overflow-hidden"
          >
            <div className="bg-black p-12 text-center text-white">
              <span className="label-caps text-gray-500 mb-4 block">Session Summary</span>
              <Trophy size={48} className="mx-auto mb-6 opacity-30" />
              <h2 className="text-7xl font-light tracking-tighter mb-2">
                {state.score}<span className="text-2xl opacity-20 ml-2">pts</span>
              </h2>
              <p className="text-gray-400 font-mono text-[10px] uppercase tracking-[0.3em]">Final Standing</p>
            </div>
            
            <div className="p-12 space-y-10">
              <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 flex gap-6">
                <div className="w-14 h-14 bg-black text-white flex-shrink-0 rounded-full flex items-center justify-center font-serif italic text-xl">
                  {state.selectedHost?.name.charAt(0)}
                </div>
                <div className="space-y-4">
                  <span className="label-caps text-xs">AI FEEDBACK</span>
                  <p className="text-xl font-light italic text-gray-700 leading-relaxed">
                    "{state.hostCommentary}"
                  </p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-4">
                <button
                  id="restart-button"
                  onClick={() => setState(s => ({ ...s, status: 'idle', score: 0, currentQuestionIndex: 0 }))}
                  className="flex-1 py-5 bg-black text-white font-medium rounded-2xl hover:brightness-125 transition-all text-xs font-bold tracking-widest"
                >
                  RESTART SESSION
                </button>
                <button
                  id="new-host-button"
                  onClick={() => setState(s => ({ ...s, status: 'choosing_host', score: 0, currentQuestionIndex: 0, selectedHost: null }))}
                  className="flex-1 py-5 bg-gray-100 text-black font-medium border border-gray-200 rounded-2xl hover:bg-gray-200 transition-all text-xs font-bold tracking-widest"
                >
                  NEW HOST
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

      {/* FOOTER RAILS */}
      <div className="fixed bottom-0 left-0 p-4 font-mono text-[10px] text-gray-400 uppercase tracking-[0.2em] z-10 hidden md:block">
        v1.0.4-aura // status: online
      </div>
      <div className="fixed bottom-0 right-0 p-4 font-mono text-[10px] text-gray-400 uppercase tracking-[0.2em] z-10 hidden md:block">
        <Globe size={10} className="inline mr-2" /> core: gemini-3-flash
      </div>
    </div>
  );
}
