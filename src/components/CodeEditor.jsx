import { useState, useCallback, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Play, RotateCcw, Lightbulb, ChevronRight } from 'lucide-react';

export default function CodeEditor({
  level,
  onRunCode,
  onReset,
  hintsUsed = [],
  onUseHint,
  isRunning,
  feedback
}) {
  const [code, setCode] = useState(level.starterCode);
  const [showHints, setShowHints] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    setCode(level.starterCode);
    setShowHints(false);
  }, [level.starterCode]);

  const handleEditorMount = useCallback((editor) => {
    editorRef.current = editor;
    editor.focus();
  }, []);

  const handleRun = useCallback(() => {
    onRunCode(code);
  }, [code, onRunCode]);

  const handleReset = useCallback(() => {
    setCode(level.starterCode);
    onReset();
  }, [level.starterCode, onReset]);

  const handleKeyDown = useCallback((e) => {
    // Ctrl/Cmd + Enter to run
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  }, [handleRun]);

  const nextHintIndex = hintsUsed.length;
  const hasMoreHints = nextHintIndex < level.hints.length;

  return (
    <div className="flex flex-col h-full" onKeyDown={handleKeyDown}>
      {/* Editor header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/40 border-b border-white/10 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs font-mono text-white/40">level_{level.id}.js</span>
        </div>
        <span className="text-xs text-white/30 font-mono">Ctrl+Enter to run</span>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 monaco-wrapper overflow-hidden">
        <Editor
          height="100%"
          language="javascript"
          value={code}
          onChange={(val) => setCode(val || '')}
          onMount={handleEditorMount}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 16 },
            lineNumbers: 'on',
            renderLineHighlight: 'gutter',
            bracketPairColorization: { enabled: true },
            autoClosingBrackets: 'always',
            tabSize: 2,
            wordWrap: 'on',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
          }}
        />
      </div>

      {/* Feedback area */}
      {feedback && (
        <div className={`
          px-4 py-3 text-sm font-medium border-t transition-all duration-300
          ${feedback.success
            ? 'bg-emerald-900/30 border-emerald-500/30 text-emerald-300'
            : 'bg-red-900/20 border-red-500/30 text-red-300'
          }
        `}>
          <p>{feedback.message}</p>
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-black/40 border-t border-white/10 rounded-b-2xl">
        {/* Run button */}
        <button
          onClick={handleRun}
          disabled={isRunning}
          className={`
            neon-btn flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm
            transition-all duration-300 cursor-pointer
            ${isRunning
              ? 'bg-gray-700 text-gray-400 cursor-wait'
              : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-900/30'
            }
          `}
        >
          <Play className="w-4 h-4" />
          {isRunning ? 'Running...' : 'Run Code'}
        </button>

        {/* Reset button */}
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>

        <div className="flex-1" />

        {/* Hints */}
        <div className="relative">
          <button
            onClick={() => setShowHints(!showHints)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer
              ${showHints
                ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30'
                : 'text-amber-400/70 hover:text-amber-300 hover:bg-amber-600/10'
              }
            `}
          >
            <Lightbulb className="w-4 h-4" />
            Hints ({hintsUsed.length}/{level.hints.length})
          </button>

          {showHints && (
            <div className="absolute bottom-full right-0 mb-2 w-80 p-4 glass rounded-xl shadow-2xl z-50">
              <h4 className="text-sm font-semibold text-amber-300 mb-3">💡 Hints</h4>
              <div className="space-y-2">
                {level.hints.map((hint, i) => (
                  <div key={i}>
                    {hintsUsed.includes(i) ? (
                      <div className="hint-highlight text-sm text-white/80">
                        {hint}
                      </div>
                    ) : i === nextHintIndex ? (
                      <button
                        onClick={() => {
                          onUseHint(i);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-600/10 border border-amber-500/20 text-amber-300 text-sm hover:bg-amber-600/20 transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                        Reveal Hint {i + 1}
                      </button>
                    ) : (
                      <div className="px-3 py-2 rounded-lg bg-white/5 text-white/30 text-sm">
                        🔒 Hint {i + 1} (reveal previous first)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
