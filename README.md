# 🍽️ NutriTrack - Smart Nutrition Tracking

A modern React-based nutrition tracking application that helps users monitor their daily calorie intake and build healthy meals.

## ✨ Features

### 🎯 Core Features
- **User Authentication** - Secure login and registration system
- **Dashboard Overview** - Daily calorie tracking and progress visualization
- **Meal Builder** - Interactive ingredient selection with real-time calorie calculation
- **Profile Management** - User settings and nutrition goals
- **Responsive Design** - Works seamlessly on desktop and mobile devices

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

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **State Management**: Zustand (planned)
- **Data Fetching**: React Query (planned)
- **Backend**: Supabase (planned)
- **Forms**: React Hook Form + Zod (planned)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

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

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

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
- [x] Project setup with Vite + React + TypeScript
- [x] Tailwind CSS configuration and design system
- [x] Basic routing structure
- [x] All page components (Landing, Login, Register, Dashboard, Meal Builder, Profile)
- [x] Protected route component
- [x] Responsive design implementation
- [x] Meal builder with ingredient selection and calorie calculation
- [x] Profile management interface

### 🔄 In Progress
- [ ] Supabase integration
- [ ] User authentication
- [ ] Database setup
- [ ] State management with Zustand
- [ ] API services

### 📋 Planned
- [ ] Real-time data synchronization
- [ ] Advanced analytics and charts
- [ ] Meal planning features
- [ ] Social features (sharing meals)
- [ ] Mobile app (React Native)
- [ ] PWA capabilities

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