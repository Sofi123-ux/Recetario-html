// =========================================================
// RECETAS DE SOFI — storage.js
// Guardado permanente de recetas en LocalStorage
// =========================================================

"use strict";

// Nombre con el que se guardarán los datos en el navegador.
const STORAGE_KEY = "recetasDeSofi";

// ---------------------------------------------------------
// CREAR UN IDENTIFICADOR ÚNICO
// ---------------------------------------------------------

function createRecipeId() {
  if (
    window.crypto &&
    typeof window.crypto.randomUUID === "function"
  ) {
    return window.crypto.randomUUID();
  }

  return `receta-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

// ---------------------------------------------------------
// NORMALIZAR UNA RECETA
// Evita errores si algún dato está vacío.
// ---------------------------------------------------------

function normalizeRecipe(recipe = {}) {
  return {
    id: recipe.id || createRecipeId(),

    name: String(recipe.name || "").trim(),

    category:
      String(recipe.category || "🍰 Postres").trim(),

    difficulty:
      String(recipe.difficulty || "⭐ Fácil").trim(),

    time: Number(recipe.time) || 0,

    portions: Number(recipe.portions) || 0,

    ingredients: Array.isArray(recipe.ingredients)
      ? recipe.ingredients.map((ingredient) => ({
          name: String(
            ingredient.name || ""
          ).trim(),

          quantity: String(
            ingredient.quantity || ""
          ).trim(),

          unit: String(
            ingredient.unit || ""
          ).trim(),

          price:
            Number.parseFloat(ingredient.price) || 0
        }))
      : [],

    preparation:
      String(recipe.preparation || "").trim(),

    notes:
      String(recipe.notes || "").trim(),

    favorite: Boolean(recipe.favorite),

    createdAt:
      recipe.createdAt || new Date().toISOString(),

    updatedAt:
      recipe.updatedAt || new Date().toISOString()
  };
}

// ---------------------------------------------------------
// OBTENER TODAS LAS RECETAS
// ---------------------------------------------------------

function getRecipes() {
  try {
    const savedData =
      localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData.map(normalizeRecipe);
  } catch (error) {
    console.error(
      "No fue posible leer las recetas:",
      error
    );

    return [];
  }
}

// ---------------------------------------------------------
// GUARDAR TODAS LAS RECETAS
// ---------------------------------------------------------

function saveRecipes(recipes) {
  try {
    const normalizedRecipes =
      recipes.map(normalizeRecipe);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(normalizedRecipes)
    );

    return true;
  } catch (error) {
    console.error(
      "No fue posible guardar las recetas:",
      error
    );

    return false;
  }
}

// ---------------------------------------------------------
// CREAR UNA RECETA
// ---------------------------------------------------------

function addRecipe(recipeData) {
  const recipes = getRecipes();

  const now = new Date().toISOString();

  const newRecipe = normalizeRecipe({
    ...recipeData,

    id: createRecipeId(),

    createdAt: now,

    updatedAt: now
  });

  // La receta más reciente aparece primero.
  recipes.unshift(newRecipe);

  const saved = saveRecipes(recipes);

  if (!saved) {
    return null;
  }

  return newRecipe;
}

// ---------------------------------------------------------
// BUSCAR UNA RECETA POR ID
// ---------------------------------------------------------

function getRecipeById(recipeId) {
  const recipes = getRecipes();

  return (
    recipes.find(
      (recipe) => recipe.id === recipeId
    ) || null
  );
}

// ---------------------------------------------------------
// ACTUALIZAR UNA RECETA
// ---------------------------------------------------------

function updateRecipe(recipeId, changes) {
  const recipes = getRecipes();

  const recipeIndex = recipes.findIndex(
    (recipe) => recipe.id === recipeId
  );

  if (recipeIndex === -1) {
    return null;
  }

  const updatedRecipe = normalizeRecipe({
    ...recipes[recipeIndex],

    ...changes,

    id: recipes[recipeIndex].id,

    createdAt: recipes[recipeIndex].createdAt,

    updatedAt: new Date().toISOString()
  });

  recipes[recipeIndex] = updatedRecipe;

  const saved = saveRecipes(recipes);

  if (!saved) {
    return null;
  }

  return updatedRecipe;
}

// ---------------------------------------------------------
// ELIMINAR UNA RECETA
// ---------------------------------------------------------

function deleteRecipe(recipeId) {
  const recipes = getRecipes();

  const filteredRecipes = recipes.filter(
    (recipe) => recipe.id !== recipeId
  );

  if (
    filteredRecipes.length === recipes.length
  ) {
    return false;
  }

  return saveRecipes(filteredRecipes);
}

// ---------------------------------------------------------
// CAMBIAR ESTADO DE FAVORITA
// ---------------------------------------------------------

function toggleRecipeFavorite(recipeId) {
  const recipe = getRecipeById(recipeId);

  if (!recipe) {
    return null;
  }

  return updateRecipe(recipeId, {
    favorite: !recipe.favorite
  });
}

// ---------------------------------------------------------
// CONTAR TODOS LOS INGREDIENTES
// ---------------------------------------------------------

function countIngredients() {
  const recipes = getRecipes();

  return recipes.reduce(
    (total, recipe) =>
      total + recipe.ingredients.length,
    0
  );
}

// ---------------------------------------------------------
// ELIMINAR TODAS LAS RECETAS
// Se usará posteriormente en Ajustes.
// ---------------------------------------------------------

function clearAllRecipes() {
  try {
    localStorage.removeItem(STORAGE_KEY);

    return true;
  } catch (error) {
    console.error(
      "No fue posible eliminar las recetas:",
      error
    );

    return false;
  }
}

// ---------------------------------------------------------
// FUNCIONES DISPONIBLES PARA app.js
// ---------------------------------------------------------

window.RecipeStorage = {
  getRecipes,
  saveRecipes,

  addRecipe,
  getRecipeById,
  updateRecipe,
  deleteRecipe,

  toggleRecipeFavorite,
  countIngredients,
  clearAllRecipes
};

// =========================================================
// ALMACENAMIENTO DE LA LISTA DE COMPRAS
// =========================================================

const SHOPPING_STORAGE_KEY =
  "recetasDeSofiListaCompras";

function createShoppingItemId() {
  if (
    window.crypto &&
    typeof window.crypto.randomUUID === "function"
  ) {
    return window.crypto.randomUUID();
  }

  return `compra-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function normalizeShoppingItem(item = {}) {
  return {
    id: item.id || createShoppingItemId(),

    name: String(item.name || "").trim(),

    quantity: String(
      item.quantity || ""
    ).trim(),

    purchased: Boolean(item.purchased),

    createdAt:
      item.createdAt ||
      new Date().toISOString()
  };
}

function getShoppingItems() {
  try {
    const savedItems =
      localStorage.getItem(
        SHOPPING_STORAGE_KEY
      );

    if (!savedItems) {
      return [];
    }

    const parsedItems =
      JSON.parse(savedItems);

    if (!Array.isArray(parsedItems)) {
      return [];
    }

    return parsedItems.map(
      normalizeShoppingItem
    );
  } catch (error) {
    console.error(
      "No fue posible leer la lista de compras:",
      error
    );

    return [];
  }
}

function saveShoppingItems(items) {
  try {
    localStorage.setItem(
      SHOPPING_STORAGE_KEY,
      JSON.stringify(
        items.map(normalizeShoppingItem)
      )
    );

    return true;
  } catch (error) {
    console.error(
      "No fue posible guardar la lista de compras:",
      error
    );

    return false;
  }
}

function addShoppingItem(itemData) {
  const items = getShoppingItems();

  const newItem = normalizeShoppingItem({
    ...itemData,
    id: createShoppingItemId(),
    purchased: false
  });

  items.push(newItem);
  saveShoppingItems(items);

  return newItem;
}

function toggleShoppingItemPurchased(itemId) {
  const items = getShoppingItems();

  const itemIndex = items.findIndex(
    (item) => item.id === itemId
  );

  if (itemIndex === -1) {
    return false;
  }

  items[itemIndex].purchased =
    !items[itemIndex].purchased;

  return saveShoppingItems(items);
}

function deleteShoppingItem(itemId) {
  const items = getShoppingItems();

  const filteredItems = items.filter(
    (item) => item.id !== itemId
  );

  return saveShoppingItems(filteredItems);
}

function removePurchasedShoppingItems() {
  const pendingItems =
    getShoppingItems().filter(
      (item) => !item.purchased
    );

  return saveShoppingItems(pendingItems);
}

function clearShoppingItems() {
  try {
    localStorage.removeItem(
      SHOPPING_STORAGE_KEY
    );

    return true;
  } catch (error) {
    console.error(
      "No fue posible vaciar la lista:",
      error
    );

    return false;
  }
}

window.ShoppingStorage = {
  getShoppingItems,
  saveShoppingItems,
  addShoppingItem,
  toggleShoppingItemPurchased,
  deleteShoppingItem,
  removePurchasedShoppingItems,
  clearShoppingItems
};