// =========================================================
// RECETAS DE SOFI — app.js
// Lógica principal de la aplicación
// =========================================================

"use strict";

// ---------------------------------------------------------
// ELEMENTOS PRINCIPALES
// ---------------------------------------------------------

const recipesContainer =
  document.getElementById("recipesContainer");

const searchInput =
  document.getElementById("searchInput");

const totalRecipesElement =
  document.getElementById("totalRecipes");

const favoriteRecipesElement =
  document.getElementById("favoriteRecipes");

const shoppingItemsElement =
  document.getElementById("shoppingItems");

const saveRecipeButton =
  document.querySelector(".save");

const favoriteFilterButton =
  document.getElementById("favoriteButton");

const recipeNameInput =
  document.getElementById("recipeName");

const modalTitle =
  document.querySelector(".modal-header h2");

const appRecipeModal =
  document.getElementById("recipeModal");

const numberInputs =
  appRecipeModal.querySelectorAll(
    '.grid-two input[type="number"]'
  );

const recipeTimeInput = numberInputs[0];
const recipePortionsInput = numberInputs[1];

const textareas =
  appRecipeModal.querySelectorAll("textarea");

const preparationInput = textareas[0];
const notesInput = textareas[1];

const bottomMenuButtons =
  document.querySelectorAll(".bottom-menu button");

const bottomFavoriteButton =
  bottomMenuButtons[1];

// ---------------------------------------------------------
// ESTADO DE LA APLICACIÓN
// ---------------------------------------------------------

let editingRecipeId = null;
let showingOnlyFavorites = false;
let searchText = "";

// ---------------------------------------------------------
// INICIAR APLICACIÓN
// ---------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  prepareNewRecipeMode();
  renderApplication();

  console.log(
    "🍰 Recetas de Sofi iniciada correctamente"
  );
});

// ---------------------------------------------------------
// PREPARAR FORMULARIO PARA UNA RECETA NUEVA
// ---------------------------------------------------------

function prepareNewRecipeMode() {
  editingRecipeId = null;

  if (modalTitle) {
    modalTitle.textContent = "Nueva receta 🍰";
  }

  if (saveRecipeButton) {
    saveRecipeButton.innerHTML =
      "💜 Guardar receta";
  }
}

// Los botones para crear una receta siempre deben abrir
// un formulario limpio.

[
  document.getElementById("newRecipeButton"),
  document.getElementById("addRecipe"),
  document.getElementById("emptyButton")
]
  .filter(Boolean)
  .forEach((button) => {
    button.addEventListener("click", () => {
      prepareNewRecipeMode();
      window.RecipeUI.resetRecipeForm();
    });
  });

// ---------------------------------------------------------
// GUARDAR RECETA
// ---------------------------------------------------------

saveRecipeButton?.addEventListener("click", () => {
  const recipeData = getRecipeDataFromForm();

  const validationMessage =
    validateRecipe(recipeData);

  if (validationMessage) {
    showMessage(validationMessage, "error");
    return;
  }

  let savedRecipe;

  if (editingRecipeId) {
    savedRecipe =
      window.RecipeStorage.updateRecipe(
        editingRecipeId,
        recipeData
      );
  } else {
    savedRecipe =
      window.RecipeStorage.addRecipe(
        recipeData
      );
  }

  if (!savedRecipe) {
    showMessage(
      "No fue posible guardar la receta.",
      "error"
    );

    return;
  }

  const wasEditing = Boolean(editingRecipeId);

  window.RecipeUI.closeRecipeModal();
  window.RecipeUI.resetRecipeForm();

  prepareNewRecipeMode();
  renderApplication();

  showMessage(
    wasEditing
      ? "Receta actualizada correctamente ✨"
      : "Receta guardada correctamente 💜",
    "success"
  );
});

// ---------------------------------------------------------
// LEER DATOS DEL FORMULARIO
// ---------------------------------------------------------

function getRecipeDataFromForm() {
  return {
    name: recipeNameInput?.value.trim() || "",

    category:
      window.RecipeUI.getSelectedCategory(),

    difficulty:
      window.RecipeUI.getSelectedDifficulty(),

    time:
      Number(recipeTimeInput?.value) || 0,

    portions:
      Number(recipePortionsInput?.value) || 0,

    ingredients:
      window.RecipeUI.getIngredientsFromUI(),

    preparation:
      preparationInput?.value.trim() || "",

    notes:
      notesInput?.value.trim() || "",

    favorite:
      window.RecipeUI.getIsFavorite()
  };
}

// ---------------------------------------------------------
// VALIDAR RECETA
// ---------------------------------------------------------

function validateRecipe(recipe) {
  if (!recipe.name) {
    return "Escribe el nombre de la receta.";
  }

  if (!recipe.ingredients.length) {
    return "Agrega por lo menos un ingrediente.";
  }

  if (!recipe.preparation) {
    return "Escribe la preparación de la receta.";
  }

  return "";
}

// ---------------------------------------------------------
// RENDERIZAR TODA LA APLICACIÓN
// ---------------------------------------------------------

function renderApplication() {
  const recipes =
    window.RecipeStorage.getRecipes();

  updateStatistics(recipes);
  renderRecipes(recipes);
}

// ---------------------------------------------------------
// ESTADÍSTICAS
// ---------------------------------------------------------

function updateStatistics(recipes) {
  const totalFavorites =
    recipes.filter(
      (recipe) => recipe.favorite
    ).length;

  const totalIngredients =
    recipes.reduce(
      (total, recipe) =>
        total + recipe.ingredients.length,
      0
    );

  totalRecipesElement.textContent =
    recipes.length;

  favoriteRecipesElement.textContent =
    totalFavorites;

  shoppingItemsElement.textContent =
    totalIngredients;
}

// ---------------------------------------------------------
// FILTRAR Y MOSTRAR RECETAS
// ---------------------------------------------------------

