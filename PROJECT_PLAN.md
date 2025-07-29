# 🍽️ Meal Planner App - Project Plan

## 📋 Project Overview
A modern, user-friendly meal planning application with calorie tracking, built with React, TypeScript, and Supabase.

## 🎯 Core Features

### 1. Authentication System
- **Landing Page**: Beautiful introduction to the app
- **Login/Register**: Supabase authentication
- **User Profile**: Account management and preferences

### 2. Meal Planning & Tracking
- **Ingredient Selection**: Choose from protein, carbs, fats, vegetables, fruits
- **Calorie Calculator**: Real-time calorie tracking
- **Meal Builder**: Drag-and-drop or form-based meal creation
- **Daily/Weekly Planning**: Plan meals ahead of time

### 3. Dashboard
- **Daily Overview**: Today's meals and calorie summary
- **Progress Tracking**: Weekly/monthly calorie goals
- **Quick Add**: Fast meal entry
- **Recent Meals**: Quick access to frequently used meals

## 🏗️ Technical Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for data fetching
- **Zustand** for state management

### Backend Stack
- **Supabase** for:
  - User authentication
  - Database (PostgreSQL)
  - Real-time subscriptions
  - File storage (meal images)

### Database Schema

#### Users Table
```sql
users (
  id: uuid (primary key)
  email: string
  created_at: timestamp
  updated_at: timestamp
  profile: {
    name: string
    age: number
    weight: number
    height: number
    activity_level: string
    calorie_goal: number
  }
)
```

#### Foods Table
```sql
foods (
  id: uuid (primary key)
  name: string
  category: string (protein/carbs/fats/vegetables/fruits)
  calories_per_100g: number
  protein_per_100g: number
  carbs_per_100g: number
  fat_per_100g: number
  fiber_per_100g: number
  created_by: uuid (references users.id)
  is_public: boolean
)
```

#### Meals Table
```sql
meals (
  id: uuid (primary key)
  user_id: uuid (references users.id)
  name: string
  total_calories: number
  total_protein: number
  total_carbs: number
  total_fat: number
  created_at: timestamp
  meal_date: date
  meal_type: string (breakfast/lunch/dinner/snack)
)
```

#### Meal_Ingredients Table
```sql
meal_ingredients (
  id: uuid (primary key)
  meal_id: uuid (references meals.id)
  food_id: uuid (references foods.id)
  quantity_grams: number
  calories: number
  protein: number
  carbs: number
  fat: number
)
```

## 📁 Project Structure

```
meal-planner-app/
├── public/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── AuthLayout.tsx
│   │   ├── dashboard/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── DailyOverview.tsx
│   │   │   ├── CalorieSummary.tsx
│   │   │   └── QuickAdd.tsx
│   │   ├── meal-builder/
│   │   │   ├── MealBuilder.tsx
│   │   │   ├── IngredientSelector.tsx
│   │   │   ├── CalorieCalculator.tsx
│   │   │   └── MealPreview.tsx
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Loading.tsx
│   │   └── landing/
│   │       ├── Hero.tsx
│   │       ├── Features.tsx
│   │       └── Footer.tsx
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── MealBuilderPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── NotFoundPage.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useMeals.ts
│   │   ├── useFoods.ts
│   │   └── useCalories.ts
│   ├── services/
│   │   ├── supabase.ts
│   │   ├── authService.ts
│   │   ├── mealService.ts
│   │   └── foodService.ts
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── mealStore.ts
│   │   └── uiStore.ts
│   ├── types/
│   │   ├── auth.ts
│   │   ├── meal.ts
│   │   ├── food.ts
│   │   └── user.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── calculations.ts
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## 🎨 Design System

### Color Palette
- **Primary**: #3498db (Blue)
- **Secondary**: #2c3e50 (Dark Blue)
- **Success**: #27ae60 (Green)
- **Warning**: #f39c12 (Orange)
- **Error**: #e74c3c (Red)
- **Background**: #f8f9fa (Light Gray)
- **Surface**: #ffffff (White)

### Typography
- **Font Family**: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif
- **Headings**: Bold, 2.5em - 1.2em
- **Body**: Regular, 1rem
- **Small**: 0.9rem

### Components
- **Cards**: Rounded corners, subtle shadows
- **Buttons**: Gradient backgrounds, hover effects
- **Forms**: Clean inputs with focus states
- **Tables**: Similar to the meal plan table design

## 🚀 Implementation Phases

### Phase 1: Project Setup & Authentication
1. Initialize React + TypeScript project
2. Set up Tailwind CSS
3. Configure Supabase
4. Create authentication pages
5. Implement user registration/login

### Phase 2: Core Features
1. Create dashboard layout
2. Build meal builder interface
3. Implement calorie calculator
4. Add ingredient selection
5. Create meal preview

### Phase 3: Data Management
1. Set up database tables
2. Create API services
3. Implement state management
4. Add real-time updates
5. Create user profile management

### Phase 4: Polish & Deploy
1. Add animations and transitions
2. Implement responsive design
3. Add error handling
4. Performance optimization
5. Deploy to production

## 📱 User Experience Flow

1. **Landing Page** → User sees app benefits
2. **Register/Login** → User creates account
3. **Dashboard** → User sees daily overview
4. **Meal Builder** → User selects ingredients
5. **Calorie Tracking** → Real-time calculation
6. **Save Meal** → Meal is stored and tracked
7. **Progress View** → User sees daily/weekly progress

## 🔧 Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation
```bash
npm create vite@latest meal-planner-app -- --template react-ts
cd meal-planner-app
npm install
```

### Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.8.0",
    "@supabase/supabase-js": "^2.21.0",
    "@tanstack/react-query": "^4.29.0",
    "zustand": "^4.3.0",
    "lucide-react": "^0.263.0",
    "clsx": "^1.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.0.27",
    "@types/react-dom": "^18.0.10",
    "@vitejs/plugin-react": "^3.1.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.21",
    "tailwindcss": "^3.2.7",
    "typescript": "^4.9.4",
    "vite": "^4.1.0"
  }
}
```

## 🎯 Success Metrics

- **User Engagement**: Daily active users
- **Meal Tracking**: Meals logged per user
- **Calorie Accuracy**: User satisfaction with calculations
- **Performance**: Page load times < 2 seconds
- **Mobile Usage**: Responsive design adoption

## 🔮 Future Enhancements

- **Recipe Sharing**: Users can share meal recipes
- **Nutritional Goals**: Custom macro tracking
- **Meal Photos**: Image upload for meals
- **Social Features**: Follow other users
- **AI Suggestions**: Smart meal recommendations
- **Export Features**: PDF meal plans
- **Mobile App**: React Native version

---

This plan provides a comprehensive roadmap for building a modern, user-friendly meal planning application that will help users track their nutrition effectively while maintaining a beautiful and intuitive interface. 