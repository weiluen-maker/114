import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  BookOpen,
  Moon,
  Sun,
  Settings,
  FolderClock,
  Send,
  AlertCircle,
  CheckCircle2,
  Copy,
  RotateCcw,
  BookOpenCheck,
  BrainCircuit,
  FileText,
  BadgeAlert,
  HelpCircle,
  Menu,
  ChevronRight,
  ClipboardCheck,
  BookType
} from "lucide-react";
import SettingsModal from "./components/SettingsModal";
import HistorySidebar from "./components/HistorySidebar";
import QuizCard from "./components/QuizCard";
import { QuizQuestion, HistoryRecord, ApiConfig } from "./types";

// Simulated pool for Phase 2 Mock Data
const MOCK_SUMMARIES = [
  "這是重點一：大型語言模型（LLM）依賴 Transformer 架構，其多頭自注意力機制（Self-Attention）是擷取上下文關聯性的基石。",
  "這是重點二：監督式學習與非監督式學習的主要差異在於有無標籤，強化學習則透過環境反饋來最大化累計獎勵。",
  "這是重點三：提示工程（Prompt Engineering）是以低成本微調模型輸出的核心關鍵，包括少樣本提示（Few-Shot）與思維鏈提示（CoT）。",
  "這是重點四：過擬合（Overfitting）指模型在訓練集表現優異，在測試集卻極差，可透過正規化（Regularization）或隨機失活（Dropout）改善。"
];

const MOCK_QUIZZES_POOL = [
  {
    question: "下列關於深度學習與機器學習關係的對比，何者敘述正確？",
    options: ["深度學習是機器學習的一個子領域，特別強調多層神經網路的特徵抽取能力", "機器學習完全等同於隨機森林，而深度學習則代表線性迴歸", "深度學習是在機器學習之外建立的全新光學邏輯學科", "深度學習只適用於結構化資料，不支援任何影像或語音處理"],
    answer: "深度學習是機器學習的一個子領域，特別強調多層神經網路的特徵抽取能力"
  },
  {
    question: "在 NLP 自然語言處理領域中，Transformer 最核心的原理機制為何？",
    options: ["自注意力機制 (Self-Attention Mechanism)", "卷積滑動視窗核心 (Convolution Kernel)", "隨機梯度反向剪枝 (Gradient Pruning)", "雙向蒙地卡羅樹搜尋 (MCTS)"],
    answer: "自注意力機制 (Self-Attention Mechanism)"
  },
  {
    question: "當一個模型過度配合訓練資料（Overfitting），導致在未知測試資料表現低落時，以下哪種作法通常可有效緩解之？",
    options: ["增加 L1/L2 正規化懲罰項，或引進 Dropout 機制", "盲目增加參數量與神經網路疊加層數", "刪除所有驗證標籤數據，完全改用盲測試驗", "將訓練集資料量減少至原本的百分之一"],
    answer: "增加 L1/L2 正規化懲罰項，或引進 Dropout 機制"
  },
  {
    question: "關於大型語言模型的 Zero-Shot 提示引導，其主要操作優勢為何？",
    options: ["不需要提供任何輸入-輸出示例，即可要求模型進行全新任務推理", "耗用大量的 GPU 神經算力進行就地參數重新特徵化", "要求使用者手動調整神經元偏置係數點陣", "只允許在英語環境中使用，不支援任何其他多語言轉譯"],
    answer: "不需要提供任何輸入-輸出示例，即可要求模型進行全新任務推理"
  }
];

