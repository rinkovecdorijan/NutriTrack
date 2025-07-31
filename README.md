# 🍽️ NutriTrack - AI-Powered Smart Meal Planning

A comprehensive React-based meal planning application with GPT-4 integration that creates personalized, realistic meal plans based on scientific nutrition principles.

## ✨ Features

### 🎯 Core Features
- **AI-Powered Meal Planning** - GPT-4 integration for intelligent meal generation
- **Ultra-Realistic Rules** - 95/5 healthy/treat ratio with special occasion treats only
- **Smart Nutrition Engine** - BMR/TDEE calculations with scientific formulas
- **Personalized Recommendations** - Based on comprehensive user onboarding
- **User Authentication** - Secure Supabase-powered auth system
- **Interactive Calendar** - Weekly meal planning with color-coded quality indicators
- **Recipe Generation** - GPT-powered detailed cooking instructions
- **Meal Substitutions** - AI-driven alternatives for dietary needs

### 🍎 Meal Builder
- **Ingredient Categories** - Protein, Carbs, Vegetables, Fats
- **Real-time Calculations** - Instant calorie and macro tracking
- **Quantity Control** - Adjust ingredient amounts with live updates
- **Nutrition Summary** - Complete breakdown of calories, protein, carbs, and fat

### 📊 Dashboard
- **Daily Overview** - Current day's nutrition summary
- **Progress Tracking** - Visual representation of daily goals
- **Quick Add** - Fast meal logging
- **Recent Meals** - History of logged meals

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript with Vite build tool
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router DOM v6 with protected routes
- **State Management**: Zustand for auth state, React Query for server state
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **AI Integration**: OpenAI GPT-4 API for smart meal planning
- **Forms**: React Hook Form + Zod validation
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

### 🧠 AI & Nutrition Engines
- **GPT Service** - Direct OpenAI API integration for meal generation
- **Smart Meal Plan Engine** - Hybrid AI approach (60% GPT, 40% database)
- **Nutrition Engine** - Scientific BMR/TDEE calculations (Mifflin-St Jeor)
- **Ultra-Realistic Rules** - 95/5 health ratio with strict treat limitations

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key (optional - for GPT features)
- Supabase account (for backend)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd meal-planner-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your keys
   ```

4. **Environment variables**
   ```bash
   # Required
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # Optional (enables GPT features)
   VITE_OPENAI_API_KEY=your_openai_api_key
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3001` (or port shown in terminal)

## 📁 Project Structure

```
src/
├── components/
│   └── auth/
│       └── ProtectedRoute.tsx
├── pages/
│   ├── LandingPage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── MealBuilderPage.tsx
│   ├── ProfilePage.tsx
│   └── NotFoundPage.tsx
├── App.tsx
├── main.tsx
└── index.css
```

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (#3498db to #2980b9)
- **Secondary**: Dark gray (#2c3e50)
- **Success**: Green (#27ae60)
- **Warning**: Orange (#f39c12)
- **Error**: Red (#e74c3c)

### Components
- **Cards**: White background with soft shadows
- **Buttons**: Gradient primary buttons, outlined secondary buttons
- **Forms**: Clean input fields with focus states
- **Navigation**: Glass-effect headers with backdrop blur

## 📱 Pages

### Public Pages
- **Landing Page** (`/`) - App introduction and features
- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user registration

### Protected Pages
- **Dashboard** (`/dashboard`) - Main app interface
- **Meal Builder** (`/meal-builder`) - Create and track meals
- **Profile** (`/profile`) - User settings and preferences

## 🔧 Development Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## 🗄️ Database Schema (Planned)

### Users Table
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

### Foods Table
```sql
foods (
  id: uuid (primary key)
  name: string
  category: string
  calories_per_100g: number
  protein_per_100g: number
  carbs_per_100g: number
  fat_per_100g: number
  created_at: timestamp
)
```

### Meals Table
```sql
meals (
  id: uuid (primary key)
  user_id: uuid (foreign key)
  name: string
  total_calories: number
  total_protein: number
  total_carbs: number
  total_fat: number
  meal_date: date
  created_at: timestamp
)
```

### Meal Ingredients Table
```sql
meal_ingredients (
  id: uuid (primary key)
  meal_id: uuid (foreign key)
  food_id: uuid (foreign key)
  quantity_grams: number
  calories: number
  protein: number
  carbs: number
  fat: number
)
```

## 🚧 Current Status

### ✅ Completed
- [x] **Complete application architecture** - React 18 + TypeScript + Vite
- [x] **Full Supabase integration** - Auth, database, real-time subscriptions
- [x] **GPT-4 AI integration** - Smart meal planning and recipe generation
- [x] **Advanced nutrition engines** - BMR/TDEE calculations with scientific formulas
- [x] **Ultra-realistic meal planning** - 95/5 health ratio with strict treat rules
- [x] **Smart UI components** - Interactive calendar with color-coded meals
- [x] **User onboarding system** - Comprehensive preference collection
- [x] **Recipe generation** - GPT-powered detailed cooking instructions
- [x] **Meal substitution** - AI-driven alternatives for dietary needs
- [x] **State management** - Zustand + React Query for optimal performance
- [x] **Protected routing** - Secure authentication flow
- [x] **Responsive design** - Mobile-first with desktop optimization

### 🚀 Production Ready
- [x] **TypeScript compilation** - Strict mode with zero errors
- [x] **Build optimization** - Efficient bundling with code splitting
- [x] **Environment configuration** - Development and production configs
- [x] **Error handling** - Graceful fallbacks and user feedback
- [x] **Performance optimization** - Lazy loading and caching strategies

### 🔮 Future Enhancements
- [ ] **Recipe image generation** - DALL-E integration for meal photos
- [ ] **Voice commands** - AI-powered voice meal planning
- [ ] **Fitness integration** - Connect with health tracking APIs
- [ ] **Social features** - Share meal plans and recipes
- [ ] **Mobile app** - React Native version
- [ ] **Advanced analytics** - Nutrition trend analysis

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with modern React best practices
- Styled with Tailwind CSS
- Icons from Lucide React
- Inspired by the need for simple, effective nutrition tracking 