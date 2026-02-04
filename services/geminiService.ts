
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData } from "../types";

export const getAIWeatherAdvice = async (weather: WeatherData): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Based on the following weather data for ${weather.city}:
    - Current: ${weather.temperature}°C, ${weather.condition}
    - High: ${weather.high}°C, Low: ${weather.low}°C
    - UV Index: ${weather.uvIndex}
    - Wind Speed: ${weather.windSpeed} km/h
    - Description: ${weather.description}

    Provide a concise, friendly, and witty "Android-style" notification summary (approx 2 sentences). 
    Suggest what to wear or if they need an umbrella. Keep it modern and helpful.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      },
    });
    return response.text || "Perfect day to head out! Enjoy the weather.";
  } catch (error) {
    console.error("Gemini AI error:", error);
    return "Weather looks steady. Have a great day ahead!";
  }
};
