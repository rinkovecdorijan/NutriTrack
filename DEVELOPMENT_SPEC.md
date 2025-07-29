# 🍽️ NutriTrack - Complete Development Specification

## 📋 Executive Summary

NutriTrack is a Netflix-inspired nutrition tracking mobile app that combines intelligent meal planning with an AI-powered assistant. The app focuses on simplicity, beautiful design, and personalized nutrition guidance to help users achieve their health goals effortlessly.

### **Core Vision**
- **Netflix-style UX**: Simple onboarding, personalized recommendations, beautiful interface
- **AI-First Approach**: Intelligent meal suggestions and conversational assistance
- **Mobile-Optimized**: 3-tab navigation (Calendar | Dashboard | AI Bot)
- **Goal-Oriented**: Automatic nutrition calculation based on user goals

---

## 🏗️ Technical Architecture

### **Technology Stack**
```
Frontend:
├── React Native (Cross-platform mobile)
├── TypeScript (Type safety)
├── React Navigation (Tab navigation)
├── React Query (Data fetching)
└── Zustand (State management)

Backend:
├── Supabase (Database + Auth)
├── PostgreSQL (Data storage)
├── Edge Functions (API logic)
└── OpenAI API (AI chat functionality)

Development:
├── Expo (Development platform)
├── ESLint + Prettier (Code quality)
├── Jest (Testing)
└── GitHub Actions (CI/CD)
```

### **App Architecture**
```
src/
├── components/
│   ├── common/           # Reusable UI components
│   ├── dashboard/        # Dashboard-specific components
│   ├── calendar/        # Calendar-specific components
│   └── chat/            # AI chat components
├── screens/
│   ├── onboarding/      # Netflix-style setup flow
│   ├── dashboard/       # Daily tracking screens
│   ├── calendar/        # Meal planning screens
│   └── chat/            # AI assistant screens
├── services/
│   ├── supabase.ts      # Database operations
│   ├── ai.ts            # OpenAI integration
│   └── nutrition.ts     # Nutrition calculations
├── stores/
│   ├── authStore.ts     # User authentication
│   ├── nutritionStore.ts # Nutrition data
│   └── chatStore.ts     # AI chat history
├── utils/
│   ├── calculations.ts   # BMR/TDEE calculations
│   ├── constants.ts     # App constants
│   └── helpers.ts       # Utility functions
└── types/
    ├── nutrition.ts     # Nutrition type definitions
    ├── user.ts          # User type definitions
    └── api.ts           # API response types
```

---

## 📱 Mobile App Structure

### **Bottom Navigation (3 Tabs)**
```
┌─────────────────────────────────────────┐
│                                         │
│            MAIN CONTENT                 │
│                                         │
│                                         │
├─────────────────────────────────────────┤
│  📅        🏠         🤖              │
│Calendar   Dashboard   AI Bot           │
│           (Default)                     │
└─────────────────────────────────────────┘
```

### **Tab Specifications**

#### **1. Dashboard Tab (Center - Default)**
**Purpose**: Daily nutrition tracking and progress monitoring

**Key Features**:
- Large calorie progress indicator
- Next meal suggestion
- Today's meal checklist
- Quick add food functionality
- Macro breakdown visualization

**Main Components**:
```typescript
// Dashboard Screen Layout
<ScrollView>
  <CalorieProgressCard />
  <NextMealSuggestion />
  <TodaysMealsChecklist />
  <MacroBreakdown />
  <QuickActions />
</ScrollView>
```

#### **2. Calendar Tab (Left)**
**Purpose**: Weekly and monthly meal planning

**Key Features**:
- Weekly meal calendar view
- Auto-generated meal plans
- Tap to customize individual meals
- Nutritional summaries per day
- Meal plan regeneration

**Main Components**:
```typescript
// Calendar Screen Layout
<View>
  <WeekSelector />
  <MealCalendarGrid />
  <DailyNutritionSummary />
  <PlanActions />
</View>
```

#### **3. AI Bot Tab (Right)**
**Purpose**: Conversational meal assistance and suggestions

**Key Features**:
- Natural language chat interface
- Context-aware meal suggestions
- Goal-based recommendations
- Quick action buttons
- Meal replacement assistance

