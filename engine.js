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

  function reply(title, body, links = [], type = "general", followUp = null, question = "") {
    return {title, body, links, type, followUp, question};
  }

  function escalation(text) {
    const explicitlyAbsent = /\b(?:no|without|(?:don't|do not) have) (?:any )?(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|heavy bleeding)(?:(?:,\s*(?:and |or )?| (?:and|or) )(?:chest pain|chest pressure|shortness of breath|trouble breathing|difficulty breathing|heavy bleeding))*\b/g;
    const input = normalize(text).replace(explicitlyAbsent, "")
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

  const symptomTopics = [
    {
      id: "headache", pattern: /\bheadaches?\b/, name: "the headache",
      title: "General care for a headache", source: sources.headache,
      opening: "Headaches can make it hard to get through the day. If this one is mild, try drinking water and eating something if you’ve skipped a meal.",
      guidance: "Talk to a clinician if it keeps coming back, doesn’t settle, or gets worse. If it starts suddenly and is extremely painful, get emergency help."
    },
    {
      id: "stomach", pattern: /\b(?:diarrh(?:oe|e)a|vomit(?:ing|ed)?|throwing up)\b/, name: "the stomach symptoms",
      title: "General care for vomiting or diarrhoea", source: sources.stomach,
      opening: "That sounds uncomfortable. If the symptoms are mild and you can drink, try taking small sips of fluids often.",
      guidance: "Get medical advice promptly if you’re unable to keep fluids down, are peeing much less than usual, or notice blood in your stool. If you vomit blood, seek emergency help."
    },
    {
      id: "cold", pattern: /\b(?:runny nose|stuffy nose|blocked nose|sneez(?:e|ing)|sore throat|mild cough|common cold)\b/, name: "the cold-like symptoms",
      title: "General care for mild cold-like symptoms", source: sources.cold,
      opening: "That sounds uncomfortable. If your symptoms are mild, getting some rest and drinking fluids may help you feel better.",
      guidance: "Talk to a clinician if things get worse, a fever lasts more than four days, or the symptoms go more than ten days without improving. Ask sooner if you’re at higher risk from respiratory infections."
    },
    {
      id: "fever", pattern: /\b(?:fever|high temperature)\b/, name: "the fever",
      title: "General care for fever in adults", source: sources.fever,
      opening: "Feeling feverish can be draining. For an adult, rest, drink fluids and check your temperature if you have a thermometer.",
      guidance: "Get medical advice promptly if the fever is getting worse or isn’t improving. For a baby or child, ask a clinician for age-specific advice."
    }
  ];

  function symptomReply(topic, duration, context, input) {
    const continuing = context?.topic === topic.id;
    const links = [topic.source];
    if (duration) {
      const body = continuing ? "Thanks, that helps. " + topic.guidance
        : topic.opening + "\n\n" + topic.guidance;
      return reply(topic.title, body, links, "general", {topic: topic.id, duration},
        "What’s changed since it started?");
    }
    if (continuing && context.duration) {
      const changing = /\b(?:better|improv(?:ed|ing))\b/.test(input) && !/\bnot\b/.test(input);
      const opening = changing ? "I’m glad it’s easing up. " : "Thanks for letting me know how it’s changed. ";
      return reply(topic.title, opening + "If you speak to a clinician, tell them when it started and what’s changed since then. " + topic.guidance,
        links, "general", {topic: topic.id, duration: context.duration});
    }
    return reply(topic.title, topic.opening + "\n\n" + topic.guidance, links, "general",
      {topic: topic.id}, "When did " + topic.name + " start?");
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

  function answer(text, followUp = null) {
    const input = normalize(text).trim();
    const priority = escalation(input);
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

    const personalMedicine = /\b(?:dos(?:e|age|es)|how (?:often|much|many)|can i (?:take|stop|start|mix|combine|use|give)|should i (?:take|stop|start|mix|combine|give|use)|missed (?:a |my )?dose|take (?:them |it )?together|safe (?:for|to take)|interact(?:ion|ions|s)?|side[- ]effects?|stop taking|pregnan(?:t|cy)|breastfeed(?:ing)?|allergic)\b/.test(input);
    const namedMedicines = lookup(input);
    const matches = namedMedicines.length ? namedMedicines : personalMedicine ? (followUp?.medicines ?? []) : [];
    if (matches.length || personalMedicine) {
      const links = matches.map(med => med.source);
      if (personalMedicine) {
        const sideEffectNotes = /\bside[- ]effects?\b/.test(input) && matches.length
          ? matches.map(med => med.name + ". " + med.caution).join("\n\n") + "\n\n" : "";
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
    const symptom = symptomTopics.find(topic => topic.pattern.test(input));
    if (moodPattern.test(input)) return moodReply(input, duration, followUp);
    if (symptom) return symptomReply(symptom, duration, followUp, input);
    if (/\b(?:medicin(?:e|es)|drug|pill|tablet|prescrip(?:tion|tions)|what is .+ used for)\b/.test(input)) {
      return reply("Check the exact medicine name", "I can look up some medicines if I have the active ingredient. If you’re unsure what’s printed, you can use the prescription reader or show the label to a pharmacist.",
        [], "general", null, "What name do you see on the label?");
    }
    if (followUp?.topic === "mood") return moodReply(input, duration, followUp);
    const previousSymptom = symptomTopics.find(topic => topic.id === followUp?.topic);
    const isSymptomFollowUp = duration || /\b(?:same|better|improv(?:ed|ing)|started|comes and goes|about the same|still (?:there|the same)|not sure|don’t know|don't know)\b/.test(input);
    if (previousSymptom && isSymptomFollowUp) return symptomReply(previousSymptom, duration, followUp, input);

    if (followUp?.topic === "unwell") {
      return reply("Tell me a little more", "Thanks for explaining. I don’t have enough information to suggest a specific next step. " + safety,
        [], "general", null, "What feels most concerning to you right now?");
    }
    return reply("Tell me a little more", "Thanks for telling me. You can start anywhere. If you feel very unwell or things are getting worse, it’s best to contact a clinician.",
      [], "general", {topic: "unwell"}, "What’s bothering you most right now?");
  }

  const engine = { lookup, answer, escalation, sources, emergencyAdvice, emergencySigns };
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  else root.Nora = engine;
})(globalThis);
