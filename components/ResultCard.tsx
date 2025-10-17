
import React from 'react';

interface ResultCardProps {
  title: string;
  items: string[];
  icon: React.ReactNode;
  colorClass: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({ title, items, icon, colorClass }) => {
  return (
    <div className={`bg-gray-800 rounded-xl p-6 border-t-4 ${colorClass} shadow-lg shadow-black/20`}>
      <div className="flex items-center gap-4 mb-4">
        <div className="text-3xl">{icon}</div>
        <h3 className="text-xl font-bold text-white">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="bg-gray-700/50 px-4 py-2 rounded-md text-gray-300">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};
