/* Ready-made prompts: complete text, nothing to fill in. Each one is a prompt from prompts.js
   with its slots already decided: a number picks that choice, a [Hindi, English] pair is used as written.
   Slots left out use the first choice. */
(function (root) {
  const ready = [
    ["age-change", ["70 साल का दिखाओ", "Make me look 70"], {}],
    ["age-change", ["25 साल का दिखाओ", "Make me look 25"], { age: 3 }],
    ["realistic", ["फोटो को रियलिस्टिक बनाओ", "Make a photo realistic"], {}],
    ["realistic", ["सूर्यास्त की रोशनी में रियलिस्टिक", "Realistic, in sunset light"], { light: 1 }],
    ["restore", ["पुरानी फोटो साफ और रंगीन करो", "Clean up and colour an old photo"], {}],
    ["background", ["बैकग्राउंड सफेद करो", "White background"], {}],
    ["background", ["पीछे पहाड़ और नदी लगाओ", "Mountains and river behind"], { place: 1 }],
    ["outfit", ["फॉर्मल सूट पहनाओ", "Put me in a formal suit"], {}],
    ["profile-photo", ["LinkedIn वाली फोटो", "LinkedIn photo"], {}],
    ["photo-style", ["पेंसिल स्केच बनाओ", "Pencil sketch"], { mood: 2 }],
    ["photo-style", ["3D कार्टून बनाओ", "3D cartoon"], { style: 3 }],

    ["festival-poster", ["दिवाली का पोस्टर", "Diwali poster"], { text: ["शुभ दीपावली", "Happy Diwali"] }],
    ["festival-poster", ["होली का स्टेटस", "Holi status"], { festival: 1, size: 1, text: ["होली की शुभकामनाएँ", "Happy Holi"] }],
    ["festival-poster", ["नए साल का पोस्टर", "New Year poster"], { festival: 2, text: ["नया साल मुबारक", "Happy New Year"] }],
    ["product-shot", ["सामान की फोटो, सफेद बैकग्राउंड", "Product photo on white"], {}],
    ["product-shot", ["सामान की फोटो, लकड़ी की मेज़ पर", "Product photo on a wooden table"], { surface: 1 }],

    ["photo-to-video", ["फोटो में मुस्कान वाला वीडियो", "Photo to video, with a smile"], {}],
    ["photo-to-video", ["फोटो में चलने वाला वीडियो", "Photo to video, walking"], { time: 1, motion: 2, camera: 1 }],
    ["nature-video", ["सूर्योदय पर पहाड़ी नदी", "Mountain river at sunrise"], {}],
    ["nature-video", ["धुंध वाला जंगल", "Misty forest"], { scene: 1, weather: 1 }],
    ["product-ad", ["सामान का 8 सेकंड का विज्ञापन", "8-second product ad"], {}],

    ["game-prop", ["खज़ाने का 3D बक्सा", "3D treasure chest"], { item: ["लकड़ी का खज़ाने का बक्सा", "a wooden treasure chest"] }],
    ["game-prop", ["रियलिस्टिक 3D पेड़", "Realistic 3D tree"], { item: ["बरगद का पेड़", "a banyan tree"], style: 1, poly: 2 }],
    ["game-landscape", ["गेम के लिए पहाड़ी घाटी", "Mountain valley for a game"], {}],
    ["game-landscape", ["VR के लिए पानी के नीचे की दुनिया", "Underwater world for VR"], { type: 2, scene: 3 }],
    ["seamless-texture", ["घास का टेक्सचर", "Grass texture"], {}],
    ["browser-game", ["साँप वाला गेम", "Snake game"], {}],

    ["make-chart", ["पाई चार्ट बनाओ", "Make a pie chart"], { what: ["हर कैटेगरी का कुल में हिस्सा", "each category's share of the total"] }],
    ["make-chart", ["बार चार्ट बनाओ", "Make a bar chart"], { chart: 1, what: ["हर कैटेगरी की तुलना", "a comparison of the categories"] }],
    ["best-chart", ["3 सही चार्ट सुझाओ", "Suggest 3 good charts"], {}],
    ["summary", ["5 पॉइंट में समरी", "Summary in 5 points"], {}],
    ["image-to-table", ["बिल की फोटो से टेबल", "Bill photo to table"], { columns: ["सामान, मात्रा, दाम", "item, quantity, price"] }],
    ["slides", ["8 स्लाइड की प्रेज़ेंटेशन", "8-slide presentation"], {}],

    ["email", ["छुट्टी का ईमेल", "Leave request email"], { about: ["तबीयत ठीक नहीं है, आज की छुट्टी चाहिए", "I am unwell and need today off"] }],
    ["resume", ["डेवलपर का रिज़्यूमे सुधारो", "Improve a developer resume"], { role: ["सॉफ्टवेयर डेवलपर", "software developer"] }],
    ["interview", [".NET इंटरव्यू की प्रैक्टिस", ".NET interview practice"], { role: [".NET डेवलपर", ".NET developer"] }],
    ["explain", ["AI को आसान भाषा में समझाओ", "Explain AI simply"], { topic: ["आर्टिफिशियल इंटेलिजेंस", "artificial intelligence"] }],
    ["fix-code", ["C# कोड की गलती ठीक करो", "Fix a C# error"], { error: ["चलाने पर एरर आता है, एरर का मैसेज कोड के साथ दिया है", "it gives an error when I run it; the message is included with the code"] }]
  ].map(([id, t, set]) => ({ id, t, set }));
  if (typeof module !== "undefined" && module.exports) module.exports = ready;
  else root.ReadyData = ready;
})(this);
