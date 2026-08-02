// =========================================================
// RECETAS DE SOFI — ui.js
// PARTE 1 DE 2
// Interacciones del formulario
// =========================================================

"use strict";

// ---------------------------------------------------------
// ELEMENTOS PRINCIPALES
// ---------------------------------------------------------

const recipeModal = document.getElementById("recipeModal");

const closeModalButton = document.getElementById("closeModal");
const cancelModalButton = document.querySelector(".cancel");

const openModalButtons = [
  document.getElementById("newRecipeButton"),
  document.getElementById("addRecipe"),
  document.getElementById("emptyButton")
].filter(Boolean);

const categoryButtons = document.querySelectorAll(".category-btn");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");

const favoriteBox = document.querySelector(".favorite-box");

const addIngredientButton = document.querySelector(".add-ingredient");
const ingredientsList = document.getElementById("ingredientsList");

// ---------------------------------------------------------
// ESTADO DEL FORMULARIO
// ---------------------------------------------------------

let selectedCategory = "🍰 Postres";
let selectedDifficulty = "⭐ Fácil";
let isFavorite = false;

// ---------------------------------------------------------
// ABRIR Y CERRAR EL MODAL
// ---------------------------------------------------------

function openRecipeModal() {
  if (!recipeModal) {
    return;
  }

  recipeModal.classList.add("active");
  document.body.style.overflow = "hidden";

  // Agrega automáticamente una fila de ingrediente
  // cuando el formulario todavía está vacío.
  if (
    ingredientsList &&
    !ingredientsList.querySelector(".ingredient-row")
  ) {
    addIngredientRow();
  }

  // Coloca el cursor en el nombre de la receta.
  window.setTimeout(() => {
    document.getElementById("recipeName")?.focus();
  }, 180);
}

function closeRecipeModal() {
  if (!recipeModal) {
    return;
  }

  recipeModal.classList.remove("active");
  document.body.style.overflow = "";
}

// Botones que abren el formulario.
openModalButtons.forEach((button) => {
  button.addEventListener("click", openRecipeModal);
});

// Botón X.
closeModalButton?.addEventListener("click", closeRecipeModal);

// Botón Cancelar.
cancelModalButton?.addEventListener("click", closeRecipeModal);

// Cerrar tocando el fondo oscuro.
recipeModal?.addEventListener("click", (event) => {
  if (event.target === recipeModal) {
    closeRecipeModal();
  }
});

// Cerrar con la tecla Escape.
document.addEventListener("keydown", (event) => {
  const modalIsOpen =
    recipeModal?.classList.contains("active");

  if (event.key === "Escape" && modalIsOpen) {
    closeRecipeModal();
  }
});

// ---------------------------------------------------------
// SELECCIONAR CATEGORÍA
// ---------------------------------------------------------

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((categoryButton) => {
      categoryButton.classList.remove("active");
    });

    button.classList.add("active");

    selectedCategory = button.textContent.trim();
  });
});

// ---------------------------------------------------------
// SELECCIONAR DIFICULTAD
// ---------------------------------------------------------

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    difficultyButtons.forEach((difficultyButton) => {
      difficultyButton.classList.remove("active");
    });

    button.classList.add("active");

    selectedDifficulty = button.textContent.trim();
  });
});

// ---------------------------------------------------------
// MARCAR COMO FAVORITA
// ---------------------------------------------------------

favoriteBox?.setAttribute("role", "button");
favoriteBox?.setAttribute("tabindex", "0");

function toggleFavorite() {
  if (!favoriteBox) {
    return;
  }

  isFavorite = !isFavorite;

  favoriteBox.classList.toggle("active", isFavorite);

  favoriteBox.textContent = isFavorite
    ? "❤️ Marcada como favorita"
    : "🤍 Marcar como favorita";
}

favoriteBox?.addEventListener("click", toggleFavorite);

