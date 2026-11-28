import { Moon, Sun, Search, ChevronLeft, X, Settings, Sparkles, CloudSun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { useNavigate, Link } from 'react-router-dom';
import { useState, useRef, useEffect, ReactNode } from 'react';
import { useCBTData } from '../hooks/useCBTData';
import { useAllQuestionBanks } from '../hooks/useQuestionBank';
import { PWAInstallButton } from './PWAInstallButton';
import { CBTTest } from '../data/cbtData';
import { StartExamModal } from './StartExamModal';
import logoImg from '../assets/logo.png';

const ANIMATED_WORDS = ['Test', 'Create', 'Share'];

export default function Header({ 
  title, 
  showBack = false, 
  hideControls = false, 
  onBack, 
  actions,
  isHome = false 
}: { 
  title: string, 
  showBack?: boolean, 
  hideControls?: boolean, 
  onBack?: () => void, 
  actions?: ReactNode,
  isHome?: boolean 
}) {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedSearchTest, setSelectedSearchTest] = useState<CBTTest | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  
  const { tests } = useCBTData();
  const questionBanks = useAllQuestionBanks();

  const [typedText, setTypedText] = useState('Test');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const cycleCountRef = useRef(0);

  useEffect(() => {
    if (!isHome && title !== 'CBT Test') return;
    if (isFinished) return;

    const currentWord = ANIMATED_WORDS[wordIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting) {
      if (typedText === currentWord) {
        // If we completed 3 full rounds of ANIMATED_WORDS and are back on 'Test', rest permanently!
        if (cycleCountRef.current >= 3 && currentWord === 'Test') {
          setIsFinished(true);
          return;
        }

        // Hold for 1.5 seconds after full word is typed
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 1500);
      } else {
        // Type next character
        timer = setTimeout(() => {
          setTypedText(currentWord.slice(0, typedText.length + 1));
        }, 130);
      }
    } else {
      if (typedText === '') {
        // Pause briefly after erasing, then switch to next word
        timer = setTimeout(() => {
          setIsDeleting(false);
          const nextIndex = (wordIndex + 1) % ANIMATED_WORDS.length;
          if (nextIndex === 0) {
            cycleCountRef.current += 1;
          }
          setWordIndex(nextIndex);
        }, 250);
      } else {
        // Backspace character by character to simulate editing
        timer = setTimeout(() => {
          setTypedText(currentWord.slice(0, typedText.length - 1));
        }, 75);
      }
    }

    return () => clearTimeout(timer);
  }, [isHome, title, typedText, isDeleting, wordIndex, isFinished]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchResults = trimmedQuery
    ? tests.filter((t) => t.title.toLowerCase().includes(trimmedQuery))
    : [];

  const bankPortalResults = trimmedQuery
    ? questionBanks.filter(
        (b) =>
          b.portal.name.toLowerCase().includes(trimmedQuery) ||
          b.fields.some((f) => f.name.toLowerCase().includes(trimmedQuery))
      )
    : [];

  const bankQuestionResults = trimmedQuery
    ? questionBanks
        .flatMap((b) =>
          b.questions
            .filter((q) => {
              const hay = `${q.uniqueId} ${q.subField} ${q.field} ${q.tags.join(' ')} ${q.questionText}`.toLowerCase();
              return hay.includes(trimmedQuery);
            })
            .slice(0, 4)
            .map((q) => ({ portalId: b.portal.id, portalName: b.portal.name, question: q }))
        )
        .slice(0, 4)
    : [];

  const hasAnySearchResults =
    searchResults.length > 0 || bankPortalResults.length > 0 || bankQuestionResults.length > 0;

  return (
    <>
      <header className="flex items-center justify-between px-3.5 py-2.5 sm:px-6 sm:py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-blue-200/70 dark:border-blue-800/50 sticky top-0 z-50 transition-colors gap-2 sm:gap-4">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 max-w-[65%] lg:max-w-[50%]">
          {showBack && (
            <button onClick={onBack || (() => navigate(-1))} className="p-1.5 sm:p-2 -ml-1 sm:-ml-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/50 text-slate-600 dark:text-slate-300 transition-colors shrink-0">
              <ChevronLeft size={22} />
            </button>
          )}
          
          {isHome || title === 'CBT Test' ? (
            <Link to="/" className="flex items-center gap-1.5 sm:gap-2 group select-none">
              <img 
                src={logoImg} 
                alt="CBT Logo" 
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.triedBase) {
                    target.dataset.triedBase = '1';
                    target.src = `${import.meta.env.BASE_URL}logo.png`;
                  } else if (!target.dataset.triedRel) {
                    target.dataset.triedRel = '1';
                    target.src = './logo.png';
                  } else if (!target.dataset.triedJpeg) {
                    target.dataset.triedJpeg = '1';
                    target.src = `${import.meta.env.BASE_URL}logo.jpeg`;
                  }
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-contain shadow-sm shrink-0 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 group-hover:scale-105 transition-transform" 
              />
              <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent tracking-tight ml-0.5 sm:ml-1 flex items-center whitespace-nowrap">
                <span>CBT&nbsp;</span>
                <span className="min-w-[4px]">{typedText}</span>
                {!isFinished && (
                  <span className="inline-block w-[2px] sm:w-[2.5px] h-[0.9em] ml-0.5 bg-blue-600 dark:bg-blue-400 animate-pulse align-middle" />
                )}
              </h1>
            </Link>
          ) : (
            <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent truncate tracking-tight ml-0.5 sm:ml-1">
              {title}
            </h1>
          )}
        </div>
        
        {actions && <div className="flex items-center gap-2">{actions}</div>}
        
        {!hideControls && (
          <div className="flex items-center gap-1.5 sm:gap-3 flex-nowrap justify-end shrink-0">
            <div className="relative shrink-0" ref={searchRef}>
              <div className="flex items-center bg-blue-50/80 dark:bg-slate-800 rounded-full border border-blue-200/80 dark:border-blue-700/50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200 dark:focus-within:ring-blue-900 transition-all">
                <div className="pl-2.5 sm:pl-3 py-1.5 sm:py-2 text-blue-500 dark:text-blue-400">
                  <Search size={16} />
                </div>
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="bg-transparent border-none outline-none pl-2 pr-3 py-1 sm:py-1.5 text-xs sm:text-sm w-20 min-[400px]:w-28 sm:w-36 md:w-48 text-slate-800 dark:text-slate-200 placeholder-blue-300 dark:placeholder-slate-500 truncate"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="pr-2.5 text-blue-400 hover:text-blue-600 dark:hover:text-blue-300">
                    <X size={14} />
                  </button>
                )}
              </div>
              {/* Search Results Dropdown */}
              {isSearchOpen && searchQuery.trim() && (
                <div className="absolute right-0 mt-2 w-72 sm:w-88 max-h-96 overflow-y-auto bg-white dark:bg-slate-800 border border-blue-100 dark:border-blue-800 rounded-2xl shadow-xl shadow-blue-900/10 dark:shadow-black/40 py-2 z-50">
                  {hasAnySearchResults ? (
                    <>
                      {bankPortalResults.map((b) => (
                        <button
                          key={`portal-${b.portal.id}`}
                          type="button"
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery('');
                            navigate(`/bank/${b.portal.id}`);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 border-b border-slate-50 dark:border-slate-700/50 transition-colors"
                        >
                          <h4 className="font-semibold text-xs sm:text-sm text-indigo-700 dark:text-indigo-300 truncate">
                            {b.portal.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate tabular-nums">
                            Question Bank Portal &bull; {b.stats.totalQuestions} Questions
                          </p>
                        </button>
                      ))}

                      {bankQuestionResults.map(({ portalId, portalName, question }) => (
                        <button
                          key={`qb-${question.uniqueId}`}
                          type="button"
                          onClick={() => {
                            const q = searchQuery.trim();
                            setIsSearchOpen(false);
                            setSearchQuery('');
                            navigate(`/bank/${portalId}?q=${encodeURIComponent(q)}`);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 border-b border-slate-50 dark:border-slate-700/50 transition-colors"
                        >
                          <h4 className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-200 truncate">
                            {question.subField} ({question.type})
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate font-mono">
                            {portalName} &bull; {question.uniqueId}
                          </p>
                        </button>
                      ))}

                      {searchResults.map(test => (
                        <button 
                          key={test.id} 
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSelectedSearchTest(test);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50 dark:hover:bg-blue-900/30 border-b border-slate-50 dark:border-slate-700/50 last:border-0 transition-colors"
                        >
                          <h4 className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-200 truncate">{test.title}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{test.subject} &bull; {test.category}</p>
                        </button>
                      ))}
                    </>
                  ) : (
                    <div className="px-4 py-6 text-center text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
                      No tests or questions found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 sm:p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors shrink-0"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <Link
              to="/maker"
              className="p-1.5 sm:p-2 rounded-full hover:bg-purple-50 dark:hover:bg-purple-950/50 text-purple-600 dark:text-purple-400 transition-colors shrink-0"
              title="CBT Maker Studio"
            >
              <Sparkles size={20} />
            </Link>

            <Link
              to="/weather"
              className="p-1.5 sm:p-2 rounded-full hover:bg-sky-50 dark:hover:bg-sky-950/50 text-sky-600 dark:text-sky-400 transition-colors shrink-0"
              title="Aakash Weather & Sky"
            >
              <CloudSun size={20} />
            </Link>

            <Link
              to="/settings"
              className="p-1.5 sm:p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors shrink-0"
              title="Settings"
            >
              <Settings size={20} />
            </Link>
            
            <PWAInstallButton />
          </div>
        )}
      </header>

      {/* Start Exam Confirmation Modal from Search */}
      <StartExamModal
        isOpen={Boolean(selectedSearchTest)}
        onClose={() => setSelectedSearchTest(null)}
        onConfirm={() => {
          if (selectedSearchTest) {
            const id = selectedSearchTest.id;
            setSelectedSearchTest(null);
            navigate(`/test/${id}`);
          }
        }}
        test={selectedSearchTest}
      />
    </>
  );
}