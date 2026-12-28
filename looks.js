/* Extra choices for "build your own prompt" and the multi-step workflows. Pairs are [Hindi, English]. */
(function (root) {
  const looks = {
    camera: { l: ["कैमरा", "Camera"], o: [["क्लोज़-अप", "close-up"], ["पूरा शरीर", "full body shot"], ["ऊपर से", "seen from above"], ["नीचे से", "low angle"], ["वाइड शॉट", "wide shot"], ["85mm लेंस, धुंधला बैकग्राउंड", "85mm lens, blurred background"], ["मैक्रो लेंस", "macro lens"]] },
    light: { l: ["रोशनी", "Light"], o: [["सुबह की नरम रोशनी", "soft morning light"], ["सूर्यास्त की सुनहरी रोशनी", "golden sunset light"], ["स्टूडियो की रोशनी", "studio lighting"], ["खिड़की की रोशनी", "window light"], ["नीऑन रोशनी", "neon light"], ["मोमबत्ती की रोशनी", "candlelight"]] },
    style: { l: ["आर्ट स्टाइल", "Art style"], o: [["रियलिस्टिक फोटो", "realistic photo"], ["वॉटरकलर", "watercolour"], ["पेंसिल स्केच", "pencil sketch"], ["3D कार्टून", "3D cartoon"], ["पिक्सल आर्ट", "pixel art"], ["मधुबनी", "Madhubani"], ["ऑयल पेंटिंग", "oil painting"], ["फ्लैट इलस्ट्रेशन", "flat illustration"]] },
    palette: { l: ["रंग", "Colours"], swatch: [["#e4572e", "#ffc857", "#7a1f2b"], ["#2a5d8f", "#7fb7d6", "#dfeef7"], ["#2f6b3a", "#a3c47c", "#7a5230"], ["#f4b6c2", "#cfe3d4", "#f7e6a8"], ["#111111", "#888888", "#ffffff"], ["#ff9933", "#ffffff", "#138808"]],
      o: [["गर्म: नारंगी, पीला, मैरून", "warm: orange, yellow, maroon"], ["ठंडे: नीला और आसमानी", "cool: blue and sky blue"], ["मिट्टी वाले: हरा और भूरा", "earthy: green and brown"], ["हल्के पेस्टल", "soft pastels"], ["ब्लैक एंड व्हाइट", "black and white"], ["केसरिया, सफेद, हरा", "saffron, white, green"]] },
    size: { l: ["साइज़", "Size"], o: [["1:1 (पोस्ट)", "1:1 (post)"], ["9:16 (स्टेटस, रील)", "9:16 (status, reel)"], ["16:9 (YouTube)", "16:9 (YouTube)"], ["4:5 (Instagram)", "4:5 (Instagram)"], ["A4 (प्रिंट)", "A4 (print)"]] }
  };
  const lengths = [["सामान्य", "Normal", "", ""], ["छोटा जवाब", "Short answer", "जवाब छोटा रखो, 100 शब्दों से कम", "Keep the answer short, under 100 words"], ["विस्तार से", "In detail", "हर हिस्सा उदाहरण के साथ विस्तार से दो", "Cover every part in detail, with examples"]];
  const chains = [
    { t: ["वीडियो: आइडिया से अपलोड तक", "Video: from idea to upload"], steps: [
      ["मेरे चैनल का विषय है [विषय]। 5 वीडियो के आइडिया दो और हर एक के लिए बताओ कि कौन देखेगा।", "My channel is about [topic]. Give 5 video ideas and say who would watch each one."],
      ["आइडिया नंबर [नंबर] चुनता हूँ। इसकी 5 मिनट की स्क्रिप्ट लिखो, बोलने की लाइन और स्क्रीन अलग कॉलम में।", "I choose idea number [number]. Write a 5-minute script with spoken lines and visuals in separate columns."],
      ["इसी स्क्रिप्ट के लिए 5 टाइटल और थंबनेल पर लिखने के लिए 3 शब्दों की 3 लाइनें दो।", "For this script, give 5 titles and 3 three-word lines for the thumbnail."],
      ["अब डिस्क्रिप्शन, 3 हैशटैग और 10 टैग लिखो।", "Now write the description, 3 hashtags and 10 tags."]] },
    { t: ["नौकरी: विज्ञापन से इंटरव्यू तक", "Job: from advert to interview"], steps: [
      ["यह नौकरी का विज्ञापन है: [विज्ञापन]। इसमें से 6 सबसे ज़रूरी स्किल निकालो।", "Here is a job advert: [advert]. Pick out the 6 most important skills."],
      ["यह मेरा रिज़्यूमे है: [रिज़्यूमे]। बताओ कि उन 6 में से कौन सी स्किल दिखती है और कौन सी नहीं। कुछ गढ़ो मत।", "Here is my resume: [resume]. Say which of those 6 skills it shows and which it does not. Do not invent anything."],
      ["जो स्किल मेरे पास है पर साफ नहीं दिखती, उसके लिए रिज़्यूमे की लाइनें सुधारो।", "For skills I have but do not show clearly, improve the resume lines."],
      ["अब इसी नौकरी के लिए 8 इंटरव्यू सवाल पूछो, एक बार में एक।", "Now ask me 8 interview questions for this job, one at a time."]] },
    { t: ["सॉफ्टवेयर: सोच से कोड तक", "Software: from idea to code"], steps: [
      ["मुझे यह बनाना है: [आइडिया]। कोड लिखने से पहले वे सवाल पूछो जिनके बिना डिज़ाइन गलत हो सकता है।", "I want to build: [idea]. Before any code, ask the questions without which the design could be wrong."],
      ["मेरे जवाब: [जवाब]। अब सबसे छोटा वर्ज़न बताओ जो काम का हो, और उसके हिस्से।", "My answers: [answers]. Now describe the smallest useful version and its parts."],
      ["पहले हिस्से का कोड और उसके टेस्ट लिखो।", "Write the code and tests for the first part."],
      ["इस कोड का खुद रिव्यू करो और सबसे गंभीर 3 समस्याएँ ठीक करो।", "Review this code yourself and fix the 3 most serious problems."]] }
  ];
  const data = { looks, lengths, chains };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.LookData = data;
})(this);