function renderRecipes(recipes) {
  if (!recipesContainer) {
    return;
  }

  let filteredRecipes = [...recipes];

  if (showingOnlyFavorites) {
    filteredRecipes =
      filteredRecipes.filter(
        (recipe) => recipe.favorite
      );
  }

  if (searchText) {
    filteredRecipes =
      filteredRecipes.filter((recipe) => {
        const searchableText = [
          recipe.name,
          recipe.category,
          recipe.difficulty,
          ...recipe.ingredients.map(
            (ingredient) => ingredient.name
          )
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(
          searchText
        );
      });
  }

  if (!filteredRecipes.length) {
    renderEmptyState(recipes.length);
    return;
  }

  recipesContainer.innerHTML =
    filteredRecipes
      .map(createRecipeCard)
      .join("");
}

// ---------------------------------------------------------
// CREAR TARJETA DE RECETA
// ---------------------------------------------------------

function createRecipeCard(recipe) {
  const totalCost =
    recipe.ingredients.reduce(
      (total, ingredient) =>
        total + Number(ingredient.price || 0),
      0
    );

  const ingredientItems =
    recipe.ingredients
      .map((ingredient) => {
        const quantityText = [
          ingredient.quantity,
          ingredient.unit
        ]
          .filter(Boolean)
          .join(" ");

        const priceText =
          Number(ingredient.price) > 0
            ? formatCurrency(
                ingredient.price
              )
            : "";

        return `
          <li>
            <span>
              ${escapeHtml(ingredient.name)}
              ${
                quantityText
                  ? `— ${escapeHtml(quantityText)}`
                  : ""
              }
            </span>

            ${
              priceText
                ? `<strong>${priceText}</strong>`
                : ""
            }
          </li>
        `;
      })
      .join("");

  const favoriteIcon =
    recipe.favorite ? "❤️" : "🤍";

  return `
    <article
      class="recipe-card"
      data-recipe-id="${recipe.id}"
    >

      <div class="recipe-header">

        <div>
          <h2>${escapeHtml(recipe.name)}</h2>

          <p class="recipe-category">
            ${escapeHtml(recipe.category)}
          </p>
        </div>

        <button
          class="card-favorite-button"
          data-action="favorite"
          title="Marcar como favorita"
          aria-label="Marcar como favorita"
        >
          ${favoriteIcon}
        </button>

      </div>

      <div class="recipe-summary">

        <span>
          ${escapeHtml(recipe.difficulty)}
        </span>

        <span>
          ⏱ ${recipe.time || 0} min
        </span>

        <span>
          🍽 ${recipe.portions || 0}
        </span>

        <span>
          💰 ${formatCurrency(totalCost)}
        </span>

      </div>

      <button
        class="view-recipe-button"
        data-action="view"
      >
        Ver receta
      </button>

      <div
        class="recipe-details"
        hidden
      >

        <section>
          <h3>🥣 Ingredientes</h3>

          <ul class="ingredient-detail-list">
            ${ingredientItems}
          </ul>
        </section>

        <section>
          <h3>👩‍🍳 Preparación</h3>

          <p>
            ${formatMultilineText(
              recipe.preparation
            )}
          </p>
        </section>

        ${
          recipe.notes
            ? `
              <section>
                <h3>💡 Notas</h3>

                <p>
                  ${formatMultilineText(
                    recipe.notes
                  )}
                </p>
              </section>
            `
            : ""
        }

        <p class="recipe-date">
          Última modificación:
          ${formatDate(recipe.updatedAt)}
        </p>

        <div class="recipe-actions">

        <button
            class="shopping-recipe-button"
            data-action="shopping"
        >
            <i class="fa-solid fa-cart-plus"></i>
            Agregar a compras
        </button>

        <button
            class="edit-recipe-button"
            data-action="edit"
        >
            <i class="fa-solid fa-pen"></i>
            Editar
        </button>

        <button
            class="delete-recipe-button"
            data-action="delete"
        >
            <i class="fa-solid fa-trash"></i>
            Eliminar
        </button>

        </div>

      </div>

    </article>
  `;
}

// ---------------------------------------------------------
// ESTADO VACÍO
// ---------------------------------------------------------

function renderEmptyState(totalRecipes) {
  const title =
    showingOnlyFavorites
      ? "No tienes recetas favoritas"
      : searchText
        ? "No encontramos recetas"
        : "¡Bienvenida!";

  const description =
    showingOnlyFavorites
      ? "Marca alguna receta con el corazón para verla aquí."
      : searchText
        ? "Prueba escribiendo otro nombre o ingrediente."
        : "Aún no tienes recetas guardadas.";

  const buttonHtml =
    !showingOnlyFavorites &&
    !searchText &&
    totalRecipes === 0
      ? `
        <button id="dynamicEmptyButton">
          🍰 Crear mi primera receta
        </button>
      `
      : "";

  recipesContainer.innerHTML = `
    <div class="empty-state">

      <i class="fa-solid fa-cake-candles"></i>

      <h2>${title}</h2>

      <p>${description}</p>

      ${buttonHtml}

    </div>
  `;

  document
    .getElementById("dynamicEmptyButton")
    ?.addEventListener("click", () => {
      prepareNewRecipeMode();
      window.RecipeUI.resetRecipeForm();
      window.RecipeUI.openRecipeModal();
    });
}

// ---------------------------------------------------------
// ACCIONES DE LAS TARJETAS
// ---------------------------------------------------------

recipesContainer?.addEventListener(
  "click",
  (event) => {
    const actionButton =
      event.target.closest("[data-action]");

    if (!actionButton) {
      return;
    }

    const card =
      actionButton.closest(".recipe-card");

    const recipeId =
      card?.dataset.recipeId;

    const action =
      actionButton.dataset.action;

    if (!recipeId) {
      return;
    }

    if (action === "view") {
      toggleRecipeDetails(
        card,
        actionButton
      );
    }

    if (action === "favorite") {
      toggleFavorite(recipeId);
    }

    if (action === "edit") {
      openEditRecipe(recipeId);
    }

    if (action === "shopping") {
        addRecipeIngredientsToShopping(recipeId);
    }

    if (action === "delete") {
      removeRecipe(recipeId);
    }
  }
);

// ---------------------------------------------------------
// ABRIR Y CERRAR DETALLES
// ---------------------------------------------------------

function toggleRecipeDetails(
  card,
  button
) {
  const details =
    card.querySelector(".recipe-details");

  if (!details) {
    return;
  }

  const willOpen = details.hidden;

  details.hidden = !willOpen;

  button.textContent =
    willOpen
      ? "Ocultar receta"
      : "Ver receta";
}

// ---------------------------------------------------------
// FAVORITOS
// ---------------------------------------------------------

function toggleFavorite(recipeId) {
  window.RecipeStorage
    .toggleRecipeFavorite(recipeId);

  renderApplication();
}

favoriteFilterButton?.addEventListener(
  "click",
  toggleFavoritesFilter
);

bottomFavoriteButton?.addEventListener(
  "click",
  toggleFavoritesFilter
);

function toggleFavoritesFilter() {
  showingOnlyFavorites =
    !showingOnlyFavorites;

  favoriteFilterButton?.classList.toggle(
    "filter-active",
    showingOnlyFavorites
  );

  bottomFavoriteButton?.classList.toggle(
    "active",
    showingOnlyFavorites
  );

  renderApplication();
}

// ---------------------------------------------------------
// BUSCADOR
// ---------------------------------------------------------

searchInput?.addEventListener(
  "input",
  (event) => {
    searchText =
      event.target.value
        .trim()
        .toLowerCase();

    renderApplication();
  }
);

// ---------------------------------------------------------
// EDITAR RECETA
// ---------------------------------------------------------

function openEditRecipe(recipeId) {
  const recipe =
    window.RecipeStorage.getRecipeById(
      recipeId
    );

  if (!recipe) {
    showMessage(
      "No encontramos esa receta.",
      "error"
    );

    return;
  }

  editingRecipeId = recipe.id;

  modalTitle.textContent =
    "Editar receta ✏️";

  saveRecipeButton.innerHTML =
    "💜 Guardar cambios";

  recipeNameInput.value =
    recipe.name;

  recipeTimeInput.value =
    recipe.time || "";

  recipePortionsInput.value =
    recipe.portions || "";

  preparationInput.value =
    recipe.preparation;

  notesInput.value =
    recipe.notes;

  window.RecipeUI.setSelectedCategory(
    recipe.category
  );

  window.RecipeUI.setSelectedDifficulty(
    recipe.difficulty
  );

  window.RecipeUI.setFavorite(
    recipe.favorite
  );

  window.RecipeUI.setIngredients(
    recipe.ingredients
  );

  window.RecipeUI.openRecipeModal();
}

// ---------------------------------------------------------
// ELIMINAR RECETA
// ---------------------------------------------------------

function removeRecipe(recipeId) {
  const recipe =
    window.RecipeStorage.getRecipeById(
      recipeId
    );

  if (!recipe) {
    return;
  }

  const confirmed = window.confirm(
    `¿Quieres eliminar "${recipe.name}"?`
  );

  if (!confirmed) {
    return;
  }

  const deleted =
    window.RecipeStorage.deleteRecipe(
      recipeId
    );

  if (!deleted) {
    showMessage(
      "No fue posible eliminar la receta.",
      "error"
    );

    return;
  }

  renderApplication();

  showMessage(
    "Receta eliminada.",
    "success"
  );
}

// ---------------------------------------------------------
// MENSAJES FLOTANTES
// ---------------------------------------------------------

function showMessage(
  message,
  type = "success"
) {
  document
    .querySelector(".app-message")
    ?.remove();

  const messageElement =
    document.createElement("div");

  messageElement.className =
    `app-message ${type}`;

  messageElement.textContent =
    message;

  document.body.appendChild(
    messageElement
  );

  window.setTimeout(() => {
    messageElement.classList.add("show");
  }, 20);

  window.setTimeout(() => {
    messageElement.classList.remove("show");

    window.setTimeout(() => {
      messageElement.remove();
    }, 250);
  }, 2600);
}

// ---------------------------------------------------------
// FUNCIONES AUXILIARES
// ---------------------------------------------------------

function formatCurrency(value) {
  return Number(value || 0).toLocaleString(
    "es-MX",
    {
      style: "currency",
      currency: "MXN"
    }
  );
}

function formatDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString(
    "es-MX",
    {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }
  );
}