**Main Components**:
```typescript
// AI Bot Screen Layout
<View>
  <ChatMessageList />
  <QuickSuggestionChips />
  <MessageInput />
  <VoiceInputButton />
</View>
```

---

# 🎨 Design System

## **Visual Identity**

### **Color Palette**
```typescript
export const colors = {
  // Primary Brand Colors
  primary: {
    green: '#10B981',      // Emerald-500 - Main brand
    orange: '#F59E0B',     // Amber-500 - Energy accent
    blue: '#1E40AF',       // Blue-700 - Trust/stability
  },
  
  // Neutral Foundation
  neutral: {
    black: '#111827',      // Gray-900 - Primary text
    white: '#FFFFFF',      // Pure white - Backgrounds
    gray: '#6B7280',       // Gray-500 - Secondary text
    lightGray: '#F3F4F6',  // Gray-100 - Background tints
  },
  
  // Semantic Colors
  semantic: {
    success: '#059669',    // Emerald-600 - Goals achieved
    warning: '#D97706',    // Amber-600 - Approaching limits
    error: '#DC2626',      // Red-600 - Over limits
    info: '#2563EB',       // Blue-600 - Tips/info
  },
  
  // Dark Mode
  dark: {
    background: '#0F172A', // Slate-900
    surface: '#1E293B',    // Slate-800
    card: '#334155',       // Slate-700
    text: '#F8FAFC',       // Slate-50
  }
};
```

### **Typography System**
```typescript
export const typography = {
  fontFamily: {
    primary: 'Inter',
    fallback: 'system-ui, -apple-system, sans-serif',
  },
  
  fontSize: {
    display: 32,    // Hero headlines
    h1: 24,         // Page titles
    h2: 20,         // Section headers
    h3: 18,         // Subsection headers
    body: 16,       // Default text
    caption: 14,    // Secondary text
    small: 12,      // Fine print
  },
  
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.5,
  },
};
```

### **Spacing System**
```typescript
export const spacing = {
  xs: 4,     // Tight spacing
  sm: 8,     // Close elements
  md: 12,    // Related elements
  lg: 16,    // Section spacing
  xl: 24,    // Card padding
  '2xl': 32, // Major sections
  '3xl': 48, // Page sections
  '4xl': 64, // Hero spacing
};
```

### **Component Styles**

#### **Cards**
```typescript
const cardStyles = {
  backgroundColor: colors.neutral.white,
  borderRadius: 16,
  padding: spacing.xl,
  shadowColor: colors.neutral.black,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 12,
  elevation: 3, // Android shadow
  borderWidth: 1,
  borderColor: colors.neutral.lightGray,
};
```

#### **Buttons**
```typescript
const buttonStyles = {
  primary: {
    backgroundColor: colors.primary.green,
    borderRadius: 999, // Fully rounded
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    shadowColor: colors.primary.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  secondary: {
    backgroundColor: colors.neutral.white,
    borderWidth: 2,
    borderColor: colors.primary.green,
    borderRadius: 999,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
};
```

---

## 🚀 Netflix-Style Onboarding Flow

### **Screen Flow**
```
1. Welcome & Goal Selection
2. Basic Info (Age, Gender, Activity)
3. Current Stats (Weight, Height, Target)
4. Dietary Preferences
5. Auto-Generated Plan Preview
6. Welcome to Dashboard
```

### **Screen 1: Goal Selection**
```typescript
interface GoalOption {
  id: 'lose_weight' | 'build_muscle' | 'stay_healthy' | 'athletic_performance';
  title: string;
  description: string;
  icon: string;
}

const goalOptions: GoalOption[] = [
  {
    id: 'lose_weight',
    title: 'Lose Weight',
    description: 'Create a calorie deficit for healthy weight loss',
    icon: '🏃‍♂️',
  },
  // ... other options
];
```

### **Screen 2: Basic Info**
```typescript
interface UserBasicInfo {
  age: number;           // Slider: 18-80
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
}
```

