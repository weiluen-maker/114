import { useState, useEffect } from "react";
import { X, Key, Settings, HelpCircle, Eye, EyeOff } from "lucide-react";
import { ApiConfig } from "../types";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ApiConfig;
  onSave: (newConfig: ApiConfig) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  config,
  onSave,
}: SettingsModalProps) {
  const [provider, setProvider] = useState<"gemini" | "openai">(config.provider);
  const [customApiKey, setCustomApiKey] = useState<string>(config.customApiKey);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setProvider(config.provider);
      setCustomApiKey(config.customApiKey);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      provider,
      customApiKey: customApiKey.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        id="settings-backdrop"
      />

      {/* Modal Container */}
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all dark:border-slate-800 dark:bg-slate-900"
        id="settings-modal-content"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              AI 服務與 API 金鑰設定
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-350"
            id="close-settings-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-4">
          {/* Provider Selection */}
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-350 block mb-2">
              選擇 AI 服務供應商
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setProvider("gemini")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-medium border transition-all cursor-pointer ${
                  provider === "gemini"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-750 dark:border-indigo-400 dark:bg-indigo-950/30 dark:text-indigo-300"
                    : "border-slate-200 bg-slate-55/30 text-slate-550 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
                id="provider-gemini-btn"
              >
                <span>Google Gemini</span>
              </button>
              <button
                type="button"
                onClick={() => setProvider("openai")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-medium border transition-all cursor-pointer ${
                  provider === "openai"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-750 dark:border-indigo-400 dark:bg-indigo-950/30 dark:text-indigo-300"
                    : "border-slate-200 bg-slate-55/30 text-slate-550 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
                id="provider-openai-btn"
              >
                <span>OpenAI</span>
              </button>
            </div>
          </div>

          {/* API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                <Key className="h-4 w-4 text-slate-400" />
                API 金鑰 (API Key)
              </label>
              {provider === "gemini" && (
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  留空則使用系統內建 Gemini
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder={
                  provider === "gemini"
                    ? "請輸入您的 Gemini API Key..."
                    : "請輸入您的 OpenAI API Key..."
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3 pr-10 text-sm focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:border-slate-800 dark:bg-slate-905/60 dark:text-slate-100 dark:focus:border-indigo-400"
                id="api-key-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                id="toggle-visibility-btn"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Instructions Box */}
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400 space-y-1">
            <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
              <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
              <span>使用說明</span>
            </div>
            <p>
              {provider === "gemini"
                ? "若留空，系統會自動使用預設的 Gemini 服務。若您有自訂金鑰，可以貼上它以取得更穩定的額度。"
                : "OpenAI 服務需要設定您個人的 API Key。此服務使用 GPT-4o-mini，請務必填寫以啟用。"}
            </p>
            <p className="font-semibold text-slate-600 dark:text-slate-455 mt-1">
              * 金鑰將僅安全地儲存在此瀏覽器，不會洩漏給第三方。
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            id="cancel-settings-btn"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-indigo-650 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 focus:outline-hidden dark:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
            id="save-settings-btn"
          >
            儲存設定
          </button>
        </div>
      </div>
    </div>
  );
}
