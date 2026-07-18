import React from 'react';
import { AIPrompt } from '../types';

interface PromptCardProps {
  prompt: AIPrompt;
  onClick: (prompt: AIPrompt) => void;
}

export function PromptCard({ prompt, onClick }: PromptCardProps) {
  return (
    <button 
      onClick={() => onClick(prompt)}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:border-blue-200 transition-all text-right flex flex-col h-full w-full group"
    >
      <div className="flex justify-between items-start mb-3 w-full">
        <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
          {prompt.title}
        </h3>
      </div>
      
      <div className="mt-auto pt-4 flex items-center justify-between w-full">
        <span className="inline-block px-2.5 py-1 bg-slate-50 text-slate-600 text-xs font-medium rounded-full whitespace-nowrap">
          {prompt.category}
        </span>
      </div>
    </button>
  );
}
