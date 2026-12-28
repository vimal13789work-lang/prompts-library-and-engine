# Prompts library and engine

तैयार AI प्रॉम्प्ट की लाइब्रेरी, हिंदी और अंग्रेज़ी में। प्रॉम्प्ट चुनो, पीली जगह भरो, कॉपी करो और ChatGPT, Gemini या Claude में डालो।

तीन टैब हैं: **बदलकर कॉपी करो**, **सीधे कॉपी करो** (पूरे तैयार प्रॉम्प्ट) और **अपना प्रॉम्प्ट बनाओ**। अपना प्रॉम्प्ट भी बना सकते हो: रोल, कॉन्टेक्स्ट, एक्शन, आउटपुट और कंस्ट्रेंट्स भरो।

**Connect with Google Gemini:** हर यूज़र अपनी Gemini API key जोड़ता है, फिर "AI से सुधारो" उसका प्रॉम्प्ट बेहतर करता है। key यूज़र के ब्राउज़र से सीधे Google को जाती है। रेपो में कोई key मत डालो।

A static site: no build step, login, database or API key of your own.

- Run it: open `index.html` in a browser.
- Test it: `node --test tests/*.test.js`
- Host it: upload the folder to any static host.

| File | What it does |
|---|---|
| `prompts.js` | All categories and prompts. Add a prompt by copying an entry. |
| `ready.js` | Ready-made prompts for the "just copy" tab, built from `prompts.js`. |
| `builder-data.js` | Suggestions for the five-part prompt builder, per category. |
| `engine.js` | Fills in a prompt, builds one from the five parts, and searches the library. |
| `gemini.js` | Improves a prompt with the visitor's own Gemini key. Model names are at the top. |
| `app.js`, `index.html`, `styles.css` | The page. |

Do not add prompts that put a real person's face or name into a picture or video without their consent.
