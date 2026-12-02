import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  BookOpen,
  CheckSquare,
  MessageSquare,
  Award,
  ArrowLeft,
  Play,
  RefreshCw,
  Layers,
  Send,
  ChevronRight,
  Check,
  X,
  ShieldAlert,
  Wifi,
  Battery,
  User,
  Heart,
  Globe,
  Star,
  Lightbulb,
  Plus,
  Trash,
  HelpCircle,
  Flame
} from 'lucide-react';

import { CURRICULUM, TEACHERS } from './data/curriculum';
import { TeacherAvatar } from './components/TeacherAvatar';
import { AudioWaveform } from './components/AudioWaveform';
import { EnglishLevel, Message, Teacher, Unit, InteractiveTask, VocabularyWord } from './types';
import { motion } from 'motion/react';

function cleanSpeechResults(results: any): string {
  const parts: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const text = results[i][0].transcript;
    if (!text) continue;
    const trimmed = text.trim();
    if (!trimmed) continue;

    if (parts.length > 0) {
      const last = parts[parts.length - 1];
      const cleanLast = last.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();
      const cleanText = trimmed.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

      const isExtension = cleanText.startsWith(cleanLast) || 
                          cleanText.includes(cleanLast) || 
                          cleanLast.includes(cleanText);

      const wordsLast = cleanLast.split(/\s+/).filter(Boolean);
      const wordsText = cleanText.split(/\s+/).filter(Boolean);

      let matchCount = 0;
      const lastSet = new Set(wordsLast);
      wordsText.forEach(w => {
        if (lastSet.has(w)) matchCount++;
      });

      const overlapRatio = wordsLast.length > 0 ? matchCount / wordsLast.length : 0;

      if (isExtension || overlapRatio > 0.4) {
        if (wordsText.length >= wordsLast.length) {
          parts[parts.length - 1] = trimmed;
        }
        continue;
      }
    }

    parts.push(trimmed);
  }
  return parts.join(' ');
}

function getFuzzyMatchScore(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;

  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const words1 = clean(str1);
  const words2 = clean(str2);

  if (words1.length === 0 || words2.length === 0) return 0;

  // 1. Word overlap (Jaccard similarity)
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  let intersection = 0;
  set2.forEach((w) => {
    if (set1.has(w)) intersection++;
  });

  const jaccard = intersection / Math.max(1, set1.size + set2.size - intersection);

  // 2. Character-level Levenshtein similarity
  const text1 = words1.join(' ');
  const text2 = words2.join(' ');

  const m = text1.length;
  const n = text2.length;
  if (m === 0 || n === 0) return 0;

  const d: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = text1[i - 1] === text2[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1),
        d[i - 1][j - 1] + cost
      );
    }
  }

  const levenshteinDistance = d[m][n];
  const maxLength = Math.max(m, n);
  const levenshteinSimilarity = 1 - levenshteinDistance / maxLength;

  // Weighted average: 60% word-level, 40% char-level
  const finalScore = Math.round((levenshteinSimilarity * 0.4 + jaccard * 0.6) * 100);
  return Math.min(100, Math.max(0, finalScore));
}

function isVoiceFemale(name: string): boolean {
  const lowercase = name.toLowerCase();
  const femaleKeywords = [
    'female', 'woman', 'girl', 'samantha', 'zira', 'hazel', 'emma', 'susan', 
    'heather', 'karen', 'serena', 'moira', 'tessa', 'veena', 'clara', 'fiona', 
    'victoria', 'elizabeth', 'sandra', 'linda', 'mary', 'anna', 'elsa', 'helen',
    'sharon', 'meera', 'mira', 'neha', 'siri', 'cortana', 'alexa'
  ];
  return femaleKeywords.some(keyword => lowercase.includes(keyword));
}

function isVoiceMale(name: string): boolean {
  const lowercase = name.toLowerCase();
  const maleKeywords = [
    'male', 'man', 'boy', 'guy', 'david', 'john', 'george', 'ravi', 'mark', 
    'daniel', 'tom', 'alex', 'fred', 'peter', 'paul', 'samuel', 'james', 
    'robert', 'william', 'michael', 'richard', 'charles', 'joseph', 'brian', 
    'steve', 'ian', 'harry', 'arthur', 'oliver', 'jack', 'charlie'
  ];
  return maleKeywords.some(keyword => lowercase.includes(keyword));
}

function getVoiceForTeacher(voices: SpeechSynthesisVoice[], teacherId: string): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const isFemaleTeacher = teacherId === 'sofia' || teacherId === 'emma';

  // 1. First, try to filter by preferred locale
  let preferredLangs: string[] = [];
  if (teacherId === 'sofia') {
    preferredLangs = ['en-gb', 'en-ie', 'en-au', 'en-nz'];
  } else if (teacherId === 'emma') {
    preferredLangs = ['en-us', 'en-ca'];
  } else {
    preferredLangs = ['en-us', 'en-ca', 'en-gb'];
  }

  // Find voices matching preferred languages
  const localeVoices = voices.filter(v => {
    const langLower = v.lang.toLowerCase();
    return preferredLangs.some(pref => langLower.includes(pref));
  });

  // From those, look for matching gender
  if (localeVoices.length > 0) {
    const genderMatch = localeVoices.find(v => {
      if (isFemaleTeacher) {
        return isVoiceFemale(v.name);
      } else {
        return isVoiceMale(v.name);
      }
    });
    if (genderMatch) return genderMatch;

    // Try any voice that is NOT of the opposite gender
    const nonOppositeMatch = localeVoices.find(v => {
      if (isFemaleTeacher) {
        return !isVoiceMale(v.name);
      } else {
        return !isVoiceFemale(v.name);
      }
    });
    if (nonOppositeMatch) return nonOppositeMatch;

    return localeVoices[0];
  }

  // 2. Try any English voice matching gender
  const englishVoices = voices.filter(v => v.lang.toLowerCase().startsWith('en'));
  if (englishVoices.length > 0) {
    const genderMatch = englishVoices.find(v => {
      if (isFemaleTeacher) {
        return isVoiceFemale(v.name);
      } else {
        return isVoiceMale(v.name);
      }
    });
    if (genderMatch) return genderMatch;

    const nonOppositeMatch = englishVoices.find(v => {
      if (isFemaleTeacher) {
        return !isVoiceMale(v.name);
      } else {
        return !isVoiceFemale(v.name);
      }
    });
    if (nonOppositeMatch) return nonOppositeMatch;

    return englishVoices[0];
  }

  return voices[0] || null;
}

function getLocalDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function App() {
  // General app state
  const [step, setStep] = useState<'setup' | 'calling' | 'active'>('setup');
  const [speechLang, setSpeechLang] = useState<'en' | 'ka'>('en');
  const [selectedLevel, setSelectedLevel] = useState<EnglishLevel>('A1-1');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher>(TEACHERS[0]);
  const [activeUnitIdx, setActiveUnitIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [completedTaskQuestions, setCompletedTaskQuestions] = useState<string[]>([]);
  const [studiedWords, setStudiedWords] = useState<string[]>([]);

  // Dynamic custom added vocabulary mapping Level_UnitId -> VocabularyWord[]
  const [customVocabulary, setCustomVocabulary] = useState<Record<string, VocabularyWord[]>>(() => {
    try {
      const saved = localStorage.getItem('custom_vocabulary_v1');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  // State for stars count (ვარსკვლავები)
  const [stars, setStars] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('stars_count');
      return saved ? parseInt(saved) : 30; // 30 starter stars
    } catch (e) {
      return 30;
    }
  });

  // Daily Streak State (დღიური აქტივობის სერია)
  const [streak, setStreak] = useState<number>(() => {
    try {
      const savedStreak = localStorage.getItem('daily_streak_count');
      const savedDate = localStorage.getItem('last_practice_date');
      if (!savedStreak) return 0;
      const count = parseInt(savedStreak, 10);
      if (!savedDate) return 0;
      
      const todayStr = getLocalDateStr();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = getLocalDateStr(yesterday);

      if (savedDate === todayStr || savedDate === yesterdayStr) {
        return count;
      }
      return 0; // Streak broken
    } catch (e) {
      return 0;
    }
  });

  const [lastPracticeDate, setLastPracticeDate] = useState<string>(() => {
    return localStorage.getItem('last_practice_date') || '';
  });

  const recordPractice = () => {
    const todayStr = getLocalDateStr();
    if (lastPracticeDate === todayStr) {
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateStr(yesterday);

    let newStreak = 1;
    if (lastPracticeDate === yesterdayStr) {
      newStreak = streak + 1;
    }

    setStreak(newStreak);
    setLastPracticeDate(todayStr);
    localStorage.setItem('daily_streak_count', newStreak.toString());
    localStorage.setItem('last_practice_date', todayStr);
    
    // Reward bonus stars
    setStars((prev) => prev + 10);
  };

  // Keep stars in sync with localStorage
  useEffect(() => {
    localStorage.setItem('stars_count', stars.toString());
  }, [stars]);

  // Keep custom vocab in sync with localStorage
  useEffect(() => {
    localStorage.setItem('custom_vocabulary_v1', JSON.stringify(customVocabulary));
  }, [customVocabulary]);

  // Sub-tabs for the Lessons page
  const [lessonsSubTab, setLessonsSubTab] = useState<'dictionary' | 'study' | 'quiz'>('dictionary');

  // Add word form states
  const [newWord, setNewWord] = useState<string>('');
  const [newPronunciation, setNewPronunciation] = useState<string>('');
  const [newMeaningGeo, setNewMeaningGeo] = useState<string>('');
  const [newExample, setNewExample] = useState<string>('');
  const [customWordError, setCustomWordError] = useState<string>('');

  // Study Flashcard Mode states
  const [studyCardIdx, setStudyCardIdx] = useState<number>(0);
  const [studyCardFlipped, setStudyCardFlipped] = useState<boolean>(false);

  // Vocabulary Quiz Mode states
  const [quizActive, setQuizActive] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizTypedAnswer, setQuizTypedAnswer] = useState<string>('');
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; msg: string } | null>(null);
  const [quizSelectedOption, setQuizSelectedOption] = useState<string | null>(null);
  const [quizStarsChange, setQuizStarsChange] = useState<number>(0);
  const [quizStats, setQuizStats] = useState<{ correct: number; total: number; starsEarned: number } | null>(null);
  const [quizHintBought, setQuizHintBought] = useState<boolean>(false);

  // Active task hint state
  const [taskHintText, setTaskHintText] = useState<string>('');

  // Reset progress when unit or level changes
  useEffect(() => {
    setCompletedTaskQuestions([]);
    setStudiedWords([]);
    setLessonsSubTab('dictionary');
    setQuizActive(false);
    setQuizStats(null);
  }, [selectedLevel, activeUnitIdx]);

  // Automatically update unit vocabulary based on selected level, unit index, and custom additions
  useEffect(() => {
    const currentLevelData = CURRICULUM.find((c) => c.level === selectedLevel)!;
    const currentUnit = currentLevelData.units[activeUnitIdx] || currentLevelData.units[0];
    if (currentUnit) {
      const unitKey = `${selectedLevel}_${currentUnit.id}`;
      const custom = customVocabulary[unitKey] || [];
      setUnitVocabulary([...(currentUnit.vocabulary || []), ...custom]);
    }
  }, [selectedLevel, activeUnitIdx, customVocabulary]);

  // Conversation states
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [activeTask, setActiveTask] = useState<InteractiveTask | undefined>(undefined);
  const [unitVocabulary, setUnitVocabulary] = useState<VocabularyWord[]>([]);

  // Reset hints when active task changes
  useEffect(() => {
    setTaskHintText('');
  }, [activeTask]);

  // Call & Audio control states
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [latestTutorText, setLatestTutorText] = useState<string>('');
  const [latestTutorTranslation, setLatestTutorTranslation] = useState<string>('');
  const [avatarExpression, setAvatarExpression] = useState<'neutral' | 'happy' | 'thinking' | 'praising' | 'correcting' | 'surprised'>('neutral');

  // Interface states
  const [activeTab, setActiveTab] = useState<'avatar' | 'call' | 'lessons' | 'tasks' | 'chat'>('avatar');
  const [callDuration, setCallDuration] = useState<number>(0);
  const [clockTime, setClockTime] = useState<string>('00:00');
  
  // Interactive Task inputs
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [reorderWords, setReorderWords] = useState<string[]>([]);
  const [reorderInput, setReorderInput] = useState<string[]>([]);
  const [taskFeedback, setTaskFeedback] = useState<{ isCorrect: boolean; msg: string } | null>(null);

  // Refs for auto-scroll and browser APIs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const recognitionEnRef = useRef<any>(null);
  const recognitionKaRef = useRef<any>(null);
  const isListeningEnRef = useRef<boolean>(false);
  const isListeningKaRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sendMessageRef = useRef<any>(null);
  const latestTranscriptRef = useRef<string>('');
  const isPressingMic = useRef<boolean>(false);
  const transcriptEnRef = useRef<string>('');
  const transcriptKaRef = useRef<string>('');
  const voiceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Keep sendMessageRef completely fresh on every render
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  });

  // Load level-appropriate teacher automatically when level changes
  useEffect(() => {
    if (selectedLevel.startsWith('A')) {
      setSelectedTeacher(TEACHERS[0]); // Sofia
    } else if (selectedLevel.startsWith('B')) {
      setSelectedTeacher(TEACHERS[1]); // Emma
    } else {
      setSelectedTeacher(TEACHERS[2]); // John
    }
  }, [selectedLevel]);

  // Real-time digital clock for status bar (UTC 2026-07-10T03:52:43-07:00 formatted)
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getUTCHours();
      let minutes = now.getUTCMinutes();
      // Adjust to some local timezone or standard format
      const hStr = hours.toString().padStart(2, '0');
      const mStr = minutes.toString().padStart(2, '0');
      setClockTime(`${hStr}:${mStr}`);
    };
    updateClock();
    const clockInterval = setInterval(updateClock, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // Call timer effect
  useEffect(() => {
    if (step === 'active') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [step]);

  // Speech Synthesis & Recognition API Initialization
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
      const updateVoices = () => {
        if (synthRef.current) {
          setAvailableVoices(synthRef.current.getVoices());
        }
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Handle Level curriculum retrieval
  const currentLevelData = CURRICULUM.find((c) => c.level === selectedLevel)!;
  const currentUnit = currentLevelData.units[activeUnitIdx] || currentLevelData.units[0];

  // Helper: Speak text out loud using browser synthesis with dual-language capabilities
  const speakTutor = (textToSpeak: string) => {
    if (!synthRef.current || !isVoiceEnabled) return;

    // Cancel any active speech first
    synthRef.current.cancel();

    // Split the text into sentences to determine language dynamically for each sentence
    const sentences = textToSpeak.split(/(?<=[.!?])\s+/);
    const voicesList = availableVoices.length > 0 ? availableVoices : synthRef.current.getVoices();

    // Find proper English voice matching the teacher's gender/accent description
    const englishVoice = getVoiceForTeacher(voicesList, selectedTeacher.id);

    // Try to find a Georgian voice if any exists, otherwise use system default
    const georgianVoice = voicesList.find(v => v.lang.includes('ka-GE') || v.lang.includes('ka')) || null;

    let activeUtterancesCount = 0;

    sentences.forEach((sentence) => {
      const trimmed = sentence.trim();
      if (!trimmed) return;

      const isGeorgian = /[\u10D0-\u10FA]/.test(trimmed);
      const utterance = new SpeechSynthesisUtterance(trimmed);

      if (isGeorgian) {
        if (georgianVoice) {
          utterance.voice = georgianVoice;
        }
        utterance.rate = 0.95;
      } else {
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
        if (selectedTeacher.id === 'sofia') {
          utterance.rate = 0.8; // Slow for beginners
        } else if (selectedTeacher.id === 'emma') {
          utterance.rate = 0.95;
        } else {
          utterance.rate = 1.0;
        }
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        activeUtterancesCount--;
        if (activeUtterancesCount <= 0) {
          setIsSpeaking(false);
        }
      };

      utterance.onerror = () => {
        activeUtterancesCount--;
        if (activeUtterancesCount <= 0) {
          setIsSpeaking(false);
        }
      };

      activeUtterancesCount++;
      synthRef.current!.speak(utterance);
    });
  };

  // Trigger Speech Recognition microphone capture (onMouseDown/onTouchStart)
  const handleVoiceStart = () => {
    // 1. Cancel tutor speech immediately!
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (voiceTimeoutRef.current) {
      clearTimeout(voiceTimeoutRef.current);
      voiceTimeoutRef.current = null;
    }

    setIsHolding(true);
    isPressingMic.current = true;
    setInputText('');
    latestTranscriptRef.current = '';
    transcriptEnRef.current = '';
    transcriptKaRef.current = '';

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const interruptTutorSpeech = () => {
          if (synthRef.current && (synthRef.current.speaking || synthRef.current.pending)) {
            synthRef.current.cancel();
            setIsSpeaking(false);
          }
        };

        if (speechLang === 'en') {
          const recEn = new SpeechRecognition();
          recEn.lang = 'en-US';
          recEn.interimResults = true;
          recEn.continuous = false;
          recEn.maxAlternatives = 1;

          recEn.onsoundstart = interruptTutorSpeech;
          recEn.onspeechstart = interruptTutorSpeech;

          recEn.onstart = () => {
            isListeningEnRef.current = true;
            setIsListening(true);
          };

          recEn.onresult = (event: any) => {
            interruptTutorSpeech();
            const cleaned = cleanSpeechResults(event.results);
            transcriptEnRef.current = cleaned;
            setInputText(cleaned);
            latestTranscriptRef.current = cleaned;
          };

          recEn.onerror = (event: any) => {
            console.warn('English speech recognition error:', event.error);
          };

          recEn.onend = () => {
            isListeningEnRef.current = false;
            setIsListening(false);
          };

          recognitionEnRef.current = recEn;
          recEn.start();
        } else {
          const recKa = new SpeechRecognition();
          recKa.lang = 'ka-GE';
          recKa.interimResults = true;
          recKa.continuous = false;
          recKa.maxAlternatives = 1;

          recKa.onsoundstart = interruptTutorSpeech;
          recKa.onspeechstart = interruptTutorSpeech;

          recKa.onstart = () => {
            isListeningKaRef.current = true;
            setIsListening(true);
          };

          recKa.onresult = (event: any) => {
            interruptTutorSpeech();
            const cleaned = cleanSpeechResults(event.results);
            transcriptKaRef.current = cleaned;
            setInputText(cleaned);
            latestTranscriptRef.current = cleaned;
          };

          recKa.onerror = (event: any) => {
            console.warn('Georgian speech recognition error:', event.error);
          };

          recKa.onend = () => {
            isListeningKaRef.current = false;
            setIsListening(false);
          };

          recognitionKaRef.current = recKa;
          recKa.start();
        }
      } catch (err) {
        console.warn('Could not start fresh on-demand speech recognition:', err);
      }
    } else {
      alert('მიკროფონის ფუნქციისთვის გთხოვთ გამოიყენოთ Chrome ან Safari ბრაუზერი.');
    }
  };

  // Stop recording and send the spoken words (onMouseUp/onTouchEnd/onMouseLeave)
  const handleVoiceEnd = () => {
    if (!isPressingMic.current) return;
    isPressingMic.current = false;
    setIsHolding(false);

    if (voiceTimeoutRef.current) {
      clearTimeout(voiceTimeoutRef.current);
    }

    // Give a small delay for Speech Recognition to process any final pending utterance
    voiceTimeoutRef.current = setTimeout(() => {
      try {
        if (speechLang === 'en') {
          recognitionEnRef.current?.stop();
        } else {
          recognitionKaRef.current?.stop();
        }
      } catch(e){}

      const finalSpeechText = latestTranscriptRef.current || inputText;
      if (finalSpeechText.trim()) {
        sendMessage(finalSpeechText);
      }
      latestTranscriptRef.current = '';
      transcriptEnRef.current = '';
      transcriptKaRef.current = '';
    }, 350);
  };

  // Dial teacher call screen transitions
  const startCall = () => {
    setStep('calling');
    setMessages([]);
    setCallDuration(0);
    setScore(0);
    setActiveTab('avatar');
    setTaskFeedback(null);
    setSelectedOption(null);
    setUnitVocabulary(currentUnit.vocabulary);

    // Pick first task from the unit curriculum as initial
    const firstTask = currentUnit.tasks[0];
    setActiveTask(firstTask);
    if (firstTask && firstTask.type === 'sentence-reorder') {
      const words = firstTask.options || firstTask.correctAnswer.split(' ');
      // Shuffle words
      setReorderWords([...words].sort(() => Math.random() - 0.5));
      setReorderInput([]);
    }

    // Dial ring simulation
    setTimeout(() => {
      setStep('active');
      triggerFirstTutorTurn();
    }, 2200);
  };

  // Welcome speech of the teacher when starting the call
  const triggerFirstTutorTurn = async () => {
    setIsThinking(true);
    setAvatarExpression('happy');

    // Simulated initial message from teacher to kickstart
    setTimeout(() => {
      let initialText = '';
      let initialTranslation = '';
      let initialGeoEx = '';

      if (selectedLevel.startsWith('A')) {
        initialText = `Hello! Welcome to our English class. I am your teacher, Sofia. Today, we will study "${currentUnit.title}". Are you ready to speak English with me?`;
        initialTranslation = `გამარჯობა! კეთილი იყოს შენი მობრძანება ჩვენს ინგლისურის გაკვეთილზე. მე ვარ შენი მასწავლებელი სოფია. დღეს ჩვენ ვისწავლით თემას: "${currentUnit.titleGeo}". მზად ხარ ჩემთან ერთად სავარჯიშოდ?`;
        initialGeoEx = `თემა: ${currentUnit.titleGeo}. გრამატიკა: ${currentUnit.grammarFocusGeo}.`;
      } else if (selectedLevel.startsWith('B')) {
        initialText = `Hi there! I am Emma. Great to have you in this session for level ${selectedLevel}. Let's dive straight into "${currentUnit.title}" and brush up on "${currentUnit.grammarFocus}". Ready to talk?`;
        initialTranslation = `გამარჯობა! მე ვარ ემა. ძალიან მიხარია, რომ აქ ხარ ${selectedLevel} დონისთვის. მოდი პირდაპირ გადავიდეთ თემაზე "${currentUnit.titleGeo}" და გავიმეოროთ "${currentUnit.grammarFocusGeo}". საუბრისთვის მზად ხარ?`;
        initialGeoEx = `ემა საუბრობს ძირითადად ინგლისურად. თემა: ${currentUnit.titleGeo}.`;
      } else {
        initialText = `Hello. This is John. Welcome to our advanced session. Today's focus is on "${currentUnit.title}", specifically diving into "${currentUnit.grammarFocus}". I expect you to express yourself fully without translating in your head. Let's start.`;
        initialTranslation = `გამარჯობა, მე ვარ ჯონი. კეთილი იყოს შენი მობრძანება უმაღლეს დონეზე. დღევანდელი თემაა "${currentUnit.titleGeo}" და გრამატიკა "${currentUnit.grammarFocusGeo}". ველოდები, რომ აზრებს პირდაპირ ინგლისურად ჩამოაყალიბებ.`;
        initialGeoEx = `ჯონი გელაპარაკებათ როგორც ნეითივი. იფიქრეთ ინგლისურად!`;
      }

      const initialMessage: Message = {
        id: 'init-msg',
        sender: 'tutor',
        text: initialText,
        georgianExplanation: initialGeoEx,
        feedback: 'კავშირი წარმატებით დამყარდა!',
        activeTask: currentUnit.tasks[0],
        avatarExpression: 'happy',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages([initialMessage]);
      setLatestTutorText(initialText);
      setLatestTutorTranslation(initialTranslation);
      setIsThinking(false);

      // Speak welcome speech
      setTimeout(() => {
        speakTutor(initialText);
      }, 500);

    }, 800);
  };

  // Stop current call and revert to onboarding
  const endCall = () => {
    if (synthRef.current) synthRef.current.cancel();
    setStep('setup');
    setMessages([]);
    setCallDuration(0);
    setActiveTab('avatar');
  };

  // Submit User Message/Answer to Backend API proxy
  const sendMessage = async (overrideText?: string) => {
    const textToSend = overrideText || inputText;
    if (!textToSend.trim()) return;

    recordPractice();

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (isListening) {
      try { recognitionEnRef.current?.stop(); } catch(e){}
      try { recognitionKaRef.current?.stop(); } catch(e){}
    }

    // Calculate pronunciation match score if it's a voice message and there's a target sentence
    const isVoiceMsg = isListening || !!overrideText;
    const target = activeTask?.correctAnswer || '';
    let pronunciationScore: number | undefined = undefined;
    let targetSentence: string | undefined = undefined;

    if (isVoiceMsg && target) {
      pronunciationScore = getFuzzyMatchScore(textToSend, target);
      targetSentence = target;
    }

    // Create user message object
    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVoice: isVoiceMsg,
      pronunciationScore,
      targetSentence
    };

    setMessages((prev) => [...prev, userMsg]);
    if (activeTask && !completedTaskQuestions.includes(activeTask.question)) {
      setCompletedTaskQuestions((prev) => [...prev, activeTask.question]);
    }
    setInputText('');
    setIsThinking(true);
    setAvatarExpression('thinking');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages,
          level: selectedLevel,
          unitTitle: currentUnit.title,
          unitTitleGeo: currentUnit.titleGeo,
          grammarFocus: currentUnit.grammarFocus,
          grammarFocusGeo: currentUnit.grammarFocusGeo,
          teacher: selectedTeacher,
          activeTask: activeTask
        })
      });

      const data = await response.json();

      // Handle server response
      const tutorMsg: Message = {
        id: `tut-${Date.now()}`,
        sender: 'tutor',
        text: data.replyText,
        georgianExplanation: data.georgianExplanation,
        feedback: data.feedback,
        correctedText: data.correctedText,
        newWords: data.newWords,
        activeTask: data.activeTask,
        avatarExpression: data.avatarExpression,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, tutorMsg]);
      setLatestTutorText(data.replyText);
      setLatestTutorTranslation(data.georgianExplanation);
      setAvatarExpression(data.avatarExpression || 'neutral');

      // Update stars based on correction for active translate/repeat task
      if (activeTask && (activeTask.type === 'translate' || activeTask.type === 'repeat-word')) {
        if (data.correctedText) {
          setStars((prev) => Math.max(0, prev - 2));
        } else {
          setStars((prev) => prev + 5);
        }
      }

      // Update active task if returned by AI tutor
      if (data.activeTask) {
        setActiveTask(data.activeTask);
        setSelectedOption(null);
        setTaskFeedback(null);
        
        // If it's a reordering task, split the words for the UI
        if (data.activeTask.type === 'sentence-reorder') {
          const rawWords = data.activeTask.options || data.activeTask.correctAnswer.split(' ');
          // Shuffled
          setReorderWords([...rawWords].sort(() => Math.random() - 0.5));
          setReorderInput([]);
        }
      }

      // Add newly introduced vocabulary words to the active unit word list
      if (data.newWords && data.newWords.length > 0) {
        setUnitVocabulary((prev) => {
          const existing = new Set(prev.map((w) => w.word.toLowerCase()));
          const filteredNew = data.newWords.filter((w: VocabularyWord) => !existing.has(w.word.toLowerCase()));
          return [...prev, ...filteredNew];
        });
      }

      setIsThinking(false);

      // Trigger automatic speak
      setTimeout(() => {
        speakTutor(data.replyText);
      }, 200);

    } catch (err) {
      console.error(err);
      setIsThinking(false);
      setAvatarExpression('surprised');
    }
  };

  // Handle user completing a multiple-choice task
  const handleOptionSelect = (option: string) => {
    setSelectedOption(option);
    const isCorrect = option.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"") === 
                      activeTask?.correctAnswer.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
    
    if (isCorrect) {
      setScore((prev) => prev + 1);
      setStars((prev) => prev + 5);
      if (activeTask && !completedTaskQuestions.includes(activeTask.question)) {
        setCompletedTaskQuestions((prev) => [...prev, activeTask.question]);
      }
      setTaskFeedback({
        isCorrect: true,
        msg: 'სწორია! ყოჩაღ! 🎉 +5 ⭐'
      });
      setAvatarExpression('praising');
      // Speak praise
      speakTutor("Perfect answer! Well done.");
    } else {
      setStars((prev) => Math.max(0, prev - 2));
      setTaskFeedback({
        isCorrect: false,
        msg: `სცადე თავიდან. სწორი პასუხია: "${activeTask?.correctAnswer}" -2 ⭐`
      });
      setAvatarExpression('correcting');
      speakTutor("Not quite, but good try. Let's look at the answer.");
    }

    // Submit answer to conversational log after 1.5 seconds
    setTimeout(() => {
      sendMessage(`My answer is: "${option}"`);
    }, 2000);
  };

  // Word reordering interactions
  const handleWordClick = (word: string, index: number) => {
    setReorderInput((prev) => [...prev, word]);
    setReorderWords((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveReorderWord = (word: string, index: number) => {
    setReorderWords((prev) => [...prev, word]);
    setReorderInput((prev) => prev.filter((_, i) => i !== index));
  };

  const submitReorderTask = () => {
    const finalSentence = reorderInput.join(' ');
    const isCorrect = finalSentence.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"") === 
                      activeTask?.correctAnswer.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");

    if (isCorrect) {
       setScore((prev) => prev + 1);
       setStars((prev) => prev + 5);
       if (activeTask && !completedTaskQuestions.includes(activeTask.question)) {
         setCompletedTaskQuestions((prev) => [...prev, activeTask.question]);
       }
       setTaskFeedback({
         isCorrect: true,
         msg: 'სრულყოფილი წინადადებაა! საუცხოოა! 🌟 +5 ⭐'
       });
      setAvatarExpression('praising');
      speakTutor("Spot on! That is a grammatically perfect sentence structure.");
    } else {
      setStars((prev) => Math.max(0, prev - 2));
      setTaskFeedback({
        isCorrect: false,
        msg: `არასწორი წყობაა. სწორია: "${activeTask?.correctAnswer}" -2 ⭐`
      });
      setAvatarExpression('correcting');
      speakTutor("That is incorrect sentence structure. Let's fix it.");
    }

    setTimeout(() => {
      sendMessage(finalSentence);
    }, 2200);
  };

  // Replay voice pronunciation of individual words
  const speakIndividualWord = (wordText: string) => {
    recordPractice();

    if (!synthRef.current) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(wordText);
    const voices = synthRef.current.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    if (englishVoice) utterance.voice = englishVoice;
    utterance.rate = 0.85;
    synthRef.current.speak(utterance);

    // Track studied words
    if (!studiedWords.includes(wordText)) {
      setStudiedWords((prev) => [...prev, wordText]);
    }
  };

  // Format active call seconds to clock minutes/seconds (00:00)
  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Add custom word to current level & unit vocabulary
  const addCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomWordError('');
    
    const wordClean = newWord.trim();
    const meaningClean = newMeaningGeo.trim();

    if (!wordClean) {
      setCustomWordError('გთხოვთ შეიყვანოთ სიტყვა ინგლისურად.');
      return;
    }
    if (!meaningClean) {
      setCustomWordError('გთხოვთ შეიყვანოთ ქართული თარგმანი.');
      return;
    }

    const currentLevelData = CURRICULUM.find((c) => c.level === selectedLevel)!;
    const currentUnit = currentLevelData.units[activeUnitIdx] || currentLevelData.units[0];
    const unitKey = `${selectedLevel}_${currentUnit.id}`;
    
    // Check if word already exists (in static or custom)
    const existingStatic = (currentUnit.vocabulary || []).some(w => w.word.toLowerCase() === wordClean.toLowerCase());
    const existingCustom = (customVocabulary[unitKey] || []).some(w => w.word.toLowerCase() === wordClean.toLowerCase());
    
    if (existingStatic || existingCustom) {
      setCustomWordError('ეს სიტყვა უკვე არსებობს ამ თავის ლექსიკონში.');
      return;
    }

    let pron = newPronunciation.trim();
    if (!pron) {
      pron = wordClean.toLowerCase();
    }

    const newVocabItem: VocabularyWord = {
      word: wordClean,
      pronunciation: pron,
      meaningGeo: meaningClean,
      example: newExample.trim() || `This is a custom word: ${wordClean}.`
    };

    setCustomVocabulary((prev) => {
      const existing = prev[unitKey] || [];
      return {
        ...prev,
        [unitKey]: [...existing, newVocabItem]
      };
    });

    // Reset fields
    setNewWord('');
    setNewPronunciation('');
    setNewMeaningGeo('');
    setNewExample('');
    
    // Reward for expansion!
    setStars((prev) => prev + 2);
  };

  // Delete custom word from current level & unit vocabulary
  const deleteCustomWord = (wordText: string) => {
    const currentLevelData = CURRICULUM.find((c) => c.level === selectedLevel)!;
    const currentUnit = currentLevelData.units[activeUnitIdx] || currentLevelData.units[0];
    const unitKey = `${selectedLevel}_${currentUnit.id}`;
    
    setCustomVocabulary((prev) => {
      const existing = prev[unitKey] || [];
      const updated = existing.filter((w) => w.word !== wordText);
      return {
        ...prev,
        [unitKey]: updated
      };
    });
  };

  // Build a randomized vocabulary quiz combining native and custom words
  const startVocabularyQuiz = () => {
    const currentLevelData = CURRICULUM.find((c) => c.level === selectedLevel)!;
    const currentUnit = currentLevelData.units[activeUnitIdx] || currentLevelData.units[0];
    const unitKey = `${selectedLevel}_${currentUnit.id}`;
    const custom = customVocabulary[unitKey] || [];
    const pool = [...(currentUnit.vocabulary || []), ...custom];
    
    if (pool.length < 2) {
      alert('ტესტის დასაწყებად ლექსიკონში მინიმუმ 2 სიტყვაა საჭირო! გთხოვთ, ჯერ დაამატოთ სიტყვები.');
      return;
    }

    const generated: any[] = [];
    const numQuestions = Math.min(8, pool.length * 2);
    const shuffledPool = [...pool].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < numQuestions; i++) {
      const targetWord = shuffledPool[i % shuffledPool.length];
      
      // Randomize types: 0: English to Georgian, 1: Georgian to English, 2: Manual spelling (typing)
      const typeRand = Math.floor(Math.random() * 3);
      let qType: 'eng-to-geo' | 'geo-to-eng' | 'spelling' = 'eng-to-geo';
      if (typeRand === 1) qType = 'geo-to-eng';
      else if (typeRand === 2) qType = 'spelling';
      
      let options: string[] = [];
      if (qType === 'eng-to-geo') {
        const wrongMeanings = pool
          .filter(w => w.word !== targetWord.word)
          .map(w => w.meaningGeo);
        const uniqueWrong = Array.from(new Set(wrongMeanings)).sort(() => Math.random() - 0.5);
        options = [targetWord.meaningGeo, ...uniqueWrong.slice(0, 3)].sort(() => Math.random() - 0.5);
      } else if (qType === 'geo-to-eng') {
        const wrongWords = pool
          .filter(w => w.word !== targetWord.word)
          .map(w => w.word);
        const uniqueWrong = Array.from(new Set(wrongWords)).sort(() => Math.random() - 0.5);
        options = [targetWord.word, ...uniqueWrong.slice(0, 3)].sort(() => Math.random() - 0.5);
      }
      
      generated.push({
        targetWord,
        type: qType,
        options,
        correctAnswer: qType === 'eng-to-geo' ? targetWord.meaningGeo : targetWord.word
      });
    }
    
    setQuizQuestions(generated);
    setQuizIdx(0);
    setQuizTypedAnswer('');
    setQuizFeedback(null);
    setQuizSelectedOption(null);
    setQuizHintBought(false);
    setQuizStats(null);
    setQuizActive(true);
  };

  // Submit answer for active quiz question
  const submitQuizAnswer = (selectedOrTyped: string) => {
    if (quizFeedback) return; // already answered
    
    recordPractice();
    
    const question = quizQuestions[quizIdx];
    const isSpelling = question.type === 'spelling';
    
    let isCorrect = false;
    if (isSpelling) {
      isCorrect = selectedOrTyped.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "") === 
                  question.correctAnswer.trim().toLowerCase().replace(/[^a-zA-Z0-9]/g, "");
    } else {
      isCorrect = selectedOrTyped.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
    }
    
    if (isSpelling) {
      setQuizTypedAnswer(selectedOrTyped);
    } else {
      setQuizSelectedOption(selectedOrTyped);
    }
    
    let starsGained = 0;
    if (isCorrect) {
      starsGained = 10;
      setStars((prev) => prev + 10);
      setQuizFeedback({
        isCorrect: true,
        msg: 'სწორია! ყოჩაღ! 🎉 +10 ⭐'
      });
    } else {
      starsGained = -4;
      setStars((prev) => Math.max(0, prev - 4));
      setQuizFeedback({
        isCorrect: false,
        msg: `არასწორია. სწორი პასუხია: "${question.correctAnswer}" ❌ -4 ⭐`
      });
    }
    setQuizStarsChange(starsGained);
  };

  // Buy a hint for the active quiz question (10 stars)
  const buyQuizHint = () => {
    if (quizHintBought) return;
    if (stars < 10) {
      alert('არ გაქვს საკმარისი ვარსკვლავები მინიშნების საყიდლად! 🌟');
      return;
    }
    
    setStars((prev) => Math.max(0, prev - 10));
    setQuizHintBought(true);
  };

  // Move to next question or complete quiz
  const nextQuizQuestion = () => {
    const question = quizQuestions[quizIdx];
    const wasCorrect = quizFeedback?.isCorrect || false;
    
    // Update stats
    const currentCorrect = (quizStats?.correct || 0) + (wasCorrect ? 1 : 0);
    const currentStarsEarned = (quizStats?.starsEarned || 0) + quizStarsChange - (quizHintBought ? 10 : 0);
    const updatedStats = {
      correct: currentCorrect,
      total: quizQuestions.length,
      starsEarned: currentStarsEarned
    };
    setQuizStats(updatedStats);

    if (quizIdx + 1 < quizQuestions.length) {
      setQuizIdx((prev) => prev + 1);
      setQuizTypedAnswer('');
      setQuizFeedback(null);
      setQuizSelectedOption(null);
      setQuizHintBought(false);
    } else {
      // Completed last question
      setQuizActive(false);
    }
  };

  // Buy a hint for the active speech/sentence homework task (10 stars)
  const handleBuyTaskHint = () => {
    if (!activeTask) return;
    if (taskHintText) return; // hint already bought/revealed
    
    if (stars < 10) {
      alert('არ გაქვს საკმარისი ვარსკვლავები მინიშნების საყიდლად! 🌟');
      return;
    }
    
    setStars((prev) => Math.max(0, prev - 10));
    
    let hint = '';
    if (activeTask.type === 'fill-blank') {
      hint = `პირველი ასოა: "${activeTask.correctAnswer.slice(0, 1)}..." და პასუხი შედგება ${activeTask.correctAnswer.length} ასოსგან`;
    } else if (activeTask.type === 'translate') {
      const words = activeTask.correctAnswer.split(' ');
      hint = `იწყება სიტყვებით: "${words.slice(0, 2).join(' ')}..."`;
    } else if (activeTask.type === 'sentence-reorder') {
      const words = activeTask.correctAnswer.split(' ');
      hint = `პირველი სიტყვაა: "${words[0]}" და მეორეა: "${words[1] || ''}"`;
    } else {
      hint = `სწორი პასუხი იწყება: "${activeTask.correctAnswer.slice(0, 3)}..."`;
    }
    setTaskHintText(hint);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-0 md:p-6 text-white font-sans antialiased overflow-x-hidden selection:bg-pink-500 selection:text-white">
      
      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* SETUP / LEVEL SELECT SCREEN */}
      {step === 'setup' && (
        <div className="w-full max-w-4xl bg-slate-800/80 backdrop-blur-xl border border-slate-700/60 rounded-none md:rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden transition-all duration-300">
          
          {/* HEADER HERO */}
          <div className="text-center mb-8 relative z-10 flex flex-col items-center">
            <div className="flex items-center gap-2.5 mb-3 flex-wrap justify-center">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-widest bg-pink-500/20 text-pink-400 rounded-full border border-pink-500/30">
                AI English Academy
              </span>
              
              {/* Daily Streak Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full shadow-sm" title="ყოველდღიური აქტივობის სერია">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
                <span>{streak} დღე (Streak)</span>
              </div>

              {/* Stars Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-pink-500/15 text-pink-300 border border-pink-500/20 rounded-full shadow-sm" title="შენი ვარსკვლავები">
                <Star className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                <span>{stars} ⭐</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-pink-300 bg-clip-text text-transparent">
              ვირტუალური მასწავლებელი
            </h1>
            <p className="text-slate-400 mt-3 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
              ისწავლე ინგლისურად აზროვნება, გამართული საუბარი და წინადადებების სწორი დაწყობა საუკეთესო წიგნების მიხედვით.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
            
            {/* LEVEL SELECTOR PANEL */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 mb-2 text-pink-400 font-semibold">
                <Layers className="w-5 h-5" />
                <h2>აირჩიე შენი დონე (A1-1 -დან C2-2 -მდე)</h2>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
                {CURRICULUM.map((curr) => (
                  <button
                    key={curr.level}
                    onClick={() => setSelectedLevel(curr.level)}
                    className={`flex flex-col text-left p-3 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      selectedLevel === curr.level
                        ? 'bg-pink-500/20 border-pink-500 text-white shadow-lg shadow-pink-500/10'
                        : 'bg-slate-900/60 border-slate-700 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-mono text-pink-400 font-bold">{curr.level}</span>
                    <span className="font-bold text-sm mt-1 truncate">{curr.nameGeo}</span>
                    <span className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">{curr.bookTitle}</span>
                  </button>
                ))}
              </div>

              {/* CURRICULUM SYLLABUS CARD */}
              <div className="bg-slate-900/40 border border-slate-700/50 rounded-2xl p-4 mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-pink-300 text-xs font-bold">
                    <BookOpen className="w-4 h-4" />
                    <span>მიმდინარე სახელმძღვანელო:</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                    {currentLevelData.bookTitle}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-100">{currentLevelData.name}</h3>
                  <p className="text-slate-400 text-xs mt-1">{currentLevelData.description}</p>
                </div>

                {/* Chapters list preview */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <span className="text-slate-500 text-[10px] uppercase tracking-wider block">სწავლის თემები:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentLevelData.units.map((unit, idx) => (
                      <div
                        key={unit.id}
                        onClick={() => setActiveUnitIdx(idx)}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                          activeUnitIdx === idx ? 'bg-pink-500/10 border border-pink-500/40 text-pink-300' : 'bg-slate-800/40 border border-transparent text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">Unit {unit.id}: {unit.titleGeo}</span>
                        {activeUnitIdx === idx && <Check className="w-3.5 h-3.5 shrink-0 ml-1" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* TEACHER PROFILE PANEL */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 text-emerald-400 font-semibold">
                  <User className="w-5 h-5" />
                  <h2>შენი ვირტუალური რეპეტიტორი</h2>
                </div>

                {/* Selected teacher card */}
                <div className="bg-gradient-to-b from-slate-900/80 to-slate-900/40 border border-slate-700 rounded-3xl p-5 space-y-4 text-center relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3">
                    <span className="bg-pink-500/20 text-pink-400 text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-pink-500/30">
                      Level: {selectedTeacher.levelRange}
                    </span>
                  </div>

                  {/* Visual teacher preview icon */}
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-emerald-500/30 bg-slate-800 flex items-center justify-center p-1 shadow-lg shadow-emerald-500/5 transition-transform duration-500 group-hover:scale-105">
                    <TeacherAvatar
                      teacherId={selectedTeacher.id}
                      expression="happy"
                      isSpeaking={false}
                      isThinking={false}
                      isListening={false}
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-white">{selectedTeacher.name} ({selectedTeacher.nameGeo})</h3>
                    <p className="text-xs text-emerald-400 font-mono mt-1">{selectedTeacher.accent}</p>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed max-w-sm mx-auto">
                    "{selectedTeacher.bioGeo}"
                  </p>

                  <div className="border-t border-slate-800 pt-3 flex items-center justify-center gap-4 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> ხმოვანი რეჟიმი</span>
                    <span className="flex items-center gap-1"><Mic className="w-3.5 h-3.5" /> მიკროფონის მხარდაჭერა</span>
                  </div>
                </div>
              </div>

              {/* LAUNCH CALL BUTTON */}
              <button
                onClick={startCall}
                className="w-full mt-6 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white font-extrabold py-4 px-6 rounded-2xl shadow-xl shadow-pink-500/20 hover:shadow-pink-500/30 cursor-pointer flex items-center justify-center gap-3 group transition-all duration-300 hover:brightness-110 active:scale-95"
              >
                <Phone className="w-5 h-5 fill-white animate-bounce group-hover:rotate-12 transition-transform" />
                <span className="text-base tracking-wide">ზარის დაწყება (Start Call)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALING RINGING SIMULATOR */}
      {step === 'calling' && (
        <div className="w-full md:max-w-[400px] h-screen md:h-[720px] bg-slate-950 border border-slate-800 rounded-none md:rounded-[48px] overflow-hidden flex flex-col justify-between p-6 md:p-8 relative shadow-2xl">
          
          {/* TOP PHONE STATUS BAR */}
          <div className="flex items-center justify-between text-slate-400 text-xs px-2 select-none">
            <span className="font-semibold tracking-wider">{clockTime}</span>
            <div className="w-20 h-5 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-3" />
            <div className="flex items-center gap-1.5 z-10">
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>

          <div className="text-center mt-12">
            <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 animate-pulse">
              ვიდეო ზარი...
            </span>
            <h2 className="text-2xl font-black mt-2 text-white">
              {selectedTeacher.name}
            </h2>
            <p className="text-slate-500 text-xs mt-1">
              {selectedTeacher.accent}
            </p>
          </div>

          {/* Pulsing profile frame */}
          <div className="relative my-auto flex items-center justify-center">
            <div className="absolute w-44 h-44 rounded-full bg-pink-500/10 animate-ping duration-1000" />
            <div className="absolute w-36 h-36 rounded-full bg-emerald-500/10 animate-pulse duration-700" />
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-slate-800 bg-slate-900 flex items-center justify-center z-10 shadow-2xl">
              <TeacherAvatar
                teacherId={selectedTeacher.id}
                expression="happy"
                isSpeaking={false}
                isThinking={false}
                isListening={false}
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-6">
            <p className="text-slate-400 text-xs font-mono animate-pulse">
              უკავშირდება სერვერს...
            </p>
            <button
              onClick={endCall}
              className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center cursor-pointer shadow-xl shadow-red-600/30 active:scale-90 transition-transform duration-200"
            >
              <PhoneOff className="w-6 h-6 fill-white" />
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE CALL / PHONE APP INTERFACE */}
      {step === 'active' && (
        <div className="w-full max-w-[1020px] bg-slate-950 border border-slate-800 rounded-none md:rounded-[40px] shadow-2xl overflow-hidden flex flex-col lg:flex-row h-[100dvh] lg:h-[780px] transition-all duration-300 relative">
          
          {/* PHONE CALL MODULE (LEFT PANEL) */}
          <div className={`lg:w-[420px] bg-slate-900/90 flex flex-col justify-between border-r border-slate-800/80 relative overflow-hidden lg:h-full shrink-0 ${
            activeTab === 'avatar' ? 'flex flex-1 h-full w-full' : 'hidden lg:flex'
          }`}>
            
            {/* AMBIENT GRADIENT */}
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />

            {/* TOP BAR / METRICS */}
            <div className="p-3 md:p-4 flex items-center justify-between border-b border-slate-800/60 bg-slate-950/40 relative z-10">
              <button
                onClick={endCall}
                className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs bg-slate-800/60 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>მთავარი</span>
              </button>

              <div className="text-center">
                <span className="text-[10px] text-slate-500 tracking-wider uppercase block">საუბარი მიმდინარეობს</span>
                <span className="font-mono text-emerald-400 font-bold text-xs">
                  {formatDuration(callDuration)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold px-2 py-1 rounded-full" title="ყოველდღიური აქტივობის სერია">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500 animate-pulse" />
                  <span>{streak}d</span>
                </div>
                <span className="bg-pink-500/20 text-pink-400 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border border-pink-500/20">
                  {selectedLevel}
                </span>
              </div>
            </div>

            {/* CALL VIDEO STAGE & AVATAR (Mouth moves here!) */}
            <div className="flex-1 flex flex-col justify-center px-4 py-2 md:py-3 relative">
              
              {/* Virtual Person Feed */}
              <div className="relative">
                <TeacherAvatar
                  teacherId={selectedTeacher.id}
                  expression={avatarExpression}
                  isSpeaking={isSpeaking}
                  isThinking={isThinking}
                  isListening={isListening}
                />
                
                {/* Voice feedback tags */}
                {isSpeaking && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-pink-600 text-[10px] font-mono px-3 py-1 rounded-full text-white uppercase tracking-widest font-bold shadow-md shadow-pink-500/30 animate-pulse">
                    საუბრობს (Speaking)
                  </span>
                )}
                {isListening && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-emerald-600 text-[10px] font-mono px-3 py-1 rounded-full text-white uppercase tracking-widest font-bold shadow-md shadow-emerald-500/30 animate-pulse">
                    გისმენთ (Listening)
                  </span>
                )}
                {isThinking && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-blue-600 text-[10px] font-mono px-3 py-1 rounded-full text-white uppercase tracking-widest font-bold shadow-md shadow-blue-500/30 animate-pulse">
                    ფიქრობს... (Thinking)
                  </span>
                )}
              </div>

              {/* LIVE AUDIO WAVEFORM */}
              <div className="mt-3 md:mt-4">
                <AudioWaveform
                  isActive={isSpeaking || isListening || isThinking}
                  type={isSpeaking ? 'speaking' : isListening ? 'listening' : isThinking ? 'thinking' : 'idle'}
                />
              </div>

              {/* CAPTIONS / SUBTITLES OVERLAY */}
              <div className="mt-3 md:mt-4 max-w-sm w-full mx-auto bg-slate-950/85 backdrop-blur-md border border-slate-800 p-3 md:p-3.5 rounded-xl md:rounded-2xl shadow-xl min-h-[65px] md:min-h-[75px] flex flex-col justify-center">
                {isHolding || isListening ? (
                  <div className="flex flex-col items-center justify-center space-y-1.5 w-full">
                    <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold animate-pulse">შენი ნათქვამი (Your Speech):</span>
                    <p className="text-emerald-400 font-bold text-center text-xs md:text-sm">
                      {inputText || '... გისმენთ, დაიწყეთ საუბარი ...'}
                    </p>
                    {activeTask?.correctAnswer && inputText.trim() && (
                      (() => {
                        const score = getFuzzyMatchScore(inputText, activeTask.correctAnswer);
                        return (
                          <div className="w-full max-w-[200px] flex flex-col items-center gap-1 mt-1 animate-fade-in">
                            <div className="flex items-center justify-between w-full text-[9px] font-mono">
                              <span className="text-slate-400">გამოთქმის სიზუსტე:</span>
                              <span className={`font-bold ${
                                score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-slate-400'
                              }`}>{score}%</span>
                            </div>
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  score >= 85 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-slate-600'
                                }`}
                                style={{ width: `${score}%` }}
                              />
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>
                ) : isThinking ? (
                  <div className="flex items-center justify-center gap-1 text-slate-500 text-xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-400" />
                    <span>მასწავლებელი პასუხს გიმზადებს...</span>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-100 text-xs md:text-sm font-semibold tracking-wide leading-relaxed text-center">
                      {latestTutorText || 'Call connected. Let\'s begin our lesson.'}
                    </p>
                    {latestTutorTranslation && (
                      <p className="text-slate-400 text-[11px] text-center mt-1.5 border-t border-slate-800/60 pt-1.5 line-clamp-2">
                        {latestTutorTranslation}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* MINI CONTROLLER BUTTONS (MESSENGER STYLE) */}
            <div className="p-3 md:p-4 border-t border-slate-800/80 bg-slate-950/60 flex items-center justify-around shrink-0 gap-1.5">
              {/* Auto Speak Toggle */}
              <button
                onClick={() => {
                  setIsVoiceEnabled(!isVoiceEnabled);
                  if (isSpeaking) window.speechSynthesis.cancel();
                }}
                className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                  isVoiceEnabled ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-pink-600/20 text-pink-400 border border-pink-500/30'
                }`}
                title={isVoiceEnabled ? "ხმოვანი გაჟღერების გამორთვა" : "ხმოვანი გაჟღერების ჩართვა"}
              >
                {isVoiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>

              {/* SPEECH LANGUAGE SWITCHER */}
              <div className="flex bg-slate-900 border border-slate-800 p-0.5 rounded-xl text-[10px] font-bold shrink-0 shadow-inner">
                <button
                  onClick={() => setSpeechLang('en')}
                  className={`px-2 py-1.5 rounded-lg transition-all ${
                    speechLang === 'en'
                      ? 'bg-pink-500 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="ისაუბრე ინგლისურად (Speak English)"
                >
                  EN
                </button>
                <button
                  onClick={() => setSpeechLang('ka')}
                  className={`px-2 py-1.5 rounded-lg transition-all ${
                    speechLang === 'ka'
                      ? 'bg-pink-500 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="ისაუბრე ქართულად (Speak Georgian)"
                >
                  KA
                </button>
              </div>

              {/* MAIN RECORD / HOLD TALK PUSH BUTTON */}
              <div className="flex flex-col items-center gap-1">
                <button
                  onMouseDown={handleVoiceStart}
                  onMouseUp={handleVoiceEnd}
                  onMouseLeave={handleVoiceEnd}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handleVoiceStart();
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    handleVoiceEnd();
                  }}
                  className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer shadow-lg transition-all duration-200 ${
                    isHolding || isListening
                      ? 'bg-emerald-600 text-white scale-110 ring-4 ring-emerald-500/35 shadow-emerald-500/40 animate-pulse'
                      : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 shadow-pink-500/20 text-white hover:scale-105'
                  }`}
                  title="დააჭირე და გეჭიროს საუბრისთვის (Hold to speak)"
                >
                  <Mic className="w-6 h-6" />
                </button>
                <span className={`text-[9px] font-bold tracking-wider uppercase transition-colors duration-200 ${isHolding || isListening ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`}>
                  {isHolding || isListening ? 'გეჭიროს...' : 'დაჰოლდე'}
                </span>
              </div>

              {/* REPLAY PREVIOUS MESSAGE BUTTON */}
              <button
                onClick={() => speakTutor(latestTutorText)}
                disabled={!latestTutorText}
                className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer transition-all"
                title="გაიმეორე მასწავლებლის ნათქვამი"
              >
                <Play className="w-5 h-5 fill-white" />
              </button>

              {/* DISCONNECT CALL RED BUTTON */}
              <button
                onClick={endCall}
                className="w-11 h-11 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shadow-md shadow-red-600/20 active:scale-95 transition-all"
                title="ზარის გათიშვა"
              >
                <PhoneOff className="w-5 h-5 fill-white" />
              </button>
            </div>
          </div>

          {/* DYNAMIC LEARNING SHEET / CHAT DRAWERS (RIGHT PANEL) */}
          <div className={`flex-1 flex flex-col bg-slate-950 lg:h-full relative ${
            activeTab !== 'avatar' ? 'flex flex-1 h-full' : 'hidden lg:flex'
          }`}>
            
            {/* TABS SELECTOR DECK */}
            <div className="hidden lg:flex items-center justify-between border-b border-slate-800/80 bg-slate-900/60 p-2 shrink-0">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl w-full">
                <button
                  onClick={() => setActiveTab('call')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    activeTab === 'call' || activeTab === 'avatar' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>ეკრანი (Stage)</span>
                </button>
                <button
                  onClick={() => setActiveTab('lessons')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    activeTab === 'lessons' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>ლექსიკონი ({unitVocabulary.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold relative cursor-pointer transition-all ${
                    activeTab === 'tasks' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>თასკები ({score})</span>
                  {activeTask && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-pink-500 rounded-full animate-ping border border-slate-950" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    activeTab === 'chat' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>ჩათის ლოგი</span>
                </button>
              </div>
            </div>

            {/* TAB CONTAINER BODY */}
            <div className="flex-1 p-5 overflow-y-auto scrollbar-thin">
              
              {/* CALL VIEW (CONVERSATION FOCUS WITH LARGE ACTIVE SUBTITLES & CHATTER) */}
              {(activeTab === 'call' || activeTab === 'avatar') && (
                <div className="space-y-5 flex flex-col justify-between min-h-full">
                  
                  {/* GRAMMAR ASSISTANT COACH BOARD */}
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-indigo-950/50 to-slate-950 border border-slate-800 rounded-2xl p-4">
                      <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold mb-2">
                        <Award className="w-4 h-4" />
                        <span>გრამატიკის კუთხე (Grammar Corner)</span>
                      </div>
                      <h4 className="font-bold text-slate-100 text-sm">
                        {currentUnit.grammarFocus}
                      </h4>
                      <p className="text-slate-400 text-xs mt-1">
                        {currentUnit.grammarFocusGeo}
                      </p>
                    </div>

                    {/* ACTIVE DIALOG GRAMMAR CORRECTION ALERTS */}
                    {messages.length > 0 && messages[messages.length - 1].sender === 'tutor' && messages[messages.length - 1].correctedText && (
                      <div className="bg-amber-900/10 border border-amber-500/20 rounded-2xl p-4 space-y-3 animate-fadeIn">
                        <div className="flex items-center gap-2 text-amber-500 text-xs font-bold">
                          <ShieldAlert className="w-4 h-4" />
                          <span>გრამატიკული შესწორება (Correction)</span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="text-slate-500 block">შენ დაწერე:</span>
                            <p className="text-red-400 line-through font-semibold">{messages[messages.length - 2]?.text}</p>
                          </div>
                          <div>
                            <span className="text-emerald-400 block font-bold">სწორი ვერსია:</span>
                            <p className="text-emerald-400 font-bold bg-emerald-950/20 p-2 rounded-lg border border-emerald-800/30">
                              {messages[messages.length - 1].correctedText}
                            </p>
                          </div>
                          {messages[messages.length - 1].georgianExplanation && (
                            <div className="border-t border-amber-500/10 pt-2 text-slate-300 italic leading-relaxed">
                              {messages[messages.length - 1].georgianExplanation}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* FEEDBACK & TASK CORRECTION */}
                    {messages.length > 0 && messages[messages.length - 1].sender === 'tutor' && messages[messages.length - 1].feedback && (
                      <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4">
                        <div className="text-xs font-bold text-pink-400">შეფასება (Tutor Feedback)</div>
                        <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">
                          {messages[messages.length - 1].feedback}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* ACTIVE LIVE TASK CARD (INTERACTIVE DRILL) */}
                  {activeTask && (
                    <div className="bg-slate-900 border-2 border-pink-500/20 rounded-3xl p-5 shadow-lg relative overflow-hidden mt-auto">
                      <div className="absolute top-0 right-0 px-3 py-1 bg-pink-500 text-white text-[10px] uppercase font-bold tracking-widest rounded-bl-2xl">
                        Active Drill
                      </div>

                      <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
                        სავარჯიშო: {activeTask.type === 'translate' ? 'გადათარგმნე' : activeTask.type === 'fill-blank' ? 'შეავსე გამოტოვებული' : activeTask.type === 'sentence-reorder' ? 'დაალაგე სიტყვები' : 'გაიმეორე'}
                      </div>
                      
                      <h4 className="text-base md:text-lg font-bold text-slate-100 mb-4 leading-relaxed">
                        {activeTask.question}
                      </h4>

                      {/* MULTIPLE CHOICE OPTIONS */}
                      {activeTask.type === 'fill-blank' && activeTask.options && (
                        <div className="grid grid-cols-2 gap-2.5">
                          {activeTask.options.map((option) => (
                            <button
                              key={option}
                              onClick={() => handleOptionSelect(option)}
                              disabled={taskFeedback !== null}
                              className={`p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                                selectedOption === option
                                  ? 'bg-pink-500 border-pink-500 text-white'
                                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-200'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* SENTENCE REORDER DRAG/CLICK */}
                      {activeTask.type === 'sentence-reorder' && (
                        <div className="space-y-4">
                          {/* Reordered box preview */}
                          <div className="min-h-12 p-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-wrap gap-2 items-center">
                            {reorderInput.length === 0 ? (
                              <span className="text-slate-600 text-xs italic">დააჭირე სიტყვებს სწორი წყობით დასალაგებლად...</span>
                            ) : (
                              reorderInput.map((w, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleRemoveReorderWord(w, idx)}
                                  disabled={taskFeedback !== null}
                                  className="px-3 py-1.5 bg-pink-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1 hover:bg-pink-600 transition-colors cursor-pointer"
                                >
                                  <span>{w}</span>
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              ))
                            )}
                          </div>

                          {/* Remaining pool word options */}
                          <div className="flex flex-wrap gap-2">
                            {reorderWords.map((w, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleWordClick(w, idx)}
                                disabled={taskFeedback !== null}
                                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs font-semibold hover:border-slate-600 active:scale-95 transition-all cursor-pointer"
                              >
                                {w}
                              </button>
                            ))}
                          </div>

                          {reorderInput.length > 0 && taskFeedback === null && (
                            <button
                              onClick={submitReorderTask}
                              className="w-full bg-emerald-600 text-white font-bold py-2.5 rounded-xl hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer text-xs"
                            >
                              პასუხის გაგზავნა (Submit Order)
                            </button>
                          )}
                        </div>
                      )}

                      {/* STANDARD TRANSLATION OR VOICE REPEAT INFO */}
                      {(activeTask.type === 'translate' || activeTask.type === 'repeat-word') && (
                        <div className="flex items-center gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-xs text-slate-400">
                          <Mic className="w-4 h-4 text-pink-400 shrink-0 animate-pulse" />
                          <span>ჩასაწერად გამოიყენე ქვედა მიკროფონის ღილაკი ან უპასუხე ჩათში.</span>
                        </div>
                      )}

                      {/* DRILL FEEDBACK ALERTS */}
                      {taskFeedback && (
                        <div className={`mt-4 p-3 rounded-xl text-xs font-bold text-center border animate-fadeIn ${
                          taskFeedback.isCorrect ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-red-500/15 border-red-500/30 text-red-400'
                        }`}>
                          {taskFeedback.msg}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* CURRICULUM CHAPTER VOCABULARY VIEW */}
              {activeTab === 'lessons' && (
                <div className="space-y-5">
                  {/* LESSONS SUB-TABS */}
                  <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800/85">
                    <button
                      onClick={() => setLessonsSubTab('dictionary')}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        lessonsSubTab === 'dictionary'
                          ? 'bg-pink-500 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>ლექსიკონი</span>
                    </button>
                    <button
                      onClick={() => setLessonsSubTab('study')}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        lessonsSubTab === 'study'
                          ? 'bg-pink-500 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>ბარათები</span>
                    </button>
                    <button
                      onClick={() => {
                        setLessonsSubTab('quiz');
                        setQuizActive(false);
                        setQuizStats(null);
                      }}
                      className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        lessonsSubTab === 'quiz'
                          ? 'bg-pink-500 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Award className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span>ტესტირება</span>
                    </button>
                  </div>

                  {/* DICTIONARY VIEW */}
                  {lessonsSubTab === 'dictionary' && (
                    <div className="space-y-4">
                      {/* ADD WORD CARD */}
                      <form onSubmit={addCustomWord} className="bg-slate-900 border border-slate-800/80 rounded-3xl p-4 md:p-5 space-y-3.5 shadow-md">
                        <div className="flex items-center gap-2 text-pink-400 text-xs font-black uppercase tracking-wider">
                          <Plus className="w-4 h-4" />
                          <span>საკუთარი სიტყვის დამატება (Add Word)</span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">სიტყვა ინგლისურად *</label>
                            <input
                              type="text"
                              value={newWord}
                              onChange={(e) => setNewWord(e.target.value)}
                              placeholder="e.g. delicious"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ქართული თარგმანი *</label>
                            <input
                              type="text"
                              value={newMeaningGeo}
                              onChange={(e) => setNewMeaningGeo(e.target.value)}
                              placeholder="e.g. გემრიელი"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">გამოთქმა (ქართულად)</label>
                            <input
                              type="text"
                              value={newPronunciation}
                              onChange={(e) => setNewPronunciation(e.target.value)}
                              placeholder="e.g. დილიშეს"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">მაგალითი (ინგლისურად)</label>
                            <input
                              type="text"
                              value={newExample}
                              onChange={(e) => setNewExample(e.target.value)}
                              placeholder="e.g. This apple is delicious."
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                            />
                          </div>
                        </div>

                        {customWordError && (
                          <p className="text-red-400 text-xs font-bold">{customWordError}</p>
                        )}

                        <button
                          type="submit"
                          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold py-2.5 rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>სიტყვის დამატება (+2 ⭐)</span>
                        </button>
                      </form>

                      {/* WORD LIST */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-bold">
                          <span>სულ: {unitVocabulary.length} სიტყვა</span>
                          <span className="text-pink-400">Unit {currentUnit.id}</span>
                        </div>

                        {unitVocabulary.length === 0 ? (
                          <p className="text-slate-500 text-xs text-center py-6">ლექსიკონი ცარიელია.</p>
                        ) : (
                          unitVocabulary.map((v, idx) => {
                            const isStatic = (currentUnit.vocabulary || []).some(sw => sw.word.toLowerCase() === v.word.toLowerCase());
                            return (
                              <div
                                key={idx}
                                className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex items-start justify-between gap-4 hover:border-slate-700 transition-colors group animate-fadeIn"
                              >
                                <div className="space-y-1 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-base font-black text-white tracking-wide group-hover:text-pink-400 transition-colors">
                                      {v.word}
                                    </span>
                                    <span className="text-[11px] font-mono text-slate-500">
                                      [{v.pronunciation}]
                                    </span>
                                    {!isStatic && (
                                      <span className="bg-pink-500/10 border border-pink-500/25 text-pink-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                        საკუთარი
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-slate-300 font-semibold text-xs">
                                    {v.meaningGeo}
                                  </div>
                                  {v.example && (
                                    <p className="text-slate-400 text-[11px] italic mt-1 leading-relaxed border-l-2 border-slate-800 pl-2">
                                      "{v.example}"
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={() => speakIndividualWord(v.word)}
                                    className="w-8 h-8 rounded-full bg-slate-950 hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                                    title="გამოთქმის მოსმენა"
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                  
                                  {!isStatic && (
                                    <button
                                      onClick={() => deleteCustomWord(v.word)}
                                      className="w-8 h-8 rounded-full bg-red-950/20 hover:bg-red-900/30 border border-red-900/20 text-red-400 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                                      title="სიტყვის წაშლა"
                                    >
                                      <Trash className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* STUDY CARDS VIEW */}
                  {lessonsSubTab === 'study' && (() => {
                    if (unitVocabulary.length === 0) {
                      return <p className="text-slate-500 text-xs text-center py-6">სასწავლი სიტყვები არ არის.</p>;
                    }
                    const activeCard = unitVocabulary[studyCardIdx % unitVocabulary.length] || unitVocabulary[0];
                    return (
                      <div className="space-y-6 animate-fadeIn">
                        <div className="text-center">
                          <h3 className="text-sm font-extrabold text-slate-300">ბარათებით სიტყვების დამახსოვრება</h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">დააწკაპუნეთ ბარათზე მის გადმოსაბრუნებლად:</p>
                        </div>

                        {/* FLIP CARD CONTAINER */}
                        <div className="flex justify-center">
                          <div 
                            onClick={() => setStudyCardFlipped(!studyCardFlipped)}
                            className="w-full max-w-sm h-64 cursor-pointer relative"
                            style={{ perspective: '1000px' }}
                          >
                            <div 
                              className="w-full h-full duration-500 relative transition-transform"
                              style={{ 
                                transform: studyCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                                transformStyle: 'preserve-3d'
                              }}
                            >
                              {/* CARD FRONT (English) */}
                              <div 
                                className="absolute inset-0 w-full h-full bg-gradient-to-br from-slate-900 to-slate-950 border-2 border-pink-500/30 rounded-3xl p-6 flex flex-col justify-between shadow-xl"
                                style={{ backfaceVisibility: 'hidden' }}
                              >
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-bold font-mono tracking-widest text-pink-400 bg-pink-500/10 px-2.5 py-0.5 rounded-full uppercase">English Card</span>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      speakIndividualWord(activeCard.word);
                                    }}
                                    className="w-8 h-8 rounded-full bg-slate-850 hover:bg-slate-800 text-pink-400 flex items-center justify-center cursor-pointer transition-colors"
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                </div>

                                <div className="text-center space-y-1.5 my-auto">
                                  <h2 className="text-3xl font-black text-white tracking-wide">{activeCard.word}</h2>
                                  <p className="text-xs font-mono text-slate-500">[{activeCard.pronunciation}]</p>
                                </div>

                                <div className="text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                  დააწკაპუნე სათარგმნად 🔄
                                </div>
                              </div>

                              {/* CARD BACK (Georgian + Example) */}
                              <div 
                                className="absolute inset-0 w-full h-full bg-gradient-to-br from-slate-950 to-slate-900 border-2 border-emerald-500/30 rounded-3xl p-6 flex flex-col justify-between shadow-xl"
                                style={{ 
                                  transform: 'rotateY(180deg)',
                                  backfaceVisibility: 'hidden'
                                }}
                              >
                                <span className="text-[10px] font-bold font-mono tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full uppercase w-max">Georgian Meaning</span>

                                <div className="text-center space-y-3 my-auto">
                                  <h3 className="text-2xl font-bold text-emerald-400">{activeCard.meaningGeo}</h3>
                                  {activeCard.example && (
                                    <p className="text-slate-300 text-xs leading-relaxed italic max-w-xs mx-auto border-t border-slate-800/80 pt-3">
                                      "{activeCard.example}"
                                    </p>
                                  )}
                                </div>

                                <div className="text-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                  დააწკაპუნე საჩვენებლად 🔄
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CONTROLS */}
                        <div className="flex items-center justify-between max-w-sm mx-auto pt-2">
                          <button
                            onClick={() => {
                              setStudyCardFlipped(false);
                              setStudyCardIdx((prev) => (prev - 1 + unitVocabulary.length) % unitVocabulary.length);
                            }}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold cursor-pointer text-slate-300 active:scale-95 transition-transform"
                          >
                            წინა (Prev)
                          </button>
                          
                          <span className="text-xs text-slate-400 font-bold font-mono">
                            {studyCardIdx + 1} / {unitVocabulary.length} ბარათი
                          </span>

                          <button
                            onClick={() => {
                              setStudyCardFlipped(false);
                              setStudyCardIdx((prev) => (prev + 1) % unitVocabulary.length);
                              
                              // Track studied words
                              if (!studiedWords.includes(activeCard.word)) {
                                setStudiedWords((prev) => [...prev, activeCard.word]);
                              }
                            }}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold cursor-pointer text-slate-300 active:scale-95 transition-transform"
                          >
                            შემდეგი (Next)
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* QUIZ SUB-TAB */}
                  {lessonsSubTab === 'quiz' && (
                    <div className="space-y-4 animate-fadeIn">
                      {/* QUIZ LAUNCH SCREEN */}
                      {!quizActive && !quizStats && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-lg relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                          
                          <div className="w-16 h-16 bg-amber-500/10 border-2 border-amber-500/20 rounded-full flex items-center justify-center mx-auto text-amber-400">
                            <Award className="w-8 h-8" />
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="text-lg font-black text-white">შეამოწმე შენი ლექსიკური მარაგი! ⭐</h3>
                            <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                              ტესტირება შედგება 8 შერეული ტიპის სავარჯიშოსგან. სწორი პასუხები მოგცემთ <span className="text-amber-400 font-bold">+10 ⭐</span>-ს, ხოლო შეცდომები დაგაკლებთ <span className="text-red-400 font-bold">-4 ⭐</span>-ს.
                            </p>
                          </div>

                          <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 text-xs space-y-2 text-left max-w-xs mx-auto">
                            <div className="flex items-center gap-2 text-slate-300">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>ინგლისურიდან ქართულად თარგმნა</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-300">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>ქართულიდან ინგლისურად თარგმნა</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-300">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span>ხელით ჩაწერა და ასო-ასო მართლწერა</span>
                            </div>
                          </div>

                          <button
                            onClick={startVocabularyQuiz}
                            className="w-full max-w-xs bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black py-3 rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer text-sm"
                          >
                            ტესტირების დაწყება (Start Quiz)
                          </button>
                        </div>
                      )}

                      {/* QUIZ ACTIVE VIEW */}
                      {quizActive && (() => {
                        const question = quizQuestions[quizIdx];
                        if (!question) return null;
                        
                        const isSpelling = question.type === 'spelling';
                        const progressPercent = Math.round((quizIdx / quizQuestions.length) * 100);
                        
                        return (
                          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 space-y-5 shadow-lg relative overflow-hidden">
                            
                            {/* PROGRESS HEADER */}
                            <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                              <span>კითხვა {quizIdx + 1} / {quizQuestions.length}</span>
                              <span className="text-amber-400 font-mono flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                {stars} ⭐
                              </span>
                            </div>

                            {/* Mini progress bar */}
                            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                            </div>

                            {/* QUESTION CARD */}
                            <div className="text-center py-4 space-y-1 border-y border-slate-800/60 my-2">
                              <span className="text-[10px] font-bold text-amber-400 tracking-widest uppercase">
                                {question.type === 'eng-to-geo' ? 'თარგმნე ქართულად' : question.type === 'geo-to-eng' ? 'გადათარგმნე ინგლისურად' : 'ჩაწერე მართლწერა (Spelling)'}
                              </span>
                              
                              <h2 className="text-2xl font-black text-white">
                                {question.type === 'eng-to-geo' ? question.targetWord.word : question.targetWord.meaningGeo}
                              </h2>
                              
                              {question.targetWord.pronunciation && question.type === 'eng-to-geo' && (
                                <p className="text-xs font-mono text-slate-500">[{question.targetWord.pronunciation}]</p>
                              )}
                            </div>

                            {/* MULTIPLE CHOICE MULTI-OPTIONS */}
                            {!isSpelling && (
                              <div className="grid grid-cols-1 gap-2.5">
                                {question.options.map((option: string) => {
                                  const isSelected = quizSelectedOption === option;
                                  const isCorrectAnswer = option.toLowerCase() === question.correctAnswer.toLowerCase();
                                  
                                  let btnStyle = 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-200';
                                  if (quizFeedback !== null) {
                                    if (isCorrectAnswer) {
                                      btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-extrabold';
                                    } else if (isSelected) {
                                      btnStyle = 'bg-red-500/20 border-red-500 text-red-400';
                                    } else {
                                      btnStyle = 'bg-slate-950/40 border-slate-900/40 text-slate-600';
                                    }
                                  } else if (isSelected) {
                                    btnStyle = 'bg-amber-500 border-amber-500 text-slate-950 font-extrabold';
                                  }

                                  return (
                                    <button
                                      key={option}
                                      onClick={() => submitQuizAnswer(option)}
                                      disabled={quizFeedback !== null}
                                      className={`w-full p-3.5 rounded-2xl border text-xs text-left font-semibold transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                                    >
                                      <span>{option}</span>
                                      {quizFeedback !== null && isCorrectAnswer && <Check className="w-4 h-4 text-emerald-400" />}
                                      {quizFeedback !== null && isSelected && !isCorrectAnswer && <X className="w-4 h-4 text-red-400" />}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* MANUAL SPELLING INPUT */}
                            {isSpelling && (
                              <div className="space-y-3">
                                <input
                                  type="text"
                                  value={quizTypedAnswer}
                                  onChange={(e) => setQuizTypedAnswer(e.target.value)}
                                  disabled={quizFeedback !== null}
                                  placeholder="ჩაწერე ინგლისურად..."
                                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:outline-none rounded-2xl px-4 py-3 text-sm font-semibold text-white text-center"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      submitQuizAnswer(quizTypedAnswer);
                                    }
                                  }}
                                />

                                {quizFeedback === null && (
                                  <button
                                    onClick={() => submitQuizAnswer(quizTypedAnswer)}
                                    className="w-full bg-amber-500 hover:brightness-110 text-slate-950 font-extrabold py-3 rounded-2xl text-xs active:scale-95 transition-transform cursor-pointer"
                                  >
                                    პასუხის შემოწმება (Check Answer)
                                  </button>
                                )}
                              </div>
                            )}

                            {/* BUY HINT CARD DURING QUIZ */}
                            {quizFeedback === null && (
                              <div className="border-t border-slate-800/80 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                                <button
                                  onClick={buyQuizHint}
                                  disabled={quizHintBought}
                                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                    quizHintBought 
                                      ? 'bg-slate-950 border-slate-900 text-slate-600' 
                                      : 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/35 text-amber-400'
                                  }`}
                                >
                                  <Lightbulb className="w-3.5 h-3.5" />
                                  <span>მინიშნების ყიდვა (10 ⭐)</span>
                                </button>

                                {quizHintBought && (
                                  <div className="bg-amber-950/20 border border-amber-500/25 rounded-xl p-2.5 text-[11px] text-amber-300 italic max-w-sm text-center animate-fadeIn">
                                    {isSpelling ? (
                                      <span>პირველი ასოებია: <strong className="font-mono text-xs">{question.targetWord.word.slice(0, 2)}...</strong> ({question.targetWord.word.length} ასო)</span>
                                    ) : (
                                      <span>სწორი პასუხი იწყება ასოთი: <strong className="font-mono text-xs">"{question.correctAnswer.slice(0, 1)}"</strong></span>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* QUIZ FEEDBACK BANNER */}
                            {quizFeedback && (
                              <div className="space-y-4 pt-2">
                                <div className={`p-4 rounded-2xl border text-xs font-bold text-center leading-relaxed animate-fadeIn ${
                                  quizFeedback.isCorrect 
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' 
                                    : 'bg-red-500/15 border-red-500/30 text-red-400'
                                }`}>
                                  {quizFeedback.msg}
                                  {question.targetWord.example && (
                                    <p className="text-slate-400 font-normal italic mt-2 border-t border-slate-800/60 pt-2 text-[10px]">
                                      მაგალითი: "{question.targetWord.example}"
                                    </p>
                                  )}
                                </div>

                                <button
                                  onClick={nextQuizQuestion}
                                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
                                >
                                  <span>შემდეგი სავარჯიშო</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* QUIZ COMPLETED RESULTS SCREEN */}
                      {!quizActive && quizStats && (
                        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-lg relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                          
                          <div className="w-16 h-16 bg-emerald-500/10 border-2 border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                            <Award className="w-8 h-8" />
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-lg font-black text-white">გილოცავთ! ტესტირება დასრულდა 🎉</h3>
                            <p className="text-slate-400 text-xs">შესანიშნავი მუშაობაა! შენი შედეგები:</p>
                          </div>

                          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                            <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                              <span className="text-[10px] text-slate-500 block uppercase font-bold">სწორი პასუხი</span>
                              <span className="text-xl font-mono text-white font-black">{quizStats.correct} / {quizStats.total}</span>
                            </div>
                            <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl">
                              <span className="text-[10px] text-slate-500 block uppercase font-bold">მოგებული ⭐</span>
                              <span className="text-xl font-mono text-amber-400 font-black">
                                {quizStats.starsEarned >= 0 ? `+${quizStats.starsEarned}` : quizStats.starsEarned} ⭐
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2">
                            <button
                              onClick={startVocabularyQuiz}
                              className="w-full max-w-xs bg-gradient-to-r from-pink-500 to-purple-600 text-white font-extrabold py-3 rounded-2xl text-xs active:scale-95 transition-transform cursor-pointer"
                            >
                              ტესტირების თავიდან დაწყება (Retake Test)
                            </button>
                            <button
                              onClick={() => setLessonsSubTab('dictionary')}
                              className="w-full max-w-xs bg-slate-950 hover:bg-slate-800 text-slate-400 font-bold py-3 rounded-2xl text-xs border border-slate-800 transition-colors cursor-pointer"
                            >
                              ლექსიკონში დაბრუნება
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TASKS PROGRESS SCREEN */}
              {activeTab === 'tasks' && (() => {
                const totalTasks = currentUnit.tasks?.length || 0;
                const totalVocab = currentUnit.vocabulary?.length || 0;

                const completedTasksCount = currentUnit.tasks.filter(t => 
                  completedTaskQuestions.includes(t.question)
                ).length;

                const studiedVocabCount = currentUnit.vocabulary.filter(v => 
                  studiedWords.includes(v.word)
                ).length;

                const taskProgressPercent = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;
                const vocabProgressPercent = totalVocab > 0 ? Math.round((studiedVocabCount / totalVocab) * 100) : 0;
                const overallProgressPercent = Math.round((taskProgressPercent * 0.6) + (vocabProgressPercent * 0.4));

                return (
                  <div className="space-y-6">
                    {/* Score / Award Summary Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div className="sm:col-span-4 flex flex-row items-center justify-around gap-2 sm:border-r border-slate-800/80 pr-0 sm:pr-4 py-2">
                        {/* Score Column */}
                        <div className="flex flex-col items-center text-center">
                          <div className="w-11 h-11 bg-pink-500/10 border border-pink-500/25 rounded-full flex items-center justify-center mb-2 text-pink-400">
                            <Award className="w-5 h-5" />
                          </div>
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">შენი ქულები</h3>
                          <div className="text-lg font-mono text-pink-400 font-black mt-0.5">
                            {score} <span className="text-[10px] text-slate-500 font-semibold uppercase">ქულა</span>
                          </div>
                        </div>

                        {/* Streak Column */}
                        <div className="flex flex-col items-center text-center">
                          <div className="w-11 h-11 bg-amber-500/10 border border-amber-500/25 rounded-full flex items-center justify-center mb-2 text-amber-400">
                            <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
                          </div>
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">სერია (Streak)</h3>
                          <div className="text-lg font-mono text-amber-400 font-black mt-0.5">
                            {streak} <span className="text-[10px] text-slate-500 font-semibold uppercase">დღე</span>
                          </div>
                        </div>
                      </div>

                      {/* Overall Progress Meter */}
                      <div className="sm:col-span-8 pl-0 sm:pl-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-mono font-bold text-pink-400 uppercase tracking-widest">{selectedLevel} დონე • Unit {currentUnit.id}</span>
                            <h4 className="font-extrabold text-slate-200 text-sm leading-tight">{currentUnit.titleGeo}</h4>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-mono font-black text-emerald-400">{overallProgressPercent}%</span>
                            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">დასრულებული</span>
                          </div>
                        </div>

                        {/* Beautiful CSS Master Progress Bar with visual neon pulse */}
                        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800/50 relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${overallProgressPercent}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-emerald-500 rounded-full shadow-[0_0_12px_rgba(236,72,153,0.3)] relative"
                          />
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed font-semibold italic">
                          💡 გააგრძელე საუბარი მასწავლებელთან, უპასუხე კითხვებს და დააწკაპუნე სიტყვებს პროგრესის გასაზრდელად!
                        </p>
                      </div>
                    </div>

                    {/* Detailed Curriculum Coverage Rows */}
                    <div className="bg-slate-900/60 border border-slate-800/70 rounded-3xl p-5 space-y-4">
                      <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-pink-400" />
                        ამ თავის მასალის პროგრესი:
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Tasks Covered Bar */}
                        <div className="bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4 space-y-2.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-300">📝 სავარჯიშოების დაფარვა</span>
                            <span className="font-mono text-pink-400 font-extrabold">{completedTasksCount} / {totalTasks} ({taskProgressPercent}%)</span>
                          </div>
                          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${taskProgressPercent}%` }}
                              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                              className="h-full bg-pink-500 rounded-full"
                            />
                          </div>
                        </div>

                        {/* Vocabulary Covered Bar */}
                        <div className="bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4 space-y-2.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-300">📖 სიტყვების ათვისება</span>
                            <span className="font-mono text-emerald-400 font-extrabold">{studiedVocabCount} / {totalVocab} ({vocabProgressPercent}%)</span>
                          </div>
                          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${vocabProgressPercent}%` }}
                              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                              className="h-full bg-emerald-500 rounded-full"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Interactive Vocabulary Capsules */}
                      <div className="space-y-2.5 pt-2">
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          ლექსიკა (დააწკაპუნეთ გამოთქმის მოსასმენად და დასამახსოვრებლად):
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {currentUnit.vocabulary.map((v, i) => {
                            const isStudied = studiedWords.includes(v.word);
                            return (
                              <button
                                key={i}
                                onClick={() => speakIndividualWord(v.word)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                                  isStudied
                                    ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-300'
                                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                <Volume2 className={`w-3.5 h-3.5 ${isStudied ? 'text-emerald-400' : 'text-slate-500'}`} />
                                <span className="font-semibold">{v.word}</span>
                                <span className="text-[10px] text-slate-500">[{v.meaningGeo}]</span>
                                {isStudied && (
                                  <span className="w-4 h-4 bg-emerald-500/25 border border-emerald-400/40 text-emerald-400 rounded-full flex items-center justify-center text-[8px] font-black">
                                    ✓
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Exercises Checklist */}
                      <div className="space-y-2.5 pt-2 border-t border-slate-800/60">
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          ამ გაკვეთილის სავარჯიშოები:
                        </div>
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin">
                          {currentUnit.tasks.map((t, idx) => {
                            const isDone = completedTaskQuestions.includes(t.question);
                            return (
                              <div
                                key={idx}
                                className="flex items-start gap-3 bg-slate-950/20 border border-slate-800/40 p-3 rounded-xl animate-fade-in"
                              >
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 mt-0.5 ${
                                  isDone
                                    ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                                    : 'bg-slate-900 border-slate-800 text-slate-600'
                                }`}>
                                  <span className="text-[10px] font-bold">{isDone ? '✓' : idx + 1}</span>
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                  <p className="text-xs font-semibold text-slate-300 leading-tight">
                                    {t.question}
                                  </p>
                                  <p className="text-[10px] text-slate-500">
                                    ტიპი: <span className="font-mono text-slate-400 uppercase">{t.type}</span>
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* All Units list */}
                    <div className="space-y-3 pt-2">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">თავები სახელმძღვანელოდან:</div>
                      <div className="grid grid-cols-1 gap-2.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                        {currentLevelData.units.map((unit, uIdx) => {
                          const isActiveUnit = activeUnitIdx === uIdx;
                          return (
                            <div
                              key={unit.id}
                              onClick={() => setActiveUnitIdx(uIdx)}
                              className={`border rounded-2xl p-4 flex items-center justify-between transition-all cursor-pointer ${
                                isActiveUnit
                                  ? 'bg-slate-800 border-pink-500/40 shadow-md shadow-pink-500/5'
                                  : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <h4 className="font-bold text-slate-200 text-sm">Unit {unit.id}: {unit.titleGeo}</h4>
                                <span className="text-[10px] text-slate-500 block">გრამატიკა: {unit.grammarFocus}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                {isActiveUnit && (
                                  <span className="text-[10px] uppercase font-bold text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20">
                                    მიმდინარე
                                  </span>
                                )}
                                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/20 px-2.5 py-0.5 rounded-full border border-emerald-800/20">
                                  {unit.tasks.length} სავარჯიშო
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* CHAT LOG TRANSCRIPT */}
              {activeTab === 'chat' && (
                <div className="space-y-4 h-full flex flex-col justify-between">
                  
                  {/* Messages Scroller */}
                  <div className="space-y-3.5 pr-1 flex-1">
                    {messages.length === 0 && (
                      <div className="text-center text-slate-600 text-xs italic py-10">
                        საუბრის ისტორია ცარიელია...
                      </div>
                    )}
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col max-w-[85%] ${
                          m.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            m.sender === 'user'
                              ? 'bg-pink-500 text-white rounded-tr-none'
                              : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                          }`}
                        >
                          <p>{m.text}</p>
                          {m.sender === 'tutor' && m.georgianExplanation && (
                            <p className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-1.5 mt-1.5">
                              {m.georgianExplanation}
                            </p>
                          )}

                          {/* Pronunciation score feedback inside the message block */}
                          {m.sender === 'user' && m.isVoice && m.pronunciationScore !== undefined && (
                            <div className="mt-2.5 pt-2 border-t border-white/20 text-[10px] space-y-1.5 min-w-[150px]">
                              <div className="flex items-center justify-between gap-2 font-bold text-[10px]">
                                <span className="flex items-center gap-1 text-emerald-300">
                                  <Mic className="w-3 h-3 text-emerald-300 animate-pulse" />
                                  წარმოთქმა:
                                </span>
                                <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                                  m.pronunciationScore >= 85
                                    ? 'bg-emerald-600/50 text-emerald-100 border border-emerald-500/30'
                                    : m.pronunciationScore >= 60
                                    ? 'bg-amber-500/50 text-amber-100 border border-amber-400/30'
                                    : 'bg-red-500/50 text-red-100 border border-red-400/30'
                                }`}>
                                  {m.pronunciationScore}%
                                </span>
                              </div>
                              <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    m.pronunciationScore >= 85
                                      ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.5)]'
                                      : m.pronunciationScore >= 60
                                      ? 'bg-amber-300'
                                      : 'bg-red-400'
                                  }`}
                                  style={{ width: `${m.pronunciationScore}%` }}
                                />
                              </div>
                              <p className="text-[9px] text-pink-100 italic leading-snug">
                                {m.pronunciationScore >= 85
                                  ? '✨ ბრწყინვალე გამოთქმაა! (Excellent!)'
                                  : m.pronunciationScore >= 60
                                  ? '👍 კარგია, თუმცა მცირე სიზუსტე აკლია. (Good job!)'
                                  : '🔄 სცადე უფრო გარკვევით წარმოთქმა. (Needs practice)'}
                              </p>
                              {m.targetSentence && (
                                <p className="text-[8px] text-white/60 leading-none">
                                  სამიზნე: <span className="italic font-mono">"{m.targetSentence}"</span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Timestamp or replay icons */}
                        <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-500 font-mono">
                          <span>{m.timestamp}</span>
                          {m.sender === 'tutor' && (
                            <button
                              onClick={() => speakTutor(m.text)}
                              className="text-pink-400 hover:text-pink-300 font-bold"
                            >
                              მოსმენა
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              )}
            </div>

            {/* TEXT KEYPAD INPUT BAR (MESSENGER INPUT STYLE) */}
            <div className={`relative flex flex-col w-full border-t border-slate-800 bg-slate-900/60 shrink-0 ${
              activeTab === 'chat' || activeTab === 'call' ? 'flex' : 'hidden lg:flex'
            }`}>
              {/* Live Speech Recognition Pronunciation Feedback Overlay */}
              {(isListening || isHolding) && activeTask?.correctAnswer && inputText.trim() && (
                <div className="absolute bottom-full left-4 right-4 mb-2 bg-slate-950/95 border border-slate-800 rounded-2xl p-3.5 shadow-2xl backdrop-blur-md flex flex-col gap-1.5 animate-fade-in z-50">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping shrink-0" />
                      გამოთქმის ანალიზი (Pronunciation Score):
                    </span>
                    <span className={`font-mono font-bold text-xs px-1.5 py-0.5 rounded ${
                      getFuzzyMatchScore(inputText, activeTask.correctAnswer) >= 85
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20'
                        : getFuzzyMatchScore(inputText, activeTask.correctAnswer) >= 60
                        ? 'bg-amber-950 text-amber-400 border border-amber-500/20'
                        : 'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      {getFuzzyMatchScore(inputText, activeTask.correctAnswer)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        getFuzzyMatchScore(inputText, activeTask.correctAnswer) >= 85
                          ? 'bg-emerald-500'
                          : getFuzzyMatchScore(inputText, activeTask.correctAnswer) >= 60
                          ? 'bg-amber-500'
                          : 'bg-slate-600'
                      }`}
                      style={{ width: `${getFuzzyMatchScore(inputText, activeTask.correctAnswer)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    სამიზნე: <span className="text-slate-200 italic font-medium">"{activeTask.correctAnswer}"</span>
                  </p>
                </div>
              )}

              <div className="p-4 flex items-center gap-2 w-full flex-wrap sm:flex-nowrap">
                {/* Compact Speech Language switcher */}
                <div className="flex bg-slate-950 border border-slate-800 p-0.5 rounded-xl text-[9px] font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => setSpeechLang('en')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all ${
                      speechLang === 'en'
                        ? 'bg-pink-500 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="ისაუბრე ინგლისურად (Speak English)"
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeechLang('ka')}
                    className={`px-2.5 py-1.5 rounded-lg transition-all ${
                      speechLang === 'ka'
                        ? 'bg-pink-500 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="ისაუბრე ქართულად (Speak Georgian)"
                  >
                    KA
                  </button>
                </div>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendMessage();
                  }}
                  placeholder={
                    isListening
                      ? (speechLang === 'en' ? "გისმენთ, თქვით ინგლისურად..." : "გისმენთ, ისაუბრეთ ქართულად...")
                      : (speechLang === 'en' ? "დაწერე ინგლისურად..." : "დაწერე ქართულად...")
                  }
                  disabled={isThinking}
                  className="flex-1 min-w-[120px] bg-slate-950 border border-slate-800 text-xs rounded-xl py-3 px-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
                />
                
                {/* Compact Mobile Record Mic Button */}
                <button
                  onMouseDown={handleVoiceStart}
                  onMouseUp={handleVoiceEnd}
                  onMouseLeave={handleVoiceEnd}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handleVoiceStart();
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    handleVoiceEnd();
                  }}
                  disabled={isThinking}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all active:scale-90 lg:hidden ${
                    isHolding || isListening
                      ? 'bg-emerald-600 text-white animate-pulse ring-4 ring-emerald-500/20'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                  title="გეჭიროს ხმის ჩასაწერად"
                >
                  <Mic className="w-4 h-4" />
                </button>

                <button
                  onClick={() => sendMessage()}
                  disabled={isThinking || !inputText.trim()}
                  className="w-10 h-10 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-45 text-white flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
                  title="გაგზავნა"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* MOBILE BOTTOM NAVIGATION BAR */}
          <div className="lg:hidden border-t border-slate-800/85 bg-slate-900/95 backdrop-blur-md p-2 pb-5 md:pb-2 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl w-full">
              <button
                onClick={() => setActiveTab('avatar')}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  activeTab === 'avatar' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Phone className="w-4 h-4 mb-0.5" />
                <span>ზარი</span>
              </button>
              <button
                onClick={() => setActiveTab('call')}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  activeTab === 'call' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckSquare className="w-4 h-4 mb-0.5" />
                <span>სავარჯიშო</span>
              </button>
              <button
                onClick={() => setActiveTab('lessons')}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  activeTab === 'lessons' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 mb-0.5" />
                <span>ლექსიკონი</span>
              </button>
              <button
                onClick={() => setActiveTab('tasks')}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  activeTab === 'tasks' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Award className="w-4 h-4 mb-0.5" />
                <span>შედეგები</span>
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  activeTab === 'chat' ? 'bg-pink-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4 mb-0.5" />
                <span>ჩათი</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
