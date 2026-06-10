import { HistoryRecord } from "../types";
import { FolderClock, Calendar, Sparkles, Trash2, X, ChevronRight } from "lucide-react";

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  records: HistoryRecord[];
  currentRecordId: string | null;
  onSelectRecord: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export default function HistorySidebar({
  isOpen,
  onClose,
  records,
  currentRecordId,
  onSelectRecord,
  onDeleteRecord,
}: HistorySidebarProps) {
  const formatTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      const isToday = new Date().toDateString() === date.toDateString();
      if (isToday) {
        return `今天 ${date.toLocaleTimeString("zh-TW", {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      }
      return date.toLocaleDateString("zh-TW", {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    } catch {
      return timeStr;
    }
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-905/30 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onClose}
          id="history-backdrop"
        />
      )}

      {/* Sidebar Container */}
      <div
        className={`fixed inset-y-0 left-0 z-45 w-64 transform flex flex-col border-r border-slate-200 bg-slate-50 shadow-xs transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-905 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        id="history-sidebar-container"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded-md flex items-center justify-center text-white font-bold text-xs">A</div>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              歷史紀錄 ({records.length})
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 lg:hidden cursor-pointer"
            id="close-history-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 h-[calc(100vh-220px)]">
          {records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <Sparkles className="h-6 w-6 text-slate-350 dark:text-slate-600 mb-2 stroke-[1.5]" />
              <p className="text-xs font-medium text-slate-400 dark:text-slate-500">目前尚無考前紀錄</p>
              <p className="text-slate-450 dark:text-slate-500 text-[10px] mt-1">
                貼上筆記並點擊生成，結果將自動存在此區域
              </p>
            </div>
          ) : (
            records.map((record) => {
              const isSelected = record.id === currentRecordId;
              const previewText =
                record.summary && record.summary[0]
                  ? record.summary[0]
                  : record.originalText.substring(0, 30) + "...";

              return (
                <div
                  key={record.id}
                  className={`group relative flex flex-col justify-between rounded-xl p-3 border transition-all text-left cursor-pointer ${
                    isSelected
                      ? "border-indigo-150 bg-indigo-50/70 text-indigo-950 dark:border-indigo-900/50 dark:bg-indigo-950/20 dark:text-indigo-100"
                      : "border-transparent hover:border-slate-200 hover:bg-white dark:hover:border-slate-800 dark:hover:bg-slate-900"
                  }`}
                  onClick={() => onSelectRecord(record)}
                  id={`history-item-${record.id}`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate pr-4">
                      {record.originalText ? record.originalText.substring(0, 18) + (record.originalText.length > 18 ? "..." : "") : "未具名課堂對話"}
                    </p>

                    {/* Delete handler */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("是否確定刪除此筆歷史紀錄？")) {
                          onDeleteRecord(record.id);
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 rounded-md p-1 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 text-slate-450 transition-opacity cursor-pointer"
                      title="刪除紀錄"
                      id={`delete-history-btn-${record.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                    {formatTime(record.timestamp)}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Decorative Upgrade Card */}
        <div className="p-4 mt-auto border-t border-slate-200/50 dark:border-slate-850">
          <div className="p-4 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl text-white shadow-md shadow-indigo-100 dark:shadow-none space-y-2">
            <div>
              <p className="text-[10px] font-semibold opacity-85 uppercase tracking-wider">Pro 升級特權</p>
              <p className="text-xs font-bold leading-normal">解鎖無限次 AI 考前生成與即時擬真考題</p>
            </div>
            <button
              type="button"
              className="w-full py-1.5 bg-white hover:bg-slate-50 text-indigo-700 rounded-lg text-[11px] font-bold transition-all shadow-xs cursor-pointer active:scale-95"
              onClick={() => alert("目前為 AI Studio 開發展示版，全數 AI 功能已完整向您解鎖！")}
            >
              立即升級
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