### **Screen 3: Body Stats**
```typescript
interface UserBodyStats {
  currentWeight: number;    // Slider: 100-300 lbs
  height: number;          // Slider: 4'0" - 7'0"
  targetWeight: number;    // Slider: 100-300 lbs
}
```

### **Auto-Calculation Logic**
```typescript
// BMR Calculation (Mifflin-St Jeor Equation)
const calculateBMR = (weight: number, height: number, age: number, gender: string): number => {
  const weightKg = weight * 0.453592;
  const heightCm = height * 2.54;
  
  if (gender === 'male') {
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5;
  } else {
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;
  }
};

// TDEE Calculation
const calculateTDEE = (bmr: number, activityLevel: string): number => {
  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  
  return bmr * multipliers[activityLevel];
};

// Goal-Based Calorie Adjustment
const adjustCaloriesForGoal = (tdee: number, goal: string, currentWeight: number, targetWeight: number): number => {
  const weightDifference = currentWeight - targetWeight;
  
  switch (goal) {
    case 'lose_weight':
      return tdee - 500; // 1 lb per week deficit
    case 'build_muscle':
      return tdee + 200; // Small surplus
    case 'stay_healthy':
      return tdee; // Maintenance
    default:
      return tdee;
  }
};
```

---

## 🗄️ Supabase Database Schema

### **User Profiles Table**
```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Basic Info
  age INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  activity_level TEXT NOT NULL CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  
  -- Body Stats (stored in metric)
  height_cm REAL NOT NULL,
  current_weight_kg REAL NOT NULL,
  target_weight_kg REAL NOT NULL,
  
  -- Goals
  primary_goal TEXT NOT NULL CHECK (primary_goal IN ('lose_weight', 'build_muscle', 'stay_healthy', 'athletic_performance')),
  dietary_restrictions TEXT[] DEFAULT '{}',
  
  -- Calculated Nutrition Targets
  daily_calories INTEGER NOT NULL,
  daily_protein_g REAL NOT NULL,
  daily_carbs_g REAL NOT NULL,
  daily_fat_g REAL NOT NULL,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **Foods Database Table**
```sql
CREATE TABLE foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('protein', 'carbs', 'fats', 'vegetables', 'fruits', 'dairy', 'grains', 'legumes', 'nuts_seeds', 'beverages')),
  
  -- Nutrition per 100g
  calories_per_100g REAL NOT NULL,
  protein_per_100g REAL NOT NULL DEFAULT 0,
  carbs_per_100g REAL NOT NULL DEFAULT 0,
  fat_per_100g REAL NOT NULL DEFAULT 0,
  fiber_per_100g REAL NOT NULL DEFAULT 0,
  sugar_per_100g REAL NOT NULL DEFAULT 0,
  sodium_mg_per_100g REAL NOT NULL DEFAULT 0,
  
  -- Metadata
  is_public BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Search optimization
  search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', name)) STORED
);

