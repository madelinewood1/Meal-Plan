# Campus Kitchen

A student meal planner built with static HTML, CSS and JavaScript. Run `python3 -m http.server 8000` in this directory and open http://localhost:8000. Opening the HTML file directly can block the JSON request.

## Use

Choose Plan My Week to set a budget, days, dietary restrictions, equipment and time limits. Select busy days for a five-minute serving limit. Swap meals from My Meal Plan, organize prep sessions, print groceries, record pantry dates or save favorites. Data stays in localStorage in this browser and origin. Clearing site data removes it.

## Files and deployment

- index.html and style.css provide the responsive interface.
- app.js contains the planner, recipe methods, shopping calculations, storage and views.
- recipes.json contains a food table and 97 recipes. Food rows store name, amount, unit, USD, kcal, protein grams and grocery category. Recipes reference zero-based ingredient IDs, method, meal type and photo tile.
- hero.jpg shows teriyaki chicken rice. The fifteen sheets in photos/ contain individual AI-generated serving illustrations. Each recipe uses its own zero-based image index in row-major order, nine per sheet except the two four-image sheets numbered 11 and 12. The same image appears on its card and in the recipe dialog.

For GitHub Pages push these files to main. In Settings → Pages select Deploy from a branch, main and / (root). No build, accounts or API keys required.

## Assumptions

The planner tries randomized rankings and a low-cost pass. It may miss feasible combinations. A short plan starts Monday. Prep happens before the serving day. The daily limit excludes scheduled prep. A batch uses one recipe in one session and assumes equipment can handle its volume. Times are approximate and may increase for larger portions. Saved time subtracts serving time from avoided repeat cooking. The dashboard counts session minutes within weekly activity totals.

Prices estimate portions consumed, not local retail package sizes. Pantry entries cover the whole plan until expired and do not track depletion. Recheck dates before eating. Nutrition is approximate and the planner does not target total daily energy or medical needs. Allergy matching checks listed ingredients and common names only. Verify labels, hidden ingredients, certified gluten-free products and cross-contact independently. Choose plant-based bread and tortillas for vegan meals. Use ready-to-eat proteins and rice, follow package directions and check temperatures. See [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures).

Recipe and grocery quantities use approximate U.S. volumes, based on ingredient-specific teaspoons per serving in app.js. One cup equals 16 tablespoons or 48 teaspoons. Counts and slices stay in their original units. Nutrition and cost use the original portions.

The library includes 20 oat-free breakfast options, 40 lunches and 28 dinners plus 9 optional desserts. Optional beverage suggestions do not change grocery or nutrition totals. Selected recipes are original student-friendly adaptations inspired by [Oh Sweet Basil](https://ohsweetbasil.com/easy-college-meals/). Retired recipe IDs are removed from favorites and affected plans must be regenerated to avoid silently changing ingredients.

The library includes salad, bento box and pickle collections. Five lunch boxes adapt ideas from [The Girl on Bloor](https://thegirlonbloor.com/healthy-bento-lunch-box-recipes-5-ways/). Seasonings use the same serving, grocery and pantry calculations as other ingredients.
