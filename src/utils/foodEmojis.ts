// Utility to get appropriate food emoji based on meal name and ingredients
export const getFoodEmoji = (mealName: string, ingredients?: string[]): string => {
  const name = mealName.toLowerCase();
  const ingredientStr = ingredients?.join(' ').toLowerCase() || '';
  
  // Specific meal mappings - more accurate and comprehensive
  if (name.includes('pizza')) {
    // Create healthy pizza alternative
    if (name.includes('healthy') || name.includes('cauliflower') || name.includes('veggie')) return '🥒🍕';
    return '🍕';
  }
  if (name.includes('burger') || name.includes('cheeseburger')) {
    if (name.includes('turkey') || name.includes('veggie') || name.includes('plant')) return '🥬🍔';
    return '🍔';
  }
  if (name.includes('taco')) return '🌮';
  if (name.includes('nachos')) {
    if (name.includes('loaded')) return '🌮🧀'; // Better representation for loaded nachos
    return '🌮'; // Regular nachos similar to tacos
  }
  if (name.includes('pancake')) {
    if (name.includes('protein') || name.includes('healthy')) return '💪🥞';
    return '🥞';
  }
  if (name.includes('donut')) return '🍩';
  if (name.includes('cereal') || name.includes('flakes')) return '🥣';
  if (name.includes('bagel')) return '🥯';
  if (name.includes('avocado toast')) return '🥑';
  if (name.includes('toast') && !name.includes('avocado')) return '🍞';
  if (name.includes('smoothie')) {
    if (name.includes('green') || name.includes('spinach')) return '🥬🥤';
    if (name.includes('berry') || name.includes('fruit')) return '🍓🥤';
    return '🥤';
  }
  if (name.includes('parfait') || (name.includes('yogurt') && name.includes('greek'))) return '🍨';
  if (name.includes('oats') || name.includes('overnight')) return '🥣';
  if (name.includes('wings')) return '🍗';
  if (name.includes('ice cream') || name.includes('sundae')) return '🍦';
  if (name.includes('ramen') || name.includes('noodles')) {
    if (name.includes('zucchini') || name.includes('shirataki')) return '🥒🍜';
    return '🍜';
  }
  if (name.includes('mac and cheese') || (name.includes('mac') && name.includes('cheese'))) return '🧀🍝';
  if (name.includes('burrito')) return '🌯';
  if (name.includes('quesadilla')) return '🫓🧀'; // Better quesadilla representation
  if (name.includes('sushi')) return '🍣';
  if (name.includes('poke')) return '🐟🍚';
  if (name.includes('fries') && name.includes('chicken')) return '🍗🍟';
  if (name.includes('fish') && name.includes('chips')) return '🐟🍟';
  if (name.includes('hot dog')) return '🌭';
  if (name.includes('muffin')) return '🧁';
  if (name.includes('yogurt') && name.includes('parfait')) return '🍨🫐';
  
  // Protein-based meals
  if (name.includes('chicken') || ingredientStr.includes('chicken')) {
    if (name.includes('wing')) return '🍗';
    if (name.includes('fried')) return '🍗';
    return '🐔';
  }
  if (name.includes('beef') || ingredientStr.includes('beef')) return '🥩';
  if (name.includes('pork') || ingredientStr.includes('pork')) return '🥓';
  if (name.includes('salmon') || name.includes('fish') || ingredientStr.includes('salmon') || ingredientStr.includes('fish')) return '🐟';
  if (name.includes('shrimp') || ingredientStr.includes('shrimp')) return '🦐';
  if (name.includes('turkey') || ingredientStr.includes('turkey')) return '🦃';
  if (name.includes('egg') || ingredientStr.includes('egg')) return '🥚';
  if (name.includes('tuna') || ingredientStr.includes('tuna')) return '🐟';
  
  // Dish types
  if (name.includes('salad')) return '🥗';
  if (name.includes('soup')) return '🍲';
  if (name.includes('stir fry') || name.includes('stir-fry')) return '🥘';
  if (name.includes('curry')) return '🍛';
  if (name.includes('pasta') || ingredientStr.includes('pasta')) return '🍝';
  if (name.includes('rice') || ingredientStr.includes('rice')) return '🍚';
  if (name.includes('quinoa') || ingredientStr.includes('quinoa')) return '🌾';
  if (name.includes('wrap') || name.includes('burrito')) return '🌯';
  if (name.includes('sandwich') || name.includes('pb') || name.includes('peanut butter')) return '🥪';
  if (name.includes('bowl') && name.includes('buddha')) return '🥗';
  if (name.includes('bowl')) return '🍜';
  if (name.includes('stuffed pepper')) return '🫑';
  
  // Specific ingredients
  if (name.includes('hummus') || ingredientStr.includes('hummus')) return '🫒';
  if (name.includes('nuts') || ingredientStr.includes('nuts')) return '🥜';
  if (name.includes('cheese') || ingredientStr.includes('cheese')) return '🧀';
  if (name.includes('fruit') || ingredientStr.includes('fruit')) return '🍓';
  if (name.includes('berry') || ingredientStr.includes('berry')) return '🫐';
  if (name.includes('mango') || ingredientStr.includes('mango')) return '🥭';
  if (name.includes('banana') || ingredientStr.includes('banana')) return '🍌';
  if (name.includes('apple') || ingredientStr.includes('apple')) return '🍎';
  
  // Vegetables
  if (name.includes('vegetables') || name.includes('veggie')) return '🥬';
  if (name.includes('caprese') || (ingredientStr.includes('mozzarella') && ingredientStr.includes('tomato'))) return '🍅';
  
  // Cooking methods
  if (name.includes('grilled')) return '🔥';
  if (name.includes('baked')) return '🔥';
  if (name.includes('fried')) return '🍳';
  
  // Snacks
  if (name.includes('chips') || ingredientStr.includes('chips')) return '🍟';
  if (name.includes('fries') || ingredientStr.includes('fries')) return '🍟';
  
  // Default fallbacks by meal category
  if (name.includes('breakfast') || name.includes('morning')) return '🍳';
  if (name.includes('lunch')) return '🥪';
  if (name.includes('dinner')) return '🍽️';
  if (name.includes('snack')) return '🍎';
  
  // Final fallback - generic meal
  return '🍽️';
};

// Alternative: Get emoji by primary ingredient
export const getEmojiByIngredient = (ingredients: string[]): string => {
  if (!ingredients.length) return '🍽️';
  
  const primary = ingredients[0].toLowerCase();
  
  if (primary.includes('chicken')) return '🐔';
  if (primary.includes('beef')) return '🥩';
  if (primary.includes('fish') || primary.includes('salmon') || primary.includes('tuna')) return '🐟';
  if (primary.includes('egg')) return '🥚';
  if (primary.includes('pasta')) return '🍝';
  if (primary.includes('rice')) return '🍚';
  if (primary.includes('bread')) return '🍞';
  if (primary.includes('oats')) return '🥣';
  if (primary.includes('yogurt')) return '🍨';
  if (primary.includes('fruit')) return '🍓';
  
  return '🍽️';
};