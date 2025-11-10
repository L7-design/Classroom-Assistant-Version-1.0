
import React, { useState } from 'react';
import { SendIcon } from './icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask a question..."
        disabled={isLoading}
        className="flex-1 p-3 rounded-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
      />
      <button
        type="submit"
        disabled={isLoading || !input.trim()}
        className="p-3 rounded-full bg-indigo-500 text-white disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed hover:bg-indigo-600 transition-colors duration-200 flex-shrink-0"
        aria-label="Send message"
      >
        <SendIcon />
      </button>
    </form>
  );
};
