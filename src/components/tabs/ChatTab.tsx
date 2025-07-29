import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Camera, Search, Plus, Target, TrendingUp, Award, Zap } from 'lucide-react';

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
      content: "Great progress today! You're 63% toward your calorie goal. Want me to suggest a healthy dinner to finish strong?",
      timestamp: new Date(),
      suggestions: [
        "Suggest a 500-calorie dinner",
        "Show my progress this week",
        "What's my health score?",
        "Plan tomorrow's meals"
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
    <div className="space-y-6">
      {/* AI Coach Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
          <Bot size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">AI Nutrition Coach</h1>
        <p className="text-gray-500 text-sm">Your personal nutrition assistant</p>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <Target className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">63%</div>
          <div className="text-xs text-gray-500">Daily Goal</div>
        </div>
        <div className="card p-4 text-center">
          <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">12</div>
          <div className="text-xs text-gray-500">Day Streak</div>
        </div>
        <div className="card p-4 text-center">
          <Award className="w-6 h-6 text-amber-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">8.2</div>
          <div className="text-xs text-gray-500">Health Score</div>
        </div>
        <div className="card p-4 text-center">
          <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">740</div>
          <div className="text-xs text-gray-500">Cal Remaining</div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="card flex flex-col h-96">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Coach is online</span>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex space-x-3 max-w-[85%] ${
                  message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'user' 
                      ? 'bg-blue-500' 
                      : 'bg-gradient-to-r from-purple-400 to-blue-500'
                  }`}>
                    {message.type === 'user' ? (
                      <User size={14} className="text-white" />
                    ) : (
                      <Bot size={14} className="text-white" />
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`rounded-xl px-3 py-2 ${
                    message.type === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    <p className="text-sm leading-relaxed">{message.content}</p>
                    
                    {/* Suggestions */}
                    {message.suggestions && message.type === 'bot' && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {message.suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-left px-2 py-1 text-xs bg-white hover:bg-blue-50 rounded-lg transition-colors text-gray-700 border"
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
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-400 to-blue-500 flex items-center justify-center">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="bg-gray-100 rounded-xl px-3 py-2">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200">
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
                placeholder="Ask about nutrition, meals, or progress..."
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                disabled={isTyping}
              />
            </div>
            
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isTyping}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                inputMessage.trim() && !isTyping
                  ? 'bg-purple-500 hover:bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              onClick={action.action}
              className="card p-4 hover:shadow-lg transition-all duration-200 group text-center"
            >
              <Icon className="w-6 h-6 text-gray-600 group-hover:text-purple-600 mx-auto mb-2 transition-colors" />
              <div className="text-sm font-medium text-gray-900">{action.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ChatTab;