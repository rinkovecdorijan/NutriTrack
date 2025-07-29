import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Camera, Search, Plus } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const ChatTab: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi! I'm your AI nutrition assistant. I can help you find meals, adjust your plan, or answer nutrition questions. What would you like to know?",
      timestamp: new Date(),
      suggestions: [
        "Suggest dinner with 500 calories",
        "What's a good protein source?",
        "Show me healthy snacks",
        "I don't want chicken tonight"
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content?: string) => {
    const messageContent = content || inputMessage.trim();
    if (!messageContent) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: messageContent,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse: Message = {
        id: `bot-${Date.now()}`,
        type: 'bot',
        content: getBotResponse(messageContent),
        timestamp: new Date(),
        suggestions: getSuggestions(messageContent)
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('dinner') || message.includes('meal')) {
      return "Based on your remaining calories and preferences, I'd recommend a grilled salmon with quinoa and roasted vegetables. It's 520 calories with 35g protein, 40g carbs, and 22g healthy fats. Would you like me to add this to your meal plan?";
    }
    
    if (message.includes('protein')) {
      return "Great protein sources include lean meats (chicken, turkey, fish), legumes (beans, lentils), dairy (Greek yogurt, cottage cheese), eggs, and plant-based options like tofu and tempeh. What type of protein are you in the mood for?";
    }
    
    if (message.includes('snack')) {
      return "Here are some healthy snack ideas: Apple with almond butter (190 cal), Greek yogurt with berries (150 cal), or a handful of mixed nuts (160 cal). Which sounds good to you?";
    }
    
    if (message.includes('chicken')) {
      return "No problem! How about trying fish, turkey, or a plant-based option? I can suggest some delicious alternatives that fit your calorie goals.";
    }
    
    return "I'd be happy to help with that! Could you tell me more about your specific needs or preferences? I can suggest meals, explain nutrition facts, or help adjust your daily plan.";
  };

  const getSuggestions = (userMessage: string): string[] => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('dinner') || message.includes('meal')) {
      return [
        "Add this to my plan",
        "Show me other options",
        "What about vegetarian meals?",
        "I have dietary restrictions"
      ];
    }
    
    return [
      "Tell me about calories",
      "Suggest a healthy breakfast",
      "I want to meal prep",
      "Help me with macros"
    ];
  };

  const quickActions = [
    {
      icon: Camera,
      label: "Scan Food",
      action: () => handleSendMessage("I want to scan food with my camera")
    },
    {
      icon: Search,
      label: "Find Recipe",
      action: () => handleSendMessage("Help me find a healthy recipe")
    },
    {
      icon: Plus,
      label: "Add Meal",
      action: () => handleSendMessage("I want to add a meal to my plan")
    }
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">AI Nutrition Assistant</h1>
            <p className="text-sm text-gray-600">Always here to help with your nutrition goals</p>
          </div>
          <div className="ml-auto">
            <div className="flex items-center space-x-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex space-x-3 max-w-[80%] ${
                message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.type === 'user' 
                    ? 'bg-blue-500' 
                    : 'bg-gradient-to-r from-green-400 to-blue-500'
                }`}>
                  {message.type === 'user' ? (
                    <User size={16} className="text-white" />
                  ) : (
                    <Bot size={16} className="text-white" />
                  )}
                </div>

                {/* Message Content */}
                <div className={`rounded-2xl px-4 py-3 ${
                  message.type === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-900 shadow-sm border border-gray-200'
                }`}>
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.type === 'bot' && (
                    <div className="mt-3 space-y-2">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSendMessage(suggestion)}
                          className="block w-full text-left px-3 py-2 text-xs bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-200">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="px-6 py-3 bg-white border-t border-gray-200 flex-shrink-0">
        <div className="flex space-x-3 mb-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.action}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm text-gray-600 transition-colors"
              >
                <Icon size={14} />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 bg-white border-t border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask me anything about nutrition..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent pr-12"
              disabled={isTyping}
            />
            {inputMessage.trim() && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Sparkles size={16} className="text-green-500" />
              </div>
            )}
          </div>
          
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isTyping}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
              inputMessage.trim() && !isTyping
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatTab;