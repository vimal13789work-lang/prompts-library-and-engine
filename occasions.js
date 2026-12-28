/* Ready prompts for birthdays, weddings, daily greetings and seasons. Complete text, nothing to fill in. */
(function (root) {
  const O = (id, cat, need, k, t, hi, en) => ({ id: "o-" + id, cat, need, k: "mauka occasion " + k, t, hi, en, s: {}, pack: "occasion", isNew: true });
  const data = [
    O("birthday", "image", "", "janamdin birthday", ["जन्मदिन का कार्ड", "Birthday card"],
      "जन्मदिन का एक कार्ड बनाओ, चौकोर 1:1। गुब्बारे, केक और रंगीन कागज़ की लड़ियाँ हों। ऊपर बड़े अक्षरों में ठीक यही लिखो: “जन्मदिन मुबारक”। नाम और फोटो लगाने के लिए बीच में साफ खाली जगह छोड़ो।",
      "Create a birthday card, square 1:1, with balloons, a cake and paper streamers. At the top, in large letters, write exactly: “Happy Birthday”. Leave a clean empty space in the middle for a name and photo."),
    O("birthday-photo", "photo", "photo", "janamdin birthday", ["अपनी फोटो जन्मदिन वाली", "Birthday version of your photo"],
      "इस फोटो को जन्मदिन की पार्टी वाली बनाओ। पीछे गुब्बारे, रोशनी की लड़ियाँ और मेज़ पर केक जोड़ो। चेहरा, हाव-भाव और कपड़े बिल्कुल मत बदलो। नतीजा असली फोटो जैसा लगे।",
      "Turn this photo into a birthday party scene. Add balloons, string lights and a cake on a table behind the person. Do not change the face, expression or clothes. The result should look like a real photo."),
    O("wedding-card", "image", "", "shaadi wedding invitation nimantran card", ["शादी का निमंत्रण पत्र", "Wedding invitation"],
      "भारतीय शादी के निमंत्रण पत्र का डिज़ाइन बनाओ, खड़ा 5:7। मैरून और सुनहरा रंग, किनारों पर मोर और फूलों की बारीक नक्काशी। ऊपर ठीक यही लिखो: “शुभ विवाह”। नाम, तारीख और जगह के लिए बीच का बड़ा हिस्सा खाली छोड़ो, उसमें कुछ मत लिखो।",
      "Design an Indian wedding invitation, vertical 5:7, in maroon and gold, with fine peacock and flower patterns along the edges. At the top write exactly: “Wedding Invitation”. Leave a large empty area in the middle for names, date and venue, with no text in it."),
    O("anniversary", "image", "", "saalgirah anniversary", ["सालगिरह का कार्ड", "Anniversary card"],
      "शादी की सालगिरह का एक सादा और सुंदर कार्ड बनाओ, चौकोर 1:1। गुलाब, मोमबत्तियाँ और नरम सुनहरी रोशनी हो। ठीक यही लिखो: “सालगिरह मुबारक”। बीच में दो नामों के लिए खाली जगह छोड़ो।",
      "Create a simple, elegant wedding anniversary card, square 1:1, with roses, candles and soft golden light. Write exactly: “Happy Anniversary”. Leave space in the middle for two names."),
    O("house", "image", "", "griha pravesh invitation nimantran", ["गृह प्रवेश का निमंत्रण", "Housewarming invitation"],
      "गृह प्रवेश के निमंत्रण का डिज़ाइन बनाओ, खड़ा 4:5। आम के पत्तों का तोरण, कलश, रंगोली और एक सुंदर दरवाज़ा हो। ऊपर ठीक यही लिखो: “गृह प्रवेश”। नीचे पते और समय के लिए खाली जगह छोड़ो।",
      "Design a housewarming invitation, vertical 4:5, with a mango-leaf toran, a kalash, rangoli and a beautiful front door. At the top write exactly: “Griha Pravesh”. Leave space at the bottom for the address and time."),
    O("morning", "image", "", "good morning suprabhat", ["सुप्रभात वाली इमेज", "Good morning image"],
      "सुबह की शुभकामना वाली इमेज बनाओ, चौकोर 1:1। नदी के ऊपर उगता सूरज, हल्की धुंध और चाय का कप हो। साफ अक्षरों में ठीक यही लिखो: “सुप्रभात”। रंग शांत हों।",
      "Create a good morning image, square 1:1: the sun rising over a river, light mist and a cup of tea. In clear letters write exactly: “Good Morning”. Use calm colours."),
    O("quote", "image", "", "suvichar quote thought", ["सुविचार वाली इमेज", "Thought for the day image"],
      "आज के सुविचार के लिए इमेज बनाओ, चौकोर 1:1। पहले मेहनत और धीरज पर 12 शब्दों से छोटी एक मौलिक लाइन सोचो, फिर उसे सादे, हल्के बैकग्राउंड पर बड़े साफ अक्षरों में लिखो। किसी मशहूर व्यक्ति का नाम मत लगाओ।",
      "Create a thought-for-the-day image, square 1:1. First write one original line about hard work and patience, under 12 words, then set it in large clear letters on a plain, light background. Do not credit it to any famous person."),
    O("winter", "photo", "photo", "sardi winter barf mausam", ["फोटो को सर्दी वाली बनाओ", "Winter version of your photo"],
      "इस फोटो में सर्दी का मौसम दिखाओ। हल्की गिरती बर्फ, धुंध और ठंडी सुबह की रोशनी जोड़ो। चेहरा, पोज़ और कपड़े मत बदलो। नतीजा असली फोटो जैसा लगे।",
      "Make it winter in this photo. Add light falling snow, mist and cold morning light. Do not change the face, pose or clothes. The result should look like a real photo."),
    O("monsoon", "photo", "photo", "barish monsoon rain mausam", ["फोटो में बारिश लाओ", "Add monsoon rain"],
      "इस फोटो में मानसून का मौसम दिखाओ। हल्की बारिश, गीली ज़मीन पर परछाईं और गहरे हरे पेड़ जोड़ो। चेहरा, पोज़ और कपड़े मत बदलो। नतीजा असली फोटो जैसा लगे।",
      "Make it monsoon season in this photo. Add light rain, reflections on wet ground and deep green trees. Do not change the face, pose or clothes. The result should look like a real photo."),
    O("spring", "image", "", "basant spring phool mausam", ["वसंत का नज़ारा", "Spring scene"],
      "पहाड़ी गाँव में वसंत का रियलिस्टिक नज़ारा बनाओ, 16:9। खिले हुए बुरांश, सीढ़ीदार खेत और दूर बर्फ वाली चोटियाँ हों। सुबह की नरम रोशनी। कोई लिखावट नहीं।",
      "Create a realistic spring scene in a Himalayan village, 16:9, with rhododendrons in bloom, terraced fields and distant snowy peaks. Soft morning light. No text."),
    O("thanks", "write", "", "dhanyavad thank you", ["धन्यवाद संदेश", "Thank-you messages"],
      "धन्यवाद के 5 छोटे संदेश लिखो: तोहफे के लिए, मदद के लिए, जन्मदिन की बधाई के जवाब में, मेहमानों के लिए, और किसी सीनियर के लिए। हर एक 25 शब्दों से कम, भाषा सरल और सच्ची।",
      "Write 5 short thank-you messages: for a gift, for help, in reply to birthday wishes, for guests, and for a senior colleague. Keep each under 25 words, simple and sincere.")
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.OccasionData = data;
})(this);
