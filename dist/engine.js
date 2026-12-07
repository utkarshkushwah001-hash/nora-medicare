(function (root) {
  "use strict";

  const meds = [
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

  const safety = "Nora can miss warning signs. If you feel very unwell, symptoms are worsening, or you’re worried, contact a clinician. If you think there’s an emergency, call your local emergency number.";
  const emergencyAdvice = "Call your local emergency number now if this is happening or just happened. If someone is nearby, ask them to help you call. Don’t wait for another chat reply.";
  const emergencySigns = "Examples include chest pain or pressure, trouble breathing, stroke signs such as face drooping or trouble speaking, heavy bleeding, loss of consciousness, a severe allergic reaction, or immediate danger of self-harm.";

  function normalize(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'");
  }

  function lookup(text) {
    const input = normalize(text);
    return meds.filter(med => med.aliases.some(alias => new RegExp("\\b" + alias + "\\b").test(input)));
  }

  function reply(title, body, links = [], type = "general", followUp = null) {
    return {title, body, links, type, followUp};
  }

  function escalation(text) {
    const explicitlyAbsent = /\b(?:no|without|(?:don't|do not) have) (?:any )?(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|heavy bleeding)(?:(?:,\s*(?:and |or )?| (?:and|or) )(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|heavy bleeding))*\b/g;
    const input = normalize(text).replace(explicitlyAbsent, "");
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

  function answer(text, followUp = null) {
    const input = normalize(text);
    const priority = escalation(input);
    if (priority) return priority;
    if (/\b(?:what (?:are|counts as) (?:the )?(?:emergency|warning) signs|when (?:is it an emergency|should i (?:seek|call|get) (?:emergency|urgent) help))\b/.test(input)) {
      return reply("When to get emergency help", emergencySigns + " If you think there’s an emergency, call your local emergency number.", [sources.emergency]);
    }

    const personalMedicine = /\b(?:dos(?:e|age|es)|how (?:often|much|many)|can i (?:take|stop|start|mix|combine|use|give)|should i (?:take|stop|start|mix|combine|give|use)|missed (?:a |my )?dose|take (?:them |it )?together|safe (?:for|to take)|interact(?:ion|ions|s)?|side[- ]effect|stop taking|pregnan(?:t|cy)|breastfeed(?:ing)?|allergic)\b/.test(input);
    let matches = lookup(input);
    if (!matches.length && personalMedicine && followUp?.medicines) matches = followUp.medicines;
    if (matches.length || personalMedicine) {
      if (personalMedicine) {
        return reply("Check with a pharmacist or prescriber", "Ask a pharmacist or your prescriber to check the exact medicine, strength and directions for you before making a change. Share the full label and any other medicines or supplements you take.", matches.map(med => med.source), "general", {medicines: matches});
      }
      const details = matches.map(med => med.name + " — " + med.use + " " + med.caution).join("\n\n");
      return reply("About the medicine", details + "\n\nThese are common uses. Confirm why it was prescribed for you with your pharmacist or prescriber.", matches.map(med => med.source), "general", {medicines: matches});
    }

    if (/\b(?:feeling low|feel low|sad(?:ness)?|depress(?:ed|ion)|down lately|low mood|feel down|feeling down|feel(?:ing)? (?:hopeless|empty|worthless))\b/.test(input)) {
      return reply("Support for low mood", "I’m sorry you’re feeling this way. You could tell someone you trust how you’re feeling and try one manageable activity today. Talk with a clinician or counsellor if it’s hard to cope, affecting daily life, or lasts about two weeks. How long has this been going on?", [sources.mood], "general", {topic: "mood"});
    }
    if (followUp?.topic === "mood" && /\b(?:\d+|one|two|three|four|few|couple|several|a|many)\s*(?:of\s+)?(?:day|week|month|year)s?\b/.test(input)) {
      return reply("Getting support for low mood", "If it’s hard to cope or it’s affecting daily life, reach out to a clinician or counsellor. That also applies if it’s been about two weeks or longer. You can tell them when it started and how it has affected sleep, appetite or your usual activities.", [sources.mood], "general", {topic: "mood"});
    }
    if (/\b(?:bab(?:y|ies)|infant|newborn|toddler|my child|immunocompromised|weakened immune system)\b/.test(input)) {
      return reply("Ask a clinician for guidance", "The person’s age and medical history can change which symptoms need urgent care. Contact their clinician for guidance, especially if they have a fever or symptoms are getting worse. If you suspect an emergency, call your local emergency number.", [sources.emergency], "urgent");
    }
    if (/\b(?:headaches?)\b/.test(input)) {
      return reply("General care for a headache", "For a mild headache, try drinking water and avoid skipping meals. Contact a clinician if it persists, regularly comes back, or gets worse. A sudden, extremely painful headache or a headache with difficulty speaking or new weakness needs emergency help.", [sources.headache]);
    }
    if (/\b(?:diarrh(?:oe|e)a|vomit(?:ing|ed)?|throwing up)\b/.test(input)) {
      return reply("General care for vomiting or diarrhoea", "If symptoms are mild and you can drink, try taking fluids in small, frequent sips. Seek prompt medical advice if you cannot keep fluids down, have blood in your stool, or have signs of dehydration such as peeing much less than usual. If you vomit blood, seek emergency help.", [sources.stomach]);
    }
    const cold = /\b(?:runny nose|stuffy nose|blocked nose|sneez(?:e|ing)|sore throat|mild cough|common cold)\b/.test(input);
    if (cold || (followUp?.topic === "cold" && /\b(?:\d+|one|two|three|four|few|couple|several|a|many)\s*(?:of\s+)?(?:day|week|month)s?\b/.test(input))) {
      return reply("General care for mild cold-like symptoms", "For mild cold-like symptoms, rest and drink fluids. Contact a clinician if symptoms worsen, a fever lasts over four days, or symptoms last over ten days without improving. Seek advice early if you’re at higher risk from respiratory infections. " + safety, [sources.cold], "general", {topic: "cold"});
    }
    if (/\b(?:fever|high temperature)\b/.test(input)) {
      return reply("General care for fever in adults", "Rest, drink fluids, and check your temperature if you have a thermometer. Seek prompt medical advice if a fever is worsening or fails to improve. For a baby or child with a fever, ask a clinician for age-specific guidance.", [sources.fever]);
    }
    if (/\b(?:medicin(?:e|es)|drug|pill|tablet|prescrip(?:tion|tions)|what is .+ used for)\b/.test(input)) {
      return reply("Check the exact medicine name", "Enter the active ingredient printed on the package or prescription. If you provided a name already, it may be outside Nora’s medicine library. A pharmacist can identify an unfamiliar product.");
    }
    return reply("Tell me a little more", "What’s your main symptom, when did it start, and is it getting worse? You can also enter a medicine’s exact name or open the prescription reader. " + safety, [], "general", followUp);
  }

  const engine = { lookup, answer, escalation, sources, emergencyAdvice, emergencySigns };
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  else root.Nora = engine;
})(globalThis);
