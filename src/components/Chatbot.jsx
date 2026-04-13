import React, { useState, useRef, useEffect } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaMinus } from 'react-icons/fa';
import { useAskChatbotMutation, useGetQuestionsQuery } from '../store/services/chatbotApi';
import Logo from '../assets/WL-chatbot.png';

const BOT_GREETING = 'Hi! How can I help you today?';
const FOLLOW_UP_PROMPT = 'Would you like additional information ?';

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [messages, setMessages] = useState([{ from: 'bot', text: BOT_GREETING }]);
  const [input, setInput] = useState('');
  const [suggestedOptions, setSuggestedOptions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showFollowUpPrompt, setShowFollowUpPrompt] = useState(true);
  const messagesEndRef = useRef(null);

  const [askChatbot, { isLoading }] = useAskChatbotMutation();
  const { data: questionsData } = useGetQuestionsQuery();

  // Set top 3 questions as suggested options when chat opens or questionsData changes
  useEffect(() => {
    if (open && questionsData?.questions?.length) {
      setQuestionIndex(0);
      setSuggestedOptions(questionsData.questions.slice(0, 3));
      setShowFollowUpPrompt(true);
    }
  }, [open, questionsData]);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  // Scroll lock on mobile
  useEffect(() => {
    if (open && !minimized && isMobile) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [open, minimized, isMobile]);

  const handleSend = async (msg) => {
    const messageToSend = typeof msg === 'string' ? msg : input;
    if (!messageToSend.trim()) return;
    setMessages((prev) => [...prev, { from: 'user', text: messageToSend }]);
    setInput('');
    setSuggestedOptions([]);
    setShowFollowUpPrompt(true);

    try {
      const res = await askChatbot({
        question: messageToSend,
      }).unwrap();
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text:
            res?.response && res.response.trim()
              ? res.response
              : "I'm not sure about that. Can you rephrase or provide more details?",
        },
        { from: 'bot', text: FOLLOW_UP_PROMPT, isFollowUp: true },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { from: 'bot', text: 'Sorry, something went wrong. Please try again.' },
        { from: 'bot', text: FOLLOW_UP_PROMPT, isFollowUp: true },
      ]);
    }
  };

  const handleFollowUpPrompt = () => {
    if (!questionsData?.questions?.length) return;
    const nextIndex = questionIndex + 3;
    const nextQuestions = questionsData.questions.slice(nextIndex, nextIndex + 3);
    setQuestionIndex(nextIndex);
    setSuggestedOptions(nextQuestions);
    setShowFollowUpPrompt(nextQuestions.length > 0);
    // Remove the last follow-up prompt message
    setMessages((prev) => {
      // Remove only the last message if it's a follow-up prompt
      if (prev.length && prev[prev.length - 1].isFollowUp) {
        return prev.slice(0, -1);
      }
      return prev;
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <div className="font-sans">
      {/*====================== Floating Button ======================*/}
      {!open && (
        <button
          className="fixed bottom-6 right-4 lg:right-6 z-50 bg-[#134e4a] duration-200 hover:bg-[#0d9488] text-white rounded-full 
          shadow-lg h-12 w-12 text-xl lg:w-16 lg:h-16 lg:text-3xl flex items-center justify-center  transition-colors"
          onClick={() => {
            setOpen(true);
            setMinimized(false);
          }}
          aria-label="Open chatbot"
        >
          <FaComments />
        </button>
      )}
      {/*====================== Minimized Bar ======================*/}
      {open && minimized && (
        <div className="fixed bottom-6 right-6 z-50 w-80 max-w-[90vw] bg-[#0d9488] rounded-xl shadow-2xl flex items-center justify-between px-4 py-3 border border-primary cursor-pointer">
          <span className="font-bold text-lg text-white">WorkLeisure Support</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setMinimized(false)} aria-label="Expand chatbot">
              <FaMinus className="text-xl text-[var(--color-white)] hover:text-[var(--text-hover)] transition " />
            </button>
            <button onClick={() => setOpen(false)} aria-label="Close chatbot">
              <FaTimes className="text-xl text-[var(--color-white)] hover:text-[var(--text-hover)]  transition" />
            </button>
          </div>
        </div>
      )}
      {/*====================== Chat Window ======================*/}
      {open && !minimized && (
        <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full h-full sm:h-auto sm:w-80 sm:min-w-[360px] sm:max-w-[90vw] bg-white sm:rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-fade-in-up border-none sm:border sm:border-slate-100">
          {/* Header */}
          <div className="bg-slate-900 text-white flex items-center justify-between px-6 py-5 sm:py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                <img
                  src={Logo}
                  alt="WorkLeisure Logo"
                  className="w-7 h-7 object-contain brightness-0 invert"
                />
              </div>
              <div>
                <span className="font-black text-sm uppercase tracking-widest block">WorkLeisure</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">AI Support Assistant</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setMinimized(true)} 
                className="p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90 hidden sm:block"
                aria-label="Minimize"
              >
                <FaMinus className="text-lg" />
              </button>
              <button 
                onClick={() => setOpen(false)} 
                className="p-2 rounded-xl hover:bg-white/10 transition-all active:scale-90"
                aria-label="Close"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>
          </div>
          {/*====================== Messages ======================*/}
          <div
            className="flex-1 p-6 space-y-4 overflow-y-auto bg-slate-50/50"
            style={{ 
              minHeight: '400px', 
              maxHeight: 'calc(100vh - 180px)',
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgb(15, 23, 42, 0.1) transparent'
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl shadow-sm text-sm max-w-[85%] font-medium leading-relaxed ${
                    msg.from === 'user'
                      ? 'bg-slate-900 text-white rounded-br-none shadow-slate-200'
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                  {/* Show follow-up prompt as a button */}
                  {msg.isFollowUp && showFollowUpPrompt && suggestedOptions.length === 0 && (
                    <button
                      className="underline text-[#0d9488] text-xs"
                      onClick={handleFollowUpPrompt}
                    >
                      Ask me more
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
            {/*====================== Suggested Options ======================*/}
            {suggestedOptions.length > 0 && (
              <div className="flex flex-col gap-3 mt-4">
                {suggestedOptions.map((option, idx) => (
                  <button
                    key={idx}
                    className="px-4 py-2 rounded-2xl shadow text-sm max-w-[75%] bg-[#0d9488] text-white text-left rounded-br-none"
                    onClick={() => handleSend(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          {/*====================== Input ======================*/}
          <div className="flex items-center border-t border-slate-100 bg-white px-4 py-4 sm:py-5 gap-3">
            <div className="flex-1 relative">
              <input
                className="w-full pl-4 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-1 focus:ring-slate-900/10 focus:border-slate-300 focus:bg-white focus:outline-none text-sm font-semibold text-slate-700 transition-all"
                type="text"
                placeholder="How can I help you?"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
            </div>
            <button
              className={`rounded-2xl w-12 h-12 flex items-center justify-center transition-all ${
                input.trim() 
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200 hover:scale-105 active:scale-95' 
                  : 'bg-slate-100 text-slate-300 cursor-not-allowed'
              }`}
              onClick={() => handleSend()}
              aria-label="Send message"
              disabled={isLoading || !input.trim()}
            >
              <FaPaperPlane className="text-sm translate-x-0.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
