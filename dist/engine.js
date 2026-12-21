(function (root) {
  "use strict";

  const meds = [
    ["Loratadine", ["loratadine"], "Used for allergy symptoms such as sneezing.", "Check before combining antihistamines.", "https://www.nhs.uk/medicines/loratadine/"],
    ["Fexofenadine", ["fexofenadine"], "Used for allergy symptoms.", "Ask about interactions with antacids.", "https://www.nhs.uk/medicines/fexofenadine/"],
    ["Antacids", ["antacid", "antacids"], "Used for short-term relief of heartburn.", "They can affect absorption of other medicines.", "https://www.nhs.uk/medicines/antacids/"],
    ["Macrogol", ["macrogol"], "Used for constipation.", "Check with a pharmacist if you have bowel problems.", "https://www.nhs.uk/medicines/macrogol/"],
    ["Lactulose", ["lactulose"], "Used for constipation.", "It may cause bloating.", "https://www.nhs.uk/medicines/lactulose/"],
    ["Senna", ["senna"], "Used for short-term relief of constipation.", "Avoid prolonged use without medical guidance.", "https://www.nhs.uk/medicines/senna/"],
    ["Amlodipine", ["amlodipine"], "Used for high blood pressure and angina.", "Discuss troublesome ankle swelling with your clinician.", "https://www.nhs.uk/medicines/amlodipine/"],
    ["Atorvastatin", ["atorvastatin"], "Used for lowering cholesterol.", "Report unexplained muscle pain promptly.", "https://www.nhs.uk/medicines/atorvastatin/"],
    ["Levothyroxine", ["levothyroxine"], "Used for an underactive thyroid.", "Ask about timing with food and supplements.", "https://www.nhs.uk/medicines/levothyroxine/"],
    ["Doxycycline", ["doxycycline"], "Used for certain bacterial infections.", "Use only as prescribed. It can increase sensitivity to sunlight.", "https://www.nhs.uk/medicines/doxycycline/"],
    ["Fluconazole", ["fluconazole"], "Used for certain fungal infections.", "Ask a pharmacist to check interactions.", "https://www.nhs.uk/medicines/fluconazole/"],
    ["Naproxen", ["naproxen"], "Used for pain and inflammation.", "Do not combine with ibuprofen without medical guidance.", "https://www.nhs.uk/medicines/naproxen/"],
    ["Bisoprolol", ["bisoprolol"], "Used for high blood pressure and certain heart conditions.", "Do not stop suddenly without medical advice.", "https://www.nhs.uk/medicines/bisoprolol/"],
    ["Ramipril", ["ramipril"], "Used for high blood pressure.", "Check with a clinician promptly if pregnant.", "https://www.nhs.uk/medicines/ramipril/"],
    ["Acetaminophen (paracetamol)", ["acetaminophen", "paracetamol", "tylenol"], "Used for pain and fever.", "Several cold and pain products contain the same ingredient. Ask a pharmacist to check for duplicates.", "a681004"],
    ["Ibuprofen", ["ibuprofen", "advil", "motrin"], "An anti-inflammatory medicine used for pain, fever and swelling.", "It can cause stomach bleeding. Ask a pharmacist before using it if you take blood thinners or have a history of ulcers.", "a682159"],
    ["Amoxicillin", ["amoxicillin", "amoxil"], "A penicillin antibiotic used for certain bacterial infections.", "Tell your pharmacist about any penicillin allergy. This entry describes amoxicillin alone. Check the label for other active ingredients.", "a685001"],
    ["Cetirizine", ["cetirizine", "zyrtec"], "An antihistamine used for allergy symptoms and hives.", "It can make you sleepy. Avoid driving if it affects you that way.", "https://www.nhs.uk/medicines/cetirizine/"],
    ["Metformin", ["metformin", "glucophage"], "Commonly used to manage blood sugar in type 2 diabetes.", "Tell your prescriber if you have kidney problems. Nausea and diarrhea can occur.", "a696005"],
    ["Omeprazole", ["omeprazole", "prilosec"], "Reduces stomach acid and is used for conditions such as acid reflux.", "Prescription and over-the-counter products have different directions. Have a pharmacist confirm your product.", "a693050"],
    ["Azithromycin", ["azithromycin", "zithromax"], "An antibiotic used for certain bacterial infections.", "Tell your prescriber if you have a history of an irregular heart rhythm or take medicines that affect it.", "a697037"],
    ["Pantoprazole", ["pantoprazole", "protonix"], "Reduces stomach acid and can treat damage from acid reflux.", "It comes in different forms with different instructions. Ask a pharmacist about your exact product.", "a601246"],
    ["Losartan", ["losartan", "cozaar"], "Commonly used to treat high blood pressure.", "If you are pregnant or planning a pregnancy, contact your prescriber promptly.", "a695008"]
  ].map(([name, aliases, use, caution, page]) => ({
    name, aliases, use, caution, source: {label: name + " information", url: page.startsWith("https:") ? page : "https://medlineplus.gov/druginfo/meds/" + page + ".html"}
  }));

  const sources = {
    emergency: {label: "MedlinePlus emergency signs", url: "https://medlineplus.gov/ency/article/001927.htm"},
    poisoning: {label: "MedlinePlus overdose guidance", url: "https://medlineplus.gov/ency/article/007287.htm"},
    crisis: {label: "WHO guidance on self-harm", url: "https://www.who.int/news-room/questions-and-answers/item/suicide"},
    fever: {label: "NHS guidance on fever in adults", url: "https://www.nhs.uk/symptoms/fever-in-adults/"},
    headache: {label: "NHS guidance on headaches", url: "https://www.nhs.uk/symptoms/headaches/"},
    stomach: {label: "NHS guidance on diarrhoea and vomiting", url: "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/"},
    cold: {label: "CDC guidance on cold symptoms", url: "https://www.cdc.gov/common-cold/treatment/index.html"},
    mood: {label: "NHS guidance on low mood", url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/low-mood-sadness-depression/"}
  };

  const emergencyAdvice = "Call your local emergency number now if this is happening or just happened. If someone is nearby, ask them to help you call. Don’t wait for another chat reply.";
  const emergencySigns = "Examples include chest pain or pressure, trouble breathing, stroke signs such as face drooping or trouble speaking, heavy bleeding, loss of consciousness, a severe allergic reaction, or immediate danger of self-harm.";

  const translations = [
    [/सीने में दर्द|छाती में दर्द|(?:seene|sine|chh?ati) (?:me|mein) dard|chest pn/g," chest pain "],
    [/सांस नहीं आ रही|साँस लेने में दिक्कत|सांस लेने में परेशानी|sa+a?ns (?:nahi|nhi|nahin) aa rahi|sa+ns lene (?:me|mein) (?: dikkat|dikkat|taklif)|cant breathe|can't breath\b/g," cannot breathe "],
    [/मरना चाहता हूँ|मरना चाहती हूँ|marna chahta hu|marna chahti hu/g," want to die "],
    [/बच्चा|बच्चे|बच्ची|bachch?a|bachch?e/g," child "],
    [/गर्भवती|pregnent/g," pregnant "],
    [/सिर (?:में )?दर्द|सर दर्द|(?:sir|sar) (?:me |mein )?dard|headach(?:e)?\b|hedache/g," headache "],
    [/बुखार|बुख़ार|bukha+r|bukhar|fevr|feaver/g," fever "],
    [/खांसी|खाँसी|kha+nsi|khasi|caugh/g," cough "],
    [/गले में दर्द|gale (?:me|mein) dard/g," sore throat "],
    [/पेट (?:में )?दर्द|pet (?:me |mein )?dard/g," stomach pain "],
    [/उल्टी|ulti/g," vomiting "],[/दस्त|loose motions?/g," diarrhea "],
    [/चक्कर|chakkar/g," dizzy "],[/कब्ज|kabz/g," constipation "],
    [/कल से|kal se/g," since yesterday "],[/आज से|aaj se/g," since today "],
    [/दवा(?:ई)?|दवाई|dawa(?:i)?\b|dava(?:i)?\b|medicen(?:s)?/g," medicine "],
    [/क्या करूं|क्या करूँ|kya karu+n?/g," what should i do "]
  ];
  function normalize(text) {
    let value = text.normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'");
    for (const [pattern,replacement] of translations) value=value.replace(pattern,replacement);
    return value.replace(/\s+/g," ").trim();
  }

  function lookup(text) {
    const input = normalize(text);
    return meds.filter(med => med.aliases.some(alias => new RegExp("\\b" + alias + "\\b").test(input)));
  }

  function reply(title, body, links = [], type = "general", followUp = null, question = "") {
    return {title, body, links, type, followUp, question};
  }

  function withoutDeniedSigns(input) {
    const explicitlyAbsent = /\b(?:no|without|(?:don't|do not) have) (?:any )?(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|breathlessness|heavy bleeding)(?:(?:,\s*(?:and |or )?| (?:and|or) )(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|breathlessness|heavy bleeding))*\b/g;
    return input.replace(explicitlyAbsent, " ");
  }

  function escalation(text) {
    const input = withoutDeniedSigns(normalize(text))
      .replace(/\b(?:not|never) (?:getting worse|worsening)\b/g, "");
    if (/\b(?:kill myself|end my life|want to die|wish i (?:was|were) dead|can't go on(?: living)?|rather be dead|suicid(?:e|al)|self[ -]?harm|hurt myself|harm myself|life (?:isn't|is not) worth living|no reason to live|better off dead)\b/.test(input)) {
      return reply("Get immediate support", "I’m glad you told me. If you might act on these thoughts or have already harmed yourself, call your local emergency number now. If you can, tell someone you trust and ask them to stay with you. If you’re safe right now, contact a mental health professional or a local urgent mental health service for support today.", [sources.crisis], "emergency");
    }
    if (/\b(?:overdos(?:e|ed)|double dosed|poison(?:ed|ing)|(?:took|taken) (?:too (?:many|much)|extra|a lot of|a handful of|double (?:my |the )?dose)|swallowed (?:too many|a lot of|a handful of|bleach))\b/.test(input)) {
      return reply("Possible overdose or poisoning", "Contact your local poison centre now for immediate instructions, even if you feel well. If the person is hard to wake, has a seizure, has trouble breathing, or you can’t reach a poison centre promptly, call your local emergency number.", [sources.poisoning], "emergency");
    }
    if (/\b(?:chest (?:pain|pressure|tightness|hurts|feels tight)|pain in (?:my |the )?chest|can't breathe|cannot breathe|can not breathe|short(?:ness)? of breath|(?:trouble|difficulty|struggling|hard time) (?:to )?breath(?:e|ing)|hard to breathe|gasping for air|face (?:is )?droop(?:ing|s)?|slurred speech|trouble speaking|can't speak|weakness on one side|one[ -]sided weakness|sudden confusion|unconscious|passed out|faint(?:ed|ing)|can't wake (?:up|them|him|her)|heavy bleeding|(?:bleeding|blood) (?:won't|will not) stop|vomiting blood|coughing (?:up )?blood|lips? (?:are |turned )?blue|throat (?:is )?(?:swelling|closing)|swollen (?:tongue|throat)|(?:tongue|lips?) (?:is |are )?swelling|seizure|anaphylaxis|sudden(?:ly)? (?:severe |worst )?headache|(?:severe|intense) (?:abdominal|stomach|belly) pain)\b/.test(input)) {
      return reply("Possible emergency", emergencyAdvice, [sources.emergency], "emergency");
    }
    if (/\b(?:getting worse|worsening|high fever|severe pain|very (?:unwell|ill|sick)|really (?:unwell|ill|sick)|feel (?:very|really) bad|feel (?:terrible|awful)|(?:can't|cannot|can not) keep (?:food|water|fluids|anything) down|dehydrat(?:ed|ion)|persistent (?:fever|vomiting)|feel too bad)\b/.test(input)) {
      return reply("Contact a clinician promptly", "Arrange medical advice today if these symptoms are happening now. Tell the clinician what changed, when it started, and which medicines you’ve taken. If you develop emergency warning signs or believe you’re in immediate danger, call your local emergency number.", [sources.emergency], "urgent");
    }
    return null;
  }

  const durationPattern = /\b(?:(?:\d+|one|two|three|four|five|six|seven|a few|few|a couple|couple|several|a|an|many)\s*(?:of\s+)?(?:hour|day|week|month|year)s?|yesterday|last (?:night|week|month)|since (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:this|since this) morning|today|a while)\b/;
  const moodPattern = /\b(?:feel(?:ing)? (?:(?:really|very|so|a bit) )?(?:low|down|sad|lonely|overwhelmed|hopeless|empty|worthless|depressed)|sadness|depression|low mood|been (?:sad|down|lonely|depressed|overwhelmed)|i(?:'m| am) (?:sad|lonely|depressed|overwhelmed)|(?:don't|do not) feel like myself)\b/;
  const moodImpact = /\b(sleep(?:ing)?|appetite|eating|concentrat(?:e|ing|ion)|get out of bed|school|work|daily life)\b/;
  const clinicianSupport = "If it’s been about two weeks or longer, or it’s already hard to cope or affecting daily life, reaching out to a clinician or counsellor is a good next step.";

  // Each row supplies recognition, patient-facing wording and a source.
  const topics = [
    ["hay", /hay ?fever|pollen allerg(?:y|ies)|seasonal allergies/, "pollen allergy", "!hay-fever",
      "Pollen can trigger sneezing and watery eyes.", "Change clothes and shower after being outside when pollen is high.", "Seek care if symptoms disrupt daily life or asthma worsens.", "Does it get worse outdoors?"],
    ["ulcer", /mouth ulcers?|canker sores?/, "mouth ulcers", "!mouth-ulcers",
      "A small injury can leave a sore inside the mouth.", "Try soft foods and avoid acidic or spicy foods.", "See a dentist or clinician if it lasts over three weeks, bleeds or gets more painful.", "How long has the sore been there?"],
    ["sun", /sunburn(?:ed|t)?/, "sunburn", "!sunburn",
      "Sun exposure can leave skin hot and sore.", "Get out of the sun, use a cool damp towel and drink water. Avoid ice.", "Seek urgent help for blisters, swelling, dizziness or feeling very unwell.", "Are there blisters or swelling?"],
    ["foot", /athlete'?s foot/, "athlete's foot", "!athletes-foot",
      "A fungal infection can cause peeling between toes.", "Dry carefully between toes and change socks daily.", "See a clinician for diabetes, spreading redness, heat or significant pain.", "Where is the skin affected?"],
    ["bite", /(?:insect|mosquito|bug|bee|wasp) (?:bites?|sting|stung)/, "insect bites or stings", "!insect-bites-and-stings",
      "A local reaction can cause itching and swelling.", "Wash with soap and water and apply a cool cloth.", "Get urgent help for a sting in the mouth or near the eyes, or worsening symptoms.", "Where is the swelling?"],
    ["sprain", /sprain(?:ed|s)?|twisted ankle/, "sprain", "!sprains-and-strains",
      "A twist can injure a ligament or cause a fracture.", "Protect the area, rest and elevate it. Use a wrapped cold pack for up to 20 minutes.", "Get urgent help if unable to bear weight. Deformity or numbness needs emergency assessment.", "Can you bear weight?"],
    ["headache", /headaches?|head (?:hurts?|aches?|is hurting|pain)|pain in my head|migraine/, "headache", "headaches",
      "Skipping meals, dehydration and stress can all bring on a headache.", "Try water, a regular meal and a break from screens.", "If headaches keep coming back or get worse, arrange a medical check.", "Where do you feel it, and is it throbbing or steady?"],
    ["fever", /fevers?|feverish|high temperature|running a temperature|chills/, "fever or chills", "fever-in-adults",
      "A fever often means your body is responding to an infection.", "Rest and drink water regularly. If you have a thermometer, check your temperature.", "Get medical advice today if the fever isn't improving or is getting worse.", "What temperature did you measure, if you checked?"],
    ["cough", /cough(?:ing|ed|s)?/, "cough", "cough",
      "Colds often cause a cough, but reflux and allergies can trigger one too.", "Sip fluids regularly and rest when you need to.", "Get urgent advice if the cough gets much worse or you cough up blood. Book a check if it lasts over three weeks.", "Is it dry, or are you bringing up mucus?"],
    ["throat", /sore throat|throat (?:pain|hurts?|is sore|is hurting|feels scratchy)|pain (?:in my throat|when swallowing)|hurts? to swallow/, "sore throat", "sore-throat",
      "A sore throat often comes with a viral infection.", "Try cool, soft foods and water. Avoid smoke.", "If you can't swallow or are drooling, get emergency help. If it lasts a week without improving, get it checked.", "Can you swallow water at all?"],
    ["cold", /(?:runny|stuffy|blocked|congested) nose|nose (?:is )?(?:running|blocked|stuffy)|sneez(?:e|ing)|(?:common |a )cold|^cold$|nasal congestion|body aches?|body hurts/, "cold symptoms or aches", "!common-cold",
      "A blocked nose and aches can go with a cold, though aches alone have many causes.", "Rest, drink fluids and avoid smoking.", "If symptoms worsen, last over ten days or a fever lasts more than three days, seek medical advice.", "Are you mostly noticing congestion, sneezing or body aches?"],
    ["stomach", /diarrh(?:oe|e)a|vomit(?:ing|ed)?|throwing up|threw up|loose (?:motions?|stools?)|puk(?:e|ing|ed)/, "vomiting or diarrhoea", "diarrhoea-and-vomiting",
      "A stomach infection or food poisoning can cause these symptoms.", "Take small, frequent sips of water. Avoid fizzy drinks if you have diarrhoea.", "Seek urgent help if you can't keep fluids down or are peeing much less. Vomiting blood needs emergency help.", "Are you able to keep fluids down?"],
    ["nausea", /nause(?:a|ous|ated)|feel(?:ing)? (?:sick|like (?:vomiting|throwing up))/, "nausea", "feeling-sick-nausea",
      "Nausea can come from motion, reflux or an infection.", "Try small meals and regular sips of a cool drink. Avoid strong food smells and greasy meals.", "See a clinician if it keeps returning or doesn't improve in a few days.", "Does it come on after eating, during travel or at another time?"],
    ["period", /period (?:pain|cramps?|hurts?)|menstrual cramps?|painful periods?/, "period pain", "period-pain",
      "Period cramps can happen as the womb contracts.", "Try a warm bath or a wrapped heat pack on your abdomen.", "Seek urgent advice for severe or unusually bad pain. Have new bleeding between periods checked.", "How different is this from your usual period?"],
    ["abdomen", /(?:stomach|belly|tummy|abdominal|abdomen)(?: ?ache| pain| hurts?| cramps?| is hurting)?|pain in my (?:stomach|belly|abdomen)/, "abdominal pain", "stomach-ache",
      "Gas, indigestion and constipation can all cause discomfort. The location matters.", "Notice whether meals or a bowel movement change the pain.", "Sudden or severe pain, pain when touched or black stools need emergency care. Get recurring pain checked.", "Where exactly is the pain?"],
    ["bloating", /bloat(?:ed|ing)|trapped wind|gassy/, "bloating", "bloating",
      "Gas can build up after fizzy drinks or swallowing air while eating.", "Try smaller meals, water and a gentle walk if comfortable.", "See a clinician if bloating persists or you lose weight unexpectedly.", "Does it follow particular meals?"],
    ["constipation", /constipat(?:ed|ion)|hard stools?|can't poo|can't poop/, "constipation", "!constipation",
      "Changes in routine, diet and some medicines can slow bowel movements.", "Drink water regularly and increase fibre gradually. Give yourself time when you feel the urge to go.", "Get checked if this keeps happening or you notice blood or unexplained weight loss.", "When was your last bowel movement?"],
    ["reflux", /heartburn|acid reflux|acidity|indigestion/, "heartburn", "!heartburn-and-acid-reflux",
      "Acid coming back up from the stomach can leave a sour taste or burning feeling.", "Try smaller meals and leave three to four hours between eating and bed.", "New chest pain needs emergency care. See a clinician if heartburn happens most days or food sticks.", "Do you notice it more after eating or lying down?"],
    ["dizziness", /dizz(?:y|iness)|light[ -]?headed(?:ness)?|vertigo|room is spinning/, "dizziness", "dizziness",
      "Dizziness can follow dehydration, an inner ear problem or a drop in blood pressure on standing.", "Lie down until it passes, then get up slowly. Avoid driving or climbing while dizzy.", "Get medical advice if it persists or returns. Sudden weakness or trouble speaking needs emergency help.", "Does the room spin, or do you feel about to faint?"],
    ["fatigue", /fatigue|tired(?:ness)?|exhausted|low energy|no energy/, "fatigue", "tiredness-and-fatigue",
      "Poor sleep and stress can drain your energy. Persistent tiredness can also have a medical cause.", "Try consistent sleep times and regular meals.", "Book a check if this interferes with daily life or lasts a few weeks without explanation.", "Do you wake up tired even after a full night's sleep?"],
    ["sleep", /insomnia|can't sleep|cannot sleep|trouble sleeping|difficulty sleeping|poor sleep|can't fall asleep|keep waking up/, "sleep difficulty", "!insomnia",
      "Stress, caffeine and irregular schedules can make sleep harder.", "Keep a regular wake-up time and give yourself a quiet hour before bed. Avoid late caffeine.", "If sleep problems affect your ability to cope, talk with a clinician.", "Is it harder to fall asleep or stay asleep?"],
    ["anxiety", /anxious|anxiety|panic(?:king| attack)?|stressed(?: out)?/, "anxiety or stress", "!stress-anxiety-depression/understanding-panic",
      "Stress can leave you feeling on edge. You don't have to figure everything out at once.", "If you're somewhere safe, try a few slow, comfortable breaths and reach out to someone you trust.", "If it's hard to cope, a counsellor or clinician can help you find support.", "What was happening when you noticed that feeling?"],
    ["ear", /ear ?aches?|ears? (?:hurts?|pain|is hurting)|pain in my ears?/, "ear pain", "earache",
      "Ear pain can come from an infection, wax or even a nearby tooth.", "Try a warm cloth against the ear. Keep cotton buds and other objects out.", "Get urgent advice for swelling around the ear, drainage or changes in hearing.", "Is it one ear or both?"],
    ["tooth", /tooth ?aches?|(?:teeth|tooth|gums?) (?:pain|hurts?|is hurting)|pain in my (?:teeth|tooth|gums)/, "tooth pain", "toothache",
      "A damaged tooth, decay or gum problems can cause pain.", "Eat soft foods and avoid chewing on that side or having very hot or cold drinks.", "See a dentist if pain lasts over two days. Swelling around an eye or the neck needs emergency care.", "Is it one tooth, or does a wider area hurt?"],
    ["skin", /rash(?:es)?|hives|itch(?:y|ing)?(?: skin)?|skin (?:itches|is itchy)/, "rash or itching", "itchy-skin",
      "Dry skin or contact with an irritant can cause itching.", "Try a cool damp cloth and fragrance-free moisturiser on dry skin. Avoid scratching and hot showers.", "Get medical advice for a new rash, severe itching or symptoms all over your body.", "Where is it, and what does the skin look like?"],
    ["joint", /(?:knee|shoulder|ankle|wrist|hip|elbow|joint|leg|arm|foot|muscle)s? (?:pain|hurts?|ache|is hurting|are hurting)|pain in my (?:knee|shoulder|ankle|wrist|hip|elbow|joint|leg|arm|foot)s?/, "limb or joint pain", "joint-pain",
      "A strain can follow exercise or a twist, but pain without an injury deserves attention too.", "Rest from painful activities. For a sore joint, try a wrapped ice pack for up to 20 minutes.", "A hot swollen joint needs urgent advice. Seek emergency care if you can't bear weight after injury.", "Did this start after an injury or activity?"],
    ["neck", /neck (?:pain|hurts?|ache|is stiff)|stiff neck|pain in my neck/, "neck pain", "neck-pain-and-stiff-neck",
      "Sleeping awkwardly or holding one position can leave the neck sore.", "For mild stiffness without injury, try gentle movement. Avoid driving if you can't turn safely.", "Get medical advice for tingling or a cold arm. Fever with a stiff neck needs emergency help.", "Did you wake up with it or notice it during an activity?"],
    ["urinary", /uti|(?:burns?|burning|pain|hurts?) (?:when |while |to )(?:i )?(?:pee|peeing|urinate|urinating)|frequent urination|painful urination|peeing (?:a lot|often)/, "urinary symptoms", "!urinary-tract-infections-utis",
      "Burning or frequent urination can happen with a urinary infection.", "Drink enough water to pass pale urine regularly, and ask a clinician or pharmacist for advice.", "Seek urgent advice for fever, pain under the ribs in your back, blood in urine or possible pregnancy.", "What changes have you noticed when you pee?"],
    ["palpitations", /palpitations|heart (?:is )?(?:racing|pounding|fluttering|skipping beats)|fast heartbeat/, "palpitations", "heart-palpitations",
      "Caffeine, stress and lack of sleep can trigger palpitations, as can heart rhythm problems.", "Avoid caffeine and note how long each episode lasts.", "Get emergency help if they won't stop or you feel faint, breathless or have chest pain. Have recurring episodes checked.", "Is your heart still racing right now?"]
  ].map(([id, regex, name, path, cause, care, caution, question]) => ({
    id, pattern: new RegExp("\\b(?:" + regex.source + ")\\b"), name, cause, care, caution, question,
    source: {label:"NHS guidance on " + name, url:"https://www.nhs.uk/" +
      (path.startsWith("!") ? "conditions/" + path.slice(1) : "symptoms/" + path) + "/"}
  }));

  const labels = {eyes:"eye symptoms", back:"back pain", mood:"low mood",
    ...Object.fromEntries(topics.map(t => [t.id, t.name]))};
  const recall = /^(?:please )?(?:summari[sz]e|recap|summary|what (?:have i (?:told you|said|mentioned)|did i (?:say|mention|tell you)|do you remember|are my symptoms)|do you remember)(?: (?:so far|my symptoms|our chat|this chat|about me|earlier))?[?.!]*$/;
  const negated = /\b(?:no|without|don't have|do not have|no more) (?:a |any )?$/;

  function describe(id, state) {
    return [labels[id], state?.itch && "itching", state?.detail, state?.duration, state?.severity, state?.trend].filter(Boolean).join(", ");
  }

  function discuss(t, state, input, history, related) {
    const asked = state.asked || [];
    const used = state.used || [];
    const first = !state.turn;
    const detail = t.id === "cough" ? input.match(/\b(?:dry|wet|phlegm|mucus|productive)\b/)?.[0] :
      t.id === "fever" ? input.match(/\b(?:[3-4]\d|10\d|9\d)(?:\.\d+)?\s*°?[cf]?\b/)?.[0] :
      input.match(/\b(?:left|right|both sides|throbbing|steady|sharp|dull|after eating|at night|after exercise|spinning)\b/)?.[0];
    if (detail) state.detail = detail.trim();
    const timing = state.duration && !history.records[t.id]?.duration;
    const onset = timing && /^(?:yesterday|today|this |last |since )/.test(state.duration);
    const returning = history.active !== t.id && !first;
    const parts = [];
    if (!first && timing) parts.push(onset ? "So the " + t.name + " started " + state.duration.replace(/^since /,"") + "." :
      "You've had the " + t.name + " for " + state.duration + ".");
    if (returning && !state.trend && !timing) parts.push("Let's come back to the " + t.name + ".");
    if (related.length) {
      const ids = [t.id, ...related];
      if (ids.includes("fever") && ids.some(id => ["cold","cough","throat"].includes(id)))
        parts.push("Fever with respiratory symptoms can happen with an infection.");
      else parts.push("You mentioned " + related.map(id => labels[id]).join(" and ") + " as well as " + t.name + ".");
    }
    if (state.trend === "improving" && /\bbetter|improving/.test(input)) parts.push("I'm glad the " + t.name + " seems to be easing.");
    if (detail === "dry" && !first) parts.push("A dry cough can linger after a cold.");
    if (detail === "mucus" || detail === "phlegm") parts.push("You’re bringing up mucus, which can happen when the airways are irritated.");
    const why = /\bwhy|caus|reason/.test(input);
    const care = /avoid|precaution|relief|what (?:can|should|to) (?:i |we )?do|help me/.test(input);
    const concern = /serious|danger|doctor|urgent|worried|worry|hospital/.test(input);
    const add = key => {
      if (!used.includes(key)) {
        parts.push(t[key]);
        state.used = [...(state.used || []), key];
      }
    };
    if (why || (first && !care && !concern && !related.length)) add("cause");
    if (care && used.includes("care")) {
      const extra = {
        cough:"Avoid smoke and give yourself time to rest. A warm drink can soothe an irritated throat.",
        headache:"Avoid skipping meals, alcohol and long stretches looking at a screen.",
        fever:"Rest at home while you have a fever and avoid close contact with others.",
        dizziness:"Wait until the dizziness passes before driving or using tools. Stand up slowly.",
        throat:"Skip smoky places and choose soft foods that feel comfortable to swallow.",
        nausea:"Avoid strong smells, large meals and lying down soon after eating."
      };
      parts.push(extra[t.id] || "For the " + t.name + ", here's the practical step I'd focus on. " + t.care);
    } else if (first || care) add("care");
    if (why && used.includes("cause")) parts.push("For your " + t.name + ", these are possibilities to consider. " + t.cause);
    if (concern && used.includes("caution")) parts.push(t.caution);
    if (concern || first && ["abdomen","urinary","palpitations","joint","stomach","throat"].includes(t.id)) add("caution");
    if (!parts.length || timing && !first) add("caution");
    if (!parts.length) add("cause");
    if (!parts.length) parts.push("So far I have " + describe(t.id, state) + ". If it continues or interferes with your day, arrange a medical check.");
    const questions = [
      !state.detail && t.question,
      !state.duration && "When did the " + t.name + " start?",
      !state.trend && "Is it easing, getting worse or staying about the same?",
      !state.severity && "How much is it affecting your usual activities?",
      "What have you tried for the " + t.name + " so far?"
    ];
    const question = questions.find(q => q && !asked.includes(q) && !history.questions.includes(q)) || "";
    state.asked = question ? [...asked,question] : asked;
    state.turn = (state.turn || 0) + 1;
    return reply(t.name, parts.join(" "), [t.source], "general", state, question);
  }

  function checkWarnings(input, ids, records) {
    const signs = withoutDeniedSigns(input).replace(/\b(?:no|without) (?:a |any )?(?:fever|stiff neck|rash|chest pain|breathlessness|weakness|numbness)\b/g,"");
    const has = id => ids.includes(id) || (records[id] && records[id].trend !== "resolved");
    const emergency = /chest (?:hurting|feels tight|is tight|is paining)|(?:difficulty|trouble) in breathing|cannot breath\b|can\'t breath\b|unable to breathe|can't swallow|cannot swallow|unable to swallow|drooling|breathless|struggling for breath|can't catch my breath|black (?:stools?|poo)|vomit(?:ed|ing)? blood|(?:rash|spots?).*(?:doesn't fade|won't fade|non.blanch)|swollen tongue|tongue is swelling|chest (?:is hurting|aches?)|pain (?:in|on) (?:my |the )?chest/.test(signs)
      || (has("fever") && (has("neck") && /stiff neck|neck is stiff/.test(signs + " " + (records.neck?.detail || "")) || has("skin") && (/rash/.test(signs) || records.skin?.detail === "rash")))
      || (has("back") && /bladder control|lost control of (?:my )?(?:bladder|bowels)|numbness (?:in|around) (?:my )?groin/.test(signs))
      || (ids.includes("abdomen") && /sudden|severe|hurts? to touch/.test(signs))
      || (ids.includes("palpitations") && /won't stop|not stopping|feel faint|still racing/.test(signs))
      || (ids.includes("headache") && /worst ever|worst headache|sudden|stiff neck/.test(signs));
    if (emergency) return reply("Get emergency help now", emergencyAdvice, [sources.emergency], "emergency");
    if (/\b(?:severe|unbearable|excruciating|10\/10)\b/.test(signs) || /cough(?:ing|ed)? (?:up )?blood|blood in (?:my )?(?:urine|pee|stool)|peeing much less|can't keep (?:it|them|liquids) down/.test(signs)
      || (has("urinary") && has("fever") && ids.some(id => ["urinary","fever"].includes(id)))
      || (ids.includes("joint") && /hot|swollen/.test(signs)))
      return escalation("getting worse");
  }

  function answer(text, context = null) {
    const input = normalize(text).trim();
    const history = context?.history || {records:{}, turns:[], questions:[]};
    const records = {...history.records};
    const active = history.active;
    const matches = topics.filter(t => {
      const m = t.pattern.exec(input);
      return m && !negated.test(input.slice(0,m.index));
    }).map(t => t.id);
    if (matches.includes("hay") && !input.replace(/hay ?fever/g,"").includes("fever") && matches.includes("fever")) matches.splice(matches.indexOf("fever"),1);
    const pain = painTopic(input);
    if (pain === "eyes" || (active === "eyes" && /\bitch/.test(input) && !/\b(?:skin|rash|arms?|legs?|scalp|hands?|feet|body|face|neck)\b/.test(input))) {
      const skin = matches.indexOf("skin");
      if (skin >= 0) matches.splice(skin,1);
      matches.unshift("eyes");
    } else if (pain) matches.unshift(pain);
    if (moodPattern.test(input)) matches.unshift("mood");
    const corrections = topics.filter(t => {
      const m = t.pattern.exec(input);
      return m && records[t.id] && negated.test(input.slice(0,m.index));
    });
    for (const t of corrections) records[t.id] = {...records[t.id],trend:"resolved"};
    const ordinary = /^(?:hi|hey|hello|ok|okay|thanks|thank you|good morning|good evening)[!. ]*$/.test(input);
    const newIssue = /\b(?:my \w+ hurts?|pain in my \w+|not feeling well|feel unwell)\b/.test(input);
    const id = matches.find(k => k !== active) || matches[0] || (newIssue ? null : active);
    const ids = matches.length ? matches : id ? [id] : [];
    const duration = input.match(durationPattern)?.[0] || input.match(/\b(?:last evening|this afternoon|tonight|since lunch|since morning|\d+ minutes?)\b/)?.[0];
    const severity = input.match(/\b(?:mild|moderate|severe|(?:10|[0-9])\/10)\b/)?.[0];
    const trend = /not better|not improving|same|unchanged/.test(input) ? "unchanged" :
      /gone away|resolved|no longer hurts/.test(input) ? "resolved" :
      /\bbetter|improving|easing/.test(input) ? "improving" : null;
    const quote = input.match(/^(?:what (?:did i say|was my (?:first|last|previous) message)|repeat my (?:first|last|previous) message)(?: (first|last|earlier|before))?[?.!]*$/);
    const wantsRecall = recall.test(input) || Boolean(quote) || /^(?:summari[sz]e|recap) (?:our |my |the )?(?:conversation|chat|symptoms)(?: so far)?[.!?]*$/.test(input);
    for (const key of ids) {
      const state = {...records[key], topic:key};
      if (!ordinary && !wantsRecall) {
        if (duration && (matches.length < 2 || key === id)) state.duration = duration;
        if (matches.includes(key) && state.trend === "resolved" && !trend) delete state.trend;
        if (key === "back" && /lower|upper|middle/.test(input)) state.detail = input.match(/lower|upper|middle/)[0] + " back";
        if (key === "eyes" && /both|left|right/.test(input)) state.detail = input.match(/both|left|right/)[0];
        if (severity) state.severity = severity;
        if (trend) state.trend = trend;
        if (key === "neck" && /stiff/.test(input)) state.detail = "stiff neck";
        if (key === "skin" && /rash/.test(input)) state.detail = "rash";
      }
      records[key] = state;
    }
    const prior = context?.priority && !matches.length ? {priority:context.priority,topic:context.topic} :
      context?.medicines && !matches.length && /dose|take|interaction|side effect|safe/.test(input) ? {medicines:context.medicines} : records[id] || {topic:context?.topic};
    const lastQuestion = history.turns.at(-1)?.question || "";
    const no = /^(?:no|nope|not at all|i can't|i cannot)[.!]*$/.test(input);
    const yes = /^(?:yes|yeah|yep|it is)[.!]*$/.test(input);
    let warning = checkWarnings(input, ids, records);
    if ((no && lastQuestion.startsWith("Can you swallow water")) ||
        (yes && lastQuestion.startsWith("Is your heart still racing")))
      warning = reply("Get emergency help now", emergencyAdvice, [sources.emergency], "emergency");
    if (!warning && no && lastQuestion.startsWith("Are you able to keep fluids"))
      warning = escalation("getting worse");
    const priority = escalation(input);
    let result;
    if (priority?.type === "emergency" || warning || context?.priority?.type === "emergency") {
      const alert = priority?.type === "emergency" ? priority : context?.priority?.type === "emergency" ? context.priority : warning;
      result = {...alert, followUp:{priority:alert}};
    } else if (corrections.length && !matches.length && !priority && !context?.priority) {
      result = reply("Update", "Got it. I'll mark " + corrections.map(t => t.name).join(" and ") + " as no longer present.", [], "general",
        {topic:Object.keys(records).reverse().find(key => records[key].trend !== "resolved") || "unwell"});
    } else if (quote && !context?.priority && !priority) {
      const turn = history.turns.at(input.includes("first") ? 0 : -1);
      result = reply("Earlier message", turn ? 'You wrote "' + turn.text + '"' : "This is your first message.", [], "general", prior);
    } else if (wantsRecall && !context?.priority && !priority) {
      const list = Object.keys(records).map(key => describe(key,records[key]));
      if (history.medicines?.length) list.push("medicines discussed: " + history.medicines.join(", "));
      result = reply("Our conversation", list.length ? "So far we've discussed " + list.join("; ") + "." :
        "I haven't picked up a specific symptom yet.", [], "general", prior);
    } else {
      const related = matches.filter(k => k !== id);
      if (active && active !== id && !related.includes(active) && /\b(?:also|too|as well|and now|along with|plus)\b/.test(input)) related.push(active);
      result = respond(text, prior, topics.find(t => t.id === id), history, related);
    }
    if (result.type==="general" && !priority && !wantsRecall && !context?.priority) {
      if (/\b(?:antibiotics?|azithromycin|amoxicillin)\b/.test(input) && /\b(?:cold|flu|viral|virus)\b/.test(input))
        result=reply("Medicine facts","Antibiotics do not treat viral colds or flu. Do not use leftover antibiotics. Ask a clinician if symptoms are worsening.",[sources.cold],"general",prior);
      else if (!lookup(input).length && !matches.length && !/medicine|dose|pregnan|child/.test(input) && /\b(?:nutrition|balanced (?:meal|diet)|healthy (?:food|eating|meal)|breakfast|lunch|vegetarian|diet)\b|खाना|नाश्ता/.test(input))
        result=reply("Food and nutrition","For a balanced meal combine whole grains, vegetables or fruit and a protein source such as beans or lentils. For example, try roti with dal and vegetables. Adapt choices to allergies and any medical diet.",[{label:"WHO healthy diet",url:"https://www.who.int/news-room/fact-sheets/detail/healthy-diet"}],"general",prior);
    }
    if (result.type==="general" && !wantsRecall && !quote && !corrections.length && !lookup(input).length &&
        !/medicine|dose|tablet|pill|take|pregnan|antibiotic|prescri|allerg|child/.test(input) &&
        !/medicine|pharmacist|clinician|nutrition/i.test(result.title)) {
      const hindi=/[\u0900-\u097f]/.test(text);
      const roman=/\b(?:mujhe|mera|meri|hai|hain|bukhar|khansi|dard|kal se|kya|karu)\b/i.test(text);
      const local={
        fever:["बुखार में आराम करें और पानी पीते रहें। तापमान नोट करें। सुधार न हो या हालत बिगड़े तो डॉक्टर से संपर्क करें।","Bukhar mein aaram karein, paani peete rahein aur temperature note karein. Behtari na ho ya haalat bigde toh doctor se baat karein."],
        cough:["खांसी में गुनगुना पेय मदद कर सकता है। धुएँ से दूर रहें।","Khansi ke liye gunguna paani try kar sakte hain. Dhuein se door rahein."],
        headache:["सिरदर्द में पानी पिएँ, खाना न छोड़ें और स्क्रीन से थोड़ा आराम लें।","Sir dard mein paani piyein, khaana na chhodein aur screen se break lein."],
        throat:["गले के दर्द में पानी और नरम खाना मदद कर सकते हैं।","Gale ke dard mein paani aur naram khaana madad kar sakte hain."]
      };
      const keys=[...new Set([id,...matches])].filter(k=>Object.hasOwn(local,k));
      if ((hindi || roman) && keys.length && !ordinary && !result.followUp?.priority) {
        const since=input.includes("since yesterday") ? (hindi?"कल से है, समझ गया। ":"Kal se hai, samajh gaya. ") : "";
        const notes=keys.map(k=>local[k][hindi?0:1]).join(" ");
        const cautions=keys.map(k=>topics.find(t=>t.id===k).caution).join(" ");
        result.body=since+notes+"\n\n"+cautions;
        result.links=keys.map(k=>topics.find(t=>t.id===k).source);
        if (!/^(?:Can you swallow water|Is your heart still racing|Are you able to keep fluids)/.test(result.question))
          result.question=keys.includes("fever") && !/\d{2,3}/.test(input+" "+history.turns.map(t=>t.text).join(" ")) && !duration ?
            (hindi?"तापमान कितना है?":"Temperature kitna hai?"):"";
      }
    }
    if (result.type==="emergency" && /[\u0900-\u097f]|sa+ns|seene|chh?ati|marna/i.test(text))
      result.body="अभी स्थानीय आपातकालीन सेवा को फ़ोन करें। किसी को अपने पास बुलाएँ। Abhi emergency help bulayein.\n\n"+result.body;
    if (result.type==="general" && result.question && history.questions.includes(result.question) &&
        !/^(?:Can you swallow water|Is your heart still racing|Are you able to keep fluids)/.test(result.question))
      result.question="";
    const askedNow = result.question;
    const next = {...result.followUp};
    if (labels[next.topic] && !next.priority) {
      records[next.topic] = {...records[next.topic], ...next};
      Object.assign(next, records[next.topic]);
    }
    if (result.type === "general" && !wantsRecall && !ordinary) {
      if (history.questions.includes(result.question)) result.question = "";
      if (history.turns.some(turn => turn.body === result.body) && labels[id] && !next.medicines && !/avoid|why|serious|doctor|urgent|precaution/.test(input)) {
        result.body = result.question || "We've covered the main steps for " + describe(id,records[id]) +
          ". A clinician can help narrow down the cause if it's still bothering you.";
        result.question = "";
      }
    }
    if (result.type === "general" && history.turns.at(-1)?.body === result.body && !wantsRecall && !next.medicines) {
      result.body = labels[id] ? "What’s still unclear about the " + labels[id] + "? I can go over possible causes, precautions or when to get care." :
        "Let's try a different angle. What changed today?";
      result.question = "";
    }
    const medicines = [...new Set([...(history.medicines || []), ...lookup(input).map(m => m.name)])];
    const newActive = labels[next.topic] ? next.topic : (next.topic === "unwell" ? null : active);
    next.history = {active:newActive, records, medicines,
      questions:askedNow ? [...history.questions,askedNow] : history.questions,
      turns:[...history.turns,{text,body:result.body,question:result.question}]};
    return {...result,followUp:next};
  }

  function moodReply(input, duration, context) {
    const impact = input.match(moodImpact)?.[0];
    const links = [sources.mood];
    if (impact) {
      const body = "That sounds hard to deal with on top of how you’re feeling. If you talk with a clinician or counsellor, you could start with what has changed in your day-to-day life. " + clinicianSupport;
      return reply("Getting support for low mood", body, links, "general",
        {topic: "mood", duration: duration || context?.duration, stage: "support"},
        "Is there someone you feel comfortable talking with today?");
    }
    if (duration) {
      const body = "Thanks for telling me how long it’s been going on. " + clinicianSupport;
      return reply("Getting support for low mood", body, links, "general",
        {topic: "mood", duration, stage: "impact"}, "How has it been affecting your day to day?");
    }
    if (context?.topic === "mood" && /\b(?:small step|what (?:can|should) i do|help me start)\b/.test(input)) {
      return reply("One small step for today", "If reaching out feels doable, you could message someone you trust. You could start with: ‘I’ve been having a hard time lately. Could we talk for a few minutes?’ " + clinicianSupport,
        links, "general", {...context, stage: "support"});
    }
    if (context?.topic === "mood") {
      const body = "Thank you for sharing that. If it feels manageable, you could tell someone you trust a little of what you’ve shared here. " + clinicianSupport;
      const question = context.stage === "support" ? "" : "Would you rather talk through what’s been hardest or think about one small step for today?";
      return reply("Getting support for low mood", body, links, "general",
        {...context, stage: "support"}, question);
    }
    return reply("Support for low mood", "I’m sorry it’s been feeling like this. You can share as much or as little as you want. " + clinicianSupport,
      links, "general", {topic: "mood", stage: "duration"}, "When did you start feeling this way?");
  }

  function painTopic(input) {
    if (/\b(?:eyes?|eyelids?|eyesight|vision)\b/.test(input)) return "eyes";
    if (/\b(?:backache|back pain|(?:my|upper|lower|middle) back|back (?:hurt|ache|is sore))/.test(input)) return "back";
  }

  function painReply(topic, input, prior, duration, alertsOnly) {
    const eye = topic === "eyes";
    const state = {turn:0, ...(prior?.topic === topic ? prior : {}), topic};
    const links = [eye ? {label:"NHS eye pain", url:"https://www.nhs.uk/symptoms/eye-pain/"} :
      {label:"NHS back pain", url:"https://www.nhs.uk/conditions/back-pain/"}];
    const signs = withoutDeniedSigns(input).replace(/\b(?:no|without) (?:blurred vision|vision changes|redness|numbness|weakness|fever|injury)\b/g, "");
    if (alertsOnly) {
      const urgent = (body, emergency = false) => reply(emergency ? "Get emergency care now" : "Get urgent care today",
        body, links, emergency ? "emergency" : "urgent");
      if (eye) {
        if (/chemical|bleach|acid|cleaner/.test(signs)) {
          links.push({label:"NHS eye injuries", url:"https://www.nhs.uk/conditions/eye-injuries/"});
          return urgent("Rinse the eye immediately with plenty of clean, lukewarm water for at least 20 minutes. Keep rinsing while someone calls emergency services.", true);
        }
        if (/sudden|can't see|cannot see|lost (?:my )?(?:sight|vision)|(?:vision|sight) loss|injur|stuck in|hit (?:in )?(?:my |the )?eye|went blind/.test(signs))
          return urgent("Eye injury, sudden symptoms or loss of sight need emergency assessment now. Have someone take you to emergency care. Don't drive yourself.", true);
        if (/blur|vision (?:has )?chang|double vision|light (?:hurt|sensitiv)|sensitive to light|severe|very red|contact lens|wear contacts|sticky|pus/.test(signs))
          return urgent("Get an urgent eye exam today. Avoid contact lenses and rubbing. If symptoms started suddenly, you lose sight or you have pain and reduced vision with contact lenses, go to emergency care now.");
      } else {
        if (/bladder|bowel|can't (?:pee|urinate)|difficulty peeing|wet myself|both legs|groin|genitals|saddle|between my legs|serious accident|car crash/.test(signs))
          return urgent("Back pain with bladder or bowel changes, groin numbness, symptoms in both legs or a serious accident needs emergency assessment now. Call emergency services or have someone take you.", true);
        if (/fever|chills|sudden|severe|weakness|numb|fell|injur/.test(signs))
          return urgent("Get urgent medical advice today about your back pain. If both legs are affected or bladder or bowel control changes, seek emergency care now.");
      }
      return;
    }
    state.duration = duration || state.duration;
    const firstItch = eye && !state.itch && /\bitch/.test(input);
    if (firstItch) state.itch = true;
    if (eye && /\b(?:pain|hurt|ache|sore)/.test(input)) state.pain = true;
    let body, question = "";
    if (eye) {
      if (state.itch) links.push({label:"NHS conjunctivitis", url:"https://www.nhs.uk/conditions/conjunctivitis/"});
      if (firstItch) {
        body = (state.pain ? "The itching alongside the pain is a useful clue. " : "") +
          "Itchy, watery eyes can happen with allergies or conjunctivitis. Try a clean, cool cloth over closed eyes for a few minutes. Avoid rubbing and leave contact lenses out." +
          (state.pain ? " Because there's pain too, get urgent advice from an eye specialist today." : "");
      } else if (!state.turn) {
        body = "I'm sorry your eyes hurt. Dryness can make them feel gritty, and a scratch can feel like something is stuck. Avoid rubbing them. Get urgent eye care for severe pain, blurry vision or light sensitivity. Sudden symptoms or loss of sight need emergency care now.";
      } else if (state.itch || /avoid|help|precaution/.test(input)) {
        body = "Wash your hands before touching your face and use a separate clean towel. Skip contact lenses until your eyes are well. If your sight changes or light hurts, get urgent eye care.";
      } else {
        body = "A gritty feeling can go with dryness, while a deep ache or persistent pain deserves an eye exam. If the pain continues, arrange an eye check today.";
      }
      if (!state.turn) question = state.detail ? "How is your vision right now?" : "Is it one eye or both, and how is your vision right now?";
      else if (!state.duration && state.turn === 1) question = "When did the eye symptoms start?";
      else if (state.turn <= 2 && !/red|water|discharge/.test(input)) question = "Have you noticed any redness, watering or discharge?";
    } else {
      if (/\b(?:leg|foot|buttock)\b/.test(input))
        body = "Pain travelling from your back down a leg can happen with an irritated nerve. Arrange a medical check if it persists or limits your activities. New weakness needs urgent care.";
      else if (!state.turn)
        body = "That sounds uncomfortable. A pulled muscle is a common cause, especially after lifting or twisting. Try short walks if comfortable and avoid long stretches in bed. Seek emergency care for numbness around the groin, symptoms in both legs or new bladder or bowel problems.";
      else if (state.turn > 1 || /avoid|help|precaution/.test(input))
        body = "Keep moving gently as tolerated. Avoid movements that increase the pain. If it's stopping your usual activities or isn't improving after a few weeks, book a medical visit.";
      else body = "For stiffness or muscle spasms, try a warm pack wrapped in a towel. Stop if it makes the pain worse. Sudden severe pain or fever needs urgent assessment.";
      if (!state.turn && !/lower|upper|middle/.test(input)) question = "Where in your back does it hurt most?";
      else if (!state.duration && state.turn < 2) question = "When did it start, and what were you doing then?";
      else if (state.turn <= 2 && !/leg|foot/.test(input)) question = "Does the pain stay in your back or travel down a leg?";
    }
    if (body === state.lastBody) {
      body = eye ? "An eye exam can help distinguish irritation from an infection." :
        "A clinician can check your movement and strength to narrow down the cause of your back pain.";
      question = "What has changed since we started talking?";
    }
    state.lastBody = body;
    state.turn++;
    return reply(eye ? "Eye symptoms" : "Back pain", body, links, "general", state, question);
  }


  function respond(text, followUp, symptom, history, related) {
    const input = normalize(text).trim();
    const priority = escalation(input);
    const topic = painTopic(input) || followUp?.topic;
    const pain = topic === "eyes" || topic === "back";
    const alert = pain && painReply(topic, input, followUp, null, true);
    if (alert && priority?.type !== "emergency") return {...alert, followUp: {priority: alert, topic}};
    if (priority) return {...priority, followUp: {priority}};
    if (followUp?.priority && /^(?:yes|no|ok(?:ay)?|i (?:don't know|can't)|what (?:now|should i do)|can it wait|i(?:'m| am) scared)\b/.test(input)) {
      return {...followUp.priority, followUp};
    }
    if (followUp?.topic && /^(?:(?:it(?:'s| is)|things are|i(?:'m| am| feel))\s+)?(?:worse(?: now| today)?|much worse)[.!]?$/.test(input)) {
      const worsening = escalation("getting worse");
      return {...worsening, followUp: {priority: worsening}};
    }
    if (/\b(?:what (?:are|counts as) (?:the )?(?:emergency|warning) signs|when (?:is it an emergency|should i (?:seek|call|get) (?:emergency|urgent) help))\b/.test(input)) {
      return reply("When to get emergency help", emergencySigns + " If you think there’s an emergency, call your local emergency number.", [sources.emergency]);
    }

    if (/\b(?:(?:i am|i'm|age|aged|my age is) (?:[0-9]|1[0-7])|(?:[0-9]|1[0-7])[- ]?(?:yr|yo|yrs|saal|years?)(?:[- ]old)?|kids?|बच्चे)\b/.test(input))
      return reply("Ask a clinician for guidance","A clinician should check symptoms and treatment choices for a child or teenager. Seek emergency help for trouble breathing or difficulty waking.",[sources.emergency],"urgent");
    if (/\b(?:bab(?:y|ies)|infant|newborn|toddler|child|children|teen(?:ager)?s?|adolescents?|(?:[0-9]|1[0-7])[- ]year[- ]old)\b/.test(input)) {
      return reply("Ask a clinician for guidance", "Please check with a clinician about the child or teenager. Age and medical history affect what advice is appropriate and how quickly symptoms need attention. If you think it’s an emergency, call your local emergency number.", [sources.emergency], "urgent");
    }

    if (/\b(?:pregnan(?:t|cy)|missed (?:my |her |their |a )?period|(?:my |her |their )period is late|breastfeed(?:ing)?)\b/.test(input)) {
      const referral = reply("Ask a clinician for guidance", "A clinician can help assess your situation and advise on next steps. If you think it is an emergency, call your local emergency number.", [sources.emergency], "urgent");
      return {...referral, followUp: {priority: referral}};
    }
    const request = /\b(?:medicines?|medications?|meds?|drugs?|pills?|tablets?|what (?:can|should) i take)\b/.test(input);
    const past = history.turns.map(t=>normalize(t.text)).join(" ");
    const risk = /\b(?:child|baby|kids?|teenager|infant|pregnan\w*|breastfeed\w*|allergic|allergies to|allergy to|kidney|liver|blood thinner|warfarin|i take|on medication|taking|immunocompromised|chronic|asthma|diabetes|heart disease|ulcer disease|(?:[0-9]|1[0-7])[- ](?:years?|yrs?)(?: old)?|i am (?:[0-9]|1[0-7]))\b/;
    if (request && !lookup(input).length && !/dose|dosage|how much|how many|how often|interact|mix|combine|side effect|prescri|safe to|antibiotic/.test(input)) {
      if (risk.test(past+" "+input) || /\b(?:age|aged|i'm|my age is) (?:[0-9]|1[0-7])\b/.test(past) || history.medicines?.length || related.length || followUp?.priority || Object.values(history.records).filter(r=>r.trend!=="resolved").length>1)
        return reply("Medicine safety","Ask a pharmacist or clinician to review the symptoms, age, allergies, health conditions and current medicines together before choosing treatment.",[sources.emergency],"general",followUp);
      const key = symptom?.id;
      const choices = {hay:"loratadine",reflux:"antacid",constipation:"macrogol",headache:"paracetamol",throat:"paracetamol",tooth:"paracetamol",ear:"paracetamol",sprain:"paracetamol",sun:"paracetamol",period:"paracetamol"};
      if (Object.hasOwn(choices,key)) {
        const med = lookup(choices[key])[0];
        return reply("Medicine information",symptom.care+" "+symptom.caution+"\n\nFor adults, "+med.name+" is one option to discuss with a pharmacist. "+med.use+" "+med.caution+" Check suitability first based on age, allergies, pregnancy, medical history and other medicines.",[symptom.source,med.source],"general",{topic:key,medicines:[med]});
      }
      if (key && key!=="fever") return reply("Medicine guidance",symptom.care+" "+symptom.caution+" A pharmacist or clinician can assess whether medicine is appropriate.",[symptom.source],"general",{topic:key});
    }
    // Explain common fever medicines without deciding whether they are suitable for this person.
    const asksFeverMedicine = (symptom?.id==="fever" || /\b(?:fever|feverish|high temperature)\b/.test(input)) &&
      /\b(?:medicines?|drugs?|pills?|tablets?|what (?:can|should) i take)\b/.test(input) &&
      !/\b(?:no|without|not have|do not have|don't have) (?:a |any )?(?:fever|high temperature)\b/.test(input);
    if (asksFeverMedicine && !lookup(input).length &&
        !/\b(?:dos(?:e|age|es)|how (?:much|many|often)|interact(?:ion|ions)?|mix|combine|allerg(?:y|ic)|overdose)\b/.test(input)) {
      return reply("Medicines and fever", "Paracetamol (acetaminophen) can reduce fever and ease pain. Ibuprofen can also reduce fever and pain, but is not suitable for everyone. I can explain what these medicines do; I cannot tell whether either is safe for you. Ask a pharmacist or clinician, especially if you have other conditions, take other medicines, or may be pregnant. Check that you are not already taking another product containing paracetamol.\n\nRest, drink fluids, and check your temperature if possible. Seek medical advice if the fever is getting worse or not improving.",
        [sources.fever], "general", {topic:"fever"}, "What temperature did you measure, and how long have you felt feverish?");
    }
    const personalMedicine = /\b(?:dos(?:e|age|es)|how (?:often|much|many)|can i (?:take|stop|start|mix|combine|use|give)|should i (?:take|stop|start|mix|combine|give|use)|missed (?:a |my )?dose|take (?:them |it )?together|safe (?:for|to take)|interact(?:ion|ions|s)?|side[- ]effects?|stop taking|pregnan(?:t|cy)|breastfeed(?:ing)?|allergic)\b/.test(input);
    const namedMedicines = lookup(input);
    const matches = namedMedicines.length ? namedMedicines : personalMedicine ? (followUp?.medicines ?? []) : [];
    if (matches.length || personalMedicine) {
      const links = matches.map(med => med.source);
      if (personalMedicine) {
        const sideEffectNotes = matches.length
          ? matches.map(med => med.name + ": " + med.use + " " + med.caution).join("\n\n") + "\n\n" : "";
        return reply("Check with a pharmacist or prescriber", sideEffectNotes + "For advice specific to you, a pharmacist or prescriber can check the exact product, strength and your other medicines. Have the label handy when you ask.",
          links, "general", {medicines: matches});
      }
      const details = matches.map(med => {
        const use = med.use.replace(/^Used for/, "is used for").replace(/^Commonly used/, "is commonly used")
          .replace(/^An? /, match => "is " + match.toLowerCase()).replace(/^Reduces /, "reduces ");
        return med.name + " " + use + " " + med.caution;
      }).join("\n\n");
      return reply("About the medicine", "Here’s what I found.\n\n" + details + "\n\nYour pharmacist or prescriber can explain why it was prescribed for you.",
        links, "general", {medicines: matches}, "Is there anything about the medicine that you’re unsure of?");
    }

    if (/\b(?:bab(?:y|ies)|infant|newborn|toddler|my child|immunocompromised|weakened immune system)\b/.test(input)) {
      return reply("Ask a clinician for guidance", "It’s worth checking with their clinician. Age and medical history affect how quickly symptoms need attention, especially with fever or worsening symptoms. If you think it’s an emergency, call your local emergency number.", [sources.emergency], "urgent");
    }
    if (/^(?:thanks(?: so much| a lot)?|thank you(?: so much)?|ok(?:ay)?|got it)[.!]?$/.test(input)) {
      return reply("You’re welcome", "You’re welcome. If there’s anything else you’d like to talk through, you can tell me.", [], "general", followUp);
    }
    if (/^(?:hi|hey|hello|good (?:morning|afternoon|evening))[.!]?$/.test(input)) {
      return reply("Hello", "Hi. I’m Nora, a health chatbot. Take your time and use your own words.", [], "general", followUp,
        "What’s on your mind today?");
    }

    const duration = input.match(durationPattern)?.[0];

    if (moodPattern.test(input)) return moodReply(input, duration, followUp);
    if (pain && !followUp?.priority &&
        (painTopic(input) || (!symptom && !/\b(?:medicine|pill|tablet|prescription|ear|knee|stomach|tooth|arm|throat|unwell|not feeling well)\b/.test(input)))) {
      return painReply(topic, input, followUp, duration);
    }

    if (/\b(?:medicin(?:e|es)|drug|pill|tablet|prescrip(?:tion|tions)|what is .+ used for)\b/.test(input)) {
      return reply("Check the exact medicine name", "I can look up some medicines if I have the active ingredient. If you’re unsure what’s printed, you can use the prescription reader or show the label to a pharmacist.",
        [], "general", null, "What name do you see on the label?");
    }
    if (followUp?.topic === "mood") return moodReply(input, duration, followUp);
    if (symptom && !followUp?.priority) return discuss(symptom, {...followUp,topic:symptom.id}, input, history, related);
    if (/^(?:i(?:'m| am)? )?(?:not feeling well|feel(?:ing)? unwell)[.!]?$/.test(input)) {
      return reply("How are you feeling?", "I'm sorry you're feeling unwell.", [], "general", {topic:"unwell"}, "What's bothering you most today?");
    }
    if (followUp?.topic === "unwell") {
      return reply("Your symptoms", "Let's narrow it down together.", [], "general", {topic:"details"},
        "Where do you feel it, and when did it start?");
    }
    return reply("Your symptoms", "If you feel very unwell or symptoms are worsening, seek medical advice promptly.",
      [], "general", {topic:"unwell"}, "What does it feel like, and how is it affecting your day?");
  }

  const engine = { lookup, answer, escalation, sources, emergencyAdvice, emergencySigns };
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  else root.Nora = engine;
})(globalThis);
