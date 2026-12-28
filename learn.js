/* The "Learn" tab. Every text is [Hindi, English]. */
(function (root) {
  const data = {
    lessons: [
      [["1. प्रॉम्प्ट क्या है", "1. What a prompt is"], ["प्रॉम्प्ट वह बात है जो तुम AI को लिखते हो। AI उतना ही जानता है जितना तुमने लिखा। वह तुम्हारा मन, तुम्हारा शहर या तुम्हारा काम अपने आप नहीं जानता।", "A prompt is what you write to an AI. The AI only knows what you put there. It does not know your mind, your town or your job."]],
      [["2. एक साफ काम दो", "2. Give one clear task"], ["“कुछ अच्छा लिखो” की जगह “50 शब्दों का धन्यवाद संदेश लिखो” कहो। क्रिया से शुरू करो: लिखो, बनाओ, बदलो, समझाओ।", "Instead of “write something nice”, say “write a 50-word thank-you message”. Start with a verb: write, make, change, explain."]],
      [["3. पीछे की बात बताओ", "3. Give the background"], ["किसके लिए है, कहाँ लगेगा, और क्यों चाहिए। एक-दो लाइन काफी हैं। इसी से जवाब तुम्हारे काम का बनता है।", "Who it is for, where it will be used and why you need it. One or two lines are enough. This is what makes the answer fit you."]],
      [["4. नतीजे की शक्ल बताओ", "4. Describe the result"], ["टेबल चाहिए या पॉइंट, कितने शब्द, इमेज का साइज़ क्या हो। जो नहीं बताओगे, वह AI अपनी मर्ज़ी से चुनेगा।", "Table or bullet points, how many words, what image size. Whatever you leave out, the AI chooses for you."]],
      [["5. हदें तय करो", "5. Set limits"], ["क्या नहीं बदलना, क्या नहीं लिखना। फोटो में “चेहरा मत बदलो” और रिपोर्ट में “संख्या मत गढ़ो” सबसे काम की लाइनें हैं।", "What not to change and what not to write. “Do not change the face” for photos and “do not make up numbers” for reports are the most useful lines."]],
      [["6. देखो और सुधारो", "6. Look and improve"], ["पहला जवाब आखिरी नहीं होता। एक बार में एक ही चीज़ बदलो और बताओ कि क्या गलत लगा। सब कुछ दोबारा मत लिखो।", "The first answer is not the last. Change one thing at a time and say what felt wrong. Do not rewrite everything."]]
    ],
    pairs: [
      { bad: ["फोटो अच्छी कर दो", "make the photo better"], good: ["इस फोटो की रोशनी बढ़ाओ और बैकग्राउंड हल्का धुंधला करो। चेहरा और कपड़े मत बदलो।", "Brighten this photo and blur the background slightly. Do not change the face or clothes."], why: ["“अच्छी” का मतलब सबके लिए अलग है। दूसरे में साफ है कि क्या बदलना है और क्या नहीं।", "“Better” means something different to everyone. The second says what to change and what to leave alone."] },
      { bad: ["ईमेल लिखो छुट्टी का", "write leave email"], good: ["मैनेजर को 80 शब्दों का विनम्र ईमेल लिखो: शुक्रवार की छुट्टी चाहिए, काम गुरुवार तक पूरा कर दूँगा।", "Write a polite 80-word email to my manager: I need Friday off and will finish my work by Thursday."], why: ["किसको, कितना लंबा और असली बात, तीनों मिल गए।", "It says who it is for, how long it should be and the actual message."] },
      { bad: ["चार्ट बनाओ", "make a chart"], good: ["इस फाइल से महीने के हिसाब से बिक्री का बार चार्ट बनाओ। हर बार पर संख्या लिखो। संख्या सिर्फ़ फाइल से लो।", "Make a bar chart of sales by month from this file. Label each bar. Take numbers only from the file."], why: ["चार्ट का टाइप, डेटा और गलती रोकने वाली शर्त दी गई है।", "It gives the chart type, the data and a rule that prevents mistakes."] },
      { bad: ["गेम का सीन", "game scene"], good: ["रेसिंग गेम के लिए रेगिस्तान का नज़ारा, 16:9, सूर्यास्त की रोशनी, सड़क साफ दिखे। कोई गाड़ी या लिखावट नहीं।", "A desert scene for a racing game, 16:9, sunset light, with the road clearly visible. No cars or text."], why: ["जगह, साइज़, रोशनी और क्या नहीं चाहिए, सब पता है।", "The place, size, light and what to leave out are all clear."] }
    ],
    mistakes: [
      [["जवाब बहुत आम सा है", "The answer is too general"], ["अपनी असली जानकारी जोड़ो: जगह, लोग, मकसद।", "Add your real details: place, people, purpose."]],
      [["AI ने गलत तथ्य लिख दिया", "The AI stated a wrong fact"], ["लिखो: “जो पक्का न हो, उसके आगे [जाँचो] लिखो।” ज़रूरी बात खुद जाँचो।", "Write: “Mark anything you are not sure of with [check].” Check important facts yourself."]],
      [["फोटो में चेहरा बदल गया", "The face changed in the photo"], ["लिखो: “चेहरे की पहचान और हाव-भाव मत बदलो।” एक बार में एक ही बदलाव माँगो।", "Write: “Do not change the identity or expression.” Ask for one change at a time."]],
      [["इमेज में लिखावट गलत है", "The text in the image is wrong"], ["लिखावट छोटी रखो और “ ” के अंदर दो। न बने तो खाली जगह छुड़वाओ और बाद में खुद लिखो।", "Keep the text short and put it in quotation marks. If it still fails, ask for empty space and add the text yourself."]],
      [["जवाब बहुत लंबा है", "The answer is too long"], ["शब्दों की गिनती दो: “100 शब्दों से कम”।", "Give a word count: “under 100 words”."]],
      [["एक साथ बहुत काम माँगे", "Too many tasks at once"], ["काम को स्टेप में बाँटो। “मेरा” टैब में चेन बनाकर रख सकते हो।", "Split it into steps. You can keep them as a chain in the “Mine” tab."]]
    ],
    which: [
      [["फोटो बदलना या नई इमेज", "Editing photos or making images"], "ChatGPT, Gemini"],
      [["फोटो से वीडियो", "Turning a photo into video"], "Gemini"],
      [["लंबे डॉक्यूमेंट समझना", "Understanding long documents"], "Claude, Gemini, ChatGPT"],
      [["कोड लिखना और ठीक करना", "Writing and fixing code"], "Claude, ChatGPT, Gemini"],
      [["ईमेल, रिज़्यूमे और लेख", "Emails, resumes and articles"], "Claude, ChatGPT, Gemini"],
      [["बिना इंटरनेट, अपने कंप्यूटर पर", "Offline, on your own computer"], "Ollama"]
    ],
    glossary: [
      [["प्रॉम्प्ट", "Prompt"], ["AI को लिखी गई बात।", "What you write to an AI."]],
      [["मॉडल", "Model"], ["वह AI जो जवाब बनाता है, जैसे Gemini या GPT।", "The AI that produces the answer, such as Gemini or GPT."]],
      [["LLM", "LLM"], ["बहुत सारे टेक्स्ट से सीखा हुआ भाषा वाला मॉडल।", "A language model trained on a very large amount of text."]],
      [["टोकन", "Token"], ["शब्द का छोटा टुकड़ा। लिमिट और खर्च इसी से गिने जाते हैं।", "A small piece of a word. Limits and costs are counted in tokens."]],
      [["कॉन्टेक्स्ट", "Context"], ["वह जानकारी जो AI को जवाब देते समय दिखती है।", "The information the AI can see while answering."]],
      [["हैलुसिनेशन", "Hallucination"], ["जब AI भरोसे के साथ गलत बात बता दे।", "When an AI confidently states something false."]],
      [["API key", "API key"], ["तुम्हारी निजी चाबी, जिससे कोई ऐप तुम्हारे नाम से AI चलाता है। किसी को मत दो।", "Your private key that lets an app use an AI in your name. Do not share it."]],
      [["आस्पेक्ट रेशियो", "Aspect ratio"], ["चौड़ाई और ऊँचाई का अनुपात, जैसे 9:16 खड़ी रील के लिए।", "Width compared to height, such as 9:16 for a vertical reel."]],
      [["प्रॉम्प्ट चेन", "Prompt chain"], ["बड़े काम को छोटे प्रॉम्प्ट में बाँटकर एक के बाद एक चलाना।", "Splitting a big job into small prompts run one after another."]],
      [["RAG", "RAG"], ["पहले सही जानकारी ढूँढना, फिर उसे AI को देकर जवाब बनवाना।", "Finding the right information first, then giving it to the AI to answer from."]]
    ],
    quiz: [
      { q: ["कौन सा प्रॉम्प्ट सबसे साफ है?", "Which prompt is the clearest?"], o: [["दिवाली पर कुछ बनाओ", "Make something for Diwali"], ["दिवाली का 1:1 पोस्टर बनाओ, ऊपर “शुभ दीपावली” लिखो", "Make a 1:1 Diwali poster with “Happy Diwali” at the top"], ["बहुत ही सुंदर और शानदार पोस्टर बनाओ", "Make a very beautiful, amazing poster"]], a: 1, w: ["इसमें काम, साइज़ और लिखावट तीनों हैं।", "It gives the task, the size and the text."] },
      { q: ["फोटो बदलवाते समय चेहरा बचाने के लिए क्या लिखोगे?", "What protects the face when editing a photo?"], o: [["फोटो अच्छी बनाओ", "Make the photo nice"], ["चेहरे की पहचान और हाव-भाव मत बदलो", "Do not change the identity or expression"], ["जल्दी करो", "Do it quickly"]], a: 1, w: ["साफ हद बताने से AI को पता रहता है कि क्या नहीं छूना है।", "A clear limit tells the AI what to leave alone."] },
      { q: ["हैलुसिनेशन क्या है?", "What is a hallucination?"], o: [["AI का धीमा चलना", "The AI running slowly"], ["AI का भरोसे के साथ गलत बात बताना", "The AI confidently stating something false"], ["इमेज का धुंधला होना", "A blurry image"]], a: 1, w: ["इसलिए ज़रूरी तथ्य खुद जाँचने चाहिए।", "That is why important facts need checking."] },
      { q: ["जवाब बहुत लंबा आ रहा है। क्या करोगे?", "The answer is too long. What do you do?"], o: [["लिखोगे “100 शब्दों से कम”", "Write “under 100 words”"], ["वही प्रॉम्प्ट दोबारा भेजोगे", "Send the same prompt again"], ["बड़े अक्षरों में लिखोगे", "Write in capital letters"]], a: 0, w: ["गिनती देने से लंबाई काबू में रहती है।", "A number keeps the length under control."] },
      { q: ["API key किसके साथ बाँटनी चाहिए?", "Who should you share your API key with?"], o: [["दोस्तों के साथ", "Friends"], ["किसी के साथ नहीं", "Nobody"], ["सोशल मीडिया पर", "Social media"]], a: 1, w: ["key से कोई भी तुम्हारे नाम पर AI चला सकता है।", "Anyone with it can use the AI in your name."] }
    ],
    challenges: [
      ["“गाँव की सुबह” पर एक इमेज प्रॉम्प्ट लिखो जिसमें रोशनी, साइज़ और कैमरा तीनों हों।", "Write an image prompt for “a village morning” that includes light, size and camera."],
      ["एक खराब प्रॉम्प्ट लो और उसमें सिर्फ़ एक लाइन जोड़कर सुधारो।", "Take a weak prompt and improve it by adding just one line."],
      ["किसी कठिन विषय को 10 साल के बच्चे के लिए समझाने वाला प्रॉम्प्ट लिखो।", "Write a prompt that explains a hard topic to a 10-year-old."],
      ["ऐसा प्रॉम्प्ट लिखो जिसमें AI पहले तुमसे 3 सवाल पूछे।", "Write a prompt that makes the AI ask you 3 questions first."],
      ["40 शब्दों से छोटा प्रॉम्प्ट लिखो जिसकी जाँच में 80 या ज़्यादा अंक आएँ।", "Write a prompt under 40 words that scores 80 or more in the check."],
      ["एक ही इमेज का प्रॉम्प्ट हिंदी और अंग्रेज़ी दोनों में लिखो और नतीजे मिलाओ।", "Write the same image prompt in Hindi and English and compare the results."],
      ["किसी बड़े काम को 3 स्टेप की चेन में बाँटो।", "Split a big job into a 3-step chain."]
    ],
    why: {
      photo: ["इसमें लिखा है कि क्या बदलना है और क्या नहीं। चेहरे वाली शर्त सबसे ज़रूरी है, क्योंकि AI अक्सर चेहरा बदल देता है।", "It says what to change and what to leave alone. The rule about the face matters most, because AI often alters faces."],
      image: ["साइज़, लिखावट और खाली जगह पहले से तय है। “ ” के अंदर दी गई लिखावट सही बनने की संभावना ज़्यादा होती है।", "The size, text and empty space are decided in advance. Text given in quotation marks is more likely to come out right."],
      video: ["एक हलचल और एक कैमरा दिया गया है। छोटे वीडियो में ज़्यादा चीज़ें माँगने पर तस्वीर बिगड़ती है।", "It gives one movement and one camera. Asking for too much in a short video makes the picture break down."],
      game: ["स्टाइल और बैकग्राउंड साफ है, इसलिए नतीजा गेम में लगाना आसान रहता है।", "The style and background are clear, so the result is easy to use in a game."],
      doc: ["AI को कहा गया है कि संख्या सिर्फ़ फाइल से ले। इससे मनगढ़ंत आँकड़े कम होते हैं।", "The AI is told to take numbers only from the file, which reduces invented figures."],
      write: ["किसके लिए, कितना लंबा और क्या नहीं लिखना, तीनों तय हैं। इसलिए जवाब सीधे काम का आता है।", "It sets who it is for, how long it is and what to avoid, so the answer is usable straight away."],
      mine: ["यह तुम्हारा अपना टेम्पलेट है।", "This is your own template."]
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.LearnData = data;
})(this);