// También permite activarlo con Enter o espacio.
favoriteBox?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleFavorite();
  }
});

// ---------------------------------------------------------
// UNIDADES PARA LOS INGREDIENTES
// ---------------------------------------------------------

const unitOptions = [
  "g",
  "kg",
  "ml",
  "L",
  "taza",
  "cucharada",
  "cucharadita",
  "pieza",
  "paquete",
  "lata",
  "al gusto"
];

function createUnitOptions() {
  return unitOptions
    .map((unit) => {
      return `<option value="${unit}">${unit}</option>`;
    })
    .join("");
}

// ---------------------------------------------------------
// CREAR FILA DE INGREDIENTE
// ---------------------------------------------------------

function addIngredientRow(ingredient = {}) {
  if (!ingredientsList) {
    return;
  }

  const row = document.createElement("div");

  row.className = "ingredient-row";

  row.innerHTML = `
    <input
      class="ingredient-name"
      type="text"
      placeholder="Ingrediente"
      aria-label="Nombre del ingrediente"
      value="${escapeHtml(ingredient.name ?? "")}"
    >

    <input
      class="ingredient-quantity"
      type="number"
      min="0"
      step="any"
      placeholder="Cantidad"
      aria-label="Cantidad del ingrediente"
      value="${escapeHtml(ingredient.quantity ?? "")}"
    >

    <select
      class="ingredient-unit"
      aria-label="Unidad del ingrediente"
    >
      ${createUnitOptions()}
    </select>

    <input
      class="ingredient-price"
      type="number"
      min="0"
      step="0.01"
      placeholder="$ Precio"
      aria-label="Precio del ingrediente"
      value="${escapeHtml(ingredient.price ?? "")}"
    >

    <button
      class="remove-ingredient"
      type="button"
      aria-label="Eliminar ingrediente"
      title="Eliminar ingrediente"
    >
      <i class="fa-solid fa-trash"></i>
    </button>
  `;

  const unitSelect = row.querySelector(".ingredient-unit");

  if (unitSelect && ingredient.unit) {
    unitSelect.value = ingredient.unit;
  }

  const removeButton = row.querySelector(".remove-ingredient");

  removeButton?.addEventListener("click", () => {
    row.remove();

    // Siempre deja al menos una fila disponible.
    if (!ingredientsList.querySelector(".ingredient-row")) {
      addIngredientRow();
    }

    updateIngredientTotal();
  });

  const priceInput = row.querySelector(".ingredient-price");

  priceInput?.addEventListener(
    "input",
    updateIngredientTotal
  );

  ingredientsList.appendChild(row);

  ensureTotalCard();
  updateIngredientTotal();

  row.querySelector(".ingredient-name")?.focus();
}

// Botón Agregar ingrediente.
addIngredientButton?.addEventListener("click", () => {
  addIngredientRow();
});

// ---------------------------------------------------------
// TARJETA DEL COSTO TOTAL
// ---------------------------------------------------------

function ensureTotalCard() {
  if (
    !ingredientsList ||
    document.getElementById("ingredientTotalCard")
  ) {
    return;
  }

  const totalCard = document.createElement("div");

  totalCard.id = "ingredientTotalCard";
  totalCard.className = "ingredient-total";

  totalCard.innerHTML = `
    <span>💰 Costo total estimado</span>
    <strong id="ingredientTotal">$0.00</strong>
  `;

  ingredientsList.insertAdjacentElement(
    "afterend",
    totalCard
  );
}

// ---------------------------------------------------------
// CALCULAR COSTO TOTAL
// ---------------------------------------------------------

function updateIngredientTotal() {
  const priceInputs =
    document.querySelectorAll(".ingredient-price");

  const total = Array.from(priceInputs).reduce(
    (sum, input) => {
      const price = Number.parseFloat(input.value);

      return sum + (
        Number.isFinite(price)
          ? price
          : 0
      );
    },
    0
  );

  const totalElement =
    document.getElementById("ingredientTotal");

  if (totalElement) {
    totalElement.textContent = total.toLocaleString(
      "es-MX",
      {
        style: "currency",
        currency: "MXN"
      }
    );
  }

  return total;
}

