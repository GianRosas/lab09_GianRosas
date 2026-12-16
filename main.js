/*
  COSC 219 — Lab 9 · main.js
  The only file that touches the page.
*/

// import TRAIL_IDS from ./api.js
// import loadSome and uiState from ./app.js
import { TRAIL_IDS } from "./api.js";
import { getTrailSafe, uiState } from "./app.js";

/* Collect the four state panels by id. */
const panels = {
    loading: document.getElementById("state-loading"),
    error: document.getElementById("state-error"),
    empty: document.getElementById("state-empty"),
    loaded: document.getElementById("state-loaded")
};

/* show(state) — toggle d-none so exactly ONE panel is visible.

   Bootstrap's d-none is display:none, so this needs no CSS of your own:
     el.classList.toggle("d-none", name !== state);
*/
const searchInput = document.getElementById("searchInput");
const ratingSelect = document.getElementById("ratingSelect");
const loadButton = document.getElementById("loadButton");

// Show only the selected state
function show(state) {
    for (const name in panels) {
        if (name === state)
            panels[name].classList.remove("d-none");
        else
            panels[name].classList.add("d-none");
    }
}

/* card(trail) — one column holding a .card.

   You may build the card's shell with a template string, because it
   contains no data. The trail's name and description go in AFTERWARDS
   with textContent. Lab 7's rule has not changed. */
function card(trail) {
    const column = document.createElement("div");
    column.className = "col";

    const cardElement = document.createElement("div");
    cardElement.className = "card h-100";

    const cardBody = document.createElement("div");
    cardBody.className = "card-body";

    const title = document.createElement("h5");
    title.className = "card-title";
    title.textContent = trail.name;

    const distance = document.createElement("p");
    distance.className = "card-text";
    distance.textContent = "Distance: " + trail.km + " km";

    const rating = document.createElement("p");
    rating.className = "card-text";
    rating.textContent = "Difficulty: " + trail.rating;

    cardBody.append(title, distance, rating);
    cardElement.append(cardBody);
    column.append(cardElement);

    return column;
}

/* load() — the sequence:

     1. show the loading state
     2. await the data
     3. work out the state with uiState, fill the grid if it is "loaded"
     4. show that state
     5. if anything throws, put the message in the error panel and show it
*/
async function load() {
    show("loading");

    try {
        const promises = TRAIL_IDS.map(id => getTrailSafe(id));
        const results = await Promise.all(promises);

        const trails = results.filter(trail => trail !== null);

        if (trails.length === 0)
            throw new Error("Unable to load trails.");

        const search = searchInput.value.trim().toLowerCase();
        const rating = ratingSelect.value;

        const filtered = trails.filter(trail => {
            const matchesName = trail.name.toLowerCase().includes(search);
            const matchesRating = rating === "all" || trail.rating === rating;

            return matchesName && matchesRating;
        });

        const state = uiState({
            items: filtered
        });

        panels.loaded.replaceChildren();

        if (state === "loaded")
            for (const trail of filtered)
               panels.loaded.append(card(trail));

        show(state);

    } catch (error) {
        panels.error.textContent = error.message;
        show("error");
    }
}

/* Wire the Load button, then call load() once so the page is not blank. */
loadButton.addEventListener("click", load);
load();
