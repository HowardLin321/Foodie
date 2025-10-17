import React, { useState, useCallback } from 'react';
import { analyzeRestaurant } from './services/geminiService';
import type { AnalysisResult } from './types';
import { ThumbsUpIcon, ThumbsDownIcon, SparklesIcon, LinkIcon } from './components/Icons';
import { ResultCard } from './components/ResultCard';
import { Loader } from './components/Loader';

const App: React.FC = () => {
  const [restaurantName, setRestaurantName] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!restaurantName.trim()) {
      setError('請先輸入餐廳名稱。');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeRestaurant(restaurantName);
      setAnalysisResult(result);
    } catch (e) {
      console.error(e);
      setError('分析時發生錯誤。請稍後再試，或嘗試不同的餐廳名稱。');
    } finally {
      setIsLoading(false);
    }
  }, [restaurantName]);
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      handleAnalyze();
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
            餐廳美食分析器
          </h1>
          <p className="mt-2 text-base sm:text-lg text-gray-400">
            輸入餐廳名稱，讓 Gemini 為您從網路上找出必點菜色！
          </p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-black/20 p-6 sm:p-8 border border-gray-700">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <input
              type="text"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="請輸入餐廳名稱，例如：鼎泰豐"
              className="w-full flex-grow p-4 bg-gray-900 border border-gray-600 rounded-full focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-shadow duration-300 text-gray-300 placeholder-gray-500"
              disabled={isLoading}
            />
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold rounded-full shadow-lg hover:scale-105 hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 transition-all duration-300 ease-in-out"
            >
              {isLoading ? (
                <>
                  <Loader />
                  分析中...
                </>
              ) : (
                <>
                  <SparklesIcon />
                  分析餐廳
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-8 p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg text-center">
              {error}
            </div>
          )}

          {analysisResult && (
             <div className="animate-fade-in">
                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                <ResultCard
                    title="三大推薦美食"
                    items={analysisResult.topRecommendations}
                    icon={<ThumbsUpIcon />}
                    colorClass="border-green-500"
                />
                <ResultCard
                    title="三大不推薦美食"
                    items={analysisResult.leastRecommended}
                    icon={<ThumbsDownIcon />}
                    colorClass="border-red-500"
                />
                </div>
                {analysisResult.sources && analysisResult.sources.length > 0 && (
                    <div className="mt-10">
                         <div className="flex items-center gap-3 mb-4">
                            <LinkIcon />
                            <h3 className="text-xl font-bold text-white">資料來源</h3>
                        </div>
                        <ul className="space-y-2 text-sm">
                            {analysisResult.sources.map((source, index) => (
                                <li key={index} className="bg-gray-700/50 px-4 py-2 rounded-md">
                                    <a 
                                        href={source.web.uri} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-green-400 hover:text-green-300 hover:underline truncate block"
                                        title={source.web.title}
                                    >
                                        {source.web.title || source.web.uri}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
          )}
        </main>

        <footer className="text-center mt-10 text-gray-600 text-sm">
            <p>由 Google Gemini 強力驅動</p>
        </footer>
      </div>
    </div>
  );
};

export default App;