function formatMultilineText(text) {
  return escapeHtml(text)
    .replaceAll("\n", "<br>");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// =========================================================
// FUNCIONES DE LA LISTA DE COMPRAS
// =========================================================

const appShoppingListContainer =
  document.getElementById(
    "shoppingListContainer"
  );

const appShoppingOpenButton =
  document.getElementById(
    "shoppingButton"
  );

const appAddManualItemButton =
  document.getElementById(
    "addManualShoppingItem"
  );

const appManualShoppingForm =
  document.getElementById(
    "manualShoppingForm"
  );

const appManualShoppingName =
  document.getElementById(
    "manualShoppingName"
  );

const appManualShoppingQuantity =
  document.getElementById(
    "manualShoppingQuantity"
  );

const appClearPurchasedButton =
  document.getElementById(
    "clearPurchasedItems"
  );

const appClearShoppingButton =
  document.getElementById(
    "clearShoppingList"
  );

const appShoppingProgress =
  document.getElementById(
    "shoppingProgress"
  );

// Mostrar la lista cuando se abre el carrito.

appShoppingOpenButton?.addEventListener(
  "click",
  renderShoppingList
);

// Mostrar u ocultar el formulario manual.

appAddManualItemButton?.addEventListener(
  "click",
  () => {
    if (!appManualShoppingForm) {
      return;
    }

    appManualShoppingForm.hidden =
      !appManualShoppingForm.hidden;

    if (!appManualShoppingForm.hidden) {
      appManualShoppingName?.focus();
    }
  }
);

// Agregar un producto manualmente.

appManualShoppingForm?.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    const name =
      appManualShoppingName?.value.trim();

    const quantity =
      appManualShoppingQuantity?.value.trim();

    if (!name) {
      showMessage(
        "Escribe el nombre del producto.",
        "error"
      );

      return;
    }

    window.ShoppingStorage.addShoppingItem({
      name,
      quantity
    });

    appManualShoppingName.value = "";
    appManualShoppingQuantity.value = "";

    renderShoppingList();

    showMessage(
      "Producto agregado a compras 🛒",
      "success"
    );

    appManualShoppingName.focus();
  }
);

