
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat, FunctionCall } from '@google/genai';
import { Message, Role } from './types';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { AssignmentReviewer } from './components/AssignmentReviewer';
import { BotIcon, UserIcon, ChatIcon, DocumentCheckIcon } from './components/icons';
import { getUpcomingAssignments, getLastClassSummary } from './services/classroomService';
import { functionDeclarations } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.ASSISTANT,
      content: "Hello! I'm your friendly classroom assistant. How can I help you today? You can ask me about upcoming assignments or what we did in the last class.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'reviewer'>('chat');

  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
        scrollToBottom();
    }
  }, [messages, activeTab]);
  
  const initializeChat = useCallback(() => {
    try {
      if(!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        tools: [{ functionDeclarations }],
        systemInstruction: 'You are a friendly and helpful AI classroom assistant for students. You can answer questions about assignments and past classes. Keep your answers concise and cheerful.'
      });
    } catch (e) {
      console.error(e);
      setError('Failed to initialize AI. Please check your API key.');
    }
  }, []);

  useEffect(() => {
    if (!chatRef.current) {
        initializeChat();
    }
  }, [initializeChat]);


  const handleSendMessage = async (userInput: string) => {
    if (isLoading || !userInput.trim()) return;

    setIsLoading(true);
    setError(null);
    const newMessages: Message[] = [...messages, { role: Role.USER, content: userInput }];
    setMessages(newMessages);

    if (!chatRef.current) {
      setError("Chat is not initialized.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await chatRef.current.sendMessageStream({ message: userInput });
      
      let botResponse = '';
      let functionCalls: FunctionCall[] = [];
      let hasFunctionCall = false;

      // Set up a temporary message for streaming
      setMessages(prev => [...prev, { role: Role.ASSISTANT, content: '' }]);

      for await (const chunk of result) {
        if (chunk.functionCalls) {
          hasFunctionCall = true;
          functionCalls.push(...chunk.functionCalls);
        } else {
          botResponse += chunk.text;
          setMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage.role === Role.ASSISTANT) {
              return [...prev.slice(0, -1), { ...lastMessage, content: botResponse }];
            }
            // This case should ideally not be hit if we pre-add the assistant message
            return [...prev, { role: Role.ASSISTANT, content: botResponse }];
          });
        }
      }
      
      if (hasFunctionCall && functionCalls.length > 0) {
        setMessages(prev => {
            const lastMessage = prev[prev.length - 1];
            if (lastMessage.content === '') {
                // If we didn't stream any text, replace the empty message
                 return [...prev.slice(0,-1), {role: Role.ASSISTANT, content: "Checking Google Classroom..."}];
            }
            // Otherwise, add a new message
            return [...prev, {role: Role.ASSISTANT, content: "Checking Google Classroom..."}];
        });

        const functionCall = functionCalls[0];
        let toolResult;

        if (functionCall.name === 'getUpcomingAssignments') {
          const { course } = functionCall.args;
          toolResult = await getUpcomingAssignments(course as string | undefined);
        } else if (functionCall.name === 'getLastClassSummary') {
          const { course } = functionCall.args;
          toolResult = await getLastClassSummary(course as string | undefined);
        } else {
            throw new Error(`Unknown function call: ${functionCall.name}`);
        }
        
        const functionResponseResult = await chatRef.current.sendMessageStream({
          toolResponse: {
            functionResponses: {
              id: functionCall.id,
              name: functionCall.name,
              response: toolResult
            }
          }
        });
        
        let finalResponse = '';
        for await (const chunk of functionResponseResult) {
            finalResponse += chunk.text;
        }

        setMessages(prev => [...prev.slice(0,-1), { role: Role.ASSISTANT, content: finalResponse }]);
      }

    } catch (e: any) {
      console.error("Error sending message:", e);
      const errorMessage = "Sorry, I ran into a problem. Please try again.";
      setError(`An error occurred: ${e.message}`);
      setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage.role === Role.ASSISTANT && lastMessage.content === '') {
            return [...prev.slice(0,-1), { role: Role.ASSISTANT, content: errorMessage }];
        }
        return [...prev, { role: Role.ASSISTANT, content: errorMessage }];
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const ChatView = () => (
    <>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg, index) => (
            <ChatMessage
              key={index}
              role={msg.role}
              content={msg.content}
              avatar={msg.role === Role.ASSISTANT ? <BotIcon /> : <UserIcon />}
            />
          ))}
          {isLoading && messages[messages.length -1].role === Role.USER && (
             <ChatMessage
              role={Role.ASSISTANT}
              content="Thinking..."
              avatar={<BotIcon />}
              isLoading={true}
            />
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>
      <footer className="bg-white dark:bg-gray-800/50 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="max-w-3xl mx-auto">
          {error && <p className="text-red-500 text-center text-sm mb-2">{error}</p>}
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
      </footer>
    </>
  );

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <header className="bg-white dark:bg-gray-800/50 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 p-4 shadow-sm">
        <h1 className="text-xl font-bold text-center text-gray-900 dark:text-white">AI Classroom Assistant</h1>
      </header>

      <nav className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-3xl mx-auto flex -mb-px">
           <button
            onClick={() => setActiveTab('chat')}
            className={`inline-flex items-center gap-2 py-3 px-4 border-b-2 text-sm font-medium transition-colors ${
              activeTab === 'chat'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <ChatIcon />
            Classroom Q&A
          </button>
          <button
            onClick={() => setActiveTab('reviewer')}
            className={`inline-flex items-center gap-2 py-3 px-4 border-b-2 text-sm font-medium transition-colors ${
              activeTab === 'reviewer'
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <DocumentCheckIcon />
            Assignment Reviewer
          </button>
        </div>
      </nav>
      
      {activeTab === 'chat' ? <ChatView /> : <AssignmentReviewer />}

    </div>
  );
};

export default App;