// ---------------------------------------------------------
// OBTENER INGREDIENTES DEL FORMULARIO
// ---------------------------------------------------------

function getIngredientsFromUI() {
  const rows =
    document.querySelectorAll(".ingredient-row");

  return Array.from(rows)
    .map((row) => {
      const nameInput =
        row.querySelector(".ingredient-name");

      const quantityInput =
        row.querySelector(".ingredient-quantity");

      const unitSelect =
        row.querySelector(".ingredient-unit");

      const priceInput =
        row.querySelector(".ingredient-price");

      return {
        name: nameInput?.value.trim() ?? "",
        quantity: quantityInput?.value.trim() ?? "",
        unit: unitSelect?.value ?? "",
        price:
          Number.parseFloat(priceInput?.value) || 0
      };
    })
    .filter((ingredient) => ingredient.name);
}

// ---------------------------------------------------------
// CAMBIAR CATEGORÍA DESDE JAVASCRIPT
// Será útil cuando editemos una receta.
// ---------------------------------------------------------

function setSelectedCategory(category) {
  categoryButtons.forEach((button) => {
    const isSelected =
      button.textContent.trim() === category;

    button.classList.toggle("active", isSelected);
  });

  selectedCategory = category;
}

// ---------------------------------------------------------
// CAMBIAR DIFICULTAD DESDE JAVASCRIPT
// ---------------------------------------------------------

function setSelectedDifficulty(difficulty) {
  difficultyButtons.forEach((button) => {
    const isSelected =
      button.textContent.trim() === difficulty;

    button.classList.toggle("active", isSelected);
  });

  selectedDifficulty = difficulty;
}

// ---------------------------------------------------------
// CAMBIAR FAVORITA DESDE JAVASCRIPT
// ---------------------------------------------------------

function setFavorite(value) {
  isFavorite = Boolean(value);

  if (!favoriteBox) {
    return;
  }

  favoriteBox.classList.toggle(
    "active",
    isFavorite
  );

  favoriteBox.textContent = isFavorite
    ? "❤️ Marcada como favorita"
    : "🤍 Marcar como favorita";
}

// ---------------------------------------------------------
// CARGAR INGREDIENTES EN EL FORMULARIO
// Será útil al editar recetas.
// ---------------------------------------------------------

function setIngredients(ingredients = []) {
  if (!ingredientsList) {
    return;
  }

  ingredientsList.innerHTML = "";

  if (!ingredients.length) {
    addIngredientRow();
    return;
  }

  ingredients.forEach((ingredient) => {
    addIngredientRow(ingredient);
  });

  updateIngredientTotal();
}

// ---------------------------------------------------------
// REINICIAR EL FORMULARIO
// ---------------------------------------------------------

function resetRecipeForm() {
  const recipeName =
    document.getElementById("recipeName");

  if (recipeName) {
    recipeName.value = "";
  }

  const numberInputs =
    recipeModal?.querySelectorAll(
      'input[type="number"]:not(.ingredient-quantity):not(.ingredient-price)'
    );

  numberInputs?.forEach((input) => {
    input.value = "";
  });

  const textareas =
    recipeModal?.querySelectorAll("textarea");

  textareas?.forEach((textarea) => {
    textarea.value = "";
  });

  if (categoryButtons.length > 0) {
    setSelectedCategory(
      categoryButtons[0].textContent.trim()
    );
  }

  if (difficultyButtons.length > 0) {
    setSelectedDifficulty(
      difficultyButtons[0].textContent.trim()
    );
  }

  setFavorite(false);

  if (ingredientsList) {
    ingredientsList.innerHTML = "";
    addIngredientRow();
  }

  updateIngredientTotal();
}