// Marcar comprado o eliminar.

appShoppingListContainer?.addEventListener(
  "click",
  (event) => {
    const actionButton =
      event.target.closest(
        "[data-shopping-action]"
      );

    if (!actionButton) {
      return;
    }

    const itemId =
      actionButton.dataset.shoppingId;

    const action =
      actionButton.dataset.shoppingAction;

    if (action === "toggle") {
      window.ShoppingStorage
        .toggleShoppingItemPurchased(
          itemId
        );
    }

    if (action === "delete") {
      window.ShoppingStorage
        .deleteShoppingItem(itemId);
    }

    renderShoppingList();
  }
);

// Quitar productos ya comprados.

appClearPurchasedButton?.addEventListener(
  "click",
  () => {
    const items =
      window.ShoppingStorage
        .getShoppingItems();

    const purchasedItems =
      items.filter(
        (item) => item.purchased
      );

    if (!purchasedItems.length) {
      showMessage(
        "Todavía no has marcado productos como comprados.",
        "error"
      );

      return;
    }

    window.ShoppingStorage
      .removePurchasedShoppingItems();

    renderShoppingList();

    showMessage(
      "Se quitaron los productos comprados.",
      "success"
    );
  }
);

// Vaciar toda la lista.

appClearShoppingButton?.addEventListener(
  "click",
  () => {
    const items =
      window.ShoppingStorage
        .getShoppingItems();

    if (!items.length) {
      return;
    }

    const confirmed = window.confirm(
      "¿Quieres vaciar toda la lista de compras?"
    );

    if (!confirmed) {
      return;
    }

    window.ShoppingStorage
      .clearShoppingItems();

    renderShoppingList();

    showMessage(
      "Lista de compras vaciada.",
      "success"
    );
  }
);