export default function App() {
  // Theme state settings
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  // Notes inputs
  const [inputText, setInputText] = useState<string>("");

  // Result display state
  const [currentSummary, setCurrentSummary] = useState<string[]>([]);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>([]);

  // Generation options: 'real' | 'mock'
  const [generationMode, setGenerationMode] = useState<"real" | "mock">("real");

  // Core status management
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("AI 思考中...");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");

  // API Config
  const [apiConfig, setApiConfig] = useState<ApiConfig>(() => {
    const cached = localStorage.getItem("apiConfig");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // fallback
      }
    }
    return {
      provider: "gemini",
      customApiKey: "",
    };
  });

  // History states
  const [records, setRecords] = useState<HistoryRecord[]>(() => {
    const cached = localStorage.getItem("note_history");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // fallback
      }
    }
    return [];
  });
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);

  // Active Output tab: 'summary' | 'quiz' | 'raw'
  const [activeTab, setActiveTab] = useState<"summary" | "quiz" | "raw">("summary");

  // Checked points tracker (checked summary lists)
  const [checkedPoints, setCheckedPoints] = useState<{ [index: number]: boolean }>({});

  // Dialog & Slideouts toggles
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Apply visual theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  // Loading phase messages step loop
  useEffect(() => {
    if (!isLoading) return;

    const steps = [
      "正在讀取輸入內容並分段...",
      "AI 正在過濾口語噪音與贅字...",
      "正在提煉 3-5 點高含金量精華摘要...",
      "正在依據內容深度編寫擬真考題...",
      "整理考前精華與解答包中...",
    ];

    let currentStepIdx = 0;
    setLoadingStep(steps[currentStepIdx]);

    const interval = setInterval(() => {
      currentStepIdx = (currentStepIdx + 1) % steps.length;
      setLoadingStep(steps[currentStepIdx]);
    }, 1800);

    return () => clearInterval(interval);
  }, [isLoading]);

  // Reset checked summary steps when text loaded
  useEffect(() => {
    setCheckedPoints({});
  }, [currentSummary]);

  // Handle saving API configuration
  const handleSaveApiConfig = (newConfig: ApiConfig) => {
    setApiConfig(newConfig);
    localStorage.setItem("apiConfig", JSON.stringify(newConfig));
    triggerNotification("設定儲存成功！");
  };

  const triggerNotification = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(""), 2000);
  };

  // Delete history entry
  const handleDeleteRecord = (id: string) => {
    const filtered = records.filter((r) => r.id !== id);
    setRecords(filtered);
    localStorage.setItem("note_history", JSON.stringify(filtered));
    if (currentRecordId === id) {
      setCurrentRecordId(null);
    }
    triggerNotification("紀錄已成功刪除");
  };

  // Restore history item to current display
  const handleSelectRecord = (record: HistoryRecord) => {
    setInputText(record.originalText);
    setCurrentSummary(record.summary);
    setCurrentQuiz(record.quiz);
    setCurrentRecordId(record.id);
    setActiveTab("summary");
    // Close sidebar on mobile models to make dashboard spacious
    if (window.innerWidth < 1024) {
      setIsHistoryOpen(false);
    }
  };

  // Clear current states
  const handleClearAll = () => {
    if (confirm("是否確定清除目前操作的內容與結果？")) {
      setInputText("");
      setCurrentSummary([]);
      setCurrentQuiz([]);
      setCurrentRecordId(null);
      setError(null);
    }
  };

  // Toggle checks on summaries list
  const toggleSummaryCheck = (idx: number) => {
    setCheckedPoints((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  // Formulate a print/export layout text
  const handleExportText = () => {
    if (currentSummary.length === 0) return;
    let text = `=== AI 課堂筆記整理器 - 考前懶人包 ===\n\n`;
    text += `【重點摘要】\n`;
    currentSummary.forEach((s, idx) => {
      text += `• ${s}\n`;
    });
    text += `\n【隨堂測驗】\n`;
    currentQuiz.forEach((q, idx) => {
      text += `Q${idx + 1}: ${q.question}\n`;
      q.options.forEach((opt, oIdx) => {
        text += `  (${["A", "B", "C", "D"][oIdx]}) ${opt}\n`;
      });
      text += `  [解答] ${q.answer}\n\n`;
    });
    text += `生成時間: ${new Date().toLocaleString("zh-TW")}`;

    navigator.clipboard.writeText(text);
    triggerNotification("考前精華已複製到剪貼簿！");
  };

  // Primary generation handler
  const handleGenerateCheatSheet = async () => {
    if (!inputText || !inputText.trim()) {
      setError("請先貼上課程逐字稿或筆記內容，才能為您整理摘要。");
      return;
    }

    setIsLoading(true);
    setError(null);

    if (generationMode === "mock") {
      // PHASE 2 - TIMEOUT DEMONSTRATION WITH MOCK HIGH QUALITY POOLS
      setTimeout(() => {
        try {
          // Shuffle mock quizzes pool and grab 3 randomized entries
          const shuffledQuizzes = [...MOCK_QUIZZES_POOL]
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);

          const randomizedSummary = [...MOCK_SUMMARIES]
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);

          setCurrentSummary(randomizedSummary);
          setCurrentQuiz(shuffledQuizzes);

          // Save to local persistence
          const newRec: HistoryRecord = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            originalText: inputText,
            summary: randomizedSummary,
            quiz: shuffledQuizzes,
          };

          const newRecords = [newRec, ...records];
          setRecords(newRecords);
          localStorage.setItem("note_history", JSON.stringify(newRecords));
          setCurrentRecordId(newRec.id);
          setActiveTab("summary");
          triggerNotification("模擬考前懶人包生成成功！");
        } catch (err: any) {
          setError(`模擬資料生成時發生解析錯誤: ${err.message}`);
        } finally {
          setIsLoading(false);
        }
      }, 2000);

    } else {
      // PHASE 3 - CALLING SECURE SERVER API ROUTE
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputText: inputText.trim(),
            apiProvider: apiConfig.provider,
            customApiKey: apiConfig.customApiKey || undefined,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || `伺服器回應異常 (碼 ${response.status})`);
        }

        if (!data.summary || !Array.isArray(data.summary) || data.summary.length === 0) {
          throw new Error("AI 回傳了無效的摘要結構，請調整輸入內容並重試。");
        }

        setCurrentSummary(data.summary);
        setCurrentQuiz(data.quiz || []);
        setActiveTab("summary");

        // Save to local persistence
        const newRec: HistoryRecord = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          originalText: inputText,
          summary: data.summary,
          quiz: data.quiz || [],
        };

        const newRecords = [newRec, ...records];
        setRecords(newRecords);
        localStorage.setItem("note_history", JSON.stringify(newRecords));
        setCurrentRecordId(newRec.id);
        triggerNotification("AI 考前懶人包已成功生成！");

      } catch (err: any) {
        console.error("Fetch err:", err);
        setError(err.message || "網路傳輸失敗，請確認伺服器運作中、或金鑰是否正確。");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-955 dark:text-slate-100 flex flex-col font-sans" id="app-root-wrapper">
        
        {/* TOP NAVBAR HEADER */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 dark:border-slate-800 dark:bg-slate-900 shrink-0" id="main-header">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Left Brand and Toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsHistoryOpen(!isHistoryOpen)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-all cursor-pointer"
                title="歷史紀錄列表"
                id="toggle-history-btn"
              >
                <FolderClock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </button>
              
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm tracking-widest shrink-0 shadow-sm">AI</div>
                <div>
                  <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-800 dark:text-slate-100">
                    AI 課堂筆記整理器
                  </h1>
                </div>
              </div>
            </div>

            {/* Right Buttons Container */}
            <div className="flex items-center gap-2">
              {/* Active Provider indicator badge */}
              <div className="hidden md:flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium border border-slate-200/50 dark:border-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                <span>
                  模式：
                  {generationMode === "mock"
                    ? "模擬資料測試"
                    : apiConfig.provider === "gemini"
                    ? "Real Gemini AI"
                    : "Real OpenAI AI"}
                </span>
              </div>

              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

              {/* Theme Toggle Button */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-xl p-2 text-slate-550 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                title={darkMode ? "切換至淺色" : "切換至深色"}
                id="theme-toggle-btn"
              >
                {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-slate-600" />}
              </button>

              {/* API Configuration Button */}
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="rounded-xl p-2 text-slate-550 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer transition-colors flex items-center gap-1.5"
                title="伺服器與 API 金鑰金鑰設定"
                id="header-settings-btn"
              >
                <Settings className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-605 dark:text-slate-350">設定</span>
              </button>
              
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block"></div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-455 font-bold text-xs">JD</div>
              </div>
            </div>
          </div>
        </header>

        {/* MASTER FULL FRAME VIEW CONTAINER */}
        <div className="flex-1 flex flex-row overflow-hidden relative max-w-7xl mx-auto w-full" id="main-viewport-layout">
          
          {/* LEFT CHRONICLES SIDEPANEL */}
          <HistorySidebar
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            records={records}
            currentRecordId={currentRecordId}
            onSelectRecord={handleSelectRecord}
            onDeleteRecord={handleDeleteRecord}
          />

          {/* MAIN CONTAINER STREAM */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6" id="main-content-stream">
            
            {/* Alert Notification Popup message banner */}
            {successMessage && (
              <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-slate-900/90 text-white px-4 py-2.5 text-xs font-medium shadow-2xl flex items-center gap-2 border border-slate-700 backdrop-blur-md animate-bounce" id="success-toast">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Error notifications */}
            {error && (
              <div className="rounded-2xl border border-red-150 bg-red-50/70 p-4 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-955/30 dark:text-red-300 flex items-start gap-3 animate-fade-in" id="error-alert-banner">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-semibold block mb-0.5">操作或 AI 服務呼叫發生問題：</span>
                  <p className="text-xs leading-relaxed">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-200 cursor-pointer"
                  id="close-error-btn"
                >
                  <Copy className="h-4 w-4 rotate-45" /> {/* Close decorative indicator using rotating copy icon */}
                </button>
              </div>
            )}

            {/* TOP DOCK CARD: CORE INPUT PORT */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col gap-4 dark:border-slate-800 dark:bg-slate-900" id="lecture-notes-input-section">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">輸入內容逐字稿</label>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">{inputText.length.toLocaleString()} / 5,000 字符</span>
                  {inputText.length > 0 && (
                    <button
                      onClick={handleClearAll}
                      className="text-xs text-red-500 hover:text-red-600 font-medium hover:underline cursor-pointer"
                      id="clear-all-text-btn"
                    >
                      清空內容
                    </button>
                  )}
                </div>
              </div>

              {/* Main Large Text Area */}
              <textarea
                value={inputText}
                disabled={isLoading}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="請貼上課程錄影逐字稿、老師上課投影片段落，或者隨堂手寫筆記..."
                className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm leading-relaxed text-slate-600 dark:text-slate-200 dark:bg-slate-905 dark:border-slate-800 resize-none transition-all"
                id="lecture-transcript-textarea"
              />

              {/* Execution Controls Grid */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-105 dark:border-slate-800/40">
                {/* Selector Segment: AI vs Mock Simulation */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">生成模式:</span>
                  <div className="inline-flex rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => setGenerationMode("real")}
                      className={`rounded-lg py-1 px-3 text-xs font-semibold cursor-pointer transition-all ${
                        generationMode === "real"
                          ? "bg-white text-indigo-700 dark:bg-slate-900 dark:text-indigo-400 shadow-xs"
                          : "text-slate-500 dark:text-slate-450 hover:text-slate-700"
                      }`}
                      id="select-real-mode"
                    >
                      真實 AI
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => setGenerationMode("mock")}
                      className={`rounded-lg py-1 px-3 text-xs font-semibold cursor-pointer transition-all ${
                        generationMode === "mock"
                          ? "bg-white text-indigo-700 dark:bg-slate-900 dark:text-indigo-400 shadow-xs"
                          : "text-slate-500 dark:text-slate-450 hover:text-slate-700"
                      }`}
                      id="select-mock-mode"
                    >
                      模擬測試 (2s)
                    </button>
                  </div>
                </div>

                {/* Ultimate Execution buttons */}
                <button
                  onClick={handleGenerateCheatSheet}
                  disabled={isLoading || !inputText.trim()}
                  className={`w-full sm:w-auto py-3.5 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-100/50 dark:shadow-none transition-all active:scale-[0.98] cursor-pointer ${
                    isLoading || !inputText.trim() ? "opacity-60 saturate-50 cursor-not-allowed" : ""
                  }`}
                  id="generate-all-btn"
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 border-2 border-white/35 border-t-white rounded-full animate-spin shrink-0" />
                      <span className="text-sm font-bold">{loadingStep || "AI 思考分析中..."}</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                      <span className="text-sm font-bold">生成考前懶人包</span>
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* LOWER PORT: RESULTS STREAM BOARD */}
            {isLoading ? (
              /* AESTHETIC SCANNING LOADING SKELETON SCREEN */
              <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col items-center justify-center py-16 space-y-4" id="placeholder-loading-state">
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-150 border-t-indigo-600 dark:border-slate-800 dark:border-t-indigo-450 animate-spin" />
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs absolute animate-pulse">AI</div>
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 animate-pulse">
                    正在生成您的專屬考前懶人包...
                  </h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium leading-relaxed">
                    目前進度：{loadingStep}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-xs mt-2 mx-auto">
                    系統正仔細分析文本並運用 AI 算法切分精華摘要與擬真題目，請稍候片刻。
                  </p>
                </div>
              </div>
            ) : currentSummary.length > 0 ? (
              /* RESULTS VIEWER PORT */
              <article className="space-y-8 animate-fade-in" id="active-results-section">
                
                {/* Header Actions panel */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      AI 考前精華分析結果
                    </h3>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      基於您的課程內容為您提煉雙重學習包
                    </p>
                  </div>

                  {/* Actions utility panel */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab(activeTab === "raw" ? "summary" : "raw")}
                      className={`rounded-xl border ${
                        activeTab === "raw"
                          ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-800"
                          : "border-slate-200 hover:border-slate-350 bg-white text-slate-700 dark:border-slate-800 dark:text-slate-300"
                      } py-2 px-3.5 text-xs flex items-center gap-1.5 font-semibold cursor-pointer transition-all`}
                      id="tab-raw-btn"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{activeTab === "raw" ? "返回重點面板" : "對比原始逐字稿"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportText}
                      className="rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/20 py-2 bg-white px-3.5 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/50 flex items-center gap-1.5 font-semibold cursor-pointer transition-all"
                      id="export-result-btn"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>複製懶人包文字</span>
                    </button>
                  </div>
                </div>

                {/* Conditional Transcript Tab or Unified Bento Grid */}
                {activeTab === "raw" ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3" id="raw-transcript-container">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-6 bg-slate-400 rounded-full"></div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                        <span>原始逐字稿對照</span>
                      </h3>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs text-slate-600 leading-relaxed max-h-[400px] overflow-y-auto whitespace-pre-wrap dark:bg-slate-905/70 dark:border-slate-800 dark:text-slate-300 font-mono">
                      {inputText}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start w-full">
                    
                    {/* A Focus: Summary Point Card */}
                    <section className="flex flex-col gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-6 bg-indigo-600 rounded-full"></div>
                        <h2 className="font-bold text-slate-850 dark:text-slate-100 text-sm tracking-tight">重點摘要</h2>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
                        <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <p className="text-[11px] text-slate-450 dark:text-slate-500 font-medium">
                            點擊可標記「已理解」，追蹤進度：
                          </p>
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            已讀: {Object.values(checkedPoints).filter(Boolean).length} / {currentSummary.length}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {currentSummary.map((point, index) => {
                            const isChecked = checkedPoints[index] || false;
                            return (
                              <div
                                key={index}
                                onClick={() => toggleSummaryCheck(index)}
                                className={`flex items-start gap-3 rounded-xl border p-4 transition-all text-xs cursor-pointer ${
                                  isChecked
                                    ? "border-emerald-200 bg-emerald-50/10 text-slate-450 dark:border-emerald-950/30 dark:bg-emerald-955/5 line-through decoration-emerald-550/30"
                                    : "border-slate-100 bg-slate-50/30 hover:border-slate-200 hover:bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-905/30 dark:text-slate-200 dark:hover:border-slate-705 dark:hover:bg-slate-900"
                                }`}
                                id={`summary-point-${index}`}
                              >
                                <span
                                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                                    isChecked
                                      ? "bg-emerald-500 text-white"
                                      : "bg-indigo-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400"
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                <p className="text-xs leading-relaxed transition-all flex-1 pt-0.5">{point}</p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Pro tip memo card */}
                        <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/10 p-4 text-[11px] dark:border-indigo-900/35 dark:bg-indigo-950/10 space-y-1">
                          <div className="flex items-center gap-1 text-indigo-755 dark:text-indigo-300 font-bold">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span>複習小撇步</span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                            熟讀理解上述由 AI 提煉的重點後，可即刻挑戰右側的隨堂擬真題目。測驗有助於加深考試記憶點，快速驗收成效。
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* B Focus: Interactive Quiz Card */}
                    <section className="flex flex-col gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-6 bg-violet-600 rounded-full"></div>
                        <h2 className="font-bold text-slate-850 dark:text-slate-100 text-sm tracking-tight">隨堂測驗</h2>
                      </div>

                      <div className="space-y-4">
                        {currentQuiz && currentQuiz.length > 0 ? (
                          <QuizCard quiz={currentQuiz} />
                        ) : (
                          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                            <BadgeAlert className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                            <p className="text-xs font-semibold text-slate-750 dark:text-slate-200">未偵測到測驗題目</p>
                            <p className="text-[11px] mt-1 text-slate-455">
                              請確認您在「設定」中使用的 API 正確，或切換至模擬測試模式！
                            </p>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>
                )}

              </article>
            ) : (
              /* EMPTY CHEROKEE WELCOME PLACEHOLDER BOARD */
              <div className="rounded-2xl border border-slate-150 bg-white p-8 sm:p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900" id="welcome-empty-board">
                <div className="max-w-md mx-auto space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-650 dark:text-indigo-400">
                    <Sparkles className="h-6 w-6 shrink-0 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                      您的專屬複習教具尚待生成
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-405 leading-relaxed">
                      本工具專為課堂筆記、錄音逐字稿及講義所設計。請在上方大輸入框內貼上任何資訊，點選「生成考前懶人包」按鈕，讓個人 AI 金牌導師為您的課堂抱佛腳進行完美提煉。
                    </p>
                  </div>

                  {/* Aesthetic visual grids items */}
                  <div className="grid grid-cols-2 gap-3 text-left pt-2">
                    <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-white/5 dark:bg-slate-850 space-y-1">
                      <span className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 block">✓ 高含金量摘要</span>
                      <p className="text-[10px] text-slate-450 leading-relaxed">排除冗言贅字，提煉出 3-5 點極速記憶點。</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-white/5 dark:bg-slate-850 space-y-1">
                      <span className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 block">✓ 隨堂模擬考試</span>
                      <p className="text-[10px] text-slate-450 leading-relaxed">產出擬真單選題，一鍵直接揭露正確解答與複習。</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>

        {/* MODAL WINDOWS DIALOG */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          config={apiConfig}
          onSave={handleSaveApiConfig}
        />

        {/* FOOTER */}
        <footer className="shrink-0 border-t border-slate-200 bg-white py-3 px-4 text-center text-[10px] text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500 mt-auto" id="main-footer">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5">
            <span>© 2026 AI 課堂筆記整理器 - 專為學術考試極限突擊打造</span>
            <div className="flex gap-2.5">
              <span>支援本地 localStorage 儲存</span>
              <span>•</span>
              <span>搭載 Google Gemini-3.5 核心代理</span>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
}
