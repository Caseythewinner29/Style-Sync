# Style Sync

Hi, I'm Casey, and I made Style Sync because I have a closet full of clothes and still somehow nothing to wear.

Style Sync is my AI closet assistant. I add the clothes I actually own to my digital closet, and then it helps me put outfits together from my own wardrobe for whatever the occasion is. School day, dinner, something fancier - it works with what I already have instead of telling me to buy more.

What it does:

- **My closet** - a digital version of my real wardrobe, organized so I can actually see what I own.
- **Style Me** - get outfit ideas built from my own clothes for a specific occasion.
- **Saved outfits** - keep the combinations that worked so I can wear them again without rethinking it.
- **Settings** - tune it to my style so the suggestions actually sound like me.

The whole point is using what I already own better. Half my closet was sitting there unworn just because I forgot about it or never thought to pair it with anything.

I originally built this on Base44 and copied the code here to GitHub so I have my own copy of it. The app still uses Base44 for its data and logins for now.

---

## Running it locally

**About**

View and Edit  your app on [Base44.com](http://Base44.com) 

This project contains everything you need to run your app locally.

**Edit the code in your local development environment**

Any change pushed to the repo will also be reflected in the Base44 Builder.

**Prerequisites:** 

1. Clone the repository using the project's Git URL 
2. Navigate to the project directory
3. Install dependencies: `npm install`
4. Create an `.env.local` file and set the right environment variables

```
VITE_BASE44_APP_ID=your_app_id
VITE_BASE44_APP_BASE_URL=your_backend_url

e.g.
VITE_BASE44_APP_ID=cbef744a8545c389ef439ea6
VITE_BASE44_APP_BASE_URL=https://my-to-do-list-81bfaad7.base44.app
```

Run the app: `npm run dev`

**Publish your changes**

Open [Base44.com](http://Base44.com) and click on Publish.

**Docs & Support**

Documentation: [https://docs.base44.com/Integrations/Using-GitHub](https://docs.base44.com/Integrations/Using-GitHub)

Support: [https://app.base44.com/support](https://app.base44.com/support)