// Dibujar la lista.

function renderShoppingList() {
  if (!appShoppingListContainer) {
    return;
  }

  const items =
    window.ShoppingStorage
      .getShoppingItems();

  const purchasedCount =
    items.filter(
      (item) => item.purchased
    ).length;

  if (appShoppingProgress) {
    appShoppingProgress.textContent =
      `${purchasedCount} de ${items.length} productos comprados`;
  }

  if (!items.length) {
    appShoppingListContainer.innerHTML = `
      <div class="shopping-empty-state">

        <span>🛍️</span>

        <h3>Tu lista está vacía</h3>

        <p>
          Agrega productos manualmente o desde alguna receta.
        </p>

      </div>
    `;

    return;
  }

  appShoppingListContainer.innerHTML =
    items
      .map(createShoppingItemHtml)
      .join("");
}

// Crear cada producto visualmente.

function createShoppingItemHtml(item) {
  const checkedIcon =
    item.purchased
      ? '<i class="fa-solid fa-check"></i>'
      : "";

  return `
    <article
      class="shopping-item ${
        item.purchased
          ? "purchased"
          : ""
      }"
    >

      <button
        class="shopping-item-check"
        data-shopping-action="toggle"
        data-shopping-id="${item.id}"
        aria-label="Marcar producto"
      >
        ${checkedIcon}
      </button>

      <div class="shopping-item-information">

        <strong>
          ${escapeShoppingHtml(item.name)}
        </strong>

        ${
          item.quantity
            ? `
              <span>
                ${escapeShoppingHtml(
                  item.quantity
                )}
              </span>
            `
            : ""
        }

      </div>

      <button
        class="remove-shopping-item"
        data-shopping-action="delete"
        data-shopping-id="${item.id}"
        aria-label="Eliminar producto"
      >
        <i class="fa-solid fa-trash"></i>
      </button>

    </article>
  `;
}

function escapeShoppingHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// =========================================================
// AGREGAR INGREDIENTES DE UNA RECETA A COMPRAS
// =========================================================

function addRecipeIngredientsToShopping(recipeId) {
  const recipe =
    window.RecipeStorage.getRecipeById(
      recipeId
    );

  if (!recipe) {
    showMessage(
      "No encontramos esa receta.",
      "error"
    );

    return;
  }

  if (!recipe.ingredients.length) {
    showMessage(
      "Esta receta no tiene ingredientes.",
      "error"
    );

    return;
  }

  const currentShoppingItems =
    window.ShoppingStorage.getShoppingItems();

  const existingNames = new Set(
    currentShoppingItems.map((item) =>
      item.name.trim().toLowerCase()
    )
  );

  let addedItems = 0;
  let repeatedItems = 0;

  recipe.ingredients.forEach(
    (ingredient) => {
      const ingredientName =
        ingredient.name.trim();

      if (!ingredientName) {
        return;
      }

      const normalizedName =
        ingredientName.toLowerCase();

      if (existingNames.has(normalizedName)) {
        repeatedItems++;
        return;
      }

      const quantity = [
        ingredient.quantity,
        ingredient.unit
      ]
        .filter(Boolean)
        .join(" ");

      window.ShoppingStorage.addShoppingItem({
        name: ingredientName,
        quantity
      });

      existingNames.add(normalizedName);
      addedItems++;
    }
  );

  renderShoppingList();

  if (addedItems === 0) {
    showMessage(
      "Esos ingredientes ya estaban en tu lista.",
      "error"
    );

    return;
  }

  const repeatedMessage =
    repeatedItems > 0
      ? ` ${repeatedItems} ya estaban agregados.`
      : "";

  showMessage(
    `${addedItems} ingredientes agregados 🛒${repeatedMessage}`,
    "success"
  );
}

