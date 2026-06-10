import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const PORT = 3000;

async function startServer() {
  const app = express();

  // Parse JSON bodies (up to 10MB to accommodate large lecture notes transcripts)
  app.use(express.json({ limit: "10mb" }));

  // API Proxy Route for Notes Generation
  app.post("/api/generate", async (req: express.Request, res: express.Response) => {
    try {
      const { inputText, apiProvider, customApiKey } = req.body;

      if (!inputText || typeof inputText !== "string" || !inputText.trim()) {
        res.status(400).json({ error: "請提供要整理的課程內容或逐字稿。" });
        return;
      }

      const provider = apiProvider || "gemini";

      if (provider === "openai") {
        // Handle OpenAI request
        const apiKey = customApiKey || process.env.OPENAI_API_KEY;
        if (!apiKey) {
          res.status(401).json({
            error: "未設定 OpenAI API Key。請至右上角「設定」中填入您的 API Key 或使用預設的 Gemini 服務。"
          });
          return;
        }

        try {
          const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              response_format: { type: "json_object" },
              messages: [
                {
                  role: "system",
                  content: "你是一個專業的家教。請將使用者提供的內容，整理成 3-5 點的精華摘要，並根據內容出 3 題單選題。請務必以 JSON 格式回傳，格式需包含 summary (字串陣列) 與 quiz (物件陣列包含 question, options, answer)。解題解答(answer)必須是 options 陣列中完全一模一樣的字串選項。"
                },
                {
                  role: "user",
                  content: inputText
                }
              ],
              temperature: 0.7,
            }),
          });

          if (!openaiResponse.ok) {
            const errData = await openaiResponse.json().catch(() => ({}));
            throw new Error(errData?.error?.message || `OpenAI 伺服器回應錯誤 (狀態碼 ${openaiResponse.status})`);
          }

          const responseData = await openaiResponse.json();
          const jsonText = responseData.choices?.[0]?.message?.content;
          if (!jsonText) {
            throw new Error("無法從 OpenAI 取得有效內容，請重試。");
          }

          const parsedData = JSON.parse(jsonText);
          res.json({
            summary: parsedData.summary || [],
            quiz: parsedData.quiz || []
          });
        } catch (err: any) {
          console.error("OpenAI call failed:", err);
          res.status(500).json({ error: `呼叫 OpenAI 失敗: ${err.message}` });
        }

      } else {
        // Handle Gemini request (Default)
        // Check custom API key from payload first, fallback to environment variable
        const apiKey = customApiKey || process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
          res.status(401).json({
            error: "未偵測到有效的 Gemini API Key。請在「設定」中輸入您的金鑰，或確保後台環境變數設定正確。"
          });
          return;
        }

        try {
          // Initialize modern @google/genai client
          const ai = new GoogleGenAI({
            apiKey: apiKey,
            httpOptions: {
              headers: {
                "User-Agent": "aistudio-build",
              },
            },
          });

          const geminiResponse = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: inputText,
            config: {
              systemInstruction: "你是一個專業的家教。請將使用者提供的內容，整理成 3-5 點的精華摘要，並根據內容出 3 題單選題。請務必以 JSON 格式回傳，格式需包含 summary (字串陣列) 與 quiz (物件陣列包含 question, options, answer)。",
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                required: ["summary", "quiz"],
                properties: {
                  summary: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3-5 key takeaways of the input text or lecture notes."
                  },
                  quiz: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["question", "options", "answer"],
                      properties: {
                        question: { type: Type.STRING, description: "The multiple choice question." },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Exactly 4 options to choose from."
                        },
                        answer: { type: Type.STRING, description: "The correct option. Must exactly match one of the options in the options list." }
                      }
                    }
                  }
                }
              }
            }
          });

          const resultText = geminiResponse.text;
          if (!resultText) {
            throw new Error("Gemini AI 回傳了空的結果。");
          }

          const parsedData = JSON.parse(resultText);
          res.json({
            summary: parsedData.summary || [],
            quiz: parsedData.quiz || []
          });

        } catch (err: any) {
          console.error("Gemini model call failed:", err);
          res.status(500).json({ error: `呼叫 Gemini 生成失敗: ${err.message}` });
        }
      }

    } catch (error: any) {
      console.error("General API Error:", error);
      res.status(500).json({ error: `伺服器處理錯誤: ${error.message}` });
    }
  });

  // Setup Vite Dev Middleware or Production Static Server
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
