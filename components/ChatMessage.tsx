
import React from 'react';
import { Role } from '../types';

interface ChatMessageProps {
  role: Role;
  content: string;
  avatar: React.ReactNode;
  isLoading?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, avatar, isLoading = false }) => {
  const isAssistant = role === Role.ASSISTANT;

  return (
    <div className={`flex items-start gap-4 ${isAssistant ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isAssistant ? 'bg-indigo-500 text-white' : 'bg-gray-300 dark:bg-gray-600'}`}>
        {avatar}
      </div>
      <div className={`max-w-[75%] p-4 rounded-2xl ${isAssistant ? 'bg-white dark:bg-gray-800 rounded-bl-none shadow-sm' : 'bg-indigo-500 text-white rounded-br-none'}`}>
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{content}</p>
        )}
      </div>
    </div>
  );
};
