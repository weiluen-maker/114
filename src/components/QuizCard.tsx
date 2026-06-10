import { useState, useEffect } from "react";
import { QuizQuestion } from "../types";
import { CheckCircle2, XCircle, Info, HelpCircle } from "lucide-react";

interface QuizCardProps {
  quiz: QuizQuestion[];
}

export default function QuizCard({ quiz }: QuizCardProps) {
  // Store selected option index/text for each question index
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qIndex: number]: string }>({});
  // Store visibility of the answers/explanations
  const [showExplanation, setShowExplanation] = useState<{ [qIndex: number]: boolean }>({});

  // Reset states when quiz changes
  useEffect(() => {
    setSelectedAnswers({});
    setShowExplanation({});
  }, [quiz]);

  const handleOptionClick = (questionIndex: number, optionVal: string) => {
    // If already answered, do not allow changes to keep test integral (or allow, but let's lock it once selected to be professional)
    if (selectedAnswers[questionIndex] !== undefined) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionVal,
    }));

    // Auto show explanation after answering
    setShowExplanation((prev) => ({
      ...prev,
      [questionIndex]: true,
    }));
  };

  const toggleExplanation = (questionIndex: number) => {
    setShowExplanation((prev) => ({
      ...prev,
      [questionIndex]: !prev[questionIndex],
    }));
  };

  const getOptionLabel = (idx: number) => {
    return ["A", "B", "C", "D"][idx] || String.fromCharCode(65 + idx);
  };

  return (
    <div className="space-y-6" id="quiz-container">
      {quiz.map((q, qIndex) => {
        const userSelected = selectedAnswers[qIndex];
        const isAnswered = userSelected !== undefined;
        const correctAnswer = q.answer;
        const isCorrect = userSelected === correctAnswer;

        return (
          <div
            key={qIndex}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs transition-colors dark:border-slate-800/80 dark:bg-slate-900"
            id={`quiz-question-box-${qIndex}`}
          >
            {/* Question Header */}
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-355">
                Q{qIndex + 1}
              </span>
              <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed pt-0.5">
                {q.question}
              </h4>
            </div>

            {/* Answer Options */}
            <div className="mt-4 space-y-2.5">
              {q.options.map((option, oIndex) => {
                const isThisOptionSelected = userSelected === option;
                const isThisTheCorrectAnswer = option === correctAnswer;

                let optionStyle =
                  "border-slate-150 bg-slate-50 hover:bg-slate-100 dark:border-slate-800/60 dark:bg-slate-905/40 dark:hover:bg-slate-800/50 text-slate-750 dark:text-slate-300";

                if (isAnswered) {
                  if (isThisOptionSelected) {
                    optionStyle = isCorrect
                      ? "border-emerald-500 bg-emerald-50/50 text-emerald-800 dark:border-emerald-500/80 dark:bg-emerald-950/25 dark:text-emerald-300 font-medium"
                      : "border-rose-500 bg-rose-50/50 text-rose-800 dark:border-rose-500/80 dark:bg-rose-950/25 dark:text-rose-300 font-medium";
                  } else if (isThisTheCorrectAnswer) {
                    // Mild highlight correct one if user answered incorrectly
                    optionStyle =
                      "border-emerald-500/70 bg-emerald-50/20 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/10 dark:text-emerald-400";
                  } else {
                    optionStyle = "border-slate-100 bg-slate-50/30 text-slate-400 dark:border-slate-800/30 dark:bg-slate-905/10 dark:text-slate-550 opacity-60";
                  }
                }

                return (
                  <button
                    key={oIndex}
                    type="button"
                    onClick={() => handleOptionClick(qIndex, option)}
                    disabled={isAnswered}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs transition-all ${
                      !isAnswered ? "hover:translate-x-0.5 cursor-pointer" : ""
                    } ${optionStyle}`}
                    id={`quiz-${qIndex}-option-${oIndex}`}
                  >
                    {/* Prefix letter indicator */}
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                        isThisOptionSelected
                          ? isCorrect
                            ? "bg-emerald-500 text-white"
                            : "bg-rose-500 text-white"
                          : isAnswered && isThisTheCorrectAnswer
                          ? "bg-emerald-500/80 text-white"
                          : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {getOptionLabel(oIndex)}
                    </span>
                    <span className="flex-1 leading-relaxed">{option}</span>

                    {/* Check icon marks */}
                    {isAnswered && isThisOptionSelected && (
                      <span className="shrink-0">
                        {isCorrect ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4.5 w-4.5 text-rose-500" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Display Area */}
            <div className="mt-4 pt-3.5 border-t border-slate-50 dark:border-slate-800/40">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggleExplanation(qIndex)}
                  className="flex items-center gap-1.5 text-xs text-indigo-650 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium cursor-pointer"
                  id={`toggle-answer-btn-${qIndex}`}
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>{showExplanation[qIndex] ? "隱藏解答" : "查看詳細解答"}</span>
                </button>

                {isAnswered && (
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isCorrect
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
                    }`}
                  >
                    {isCorrect ? "回答正確！" : "再想一想！"}
                  </span>
                )}
              </div>

              {/* Collapsed solution description container */}
              {showExplanation[qIndex] && (
                <div
                  className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-850/60 dark:text-slate-400"
                  id={`answer-box-${qIndex}`}
                >
                  <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 mb-1">
                    <Info className="h-3.5 w-3.5 text-indigo-500" />
                    <span>解答資訊</span>
                  </div>
                  <p className="leading-relaxed">
                    預設答案：
                    <strong className="text-indigo-600 dark:text-indigo-400 ml-1">
                      {correctAnswer}
                    </strong>
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-400 dark:text-slate-500">
                    系統解析：本題答案依據您的課程逐字稿或筆記而設定。請複習對應重點以加深記憶！
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
