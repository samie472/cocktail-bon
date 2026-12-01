const recipeGrid = document.querySelector("#recipe-grid");
const searchInput = document.querySelector("#recipe-search");
const clearButton = document.querySelector("#clear-search");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");

let recipes = [];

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
  body.append(createTextElement("h2", "", recipe.title));
  body.append(createTextElement("p", "servings", recipe.servings));

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Ingrédients et préparation";
  details.append(summary);

  const content = document.createElement("div");
  content.className = "recipe-details";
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

  details.append(content);
  body.append(details);
  card.append(body);

  return card;
}

function renderRecipes() {
  const query = normalize(searchInput.value.trim());
  const filtered = recipes.filter((recipe) => {
    const searchable = normalize([
      recipe.title,
      recipe.servings,
      ...recipe.ingredients,
      ...recipe.preparation,
      ...(recipe.notes || []),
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

searchInput.addEventListener("input", renderRecipes);
clearButton.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  renderRecipes();
});

fetch("./recipes.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Chargement des recettes impossible (${response.status}).`);
    return response.json();
  })
  .then((data) => {
    if (!Array.isArray(data) || data.length === 0) throw new Error("Aucune recette disponible.");
    recipes = data;
    renderRecipes();
  })
  .catch((error) => {
    resultsCount.textContent = error.message;
    emptyState.hidden = false;
    emptyState.textContent = "Le livre n’a pas pu être chargé. Réessayez plus tard.";
  });
