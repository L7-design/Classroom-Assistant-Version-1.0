
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { BotIcon } from './icons';
import { ChatMessage } from './ChatMessage';
import { Role } from '../types';

export const AssignmentReviewer: React.FC = () => {
    const [assignment, setAssignment] = useState('');
    const [rubric, setRubric] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleReview = async () => {
        if (!assignment.trim() || !rubric.trim()) {
            setError('Please provide both the assignment content and the rubric.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setFeedback('');

        try {
            if (!process.env.API_KEY) {
                throw new Error("API_KEY environment variable not set.");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const prompt = `
Please review the following assignment against the provided rubric.

--- ASSIGNMENT START ---
${assignment}
--- ASSIGNMENT END ---

--- RUBRIC START ---
${rubric}
--- RUBRIC END ---
`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    systemInstruction: 'You are an expert teaching assistant. Your task is to review a student\'s assignment based on a provided rubric. Provide constructive, helpful, and encouraging feedback. First, summarize the strengths of the assignment. Then, point out areas for improvement, referencing specific parts of the rubric. Finally, give an overall summary. Format your response using markdown for clarity.'
                }
            });

            setFeedback(response.text);

        } catch (e: any) {
            console.error("Error getting review:", e);
            setError(`An error occurred: ${e.message}`);
            setFeedback("Sorry, I ran into a problem while generating feedback. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Assignment Reviewer</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Paste your assignment and its rubric below to get AI-powered feedback.</p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="assignment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assignment Content</label>
                        <textarea
                            id="assignment"
                            rows={10}
                            value={assignment}
                            onChange={(e) => setAssignment(e.target.value)}
                            placeholder="Paste your essay, report, or code here..."
                            disabled={isLoading}
                            className="w-full p-3 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                        />
                    </div>
                    <div>
                        <label htmlFor="rubric" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Grading Rubric</label>
                        <textarea
                            id="rubric"
                            rows={6}
                            value={rubric}
                            onChange={(e) => setRubric(e.target.value)}
                            placeholder="e.g., 'Clarity (10 pts): The writing is clear and concise.'&#10;'Evidence (15 pts): Claims are supported by strong evidence.'"
                            disabled={isLoading}
                            className="w-full p-3 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition duration-200"
                        />
                    </div>
                </div>

                <div className="text-center">
                    <button
                        onClick={handleReview}
                        disabled={isLoading || !assignment.trim() || !rubric.trim()}
                        className="px-6 py-3 rounded-full bg-indigo-500 text-white font-semibold disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed hover:bg-indigo-600 transition-colors duration-200 flex-shrink-0 inline-flex items-center gap-2"
                    >
                        {isLoading ? 'Getting Feedback...' : 'Get Feedback'}
                    </button>
                    {error && !isLoading && <p className="text-red-500 text-center text-sm mt-2">{error}</p>}
                </div>
                
                {isLoading && !feedback && (
                    <ChatMessage
                      role={Role.ASSISTANT}
                      content="Thinking..."
                      avatar={<BotIcon />}
                      isLoading={true}
                    />
                )}
                
                {feedback && (
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white">Feedback</h3>
                        <ChatMessage
                            role={Role.ASSISTANT}
                            content={feedback}
                            avatar={<BotIcon />}
                        />
                    </div>
                )}

            </div>
        </main>
    );
};
