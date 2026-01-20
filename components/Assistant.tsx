import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getStudyAnalysis } from '../services/geminiService';
import { StudyTask, StudySession } from '../types';

interface AssistantProps {
  tasks: StudyTask[];
  sessions: StudySession[];
}

export const Assistant: React.FC<AssistantProps> = ({ tasks, sessions }) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: t('assistant.welcome', { defaultValue: "Hello! I'm FocusFlow AI. I can analyze your routine, suggest schedule improvements, or give you a motivation boost. How can I help today?" }) }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    const response = await getStudyAnalysis(tasks, sessions, userMsg);
    
    setMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsLoading(false);
  };

  const handleQuickAnalysis = async () => {
     setIsLoading(true);
     const response = await getStudyAnalysis(tasks, sessions);
     setMessages(prev => [...prev, { role: 'ai', text: response }]);
     setIsLoading(false);
  };

  return (

    <div className="bg-white/95 rounded-2xl shadow-sm border border-gray-100 h-[600px] flex flex-col">
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-[var(--color-top-blue)] via-[var(--color-teal-light)] to-[var(--color-teal-dark)] rounded-t-2xl flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-[var(--color-top-blue)] p-2 rounded-lg">
            <Sparkles className="text-black" size={20} />
          </div>
          <div>
            <h2 className="font-bold text-[var(--color-top-blue)]">{t('assistant.header')}</h2>
            <p className="text-xs text-[var(--color-teal-dark)]">{t('assistant.powered')}</p>
          </div>
        </div>
        <button 
          onClick={handleQuickAnalysis}
          className="text-xs bg-white border border-[var(--color-top-blue)] text-[var(--color-top-blue)] px-3 py-1 rounded-full hover:bg-[var(--color-teal-light)] transition-colors"
        >
          {t('assistant.analyze')}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-top-blue text-white rounded-br-none'
                  : 'bg-teal-light text-[var(--color-top-blue)] rounded-bl-none'
              }`}
            >
              {msg.role === 'ai' ? (
                <div className="prose prose-sm max-w-none prose-headings:mt-3 prose-headings:mb-2 prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1">
                  <ReactMarkdown 
                    components={{
                      strong: (props) => <strong className="font-bold text-gray-900" {...props} />,
                      em: (props) => <em className="italic" {...props} />,
                      ul: (props) => <ul className="list-disc pl-5 space-y-1" {...props} />,
                      ol: (props) => <ol className="list-decimal pl-5 space-y-1" {...props} />,
                      li: (props) => <li className="ml-0" {...props} />,
                      h1: (props) => <h1 className="text-lg font-bold" {...props} />,
                      h2: (props) => <h2 className="text-base font-bold" {...props} />,
                      h3: (props) => <h3 className="text-sm font-bold" {...props} />,
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{msg.text}</div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3">
              <Loader2 className="animate-spin text-gray-400" size={20} />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-100">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('assistant.input_placeholder')}
            className="flex-1 bg-gray-50 border-gray-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};