-- Index for fast food search
CREATE INDEX foods_search_idx ON foods USING GIN (search_vector);
CREATE INDEX foods_category_idx ON foods (category);
```

### **Meal Plans Table**
```sql
CREATE TABLE meal_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Plan Details
  week_start_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT FALSE,
  
  -- Generated Plan (JSON structure)
  meals JSONB NOT NULL, -- 7 days x 4 meals structure
  
  -- Nutritional Summary
  avg_daily_calories INTEGER,
  avg_daily_protein REAL,
  avg_daily_carbs REAL,
  avg_daily_fat REAL,
  
  -- Metadata
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  modified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Example meals JSONB structure:
/*
{
  "monday": {
    "breakfast": { "name": "Oatmeal with Berries", "calories": 420, "protein": 15, "carbs": 65, "fat": 8 },
    "lunch": { "name": "Chicken Salad", "calories": 580, "protein": 45, "carbs": 20, "fat": 32 },
    "dinner": { "name": "Salmon with Rice", "calories": 650, "protein": 40, "carbs": 55, "fat": 28 },
    "snack": { "name": "Apple with Almonds", "calories": 180, "protein": 6, "carbs": 20, "fat": 12 }
  },
  // ... other days
}
*/
```

### **Daily Logs Table**
```sql
CREATE TABLE daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Log Details
  log_date DATE NOT NULL,
  
  -- Planned vs Actual
  planned_meals JSONB NOT NULL,
  completed_meals JSONB DEFAULT '{}',
  
  -- Daily Totals
  planned_calories INTEGER NOT NULL,
  actual_calories INTEGER DEFAULT 0,
  planned_protein REAL NOT NULL,
  actual_protein REAL DEFAULT 0,
  planned_carbs REAL NOT NULL,
  actual_carbs REAL DEFAULT 0,
  planned_fat REAL NOT NULL,
  actual_fat REAL DEFAULT 0,
  
  -- Progress Tracking
  meals_completed INTEGER DEFAULT 0,
  total_meals INTEGER DEFAULT 4,
  completion_percentage REAL GENERATED ALWAYS AS (
    CASE WHEN total_meals > 0 THEN (meals_completed::REAL / total_meals::REAL) * 100 ELSE 0 END
  ) STORED,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure one log per user per date
  UNIQUE(user_id, log_date)
);
```

### **AI Chat History Table**
```sql
CREATE TABLE chat_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Message Details
  message_type TEXT NOT NULL CHECK (message_type IN ('user', 'assistant')),
  content TEXT NOT NULL,
  
  -- Context Information
  context JSONB, -- Current nutrition status, goals, etc.
  suggestions JSONB, -- AI meal suggestions if applicable
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast chat retrieval
CREATE INDEX chat_history_user_date_idx ON chat_history (user_id, created_at DESC);
```

---

## 🎯 Feature Specifications

### **Dashboard Tab Features**

#### **Calorie Progress Component**
```typescript
interface CalorieProgress {
  consumed: number;
  target: number;
  remaining: number;
  percentage: number;
  status: 'under' | 'on_track' | 'over';
}

