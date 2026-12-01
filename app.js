const recipeGrid = document.querySelector("#recipe-grid");
const searchInput = document.querySelector("#recipe-search");
const clearButton = document.querySelector("#clear-search");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const categoryButtons = [...document.querySelectorAll(".filter-button")];

let recipes = [];
let selectedCategory = "all";

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("fr");
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function createRecipeCard(recipe) {
  const card = document.createElement("article");
  card.className = "recipe-card";

  const image = document.createElement("img");
  image.src = recipe.image;
  image.alt = `Illustration : ${recipe.title}`;
  image.loading = "lazy";
  image.decoding = "async";
  card.append(image);

  const body = document.createElement("div");
  body.className = "recipe-body";
  body.append(createTextElement("p", "category-badge", recipe.category));
  body.append(createTextElement("h2", "", recipe.title));
  if (recipe.servings) {
    body.append(createTextElement("p", "servings", recipe.servings));
  }

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = recipe.content ? "Lire la recette" : "Ingrédients et préparation";
  details.append(summary);

  const content = document.createElement("div");
  content.className = "recipe-details";

  if (recipe.content) {
    for (const line of recipe.content) {
      const heading = normalize(line);
      if (
        heading.startsWith("ingredients") ||
        heading.startsWith("preparation") ||
        heading.startsWith("realisation") ||
        heading.startsWith("la realisation") ||
        heading.startsWith("pour finir")
      ) {
        content.append(createTextElement("h3", "", line));
      } else {
        content.append(createTextElement("p", "source-line", line));
      }
    }
  } else {
    content.append(createTextElement("h3", "", "Ingrédients"));
    const ingredients = document.createElement("ul");
    for (const ingredient of recipe.ingredients) {
      ingredients.append(createTextElement("li", "", ingredient));
    }
    content.append(ingredients);
    content.append(createTextElement("h3", "", "Préparation"));

    const preparation = document.createElement("ol");
    for (const step of recipe.preparation) {
      preparation.append(createTextElement("li", "", step));
    }
    content.append(preparation);

    if (recipe.notes && recipe.notes.length > 0) {
      content.append(createTextElement("h3", "", "À propos"));
      const notes = document.createElement("ul");
      for (const note of recipe.notes) {
        notes.append(createTextElement("li", "", note));
      }
      content.append(notes);
    }
  }

  details.append(content);
  body.append(details);
  card.append(body);

  return card;
}

function renderRecipes() {
  const query = normalize(searchInput.value.trim());
  const filtered = recipes.filter((recipe) => {
    if (selectedCategory !== "all" && recipe.category !== selectedCategory) return false;
    const searchable = normalize([
      recipe.title,
      recipe.category,
      recipe.servings,
      ...(recipe.ingredients || []),
      ...(recipe.preparation || []),
      ...(recipe.notes || []),
      ...(recipe.content || []),
    ].join(" "));
    return searchable.includes(query);
  });

  const fragment = document.createDocumentFragment();
  for (const recipe of filtered) {
    fragment.append(createRecipeCard(recipe));
  }
  recipeGrid.replaceChildren(fragment);

  const count = filtered.length;
  resultsCount.textContent = query
    ? `${count} recette${count === 1 ? "" : "s"} trouvée${count === 1 ? "" : "s"} sur ${recipes.length}`
    : `${count} recettes`;
  emptyState.hidden = count !== 0;
}

function updateCategoryCounts() {
  for (const button of categoryButtons) {
    const category = button.dataset.category;
    const count = category === "all"
      ? recipes.length
      : recipes.filter((recipe) => recipe.category === category).length;
    button.querySelector(".category-count").textContent = count;
    button.setAttribute("aria-label", `${button.dataset.label}, ${count} recettes`);
  }
}

searchInput.addEventListener("input", renderRecipes);
clearButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderRecipes();
});

for (const button of categoryButtons) {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    for (const candidate of categoryButtons) {
      candidate.setAttribute("aria-pressed", String(candidate === button));
    }
    renderRecipes();
  });
}

fetch("./recipes.json?v=2")
  .then((response) => {
    if (!response.ok) throw new Error(`Chargement des recettes impossible (${response.status}).`);
    return response.json();
  })
  .then((data) => {
    if (!Array.isArray(data) || data.length === 0) throw new Error("Aucune recette disponible.");
    recipes = data;
    updateCategoryCounts();
    renderRecipes();
  })
  .catch((error) => {
    resultsCount.textContent = error.message;
    emptyState.hidden = false;
    emptyState.textContent = "Le livre n’a pas pu être chargé. Réessayez plus tard.";
  });
