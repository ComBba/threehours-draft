import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client with user-agent for AI Studio telemetry
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI:", error);
}

// 1. AI Job Generator API Route
app.post("/api/generate-job", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "No prompt was provided." });
  }

  // Graceful fallback if API Key is not set or SDK failed to load
  if (!ai) {
    console.warn("GEMINI_API_KEY is not defined. Using highly optimized default generator.");
    // Generate a high-fidelity mock response instead of crashing
    const category = prompt.includes("카페") || prompt.includes("커피") ? "cafe" 
                    : prompt.includes("편의점") ? "convenience"
                    : prompt.includes("물류") || prompt.includes("택배") || prompt.includes("상차") ? "logistics"
                    : prompt.includes("식당") || prompt.includes("주방") || prompt.includes("음식") || prompt.includes("고기") ? "restaurant"
                    : "others";

    const titleMap: Record<string, string> = {
      cafe: "🚨 카페 피크타임 급구 (설거지 및 간단 보조)",
      convenience: "⚡ 편의점 물류 입고 정리 및 계산 지원",
      logistics: "📦 단기 물류 피킹 및 포장 패킹 보조",
      restaurant: "🔥 홀 서빙 및 테이블 마감 정리 헬퍼",
      others: "🙋 긴급 초단기 매장 운영 서포트 지원"
    };

    const descMap: Record<string, string> = {
      cafe: "카페 마감 시간대에 설거지와 간단한 홀 컵 정리 기물을 세척해 주실 신속한 헬퍼분을 구합니다. 특별한 기술은 필요 없으며 신속 정확하고 친절하신 분을 우대합니다.",
      convenience: "오늘 갑작스러운 물건 상하차 타임과 겹쳐 매장 입고 물품 상자 진열 및 바코드 정리를 도와주실 스태프를 긴급 모집합니다.",
      logistics: "수량이 밀린 물류 창고에서 상자 조립 및 스티커 부착, 송장 분류 작업을 가볍게 지원해주실 분을 구합니다. 안전화 또는 활동적인 운동화가 필수입니다.",
      restaurant: "식당 피크 아워 접시 정리 및 테이블 클리닝을 신속하게 도와주실 스태프님을 구합니다. 고무장갑 제공 및 맛있는 마감 식사 지원해 드립니다.",
      others: "간단한 매장 지원 및 주변 미화 청소 작업입니다. 초보자도 바로 쉽게 가이드라인 듣고 근무 가능하십니다."
    };

    // Calculate simulated budget values
    const hourlyWage = 13500;
    const hours = 2.5;
    const totalWage = Math.floor(hourlyWage * hours);

    return res.json({
      job: {
        title: titleMap[category] || "🚨 긴급 초단기 매장 서포터",
        category: category,
        hourlyWage: hourlyWage,
        totalWage: totalWage,
        estimatedHours: hours,
        startTime: "오늘 즉시출근",
        description: `사장님 입력 설명: "${prompt}"\n\n${descMap[category]}`,
        requirements: ["보건증 소지자 우대", "단정한 복장 (슬리퍼 지양)", "시간 엄수 및 신속 근무"]
      }
    });
  }

  try {
    const systemPrompt = `You are the backend AI Engine for "3hours.kr" - a premium micro-gig platform that coordinates ultra-short-term (1-3 hours) urgent job matchings in South Korea.
Analyze the employer's casual Korean description (e.g. "오늘 설거지 3시간") and generate a polished, highly professional, appealing, and realistic Korean job posting structure.
Guidelines:
1. Title: Create a direct, urgent, and highly enticing Korean title (max 25 characters, e.g. "🚨 마감 설거지 및 홀 보조").
2. Category: Determine the best fit among standard categories: 'cafe', 'restaurant', 'convenience', 'logistics', 'lodging', 'academy', or 'others'.
3. Hourly Wage (hourlyWage): Set a competitive hourly wage in KRW (South Korean Won). Minimum wage in Korea is around 10,000 KRW, so recommend between 11,000 KRW and 16,000 KRW depending on urgency or labor intensity.
4. Estimated Hours (estimatedHours): Must be between 1 and 3. Use decimal integers/halves like 1, 1.5, 2, 2.5, 3.
5. Start Time (startTime): Extrapolate a reasonable start time from context like "오늘 18:00", "오늘 즉시출근", "내일 오전 09:00" etc.
6. Description (description): Write a highly polite, appealing, and descriptive Korean text explaining the specific task, why it is urgent, location atmosphere, what they will do, and any helpful benefits (e.g. 마감 꿀알바, 가이드 제공). Avoid jargon. Max 3-4 sentences.
7. Requirements (requirements): Suggest 3 practical, bulleted Korean requirements (e.g., "보건증 소지 필수", "편안한 운동화 착용", "초보 가능").`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            hourlyWage: { type: Type.INTEGER },
            estimatedHours: { type: Type.NUMBER },
            startTime: { type: Type.STRING },
            description: { type: Type.STRING },
            requirements: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["title", "category", "hourlyWage", "estimatedHours", "startTime", "description", "requirements"]
        }
      }
    });

    const jobData = JSON.parse(response.text?.trim() || "{}");
    jobData.totalWage = Math.floor((jobData.hourlyWage || 12000) * (jobData.estimatedHours || 2));

    return res.json({ job: jobData });
  } catch (err: any) {
    console.error("Gemini API generation error:", err);
    res.status(500).json({ error: "AI Generation failed", message: err.message });
  }
});

// 2. Vite and Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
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
    console.log(`[3hours.kr Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