const CalorieProgressCard: React.FC = () => {
  const { consumed, target, remaining, percentage, status } = useCalorieProgress();
  
  return (
    <Card style={styles.progressCard}>
      <Text style={styles.targetText}>🎯 {consumed} / {target} calories</Text>
      
      <ProgressBar 
        percentage={percentage}
        color={getStatusColor(status)}
        animated
      />
      
      <Text style={styles.remainingText}>
        {remaining > 0 ? `${remaining} calories remaining` : `${Math.abs(remaining)} calories over`}
      </Text>
      
      <MotivationalTip status={status} remaining={remaining} />
    </Card>
  );
};
```

#### **Next Meal Suggestion**
```typescript
interface NextMeal {
  name: string;
  calories: number;
  protein: number;
  scheduledTime: string;
  imageUrl?: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

const NextMealSuggestion: React.FC = () => {
  const nextMeal = useNextMeal();
  
  if (!nextMeal) {
    return <AllMealsCompletedMessage />;
  }
  
  return (
    <Card style={styles.nextMealCard}>
      <Text style={styles.sectionTitle}>NEXT MEAL</Text>
      
      <View style={styles.mealContent}>
        <MealImage source={{ uri: nextMeal.imageUrl }} />
        
        <View style={styles.mealInfo}>
          <Text style={styles.mealName}>{nextMeal.name}</Text>
          <Text style={styles.mealStats}>
            📊 {nextMeal.calories} calories
          </Text>
          <Text style={styles.mealTime}>
            ⏰ Suggested at {nextMeal.scheduledTime}
          </Text>
        </View>
      </View>
      
      <View style={styles.mealActions}>
        <Button 
          title="✅ Mark as Eaten" 
          onPress={handleMarkEaten}
          style={styles.primaryButton}
        />
        <Button 
          title="🔄 Change Meal" 
          onPress={handleChangeMeal}
          style={styles.secondaryButton}
        />
      </View>
    </Card>
  );
};
```

#### **Macro Breakdown**
```typescript
interface MacroBreakdown {
  protein: { current: number; target: number; percentage: number };
  carbs: { current: number; target: number; percentage: number };
  fat: { current: number; target: number; percentage: number };
}

const MacroBreakdownCard: React.FC = () => {
  const macros = useMacroBreakdown();
  
  return (
    <Card style={styles.macroCard}>
      <Text style={styles.sectionTitle}>MACRO BREAKDOWN</Text>
      
      <MacroBar
        label="💪 Protein"
        current={macros.protein.current}
        target={macros.protein.target}
        color={colors.semantic.info}
        unit="g"
      />
      
      <MacroBar
        label="🍞 Carbs"
        current={macros.carbs.current}
        target={macros.carbs.target}
        color={colors.primary.orange}
        unit="g"
      />
      
      <MacroBar
        label="🥑 Fat"
        current={macros.fat.current}
        target={macros.fat.target}
        color={colors.primary.green}
        unit="g"
      />
    </Card>
  );
};
```

### **Calendar Tab Features**

#### **Weekly Calendar Grid**
```typescript
interface WeeklyMeal {
  day: string;
  meals: {
    breakfast: MealItem;
    lunch: MealItem;
    dinner: MealItem;
    snack?: MealItem;
  };
  totalCalories: number;
  totalProtein: number;
}

const MealCalendarGrid: React.FC = () => {
  const weeklyPlan = useWeeklyMealPlan();
  
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {weeklyPlan.map((day) => (
        <View key={day.day} style={styles.dayColumn}>
          <Text style={styles.dayHeader}>{day.day.toUpperCase()}</Text>
          
          <MealCard 
            meal={day.meals.breakfast}
            type="breakfast"
            onPress={() => handleMealPress(day.day, 'breakfast')}
          />
          
          <MealCard 
            meal={day.meals.lunch}
            type="lunch"
            onPress={() => handleMealPress(day.day, 'lunch')}
          />
          
          <MealCard 
            meal={day.meals.dinner}
            type="dinner"
            onPress={() => handleMealPress(day.day, 'dinner')}
          />
          
          {day.meals.snack && (
            <MealCard 
              meal={day.meals.snack}
              type="snack"
              onPress={() => handleMealPress(day.day, 'snack')}
            />
          )}
          
          <Text style={styles.dailyTotal}>
            {day.totalCalories} cal | {Math.round(day.totalProtein)}g protein
          </Text>
        </View>
      ))}
    </ScrollView>
  );
};
```

#### **Meal Customization Modal**
```typescript
const MealCustomizationModal: React.FC<{
  isVisible: boolean;
  meal: MealItem;
  onClose: () => void;
  onSave: (newMeal: MealItem) => void;
}> = ({ isVisible, meal, onClose, onSave }) => {
  const [selectedMeal, setSelectedMeal] = useState(meal);
  const aiSuggestions = useAIMealSuggestions(meal.calories, meal.type);
  
  return (
    <Modal visible={isVisible} animationType="slide">
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>Customize {meal.type}</Text>
        
        <Text style={styles.sectionHeader}>AI Suggestions (~{meal.calories} calories)</Text>
        
        {aiSuggestions.map((suggestion) => (
          <TouchableOpacity 
            key={suggestion.id}
            style={styles.suggestionCard}
            onPress={() => setSelectedMeal(suggestion)}
          >
            <Text style={styles.suggestionName}>{suggestion.name}</Text>
            <Text style={styles.suggestionStats}>
              {suggestion.calories} cal • {suggestion.protein}g protein
            </Text>
          </TouchableOpacity>
        ))}
        
        <View style={styles.modalActions}>
          <Button title="Cancel" onPress={onClose} style={styles.secondaryButton} />
          <Button title="Save Changes" onPress={() => onSave(selectedMeal)} style={styles.primaryButton} />
        </View>
      </View>
    </Modal>
  );
};
```

### **AI Bot Tab Features**

#### **Chat Interface**
```typescript
interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: MealSuggestion[];
}

