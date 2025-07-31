# GPT-Powered Smart Meal Planning Integration

This document describes the comprehensive GPT integration implemented in the meal planner application.

## 🚀 Overview

The application now features a sophisticated AI-powered meal planning system that combines GPT-4 intelligence with nutritional science to create personalized, realistic meal plans.

## 🏗️ Architecture

### Core Components

1. **GPT Service** (`src/services/gptService.ts`)
   - Direct OpenAI GPT-4 API integration
   - Meal generation with nutritional analysis
   - Recipe creation with detailed instructions
   - Meal substitution suggestions

2. **Smart Meal Plan Engine** (`src/engines/smartMealPlanEngine.ts`)
   - Hybrid AI approach (60% GPT, 40% database)
   - Ultra-realistic health rules (95/5 healthy/treat ratio)
   - Multi-criteria meal scoring and selection
   - Context-aware meal planning

3. **Enhanced Meal Planner Hook** (`src/hooks/useCostEffectiveMealPlanner.ts`)
   - Tiered fallback system (GPT → Smart → Simple)
   - Comprehensive user profile creation
   - Intelligent preference inference

4. **GPT Meal Actions Hook** (`src/hooks/useGPTMealActions.ts`)
   - Recipe generation functionality
   - Smart meal substitutions
   - Alternative meal suggestions
   - Database integration for generated content

## 🔧 Setup Instructions

### 1. Environment Configuration

Create `.env.local` file (copy from `.env.example`):

```bash
# Required - Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional - OpenAI GPT Integration
VITE_OPENAI_API_KEY=your_openai_api_key
```

### 2. OpenAI API Key Setup

1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add to `.env.local` as `VITE_OPENAI_API_KEY`
4. **Important**: Never commit actual API keys to version control

### 3. GPT Features Availability

- **With API Key**: Full GPT-powered features (recommended)
- **Without API Key**: Graceful fallback to enhanced database algorithms

## 🎯 Features

### Smart Meal Generation

**Input Processing:**
- User onboarding data (preferences, restrictions, goals)
- Calculated BMR/TDEE based on user profile
- Contextual information (day of week, recent meals)

**GPT Prompting:**
- Comprehensive user profile context
- Precise nutritional targets
- Ultra-realistic dietary rules
- Cultural and preference matching

**Output:**
- Nutritionally accurate meal recommendations
- Detailed ingredient lists and instructions
- Health scoring and quality classification

### Ultra-Realistic Rules Engine

**95/5 Health Rule:**
- Maximum 5% treats per week (ultra-strict)
- NO dinner treats ever (absolute rule)
- Weekend treats only (Friday/Saturday)
- Maximum 1 treat per day, 2 per week

**Meal Timing Intelligence:**
- Breakfast: Light, healthy, quick on weekdays
- Lunch: Balanced, portable options
- Dinner: Healthy, home-cooked style ONLY
- Snacks: Light, minimal treats

### Smart User Interface

**Meal Card Interactions:**
- Click any meal → Smart action menu (if GPT available)
- "Get Smart Recipe" → GPT-generated detailed instructions
- "Find Substitutes" → AI-powered alternatives
- "View Details" → Traditional meal information

**Visual Indicators:**
- Color-coded meal quality (Emerald/Sky/Amber)
- GPT availability badges
- Loading states for AI processing

## 🔄 User Flow

### Onboarding → Meal Plan Generation

1. **User Completes Onboarding**
   - Food preferences selection
   - Dietary restrictions/allergies
   - Primary health goals
   - Meal timing preferences

2. **Profile Creation**
   - System calculates BMR/TDEE using Mifflin-St Jeor equation
   - Infers cuisine preferences from food choices
   - Creates comprehensive UserNutritionProfile

3. **Advanced GPT Meal Planning**
   - 60% of meals generated via GPT-4 API
   - Remaining 40% selected via enhanced database algorithms
   - Ultra-healthy rules enforced throughout