// =========================================================
// EXPORTAR RESPALDO
// =========================================================

const appExportBackupButton =
  document.getElementById("exportBackupButton");

appExportBackupButton?.addEventListener(
  "click",
  exportApplicationBackup
);

function exportApplicationBackup() {
  try {
    const recipes =
      window.RecipeStorage.getRecipes();

    const shoppingItems =
      window.ShoppingStorage
        ? window.ShoppingStorage.getShoppingItems()
        : [];

    const backup = {
      app: "Recetas de Sofi",
      version: 1,
      exportedAt: new Date().toISOString(),
      recipes,
      shoppingItems
    };

    const backupText = JSON.stringify(
      backup,
      null,
      2
    );

    const backupFile = new Blob(
      [backupText],
      {
        type: "application/json"
      }
    );

    const downloadUrl =
      URL.createObjectURL(backupFile);

    const downloadLink =
      document.createElement("a");

    const today =
      new Date()
        .toISOString()
        .slice(0, 10);

    downloadLink.href = downloadUrl;

    downloadLink.download =
      `recetas-de-sofi-respaldo-${today}.json`;

    document.body.appendChild(downloadLink);

    downloadLink.click();
    downloadLink.remove();

    URL.revokeObjectURL(downloadUrl);

    showMessage(
      "Respaldo descargado correctamente 💾",
      "success"
    );
  } catch (error) {
    console.error(
      "No fue posible exportar el respaldo:",
      error
    );

    showMessage(
      "No fue posible crear el respaldo.",
      "error"
    );
  }
}

// =========================================================
// IMPORTAR RESPALDO
// =========================================================

const appImportBackupButton =
  document.getElementById("importBackupButton");

const appBackupFileInput =
  document.getElementById("backupFileInput");

// Abrir el selector de archivos
appImportBackupButton?.addEventListener(
  "click",
  () => {
    appBackupFileInput?.click();
  }
);

// Leer el archivo seleccionado
appBackupFileInput?.addEventListener(
  "change",
  async (event) => {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    try {
      const fileText =
        await selectedFile.text();

      const backup =
        JSON.parse(fileText);

      // Comprobar que sea un respaldo válido
      if (
        !backup ||
        backup.app !== "Recetas de Sofi" ||
        !Array.isArray(backup.recipes)
      ) {
        throw new Error(
          "El archivo no es un respaldo válido."
        );
      }

      const confirmed = window.confirm(
        "Al importar este respaldo se reemplazarán las recetas y la lista de compras actuales. ¿Deseas continuar?"
      );

      if (!confirmed) {
        appBackupFileInput.value = "";
        return;
      }

      const recipesSaved =
        window.RecipeStorage.saveRecipes(
          backup.recipes
        );

      const shoppingItems =
        Array.isArray(backup.shoppingItems)
          ? backup.shoppingItems
          : [];

      const shoppingSaved =
        window.ShoppingStorage.saveShoppingItems(
          shoppingItems
        );

      if (!recipesSaved || !shoppingSaved) {
        throw new Error(
          "No fue posible guardar el respaldo."
        );
      }

      // Actualizar lo que aparece en pantalla
      renderApplication();
      renderShoppingList();

      window.SettingsUI?.closeSettingsModal();

      showMessage(
        "Respaldo importado correctamente ✨",
        "success"
      );
    } catch (error) {
      console.error(
        "No fue posible importar el respaldo:",
        error
      );

      showMessage(
        "El archivo seleccionado no es válido.",
        "error"
      );
    } finally {
      // Permite volver a seleccionar el mismo archivo
      appBackupFileInput.value = "";
    }
  }
);