export type EnglishLevel =
  | 'A1-1'
  | 'A1-2'
  | 'A2-1'
  | 'A2-2'
  | 'B1-1'
  | 'B1-2'
  | 'B2-1'
  | 'B2-2'
  | 'C1-1'
  | 'C1-2'
  | 'C2-1'
  | 'C2-2';

export interface VocabularyWord {
  word: string;
  pronunciation: string;
  meaningGeo: string;
  example: string;
}

export interface InteractiveTask {
  question: string;
  type: 'translate' | 'fill-blank' | 'repeat-word' | 'sentence-reorder' | 'free-speech';
  options?: string[];
  correctAnswer: string;
}

export interface TutorResponse {
  replyText: string;
  georgianExplanation: string;
  feedback: string;
  correctedText?: string;
  newWords: VocabularyWord[];
  activeTask?: InteractiveTask;
  avatarExpression: 'neutral' | 'happy' | 'thinking' | 'praising' | 'correcting' | 'surprised';
}

export interface Teacher {
  id: string;
  name: string;
  nameGeo: string;
  avatarUrl: string;
  accent: string;
  bio: string;
  bioGeo: string;
  levelRange: string;
  voiceName: string; // Used for Web Speech API
}

export interface Unit {
  id: number;
  title: string;
  titleGeo: string;
  description: string;
  descriptionGeo: string;
  grammarFocus: string;
  grammarFocusGeo: string;
  vocabulary: VocabularyWord[];
  tasks: InteractiveTask[];
}

export interface LevelCurriculum {
  level: EnglishLevel;
  name: string;
  nameGeo: string;
  bookTitle: string;
  description: string;
  units: Unit[];
}

export interface Message {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  georgianExplanation?: string;
  feedback?: string;
  correctedText?: string;
  newWords?: VocabularyWord[];
  activeTask?: InteractiveTask;
  avatarExpression?: string;
  timestamp: string;
  isVoice?: boolean;
  pronunciationScore?: number;
  targetSentence?: string;
}
