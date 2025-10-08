import React, { useState, useRef, useEffect } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaMinus } from 'react-icons/fa';
import { useAskChatbotMutation, useGetQuestionsQuery } from '../store/services/chatbotApi';
import Logo from '../assets/WL-chatbot.png';

const BOT_GREETING = 'Hi! How can I help you today?';
const FOLLOW_UP_PROMPT = "Would you like additional information ?";

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([{ from: 'bot', text: BOT_GREETING }]);
  const [input, setInput] = useState('');
  const [suggestedOptions, setSuggestedOptions] = useState([]);
  const [showBack, setShowBack] = useState(false);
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
      setShowBack(false);
      setShowFollowUpPrompt(true);
    }
  }, [open, questionsData]);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const handleSend = async (msg) => {
    const messageToSend = typeof msg === 'string' ? msg : input;
    if (!messageToSend.trim()) return;
    setMessages((prev) => [...prev, { from: 'user', text: messageToSend }]);
    setInput('');
    setSuggestedOptions([]);
    setShowBack(true);
    setShowFollowUpPrompt(true);

    try {
      const res = await askChatbot({
        user_id: '12345',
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
        { from: 'bot', text: "Sorry, something went wrong. Please try again." },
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
    setShowBack(false);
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
          className="fixed bottom-6 right-6 z-50 bg-teal-700 hover:bg-teal-600 text-white rounded-full 
          shadow-lg w-16 h-16 flex items-center justify-center text-3xl transition-colors"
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
        <div className="fixed bottom-6 right-6 z-50 w-80 max-w-[90vw] bg-teal-700 rounded-xl shadow-2xl flex items-center justify-between px-4 py-3 border border-teal-700 cursor-pointer">
          <span className="font-bold text-lg text-white">WorkLeisure Support</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setMinimized(false)} aria-label="Expand chatbot">
              <FaMinus className="text-xl text-white hover:text-teal-300 transition " />
            </button>
            <button onClick={() => setOpen(false)} aria-label="Close chatbot">
              <FaTimes className="text-xl text-white hover:text-teal-300 transition" />
            </button>
          </div>
        </div>
      )}
      {/*====================== Chat Window ======================*/}
      {open && !minimized && (
        <div className="fixed bottom-6 right-6 z-50 w-80 min-w-[320px] max-w-[90vw] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up border border-teal-700">
          {/* Header */}
          <div className="bg-teal-700 text-white flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <img
                src={Logo}
                alt="WorkLeisure Logo"
                className="w-7 h-7 rounded-full bg-white object-contain"
                style={{ background: 'white' }}
              />
              <span className="font-bold text-lg">WorkLeisure Support</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setMinimized(true)} aria-label="Minimize chatbot">
                <FaMinus className="text-xl hover:text-teal-300 transition" />
              </button>
              <button onClick={() => setOpen(false)} aria-label="Close chatbot">
                <FaTimes className="text-xl hover:text-teal-300 transition" />
              </button>
            </div>
          </div>
          {/*====================== Messages ======================*/}
          <div
            className="flex-1 p-4 space-y-2 overflow-y-auto bg-gray-50 scrollbar-thin scrollbar-thumb-teal-300 scrollbar-track-gray-100"
            style={{ minHeight: '320px', maxHeight: '70vh' }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`px-4 py-2 rounded-2xl shadow text-sm max-w-[75%] ${msg.from === 'user'
                      ? 'bg-teal-600 text-white rounded-br-none'
                      : 'bg-white text-gray-800 border border-teal-200 rounded-bl-none'
                    }`}
                >
                  {msg.text}
                  {/* Show follow-up prompt as a button */}
                  {msg.isFollowUp && showFollowUpPrompt && suggestedOptions.length === 0 && (
                    <button
                      className="underline text-teal-700 text-xs"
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
                    className="px-4 py-2 rounded-2xl shadow text-sm max-w-[75%] bg-teal-600 text-white text-left rounded-br-none"
                    onClick={() => handleSend(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          {/*====================== Input ======================*/}
          <div className="flex items-center border-t border-gray-200 bg-white px-2 py-2">
            <input
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm mr-2"
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
            <button
              className="bg-teal-600 hover:bg-teal-700 text-white rounded-full p-2 transition-colors"
              onClick={() => handleSend()}
              aria-label="Send message"
              disabled={isLoading}
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;