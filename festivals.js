/* Festivals and the ready prompts made for each one.
   on: "MM-DD" for a fixed date, or { year: "MM-DD" } when it moves. Add next year's dates here.
   A date may be a pair when calendars differ by a day.
   Moving dates for 2027 were checked in December 2026 against the central holiday list,
   the Uttarakhand holiday list and a panchang calendar. Eid depends on the moon. */
(function (root) {
  const F = (id, t, on, wish, look, k) => ({ id, t, on, wish, look, k: k || id });
  const festivals = [
    F("new-year", ["नया साल", "New Year"], "01-01", ["नया साल मुबारक", "Happy New Year"], ["आतिशबाज़ी, सुनहरी चमक और रात का आसमान", "fireworks, golden sparkle and a night sky"], "naya saal"),
    F("lohri", ["लोहड़ी", "Lohri"], "01-13", ["लोहड़ी की लख-लख बधाइयाँ", "Happy Lohri"], ["अलाव, मूँगफली, रेवड़ी और सरसों का खेत", "a bonfire, peanuts, rewri sweets and a mustard field"]),
    F("makar-sankranti", ["मकर संक्रांति", "Makar Sankranti"], { 2027: ["01-14", "01-15"] }, ["मकर संक्रांति की शुभकामनाएँ", "Happy Makar Sankranti"], ["रंगीन पतंगें, तिल के लड्डू और चमकता सूरज", "colourful kites, sesame laddoos and a bright sun"], "khichdi uttarayan ghughutiya patang"),
    F("republic-day", ["गणतंत्र दिवस", "Republic Day"], "01-26", ["गणतंत्र दिवस की शुभकामनाएँ", "Happy Republic Day"], ["केसरिया, सफेद और हरे रंग की पट्टियाँ और उड़ते कबूतर", "bands of saffron, white and green with doves in flight"], "26 january"),
    F("vasant-panchami", ["वसंत पंचमी", "Vasant Panchami"], { 2027: "02-11" }, ["वसंत पंचमी की शुभकामनाएँ", "Happy Vasant Panchami"], ["वीणा, किताबें, पीले फूल और सरसों", "a veena, books, yellow flowers and mustard blossom"], "basant saraswati"),
    F("shivratri", ["महाशिवरात्रि", "Maha Shivratri"], { 2027: "03-06" }, ["महाशिवरात्रि की शुभकामनाएँ", "Happy Maha Shivratri"], ["कैलाश पर्वत, त्रिशूल, डमरू और चाँदनी", "Mount Kailash, a trishul, a damru and moonlight"], "shiv bholenath"),
    F("womens-day", ["महिला दिवस", "Women's Day"], "03-08", ["महिला दिवस की शुभकामनाएँ", "Happy Women's Day"], ["अलग-अलग काम करती महिलाओं की आकृतियाँ और फूल", "silhouettes of women in different jobs, with flowers"]),
    F("eid", ["ईद-उल-फितर", "Eid al-Fitr"], { 2027: "03-10" }, ["ईद मुबारक", "Eid Mubarak"], ["चाँद, सितारे, लालटेन और मस्जिद की आकृति", "a crescent moon, stars, lanterns and a mosque silhouette"], "eid"),
    F("phool-dei", ["फूलदेई", "Phool Dei"], { 2027: ["03-14", "03-15"] }, ["फूलदेई की शुभकामनाएँ", "Happy Phool Dei"], ["पहाड़ी घर की दहलीज़ पर बुरांश और फ्यूंली के फूल", "rhododendron and yellow fyunli flowers on the doorstep of a hill home"], "phooldei uttarakhand pahadi"),
    F("holi", ["होली", "Holi"], { 2027: ["03-22", "03-23"] }, ["होली की शुभकामनाएँ", "Happy Holi"], ["उड़ता गुलाल, पिचकारी और गुझिया", "flying colour powder, a pichkari and gujiya sweets"], "rang"),
    F("navratri-spring", ["चैत्र नवरात्रि", "Chaitra Navratri"], { 2027: "04-07" }, ["नवरात्रि की शुभकामनाएँ", "Happy Navratri"], ["कलश, नारियल, लाल चुनरी और दीये", "a kalash, coconut, red chunri and diyas"], "navratri gudi padwa"),
    F("baisakhi", ["बैसाखी", "Baisakhi"], "04-14", ["बैसाखी की शुभकामनाएँ", "Happy Baisakhi"], ["गेहूँ का सुनहरा खेत, ढोल और भांगड़ा", "golden wheat fields, a dhol and bhangra"], "vaisakhi"),
    F("ram-navami", ["राम नवमी", "Ram Navami"], { 2027: "04-15" }, ["राम नवमी की शुभकामनाएँ", "Happy Ram Navami"], ["धनुष-बाण, भगवा ध्वज, दीये और मंदिर", "a bow and arrow, a saffron flag, diyas and a temple"], "ram"),
    F("mothers-day", ["मदर्स डे", "Mother's Day"], { 2027: "05-09" }, ["हैप्पी मदर्स डे", "Happy Mother's Day"], ["फूलों का गुलदस्ता और नरम गुलाबी रोशनी", "a bouquet and soft pink light"], "maa mummy"),
    F("bakrid", ["ईद-उल-अज़हा", "Eid al-Adha"], { 2027: "05-17" }, ["ईद-उल-अज़हा मुबारक", "Eid al-Adha Mubarak"], ["चाँद, लालटेन और मस्जिद की आकृति", "a crescent moon, lanterns and a mosque silhouette"], "bakrid eid"),
    F("buddha-purnima", ["बुद्ध पूर्णिमा", "Buddha Purnima"], { 2027: "05-20" }, ["बुद्ध पूर्णिमा की शुभकामनाएँ", "Happy Buddha Purnima"], ["कमल, पूर्णिमा का चाँद और बोधि वृक्ष", "a lotus, a full moon and a bodhi tree"]),
    F("yoga-day", ["योग दिवस", "Yoga Day"], "06-21", ["योग दिवस की शुभकामनाएँ", "Happy Yoga Day"], ["गंगा किनारे सूर्योदय में योग करता व्यक्ति", "a person doing yoga by the Ganga at sunrise"], "rishikesh"),
    F("harela", ["हरेला", "Harela"], { 2027: "07-17" }, ["हरेला की शुभकामनाएँ", "Happy Harela"], ["टोकरी में उगी हरी पौध, पहाड़ और सीढ़ीदार खेत", "green seedlings in a basket, hills and terraced fields"], "uttarakhand pahadi"),
    F("independence-day", ["स्वतंत्रता दिवस", "Independence Day"], "08-15", ["स्वतंत्रता दिवस की शुभकामनाएँ", "Happy Independence Day"], ["केसरिया, सफेद और हरे रंग का आसमान और पतंगें", "a saffron, white and green sky with kites"], "15 august azadi"),
    F("raksha-bandhan", ["रक्षाबंधन", "Raksha Bandhan"], { 2027: "08-17" }, ["रक्षाबंधन की शुभकामनाएँ", "Happy Raksha Bandhan"], ["सजी हुई थाली, राखी, मिठाई और चावल", "a decorated thali with a rakhi, sweets and rice"], "rakhi bhai behen"),
    F("janmashtami", ["जन्माष्टमी", "Janmashtami"], { 2027: "08-25" }, ["जन्माष्टमी की शुभकामनाएँ", "Happy Janmashtami"], ["बाँसुरी, मोरपंख और माखन की मटकी", "a flute, a peacock feather and a pot of butter"], "krishna"),
    F("ganesh-chaturthi", ["गणेश चतुर्थी", "Ganesh Chaturthi"], { 2027: "09-04" }, ["गणेश चतुर्थी की शुभकामनाएँ", "Happy Ganesh Chaturthi"], ["गणेश जी, मोदक, लाल फूल और दूर्वा", "Lord Ganesha, modak, red flowers and durva grass"], "ganpati"),
    F("teachers-day", ["शिक्षक दिवस", "Teachers' Day"], "09-05", ["शिक्षक दिवस की शुभकामनाएँ", "Happy Teachers' Day"], ["किताबें, ब्लैकबोर्ड और फूल", "books, a blackboard and flowers"], "teacher"),
    F("navratri", ["शारदीय नवरात्रि", "Sharad Navratri"], { 2027: "09-30" }, ["नवरात्रि की शुभकामनाएँ", "Happy Navratri"], ["डांडिया, कलश, लाल चुनरी और दीये", "dandiya sticks, a kalash, red chunri and diyas"], "durga puja garba"),
    F("gandhi-jayanti", ["गांधी जयंती", "Gandhi Jayanti"], "10-02", ["गांधी जयंती", "Gandhi Jayanti"], ["चरखा, गोल चश्मा और सफेद कबूतर, कोई चेहरा नहीं", "a spinning wheel, round glasses and a white dove, with no face"]),
    F("dussehra", ["दशहरा", "Dussehra"], { 2027: "10-09" }, ["दशहरा की शुभकामनाएँ", "Happy Dussehra"], ["धनुष-बाण, जलता रावण का पुतला और आतिशबाज़ी", "a bow and arrow, a burning Ravana effigy and fireworks"], "vijayadashami"),
    F("karwa-chauth", ["करवा चौथ", "Karwa Chauth"], { 2027: "10-18" }, ["करवा चौथ की शुभकामनाएँ", "Happy Karwa Chauth"], ["छलनी, चाँद, करवा और मेहंदी", "a sieve, the moon, a karwa pot and mehndi"]),
    F("dhanteras", ["धनतेरस", "Dhanteras"], { 2027: "10-27" }, ["धनतेरस की शुभकामनाएँ", "Happy Dhanteras"], ["सोने के सिक्के, कलश और दीये", "gold coins, a kalash and diyas"]),
    F("diwali", ["दिवाली", "Diwali"], { 2027: "10-29" }, ["शुभ दीपावली", "Happy Diwali"], ["दीये, रंगोली, गेंदे के फूल और रोशनी की लड़ियाँ", "diyas, rangoli, marigolds and strings of lights"], "deepawali deepavali"),
    F("govardhan", ["गोवर्धन पूजा", "Govardhan Puja"], { 2027: "10-30" }, ["गोवर्धन पूजा की शुभकामनाएँ", "Happy Govardhan Puja"], ["गोवर्धन पर्वत, गाय और अन्नकूट", "Govardhan hill, cows and an annakut feast"]),
    F("bhai-dooj", ["भाई दूज", "Bhai Dooj"], { 2027: "10-31" }, ["भाई दूज की शुभकामनाएँ", "Happy Bhai Dooj"], ["तिलक की थाली, मिठाई और दीया", "a tilak thali, sweets and a diya"]),
    F("chhath", ["छठ पूजा", "Chhath Puja"], { 2027: "11-04" }, ["छठ पूजा की शुभकामनाएँ", "Happy Chhath Puja"], ["नदी का घाट, डूबता सूरज, सूप और गन्ना", "a river ghat, the setting sun, a soop basket and sugarcane"]),
    F("igas", ["इगास बग्वाल", "Igas Bagwal"], { 2027: "11-10" }, ["इगास बग्वाल की शुभकामनाएँ", "Happy Igas Bagwal"], ["पहाड़ी गाँव की रात, भैलो की घूमती आग और दीये", "a hill village at night, the spinning fire of bhailo and diyas"], "uttarakhand pahadi"),
    F("childrens-day", ["बाल दिवस", "Children's Day"], "11-14", ["बाल दिवस की शुभकामनाएँ", "Happy Children's Day"], ["गुब्बारे, पतंगें और रंगीन पेंसिल", "balloons, kites and coloured pencils"]),
    F("gurpurab", ["गुरु नानक जयंती", "Guru Nanak Jayanti"], { 2027: "11-14" }, ["गुरुपर्व की लख-लख बधाइयाँ", "Happy Gurpurab"], ["रोशनी से सजा गुरुद्वारा, सरोवर और दीये, कोई चेहरा नहीं", "a lit gurdwara, a sarovar and diyas, with no faces"], "gurpurab guru nanak"),
    F("christmas", ["क्रिसमस", "Christmas"], "12-25", ["मेरी क्रिसमस", "Merry Christmas"], ["सजा हुआ पेड़, सितारा और हल्की बर्फ", "a decorated tree, a star and light snow"], "xmas")
  ];

  const kinds = [
    { id: "post", cat: "image", need: "", t: ["शुभकामना वाली इमेज", "greeting image"],
      hi: f => `${f.t[0]} की शुभकामना वाली एक सुंदर इमेज बनाओ, चौकोर 1:1। इसमें ${f.look[0]} दिखें। बीच में बड़े, साफ अक्षरों में ठीक यही लिखो: “${f.wish[0]}”। लिखावट की स्पेलिंग बिल्कुल यही रखो और कुछ और मत लिखो। नीचे थोड़ी खाली जगह छोड़ो। रंग गर्म और त्योहार वाले हों।`,
      en: f => `Create a beautiful ${f.t[1]} greeting image, square 1:1. Show ${f.look[1]}. In the centre, in large clear letters, write exactly: “${f.wish[1]}”. Keep that spelling and write nothing else. Leave some empty space at the bottom. Use warm, festive colours.` },
    { id: "status", cat: "image", need: "", t: ["WhatsApp स्टेटस", "WhatsApp status"],
      hi: f => `${f.t[0]} के लिए मोबाइल स्टेटस की इमेज बनाओ, खड़ी 9:16। नीचे के आधे हिस्से में ${f.look[0]} हों। ऊपर बड़े अक्षरों में ठीक यही लिखो: “${f.wish[0]}”। ऊपर और नीचे के किनारों पर कोई ज़रूरी चीज़ मत रखो, वहाँ मोबाइल के बटन आते हैं।`,
      en: f => `Create a phone status image for ${f.t[1]}, vertical 9:16. In the lower half, show ${f.look[1]}. At the top, in large letters, write exactly: “${f.wish[1]}”. Keep anything important away from the very top and bottom edges, where phone buttons appear.` },
    { id: "photo", cat: "photo", need: "photo", t: ["अपनी फोटो त्योहार वाली", "festive version of your photo"],
      hi: f => `इस फोटो को ${f.t[0]} के माहौल वाली बनाओ। बैकग्राउंड में ${f.look[0]} जोड़ो और रोशनी त्योहार जैसी करो। लोगों के चेहरे, पहचान, हाव-भाव, कपड़े और पोज़ बिल्कुल मत बदलो। नतीजा असली कैमरे की फोटो जैसा लगे।`,
      en: f => `Give this photo a ${f.t[1]} setting. Add ${f.look[1]} to the background and make the light festive. Do not change anyone's face, identity, expression, clothes or pose. The result should look like a real camera photo.` },
    { id: "message", cat: "write", need: "", t: ["बधाई संदेश", "greeting messages"],
      hi: f => `${f.t[0]} के लिए 5 छोटे बधाई संदेश लिखो: परिवार, दोस्त, ऑफिस, ग्राहक और सोशल मीडिया के लिए एक-एक। हर संदेश 30 शब्दों से कम हो, भाषा सरल और अपनी सी लगे। घिसी-पिटी लाइनें मत लिखो।`,
      en: f => `Write 5 short ${f.t[1]} messages: one each for family, friends, the office, customers and social media. Keep each under 30 words, in simple, personal language. Avoid clichés.` }
  ];

  const prompts = festivals.flatMap(f => kinds.map(k => ({
    id: f.id + "-" + k.id, fest: f.id, kind: k.id, cat: k.cat, need: k.need, k: "tyohar festival " + f.k + " " + f.t.join(" "),
    t: [f.t[0] + ": " + k.t[0], f.t[1] + ": " + k.t[1]], hi: k.hi(f), en: k.en(f), s: {}
  })));

  const day = (y, md) => { const [m, d] = md.split("-").map(Number); return new Date(y, m - 1, d); };
  // [first day, last day] of a festival in a year, or null when that year's date is not filled in.
  function datesIn(f, year) {
    const v = typeof f.on === "string" ? f.on : f.on[year];
    if (!v) return null;
    const list = [].concat(v).map(x => day(year, x));
    return [list[0], list[list.length - 1]];
  }
  // Festivals with a known date from today on, soonest first. days = 0 means today.
  function upcoming(now) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return festivals.map(f => {
      for (const y of [today.getFullYear(), today.getFullYear() + 1]) {
        const d = datesIn(f, y);
        if (d && d[1] >= today) return { f, from: d[0], to: d[1], days: Math.max(0, Math.round((d[0] - today) / 864e5)) };
      }
      return null;
    }).filter(Boolean).sort((a, b) => a.from - b.from);
  }

  const data = { festivals, prompts, datesIn, upcoming };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.FestivalData = data;
})(this);
