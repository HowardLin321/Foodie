import { GoogleGenAI } from "@google/genai";
import type { AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

/**
 * Parses a structured text response from the Gemini API into an object.
 * @param text The raw text response from the model.
 * @returns An object containing the parsed recommendations.
 */
function parseAnalysisText(text: string): { top: string[], least: string[] } {
    const topRecommendations: string[] = [];
    const leastRecommended: string[] = [];

    // Use regex to find all recommended items under the "推薦：" heading
    const topSectionMatch = text.match(/推薦：([\s\S]*?)(?=不推薦：|$)/);
    if (topSectionMatch && topSectionMatch[1]) {
        const recommendationRegex = /\d\.\s*(.+)/g;
        let match;
        while ((match = recommendationRegex.exec(topSectionMatch[1].trim())) !== null) {
            topRecommendations.push(match[1].trim());
        }
    }
    
    // Use regex to find all least recommended items
    const leastSectionMatch = text.match(/不推薦：([\s\S]*)/);
    if (leastSectionMatch && leastSectionMatch[1]) {
        const leastRegex = /\d\.\s*(.+)/g;
        let match;
        while ((match = leastRegex.exec(leastSectionMatch[1].trim())) !== null) {
            leastRecommended.push(match[1].trim());
        }
    }

    // If parsing fails, it indicates the model did not follow the format.
    if (topRecommendations.length === 0 && leastRecommended.length === 0 && text.trim().length > 0) {
        throw new Error("模型回傳的資料格式不符預期。");
    }
    
    return { top: topRecommendations, least: leastRecommended };
}

export async function analyzeRestaurant(restaurantName: string): Promise<AnalysisResult> {
  const prompt = `
    你是一位專業的美食評論家。你的任務是分析台灣的「${restaurantName}」餐廳。
    請使用 Google 搜尋來查找關於這家餐廳的評論、菜單和網路上的討論。
    根據你找到的資訊，執行以下操作：
    1. 找出最常被正面評價與推薦的前 3 道菜。
    2. 找出最常被負面評價或最不被推薦的前 3 道菜。
    3. **重要：** 你的回覆**必須嚴格遵循**以下格式，絕不包含任何其他文字、標題或註解。

    推薦：
    1. [菜色一]
    2. [菜色二]
    3. [菜色三]

    不推薦：
    1. [菜色四]
    2. [菜色五]
    3. [菜色六]

    如果找不到特定資訊（例如，不推薦的菜色），請在該項目中填寫「暫無資料」。
    現在，請開始分析「${restaurantName}」。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const responseText = response.text.trim();
    const parsedData = parseAnalysisText(responseText);
    
    // Handle cases where the model couldn't find recommendations
    if (parsedData.top.length === 0) {
        parsedData.top.push("暫無資料");
    }
    if (parsedData.least.length === 0) {
        parsedData.least.push("暫無資料");
    }
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const result: AnalysisResult = {
      topRecommendations: parsedData.top,
      leastRecommended: parsedData.least,
      sources: sources
        .filter((chunk) => chunk.web && chunk.web.uri)
        .map((chunk) => ({
          web: {
            uri: chunk.web!.uri!,
            title: chunk.web!.title || chunk.web!.uri!,
          },
        })),
    };
    
    if (result.topRecommendations.length === 1 && result.topRecommendations[0] === "暫無資料" && result.leastRecommended.length === 1 && result.leastRecommended[0] === "暫無資料") {
      throw new Error("無法從分析中提取任何推薦。");
    }
    
    return result;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
    throw new Error('分析評論時發生未知錯誤。');
  }
}