// ---------------------------------------------------------
// PROTECCIÓN BÁSICA PARA TEXTO INSERTADO EN HTML
// ---------------------------------------------------------

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------------------------------------------------------
// FUNCIONES DISPONIBLES PARA app.js
// ---------------------------------------------------------

window.RecipeUI = {
  openRecipeModal,
  closeRecipeModal,
  resetRecipeForm,

  addIngredientRow,
  setIngredients,
  getIngredientsFromUI,
  updateIngredientTotal,

  setSelectedCategory,
  setSelectedDifficulty,
  setFavorite,

  getSelectedCategory: () => {
    return selectedCategory;
  },

  getSelectedDifficulty: () => {
    return selectedDifficulty;
  },

  getIsFavorite: () => {
    return isFavorite;
  }
};

// =========================================================
// MODAL DE LISTA DE COMPRAS
// =========================================================

const shoppingModal =
  document.getElementById("shoppingModal");

const shoppingButton =
  document.getElementById("shoppingButton");

const closeShoppingModalButton =
  document.getElementById("closeShoppingModal");

// Abrir lista de compras
function openShoppingModal() {
  if (!shoppingModal) {
    console.error(
      "No se encontró el modal de compras."
    );

    return;
  }

  shoppingModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

// Cerrar lista de compras
function closeShoppingModal() {
  if (!shoppingModal) {
    return;
  }

  shoppingModal.classList.remove("active");
  document.body.style.overflow = "";
}

// Abrir al presionar el carrito
shoppingButton?.addEventListener(
  "click",
  openShoppingModal
);

// Cerrar con la X
closeShoppingModalButton?.addEventListener(
  "click",
  closeShoppingModal
);

// Cerrar al tocar el fondo oscuro
shoppingModal?.addEventListener(
  "click",
  (event) => {
    if (event.target === shoppingModal) {
      closeShoppingModal();
    }
  }
);

// Cerrar con la tecla Escape
document.addEventListener(
  "keydown",
  (event) => {
    const shoppingIsOpen =
      shoppingModal?.classList.contains("active");

    if (
      event.key === "Escape" &&
      shoppingIsOpen
    ) {
      closeShoppingModal();
    }
  }
);

// Funciones disponibles para otros archivos
window.ShoppingUI = {
  openShoppingModal,
  closeShoppingModal
};

// =========================================================
// MODAL DE AJUSTES
// =========================================================

const uiSettingsModal =
  document.getElementById("settingsModal");

const uiSettingsButton =
  document.getElementById("settingsButton");

const uiCloseSettingsButton =
  document.getElementById("closeSettingsModal");

// Abrir ajustes
function openSettingsModal() {
  if (!uiSettingsModal) {
    console.error(
      "No se encontró el modal de ajustes."
    );

    return;
  }

  uiSettingsModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

// Cerrar ajustes
function closeSettingsModal() {
  if (!uiSettingsModal) {
    return;
  }

  uiSettingsModal.classList.remove("active");
  document.body.style.overflow = "";
}

// Abrir con el engrane
uiSettingsButton?.addEventListener(
  "click",
  openSettingsModal
);

// Cerrar con la X
uiCloseSettingsButton?.addEventListener(
  "click",
  closeSettingsModal
);

// Cerrar al tocar el fondo oscuro
uiSettingsModal?.addEventListener(
  "click",
  (event) => {
    if (event.target === uiSettingsModal) {
      closeSettingsModal();
    }
  }
);

// Cerrar con Escape
document.addEventListener(
  "keydown",
  (event) => {
    const settingsIsOpen =
      uiSettingsModal?.classList.contains(
        "active"
      );

    if (
      event.key === "Escape" &&
      settingsIsOpen
    ) {
      closeSettingsModal();
    }
  }
);

// Disponible para app.js
window.SettingsUI = {
  openSettingsModal,
  closeSettingsModal
};