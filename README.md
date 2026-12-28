# Prompts library and engine

तैयार AI प्रॉम्प्ट की लाइब्रेरी, हिंदी और अंग्रेज़ी में। साइट बिना इंटरनेट के चलती है। सिर्फ़ AI वाले फीचर को इंटरनेट चाहिए।

| टैब | काम |
|---|---|
| होम | अगला त्योहार, कैटेगरी और चुने हुए प्रॉम्प्ट |
| प्रॉम्प्ट: सीधे कॉपी करो | पूरे तैयार प्रॉम्प्ट |
| त्योहार | आने वाले त्योहार और हर एक के 4 प्रॉम्प्ट |
| प्रॉम्प्ट: बदलकर कॉपी करो | पीली जगह बदलो और कॉपी करो |
| अपना बनाओ | रोल, कॉन्टेक्स्ट, एक्शन, आउटपुट, कंस्ट्रेंट्स |
| AI से करो | यूज़र की अपनी API key से: Gemini, Groq, OpenRouter, Mistral, या कंप्यूटर का Ollama |
| सीखो | कोर्स, क्विज़, शब्दकोश |
| मेरा | अपने जोड़े प्रॉम्प्ट, पसंदीदा, चेन, गैलरी, बैकअप, और "फोन से बाहर क्या गया" |

## Privacy rules this code keeps

- Only `ai.js` sends anything to an AI company, and it records every send in the "What left this device" list.
- Every photo shows "Your photo is leaving your device" and waits for a yes. Before text is sent, the page names the company it goes to.
- Each person uses their own key. Never put a key in this repository.
- Fonts and libraries are bundled, so the page loads nothing from other sites. A test checks this.

## Work on it

- Run: open `index.html`, or serve the folder with any web server (needed for offline use and installing).
- After any change: `node tools/build.js`. It refreshes `sw.js` (offline files), `p/` (one page per prompt) and `dist/extension/` (load it unpacked in Chrome).
- Test: `node --test tests/*.test.js`
- Host: Cloudflare publishes every push to `main` at https://prompts.privacy360.online. `.assetsignore` lists what stays out of the site.

| File | What to edit it for |
|---|---|
| `prompts.js`, `packs.js` | Prompts with blanks |
| `ready.js`, `occasions.js` | Complete prompts |
| `festivals.js` | Festivals. **Add the moving dates for each new year here; 2027 is filled in.** |
| `builder-data.js`, `looks.js` | Suggestions in the builder, and the ready chains |
| `art.js` | The picture on every prompt. Add a prompt's id to `PICK` to choose its picture and colour. |
| `styles.css` | Colours are at the top. Red is only for the main action, yellow only for things you can change. |
| `learn.js` | Lessons, quiz, glossary |
| `ai.js` | AI companies and model names |
| `embed.html` | "Prompt of the day" box to put in another page |

Do not add prompts that put a real person's face or name into a picture or video without their consent.

Fonts: Mukta and Baloo 2 (SIL Open Font License, in `fonts/`). QR codes: qrcode-generator by Kazuhiko Arase (MIT).