const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const sendMessage = async (text: string) => {
    setIsLoading(true);
    
    // Add user message
    const userMessage: ChatMessage = {
      id: generateId(),
      type: 'user',
      content: text,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Get AI response
    const aiResponse = await getAIResponse(text, getCurrentNutritionContext());
    
    const assistantMessage: ChatMessage = {
      id: generateId(),
      type: 'assistant',
      content: aiResponse.content,
      timestamp: new Date(),
      suggestions: aiResponse.suggestions,
    };
    
    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };
  
  return (
    <View style={styles.chatContainer}>
      <FlatList
        data={messages}
        renderItem={({ item }) => <ChatBubble message={item} />}
        keyExtractor={(item) => item.id}
        style={styles.messageList}
      />
      
      <QuickSuggestionChips onSuggestionPress={sendMessage} />
      
      <MessageInput
        value={inputText}
        onChangeText={setInputText}
        onSend={() => {
          sendMessage(inputText);
          setInputText('');
        }}
        isLoading={isLoading}
      />
    </View>
  );
};
```

#### **AI Response Logic**
```typescript
const getAIResponse = async (userMessage: string, nutritionContext: NutritionContext): Promise<AIResponse> => {
  const prompt = generatePrompt(userMessage, nutritionContext);
  
  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are a helpful nutrition assistant. The user has ${nutritionContext.caloriesRemaining} calories remaining today, with a goal of ${nutritionContext.dailyTarget} calories. Their primary goal is ${nutritionContext.primaryGoal}. Always provide specific, actionable meal suggestions with calorie counts.`
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 500,
  });
  
  const content = response.choices[0].message.content;
  
  // Parse response to extract meal suggestions
  const suggestions = extractMealSuggestions(content, nutritionContext.caloriesRemaining);
  
  return {
    content,
    suggestions,
  };
};

const generatePrompt = (userMessage: string, context: NutritionContext): string => {
  return `
    User message: "${userMessage}"
    
    Current nutrition status:
    - Calories remaining: ${context.caloriesRemaining}
    - Daily target: ${context.dailyTarget}
    - Protein consumed: ${context.proteinConsumed}g / ${context.proteinTarget}g
    - Primary goal: ${context.primaryGoal}
    - Dietary restrictions: ${context.dietaryRestrictions.join(', ') || 'None'}
    
    Please provide helpful nutrition advice and specific meal suggestions with calorie counts.
  `;
};
```

---

## 🔧 Implementation Timeline

### **Phase 1: Foundation (Week 1-2)**

#### **Week 1: Project Setup & Navigation**
- [ ] Initialize React Native project with Expo
- [ ] Set up TypeScript configuration
- [ ] Install and configure dependencies
- [ ] Create bottom tab navigation structure
- [ ] Set up Supabase project and authentication
- [ ] Implement basic design system components

#### **Week 2: Onboarding Flow**
- [ ] Build Netflix-style onboarding screens
- [ ] Implement user profile creation
- [ ] Add BMR/TDEE calculation logic
- [ ] Create Supabase user profile storage
- [ ] Add form validation and error handling

### **Phase 2: Core Features (Week 3-4)**

#### **Week 3: Dashboard Tab**
- [ ] Build calorie progress component
- [ ] Implement next meal suggestion
- [ ] Create daily meal checklist
- [ ] Add macro breakdown visualization
- [ ] Implement quick food adding

#### **Week 4: Calendar Tab**
- [ ] Build weekly calendar grid
- [ ] Implement meal plan generation
- [ ] Add meal customization modal
- [ ] Create daily nutrition summaries
- [ ] Add meal plan regeneration

### **Phase 3: AI Integration (Week 5-6)**

#### **Week 5: AI Chat Interface**
- [ ] Build chat UI components
- [ ] Integrate OpenAI API
- [ ] Implement context-aware responses
- [ ] Add quick suggestion chips
- [ ] Create meal suggestion parsing

#### **Week 6: AI Intelligence**
- [ ] Implement personalized recommendations
- [ ] Add learning from user preferences
- [ ] Create contextual meal suggestions
- [ ] Add voice input capability
- [ ] Implement conversation memory

### **Phase 4: Polish & Launch (Week 7-8)**

#### **Week 7: Testing & Refinement**
- [ ] Comprehensive testing on iOS/Android
- [ ] Performance optimization
- [ ] Bug fixes and edge case handling
- [ ] User experience refinements
- [ ] Accessibility improvements

#### **Week 8: Deployment**
- [ ] App store optimization
- [ ] Beta testing with users
- [ ] Final bug fixes
- [ ] App store submission
- [ ] Marketing materials preparation

---

## 🧪 Testing Strategy

### **Unit Testing**
```typescript
// Example test for nutrition calculations
describe('Nutrition Calculations', () => {
  test('calculates BMR correctly for male', () => {
    const bmr = calculateBMR(180, 70, 25, 'male'); // 180 lbs, 70 inches, 25 years, male
    expect(bmr).toBeCloseTo(1825, 0);
  });
  
  test('adjusts calories for weight loss goal', () => {
    const tdee = 2300;
    const adjusted = adjustCaloriesForGoal(tdee, 'lose_weight', 180, 160);
    expect(adjusted).toBe(1800); // 500 calorie deficit
  });
});
```

### **Integration Testing**
```typescript
// Example test for API integration
describe('Supabase Integration', () => {
  test('creates user profile successfully', async () => {
    const userProfile = {
      age: 25,
      gender: 'male',
      activityLevel: 'moderate',
      // ... other fields
    };
    
    const result = await createUserProfile(userProfile);
    expect(result.error).toBeNull();
    expect(result.data).toHaveProperty('id');
  });
});
```

### **E2E Testing**
```typescript
// Example Detox test
describe('Onboarding Flow', () => {
  it('should complete onboarding successfully', async () => {
    await element(by.text('Lose Weight')).tap();
    await element(by.text('Next')).tap();
    
    // Set age slider
    await element(by.id('age-slider')).setSliderToValue(25);
    await element(by.text('Next')).tap();
    
    // ... continue through flow
    
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });
});
```

---

## 📊 Success Metrics

### **User Engagement Metrics**
- **Daily Active Users**: Target 80%+ of registered users
- **Session Duration**: Target 3+ minutes per session
- **Feature Usage**: All 3 tabs used within first week
- **Onboarding Completion**: 90%+ complete setup flow

### **Nutrition Tracking Metrics**
- **Daily Logging**: 85%+ users log at least one meal daily
- **Goal Achievement**: 70%+ hit daily calorie targets within 10%
- **AI Interaction**: 60%+ users chat with AI weekly
- **Plan Adherence**: 75%+ follow generated meal plans

### **Technical Performance Metrics**
- **App Launch Time**: < 3 seconds cold start
- **API Response Time**: < 500ms for all requests
- **Crash Rate**: < 1% of sessions
- **Battery Usage**: Minimal impact on device battery

### **Business Metrics**
- **User Retention**: 70% Day 7, 40% Day 30
- **App Store Rating**: 4.5+ stars
- **User Satisfaction**: 90%+ positive feedback
- **Support Tickets**: < 5% of users need help

---

## 🚀 Future Enhancements

### **Phase 2 Features (Post-Launch)**
- [ ] **Social Features**: Share meal plans with friends
- [ ] **Recipe Integration**: Cook meals from suggested plans
- [ ] **Grocery List**: Auto-generated shopping lists
- [ ] **Progress Photos**: Visual progress tracking
- [ ] **Wearable Integration**: Apple Health, Google Fit sync

### **Advanced AI Features**
- [ ] **Computer Vision**: Automatic portion size detection
- [ ] **Predictive Modeling**: Personalized success predictions
- [ ] **Natural Language**: Voice-only meal logging
- [ ] **Behavioral Analysis**: Eating pattern insights
- [ ] **Adaptive Planning**: Self-improving meal plans

### **Premium Features**
- [ ] **Nutritionist Consultation**: Professional guidance
- [ ] **Advanced Analytics**: Detailed health insights
- [ ] **Custom Meal Plans**: Professional plan creation
- [ ] **Family Accounts**: Multi-user meal planning
- [ ] **Export Features**: Data export and reports

---

## 📞 Support & Documentation

### **User Support**
- In-app help system with contextual tips
- FAQ section covering common questions
- Direct chat support through AI bot
- Video tutorials for key features
- Community forum for user discussions

### **Developer Documentation**
- API documentation for all Supabase functions
- Component library documentation
- Deployment and CI/CD guides
- Contributing guidelines for team
- Code style and best practices guide

---

*This specification serves as the complete blueprint for building NutriTrack - a modern, AI-powered nutrition tracking app that combines the simplicity of Netflix with the intelligence of personalized health guidance.*