4. **Plan Optimization**
   - Variety scoring and optimization
   - Health consistency verification
   - Nutritional target validation

### Runtime GPT Features

**Recipe Generation:**
```typescript
const recipe = await generateRecipe(meal, servings);
// Returns: detailed instructions, ingredients, tips, variations
```

**Meal Substitution:**
```typescript
const alternatives = await substituteMeal(meal, reason);
// Returns: personalized alternatives matching user profile
```

**Alternative Generation:**
```typescript
const options = await generateMealAlternatives(calories, mealType, preferences);
// Returns: multiple meal options for user selection
```

## 🛡️ Error Handling & Fallbacks

### Graceful Degradation

1. **GPT API Unavailable**
   - Falls back to enhanced smart database algorithm
   - Maintains full functionality
   - User experience remains seamless

2. **API Rate Limits**
   - Implements retry logic with exponential backoff
   - Caches successful responses
   - Shows appropriate loading states

3. **Invalid Responses**
   - JSON parsing error handling
   - Response validation
   - Fallback to database alternatives

### Development Safety

- TypeScript strict mode for type safety
- Comprehensive error logging
- Non-blocking AI failures
- User-friendly error messages

## 📊 Performance Optimization

### Smart Caching
- Generated recipes saved to database
- User preferences cached locally
- GPT responses cached for common queries

### Efficient API Usage
- Structured prompts minimize token usage
- Batch operations when possible
- Strategic GPT usage (60% AI, 40% database)

### Bundle Optimization
- Dynamic imports for GPT service
- Code splitting for AI features
- Lazy loading of advanced components

## 🧪 Testing

### Manual Testing Checklist

**GPT Features (with API key):**
- [ ] Meal plan generation uses GPT for 60% of meals
- [ ] Recipe generation produces detailed instructions
- [ ] Meal substitution provides relevant alternatives
- [ ] Ultra-healthy rules enforced (no dinner treats)
- [ ] Weekend treats limited and appropriate

**Fallback Behavior (without API key):**
- [ ] Meal planning works seamlessly
- [ ] Enhanced database algorithms used
- [ ] UI shows appropriate messaging
- [ ] No errors or broken functionality

**Error Scenarios:**
- [ ] Invalid API key handling
- [ ] Network failure recovery
- [ ] Malformed response handling
- [ ] Rate limit graceful degradation

## 🔮 Future Enhancements

### Planned Features
- Recipe image generation via DALL-E
- Voice-activated meal planning
- Advanced dietary analysis with GPT-4
- Personalized cooking tips and techniques

### Technical Improvements
- Server-side GPT processing for security
- Advanced caching strategies
- Real-time nutritional analysis
- Integration with fitness tracking APIs

## 🐛 Troubleshooting

### Common Issues

**"GPT features not available"**
- Check OpenAI API key in `.env.local`
- Verify API key has sufficient credits
- Ensure internet connectivity

**"Recipe generation failed"**
- Check API rate limits
- Verify meal data structure
- Review console for detailed errors

**Build/TypeScript errors**
- Run `npm run build` to check all types
- Ensure all interfaces properly defined
- Verify GPT service imports

### Debug Mode

Enable detailed logging:
```typescript
// In gptService.ts
console.log('GPT Request:', request);
console.log('GPT Response:', response);
```

## 📝 API Usage Guidelines

### Best Practices
- Use descriptive, context-rich prompts
- Implement proper error boundaries
- Cache responses when appropriate
- Monitor API usage and costs

### Rate Limits
- GPT-4: 40,000 TPM (tokens per minute)
- Implement exponential backoff
- Use strategic caching to minimize calls

### Cost Optimization
- Structured prompts reduce token usage
- Cache common recipe requests
- Use database fallbacks strategically

---

This integration represents a significant advancement in personalized meal planning, combining the power of AI with nutritional science and realistic dietary habits. The system is designed to be robust, user-friendly, and cost-effective while providing genuinely intelligent meal recommendations.