# Style Sync

**Live site:** [https://stylesyncbycasey.vercel.app](https://stylesyncbycasey.vercel.app)

Style Sync is a wardrobe application I developed to help users make better use of clothing they already own. The application creates a digital representation of a wardrobe and an AI picks out your outfits for you, recommending outfit combinations appropriate to a selected occasion.

Rather than encouraging additional purchases, Style Sync focuses on visibility and recombination: identifying underused items, pairing pieces in new ways, and preserving successful outfits for future use.

## Features

- **Digital closet:** Catalog and organize an existing wardrobe in a searchable format, with photos.
- **Style Me:** Generate outfit recommendations from owned clothing for a specific occasion, matched on category, occasion, season, and color harmony.
- **Saved outfits:** Retain effective combinations for repeat use, and track when they were worn.
- **Personal settings:** Adjust preferences so the application better reflects individual style.

I built Style Sync to address a common problem: a substantial wardrobe can still feel limited when its contents are difficult to review as a whole. By organizing that inventory and applying structured recommendations, the application supports more deliberate and efficient outfit selection.

Style Sync is a self-contained web application. It requires no account and no server: the closet, saved outfits, photos, and settings are stored locally in the browser on the user's own device, and outfit recommendations are generated locally from the contents of the closet.

---

## Running it locally

**Prerequisites:** Node.js and npm.

1. Clone the repository using the project's Git URL
2. Navigate to the project directory
3. Install dependencies: `npm install`
4. Run the app: `npm run dev`

No environment variables or API keys are needed. To produce a production build, run `npm run build`; the static output in `dist/` can be served by any static host.
