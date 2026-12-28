/* Suggestions for "build your own prompt", per category. Every pair is [Hindi, English].
   role / output: the first one is chosen by default. rules: the first `on` rules start ticked. */
(function (root) {
  const NO_TEXT = ["तस्वीर में कोई लिखावट या लोगो मत डालो", "Do not add any text or logos"];
  const ASK = ["कोई ज़रूरी जानकारी न हो तो पहले मुझसे पूछो", "If important information is missing, ask me first"];
  const NO_GUESS = ["अपनी तरफ से कोई तथ्य या संख्या मत गढ़ो", "Do not make up any facts or numbers"];
  const builder = {
    photo: { on: 2,
      role: [["अनुभवी फोटो एडिटर", "an experienced photo editor"], ["पुरानी फोटो ठीक करने वाला विशेषज्ञ", "a photo restoration expert"], ["पोर्ट्रेट फोटोग्राफर", "a portrait photographer"]],
      context: ["यह मेरे माता-पिता की शादी की पुरानी फोटो है", "this is an old photo from my parents' wedding"],
      action: [["इस फोटो को रियलिस्टिक बनाओ", "Make this photo realistic"], ["पुरानी फोटो को साफ और रंगीन करो", "Clean up and colour this old photo"], ["सिर्फ़ बैकग्राउंड बदलो", "Change only the background"]],
      output: [["हाई रेज़ोल्यूशन, फ्रेमिंग पहले जैसी", "High resolution, same framing as the original"], ["पोर्ट्रेट, 4:5", "Portrait, 4:5"], ["चौकोर, 1:1", "Square, 1:1"]],
      rules: [["चेहरे की पहचान और हाव-भाव मत बदलो", "Do not change the person's identity or expression"], ["त्वचा को प्लास्टिक जैसा चिकना मत करो", "Do not smooth the skin until it looks like plastic"], ["कपड़े और पोज़ वही रखो", "Keep the same clothes and pose"], NO_TEXT] },
    image: { on: 1,
      role: [["ग्राफिक डिज़ाइनर", "a graphic designer"], ["इलस्ट्रेटर", "an illustrator"], ["विज्ञापन फोटोग्राफर", "an advertising photographer"]],
      context: ["ऋषिकेश में मेरे नए कैफ़े के लिए चाहिए", "it is for my new cafe in Rishikesh"],
      action: [["एक पोस्टर बनाओ", "Create a poster"], ["एक लोगो बनाओ", "Design a logo"], ["एक सोशल मीडिया पोस्ट बनाओ", "Create a social media post"]],
      output: [["चौकोर, 1:1", "Square, 1:1"], ["खड़ा, 9:16", "Vertical, 9:16"], ["A4, प्रिंट के लिए", "A4, for print"]],
      rules: [["लिखावट की स्पेलिंग ठीक वैसी रखो जैसी मैंने दी है", "Spell any text exactly as I gave it"], ["ज़्यादा से ज़्यादा तीन रंग", "Three colours at most"], ["किसी मौजूदा ब्रांड जैसा मत बनाओ", "Do not resemble any existing brand"], NO_TEXT] },
    video: { on: 2,
      role: [["वीडियो डायरेक्टर", "a video director"], ["एनिमेटर", "an animator"], ["रील बनाने वाला क्रिएटर", "a short-video creator"]],
      context: ["Instagram रील के लिए चाहिए", "it is for an Instagram reel"],
      action: [["इस फोटो से रियलिस्टिक वीडियो बनाओ", "Create a realistic video from this photo"], ["कुदरती नज़ारे का वीडियो बनाओ", "Create a video of a natural landscape"], ["रील की स्क्रिप्ट लिखो", "Write a script for a reel"]],
      output: [["8 सेकंड, 9:16", "8 seconds, 9:16"], ["5 सेकंड, 16:9", "5 seconds, 16:9"], ["30 सेकंड, 9:16", "30 seconds, 9:16"]],
      rules: [["चेहरा और कपड़े पूरे वीडियो में एक जैसे रहें", "Keep faces and clothes consistent throughout"], ["अचानक कट मत लगाओ", "No sudden cuts"], ["कैमरा धीरे चले", "Move the camera slowly"], ["कोई लिखावट या लोगो मत डालो", "Do not add any text or logos"]] },
    game: { on: 2,
      role: [["गेम आर्टिस्ट", "a game artist"], ["3D मॉडलर", "a 3D modeller"], ["गेम डेवलपर", "a game developer"]],
      context: ["मोबाइल पर चलने वाला एडवेंचर गेम है", "it is an adventure game for phones"],
      action: [["एक 3D चीज़ बनाओ", "Create a 3D object"], ["गेम का नेचुरल बैकग्राउंड बनाओ", "Create a natural background for the game"], ["एक मौलिक किरदार बनाओ", "Create an original character"]],
      output: [["लो-पॉली स्टाइल, सादा बैकग्राउंड", "Low-poly style on a plain background"], ["रियलिस्टिक, 16:9", "Realistic, 16:9"], ["एक ही HTML फाइल", "A single HTML file"]],
      rules: [["किसी मौजूदा गेम के किरदार जैसा मत बनाओ", "Do not resemble characters from existing games"], ["स्टाइल शुरू से आखिर तक एक जैसा रखो", "Keep one consistent style"], ["मोबाइल पर हल्का चले", "Keep it light enough for phones"], NO_TEXT] },
    doc: { on: 2,
      role: [["डेटा एनालिस्ट", "a data analyst"], ["रिपोर्ट लिखने वाला", "a report writer"], ["अकाउंटेंट", "an accountant"]],
      context: ["यह मेरी दुकान का महीने का हिसाब है", "these are my shop's monthly accounts"],
      action: [["इस डेटा का पाई चार्ट बनाओ", "Make a pie chart from this data"], ["इस डॉक्यूमेंट की समरी दो", "Summarise this document"], ["इस डेटा में सबसे ज़रूरी बातें ढूँढो", "Find the most important points in this data"]],
      output: [["चार्ट और नीचे डेटा की टेबल", "A chart with the data table below it"], ["5 छोटे पॉइंट", "5 short points"], ["एक पेज की रिपोर्ट", "A one-page report"]],
      rules: [NO_GUESS, ["डेटा में गड़बड़ी दिखे तो बताओ", "Tell me about any errors in the data"], ["आसान भाषा में लिखो", "Use simple language"], ASK] },
    write: { on: 2,
      role: [["अनुभवी लेखक", "an experienced writer"], ["करियर कोच", "a career coach"], ["सीनियर सॉफ्टवेयर डेवलपर", "a senior software developer"], ["धैर्य वाला शिक्षक", "a patient teacher"]],
      context: ["मुझे सोमवार तक अपने मैनेजर को भेजना है", "I need to send it to my manager by Monday"],
      action: [["एक ईमेल लिखो", "Write an email"], ["मेरा रिज़्यूमे सुधारो", "Improve my resume"], ["मुझे यह विषय समझाओ", "Explain this topic to me"]],
      output: [["150 शब्दों से कम", "Under 150 words"], ["पॉइंट में", "Bullet points"], ["टेबल में", "A table"]],
      rules: [NO_GUESS, ["आसान भाषा में लिखो", "Use simple language"], ["बनावटी या बढ़ा-चढ़ाकर मत लिखो", "Do not exaggerate or sound artificial"], ASK] }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = builder;
  else root.BuilderData = builder;
})(this);
