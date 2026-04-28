/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Host {
  id: string;
  name: string;
  personality: string;
  description: string;
  accent: string;
  avatarPrompt: string; // Used for icon/visual inspiration description
}

export interface GameState {
  score: number;
  currentQuestionIndex: number;
  questions: Question[];
  status: 'idle' | 'choosing_host' | 'settings' | 'loading' | 'playing' | 'result';
  selectedHost: Host | null;
  history: {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
  }[];
  hostCommentary: string;
}
