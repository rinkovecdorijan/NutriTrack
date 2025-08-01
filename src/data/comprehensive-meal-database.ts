export interface Ingredient {
  name: string;
  amount: number;
  unit: 'g' | 'ml' | 'cup' | 'tbsp' | 'tsp' | 'piece' | 'slice' | 'clove';
  category: 'protein' | 'vegetable' | 'grain' | 'dairy' | 'oil' | 'spice' | 'fruit' | 'nuts';
}

export interface MealRecipe {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  cuisine: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  ingredients: Ingredient[];
  instructions: string[];
  tags: string[];
  rating: number;
  image?: string;
}

export const COMPREHENSIVE_MEAL_DATABASE: MealRecipe[] = [
  // BREAKFAST MEALS
  {
    id: 'breakfast-001',
    name: 'Classic Scrambled Eggs',
    type: 'breakfast',
    cuisine: 'American',
    difficulty: 'easy',
    prepTime: 5,
    cookTime: 5,
    servings: 2,
    calories: 280,
    macros: { protein: 18, carbs: 2, fat: 22, fiber: 0 },
    ingredients: [
      { name: 'eggs', amount: 4, unit: 'piece', category: 'protein' },
      { name: 'butter', amount: 2, unit: 'tbsp', category: 'dairy' },
      { name: 'milk', amount: 2, unit: 'tbsp', category: 'dairy' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Crack eggs into a bowl and whisk with milk, salt, and pepper',
      'Heat butter in non-stick pan over medium-low heat',
      'Pour in eggs and stir gently as they cook',
      'Remove from heat when eggs are creamy and just set'
    ],
    tags: ['quick', 'protein-rich', 'vegetarian'],
    rating: 4.5
  },
  {
    id: 'breakfast-002',
    name: 'Chicken Breast & Avocado Toast',
    type: 'breakfast',
    cuisine: 'Modern',
    difficulty: 'easy',
    prepTime: 10,
    cookTime: 12,
    servings: 1,
    calories: 420,
    macros: { protein: 35, carbs: 25, fat: 18, fiber: 12 },
    ingredients: [
      { name: 'chicken breast', amount: 150, unit: 'g', category: 'protein' },
      { name: 'whole grain bread', amount: 2, unit: 'slice', category: 'grain' },
      { name: 'avocado', amount: 1, unit: 'piece', category: 'fruit' },
      { name: 'tomato', amount: 1, unit: 'piece', category: 'vegetable' },
      { name: 'olive oil', amount: 1, unit: 'tbsp', category: 'oil' },
      { name: 'lemon juice', amount: 1, unit: 'tbsp', category: 'fruit' },
      { name: 'salt', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.25, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Season chicken breast with salt and pepper',
      'Cook chicken in olive oil for 6 minutes each side',
      'Toast bread slices until golden',
      'Mash avocado with lemon juice and seasoning',
      'Slice chicken and tomato',
      'Assemble toast with avocado, chicken, and tomato'
    ],
    tags: ['high-protein', 'healthy', 'filling'],
    rating: 4.7
  },
  {
    id: 'breakfast-003',
    name: 'Greek Yogurt Power Bowl',
    type: 'breakfast',
    cuisine: 'Mediterranean',
    difficulty: 'easy',
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    calories: 320,
    macros: { protein: 20, carbs: 28, fat: 14, fiber: 6 },
    ingredients: [
      { name: 'greek yogurt', amount: 200, unit: 'g', category: 'dairy' },
      { name: 'honey', amount: 2, unit: 'tbsp', category: 'spice' },
      { name: 'almonds', amount: 30, unit: 'g', category: 'nuts' },
      { name: 'blueberries', amount: 50, unit: 'g', category: 'fruit' },
      { name: 'banana', amount: 0.5, unit: 'piece', category: 'fruit' },
      { name: 'chia seeds', amount: 1, unit: 'tbsp', category: 'grain' }
    ],
    instructions: [
      'Place Greek yogurt in a bowl',
      'Drizzle with honey',
      'Slice banana and add to bowl',
      'Top with blueberries, almonds, and chia seeds',
      'Mix gently and serve immediately'
    ],
    tags: ['healthy', 'quick', 'high-protein', 'no-cook'],
    rating: 4.8
  },
  {
    id: 'breakfast-004',
    name: 'Veggie Omelet',
    type: 'breakfast',
    cuisine: 'French',
    difficulty: 'medium',
    prepTime: 10,
    cookTime: 8,
    servings: 1,
    calories: 290,
    macros: { protein: 20, carbs: 8, fat: 20, fiber: 4 },
    ingredients: [
      { name: 'eggs', amount: 3, unit: 'piece', category: 'protein' },
      { name: 'bell pepper', amount: 50, unit: 'g', category: 'vegetable' },
      { name: 'onion', amount: 30, unit: 'g', category: 'vegetable' },
      { name: 'mushrooms', amount: 50, unit: 'g', category: 'vegetable' },
      { name: 'spinach', amount: 30, unit: 'g', category: 'vegetable' },
      { name: 'cheese', amount: 30, unit: 'g', category: 'dairy' },
      { name: 'olive oil', amount: 1, unit: 'tbsp', category: 'oil' },
      { name: 'salt', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.25, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Dice bell pepper, onion, and mushrooms',
      'Heat oil in pan and sauté vegetables for 3 minutes',
      'Add spinach and cook until wilted',
      'Beat eggs with salt and pepper',
      'Pour eggs over vegetables and add cheese',
      'Fold omelet in half when eggs are set'
    ],
    tags: ['vegetarian', 'nutritious', 'low-carb'],
    rating: 4.6
  },

  // LUNCH MEALS
  {
    id: 'lunch-001',
    name: 'Grilled Chicken Caesar Salad',
    type: 'lunch',
    cuisine: 'American',
    difficulty: 'easy',
    prepTime: 15,
    cookTime: 12,
    servings: 2,
    calories: 380,
    macros: { protein: 32, carbs: 12, fat: 24, fiber: 4 },
    ingredients: [
      { name: 'chicken breast', amount: 300, unit: 'g', category: 'protein' },
      { name: 'romaine lettuce', amount: 200, unit: 'g', category: 'vegetable' },
      { name: 'parmesan cheese', amount: 50, unit: 'g', category: 'dairy' },
      { name: 'croutons', amount: 30, unit: 'g', category: 'grain' },
      { name: 'caesar dressing', amount: 3, unit: 'tbsp', category: 'oil' },
      { name: 'olive oil', amount: 1, unit: 'tbsp', category: 'oil' },
      { name: 'lemon juice', amount: 1, unit: 'tbsp', category: 'fruit' },
      { name: 'salt', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.25, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Season chicken with salt, pepper, and lemon juice',
      'Grill chicken for 6 minutes each side',
      'Wash and chop romaine lettuce',
      'Toss lettuce with caesar dressing',
      'Slice grilled chicken',
      'Top salad with chicken, parmesan, and croutons'
    ],
    tags: ['high-protein', 'low-carb', 'classic'],
    rating: 4.5
  },
  {
    id: 'lunch-002',
    name: 'Quinoa Power Bowl',
    type: 'lunch',
    cuisine: 'Modern',
    difficulty: 'easy',
    prepTime: 10,
    cookTime: 15,
    servings: 2,
    calories: 450,
    macros: { protein: 18, carbs: 58, fat: 16, fiber: 8 },
    ingredients: [
      { name: 'quinoa', amount: 200, unit: 'g', category: 'grain' },
      { name: 'chicken breast', amount: 150, unit: 'g', category: 'protein' },
      { name: 'avocado', amount: 1, unit: 'piece', category: 'fruit' },
      { name: 'cucumber', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'cherry tomatoes', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'red onion', amount: 30, unit: 'g', category: 'vegetable' },
      { name: 'olive oil', amount: 2, unit: 'tbsp', category: 'oil' },
      { name: 'lemon juice', amount: 2, unit: 'tbsp', category: 'fruit' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Cook quinoa according to package directions',
      'Grill chicken breast and slice',
      'Dice avocado, cucumber, tomatoes, and onion',
      'Make dressing with olive oil, lemon juice, salt, and pepper',
      'Combine quinoa with vegetables',
      'Top with chicken and drizzle with dressing'
    ],
    tags: ['vegetarian-option', 'fiber-rich', 'complete-protein'],
    rating: 4.6
  },
  {
    id: 'lunch-003',
    name: 'Mediterranean Chicken Rice Bowl',
    type: 'lunch',
    cuisine: 'Mediterranean',
    difficulty: 'medium',
    prepTime: 15,
    cookTime: 25,
    servings: 3,
    calories: 420,
    macros: { protein: 28, carbs: 45, fat: 14, fiber: 5 },
    ingredients: [
      { name: 'chicken breast', amount: 400, unit: 'g', category: 'protein' },
      { name: 'brown rice', amount: 300, unit: 'g', category: 'grain' },
      { name: 'bell pepper', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'zucchini', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'red onion', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'garlic', amount: 3, unit: 'clove', category: 'vegetable' },
      { name: 'olive oil', amount: 3, unit: 'tbsp', category: 'oil' },
      { name: 'oregano', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Cook brown rice according to package directions',
      'Cut chicken, peppers, zucchini, and onion into chunks',
      'Marinate chicken with half the oil, oregano, salt, and pepper',
      'Sauté vegetables with garlic until tender',
      'Cook chicken until golden and cooked through',
      'Serve chicken and vegetables over rice'
    ],
    tags: ['healthy', 'balanced', 'meal-prep'],
    rating: 4.7
  },

  // DINNER MEALS
  {
    id: 'dinner-001',
    name: 'Grilled Salmon with Vegetables',
    type: 'dinner',
    cuisine: 'Modern',
    difficulty: 'medium',
    prepTime: 10,
    cookTime: 25,
    servings: 2,
    calories: 380,
    macros: { protein: 35, carbs: 15, fat: 22, fiber: 6 },
    ingredients: [
      { name: 'salmon fillet', amount: 300, unit: 'g', category: 'protein' },
      { name: 'broccoli', amount: 200, unit: 'g', category: 'vegetable' },
      { name: 'bell pepper', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'zucchini', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'olive oil', amount: 2, unit: 'tbsp', category: 'oil' },
      { name: 'lemon', amount: 1, unit: 'piece', category: 'fruit' },
      { name: 'garlic', amount: 2, unit: 'clove', category: 'vegetable' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'dill', amount: 1, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Preheat oven to 200°C',
      'Cut vegetables into uniform pieces',
      'Toss vegetables with olive oil, garlic, salt, and pepper',
      'Roast vegetables for 15 minutes',
      'Season salmon with salt, pepper, and dill',
      'Grill salmon for 4-5 minutes each side',
      'Serve salmon with roasted vegetables and lemon wedges'
    ],
    tags: ['omega-3', 'protein-rich', 'low-carb'],
    rating: 4.9
  },
  {
    id: 'dinner-002',
    name: 'Chicken Stir Fry',
    type: 'dinner',
    cuisine: 'Asian',
    difficulty: 'easy',
    prepTime: 15,
    cookTime: 10,
    servings: 3,
    calories: 320,
    macros: { protein: 26, carbs: 18, fat: 16, fiber: 4 },
    ingredients: [
      { name: 'chicken breast', amount: 400, unit: 'g', category: 'protein' },
      { name: 'bell pepper', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'broccoli', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'carrot', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'onion', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'garlic', amount: 3, unit: 'clove', category: 'vegetable' },
      { name: 'ginger', amount: 1, unit: 'tbsp', category: 'spice' },
      { name: 'soy sauce', amount: 3, unit: 'tbsp', category: 'spice' },
      { name: 'sesame oil', amount: 2, unit: 'tbsp', category: 'oil' },
      { name: 'cornstarch', amount: 1, unit: 'tbsp', category: 'grain' }
    ],
    instructions: [
      'Cut chicken into strips and toss with cornstarch',
      'Cut all vegetables into bite-sized pieces',
      'Heat sesame oil in wok or large pan',
      'Stir-fry chicken until golden, remove from pan',
      'Stir-fry vegetables with garlic and ginger',
      'Return chicken to pan, add soy sauce, toss everything together'
    ],
    tags: ['quick', 'high-protein', 'low-carb', 'asian'],
    rating: 4.6
  },
  {
    id: 'dinner-003',
    name: 'Turkey Meatballs with Rice',
    type: 'dinner',
    cuisine: 'Mediterranean',
    difficulty: 'medium',
    prepTime: 20,
    cookTime: 30,
    servings: 4,
    calories: 400,
    macros: { protein: 24, carbs: 42, fat: 14, fiber: 3 },
    ingredients: [
      { name: 'ground turkey', amount: 500, unit: 'g', category: 'protein' },
      { name: 'white rice', amount: 300, unit: 'g', category: 'grain' },
      { name: 'onion', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'garlic', amount: 3, unit: 'clove', category: 'vegetable' },
      { name: 'egg', amount: 1, unit: 'piece', category: 'protein' },
      { name: 'breadcrumbs', amount: 50, unit: 'g', category: 'grain' },
      { name: 'tomato sauce', amount: 400, unit: 'ml', category: 'vegetable' },
      { name: 'olive oil', amount: 2, unit: 'tbsp', category: 'oil' },
      { name: 'oregano', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Cook rice according to package directions',
      'Mix turkey, diced onion, garlic, egg, breadcrumbs, salt, and pepper',
      'Form mixture into meatballs',
      'Heat oil in pan and brown meatballs on all sides',
      'Add tomato sauce and oregano to pan',
      'Simmer for 15 minutes until meatballs are cooked through',
      'Serve meatballs over rice'
    ],
    tags: ['lean-protein', 'comfort-food', 'family-friendly'],
    rating: 4.4
  },

  // SNACK MEALS
  {
    id: 'snack-001',
    name: 'Apple with Almond Butter',
    type: 'snack',
    cuisine: 'American',
    difficulty: 'easy',
    prepTime: 2,
    cookTime: 0,
    servings: 1,
    calories: 190,
    macros: { protein: 4, carbs: 20, fat: 12, fiber: 6 },
    ingredients: [
      { name: 'apple', amount: 1, unit: 'piece', category: 'fruit' },
      { name: 'almond butter', amount: 2, unit: 'tbsp', category: 'nuts' }
    ],
    instructions: [
      'Wash and slice apple',
      'Serve with almond butter for dipping'
    ],
    tags: ['quick', 'healthy', 'portable', 'no-cook'],
    rating: 4.3
  },
  {
    id: 'snack-002',
    name: 'Greek Yogurt with Berries',
    type: 'snack',
    cuisine: 'Mediterranean',
    difficulty: 'easy',
    prepTime: 3,
    cookTime: 0,
    servings: 1,
    calories: 140,
    macros: { protein: 12, carbs: 18, fat: 2, fiber: 4 },
    ingredients: [
      { name: 'greek yogurt', amount: 150, unit: 'g', category: 'dairy' },
      { name: 'mixed berries', amount: 80, unit: 'g', category: 'fruit' },
      { name: 'honey', amount: 1, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Place Greek yogurt in bowl',
      'Top with mixed berries',
      'Drizzle with honey'
    ],
    tags: ['high-protein', 'antioxidants', 'quick'],
    rating: 4.5
  },
  {
    id: 'snack-003',
    name: 'Hummus with Vegetables',
    type: 'snack',
    cuisine: 'Mediterranean',
    difficulty: 'easy',
    prepTime: 5,
    cookTime: 0,
    servings: 2,
    calories: 120,
    macros: { protein: 5, carbs: 12, fat: 6, fiber: 4 },
    ingredients: [
      { name: 'hummus', amount: 100, unit: 'g', category: 'protein' },
      { name: 'carrot', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'cucumber', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'bell pepper', amount: 50, unit: 'g', category: 'vegetable' }
    ],
    instructions: [
      'Cut vegetables into sticks',
      'Serve with hummus for dipping'
    ],
    tags: ['healthy', 'vegan', 'fiber-rich', 'no-cook'],
    rating: 4.2
  },

  // MORE COMPLEX MEALS WITH COMMON INGREDIENTS
  {
    id: 'dinner-004',
    name: 'Chicken Fried Rice',
    type: 'dinner',
    cuisine: 'Asian',
    difficulty: 'easy',
    prepTime: 15,
    cookTime: 12,
    servings: 3,
    calories: 380,
    macros: { protein: 22, carbs: 48, fat: 12, fiber: 2 },
    ingredients: [
      { name: 'chicken breast', amount: 300, unit: 'g', category: 'protein' },
      { name: 'white rice', amount: 300, unit: 'g', category: 'grain' },
      { name: 'eggs', amount: 2, unit: 'piece', category: 'protein' },
      { name: 'carrot', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'onion', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'garlic', amount: 2, unit: 'clove', category: 'vegetable' },
      { name: 'soy sauce', amount: 3, unit: 'tbsp', category: 'spice' },
      { name: 'sesame oil', amount: 2, unit: 'tbsp', category: 'oil' },
      { name: 'salt', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.25, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Cook rice and let cool (preferably day-old rice)',
      'Dice chicken, carrot, and onion',
      'Scramble eggs and set aside',
      'Cook chicken until golden, remove from pan',
      'Stir-fry vegetables with garlic',
      'Add rice, chicken, eggs, and soy sauce, toss everything together'
    ],
    tags: ['one-pan', 'leftover-rice', 'family-friendly'],
    rating: 4.5
  },
  {
    id: 'lunch-004',
    name: 'Chicken and Rice Bowl',
    type: 'lunch',
    cuisine: 'Modern',
    difficulty: 'easy',
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    calories: 400,
    macros: { protein: 30, carbs: 45, fat: 10, fiber: 3 },
    ingredients: [
      { name: 'chicken breast', amount: 250, unit: 'g', category: 'protein' },
      { name: 'brown rice', amount: 200, unit: 'g', category: 'grain' },
      { name: 'broccoli', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'bell pepper', amount: 100, unit: 'g', category: 'vegetable' },
      { name: 'onion', amount: 50, unit: 'g', category: 'vegetable' },
      { name: 'olive oil', amount: 1, unit: 'tbsp', category: 'oil' },
      { name: 'garlic', amount: 2, unit: 'clove', category: 'vegetable' },
      { name: 'salt', amount: 1, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.5, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Cook brown rice according to package directions',
      'Season and cook chicken breast, then slice',
      'Steam broccoli until tender',
      'Sauté bell pepper and onion with garlic',
      'Serve chicken and vegetables over rice'
    ],
    tags: ['balanced', 'meal-prep', 'healthy'],
    rating: 4.4
  },
  {
    id: 'breakfast-005',
    name: 'Tomato and Egg Scramble',
    type: 'breakfast',
    cuisine: 'Mediterranean',
    difficulty: 'easy',
    prepTime: 5,
    cookTime: 8,
    servings: 1,
    calories: 220,
    macros: { protein: 14, carbs: 8, fat: 16, fiber: 2 },
    ingredients: [
      { name: 'eggs', amount: 3, unit: 'piece', category: 'protein' },
      { name: 'tomato', amount: 150, unit: 'g', category: 'vegetable' },
      { name: 'onion', amount: 30, unit: 'g', category: 'vegetable' },
      { name: 'olive oil', amount: 1, unit: 'tbsp', category: 'oil' },
      { name: 'salt', amount: 0.5, unit: 'tsp', category: 'spice' },
      { name: 'black pepper', amount: 0.25, unit: 'tsp', category: 'spice' }
    ],
    instructions: [
      'Dice tomato and onion',
      'Heat olive oil in pan',
      'Sauté onion until soft',
      'Add tomato and cook until juicy',
      'Beat eggs and pour into pan',
      'Scramble everything together until eggs are set'
    ],
    tags: ['quick', 'nutritious', 'vegetarian'],
    rating: 4.3
  }
];

// Helper function to find meals by available ingredients
export const findMealsByIngredients = (availableIngredients: string[]): MealRecipe[] => {
  const availableSet = new Set(availableIngredients.map(ing => ing.toLowerCase()));
  
  return COMPREHENSIVE_MEAL_DATABASE
    .map(meal => {
      const mealIngredients = meal.ingredients.map(ing => ing.name.toLowerCase());
      const matchingIngredients = mealIngredients.filter(ing => availableSet.has(ing));
      const matchPercentage = (matchingIngredients.length / mealIngredients.length) * 100;
      
      return {
        ...meal,
        matchPercentage,
        missingIngredients: mealIngredients.filter(ing => !availableSet.has(ing))
      };
    })
    .filter(meal => meal.matchPercentage >= 60) // At least 60% ingredient match
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 10); // Return top 10 matches
};

// Helper function to get meals by type
export const getMealsByType = (type: 'breakfast' | 'lunch' | 'dinner' | 'snack'): MealRecipe[] => {
  return COMPREHENSIVE_MEAL_DATABASE.filter(meal => meal.type === type);
};

// Helper function to get meals by cuisine
export const getMealsByCuisine = (cuisine: string): MealRecipe[] => {
  return COMPREHENSIVE_MEAL_DATABASE.filter(meal => 
    meal.cuisine.toLowerCase() === cuisine.toLowerCase()
  );
};

// Helper function to get quick meals (under 30 minutes total time)
export const getQuickMeals = (): MealRecipe[] => {
  return COMPREHENSIVE_MEAL_DATABASE.filter(meal => 
    (meal.prepTime + meal.cookTime) <= 30
  );
};

// Helper function to get high-protein meals (over 20g protein)
export const getHighProteinMeals = (): MealRecipe[] => {
  return COMPREHENSIVE_MEAL_DATABASE.filter(meal => meal.macros.protein >= 20);
};