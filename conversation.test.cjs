const assert = require('node:assert/strict');
const {answer} = require('./dist/engine.js');
const examples = {
  headache:'my head hurts', fever:'fever', cough:'I have a cough', throat:'my throat hurts',
  cold:'my nose is blocked', stomach:'loose motions', nausea:'I feel nauseous',
  period:'period cramps', abdomen:'my stomach hurts', bloating:'bloated',
  constipation:'constipated', reflux:'heartburn', dizziness:'I feel dizzy',
  fatigue:'always tired', sleep:"I can't sleep", anxiety:'I feel anxious',
  ear:'my ear hurts', tooth:'my tooth hurts', skin:'itchy skin', joint:'my knee hurts',
  neck:'neck pain', urinary:'it burns when I pee', palpitations:'my heart is racing',
  mood:'I feel low', eyes:'my eyes hurt', back:'my back hurts'
};
function chat(...messages) {
  let r;
  for (const text of messages) r=answer(text,r?.followUp);
  return r;
}
for (const [topic,text] of Object.entries(examples)) {
  const a=chat('I feel unwell',text);
  assert.equal(a.followUp.topic,topic,text);
  assert.ok(a.links.length,text);
  const b=answer('since yesterday',a.followUp);
  assert.equal(b.followUp.topic,topic,text);
  assert.notEqual(a.body,b.body,text);
  assert.notEqual(a.question,b.question,text);
}
const c=chat('cough','dry','since yesterday','also a fever','38 C','my cough is better','summary');
assert.match(c.body,/dry.*yesterday.*improving/);
assert.match(c.body,/38 c/);
assert.equal(c.followUp.history.turns.length,7);
assert.doesNotMatch(chat('summary').body,/cough/);
assert.match(chat('my eyes hurt','also itchy','my back hurts','summary').body,/itching.*back/);
assert.match(chat('a fever','no fever now','summary').body,/resolved/);
assert.match(chat('a cough','what should I avoid').body,/smoke/);
assert.equal(chat('my head hurts','what is cetirizine used for','since yesterday').followUp.topic,'headache');
for (const pair of [['fever','stiff neck'],['stiff neck','fever'],['my throat hurts','no'],['palpitations','yes'],['chest pain','what now'],['dizzy','I cannot breathe']]) {
  assert.equal(chat(...pair).type,'emergency',pair.join(' '));
}
assert.equal(chat('vomiting','no').type,'urgent');
assert.equal(chat('I have a cough but no fever','summary').body.includes('fever'),false);
assert.equal(chat("My throat hurts", "No!").type, "emergency");
assert.equal(chat("Palpitations", "Yes!").type, "emergency");
assert.equal(chat("I'm dizzy, but no breathlessness").type, "general");
assert.equal(chat("I'm dizzy, but no chest pain or breathlessness").type, "general");
assert.equal(chat("No chest pain or breathlessness, but I can't catch my breath").type, "emergency");
assert.equal(chat("My eyes hurt", "My dad is gasping for air").type, "emergency");
console.log('Passed '+Object.keys(examples).length+' topic flows and multi-turn checks');

for (const text of ['my teenager has a cough', 'my 16-year-old has a headache', 'my child needs a medicine dose']) {
  const result = chat(text);
  assert.equal(result.title, 'Ask a clinician for guidance', text);
  assert.equal(result.type, 'urgent', text);
  assert.doesNotMatch(result.body, /\b\d+\s*(?:mg|ml)\b/i, text);
}
assert.equal(chat('my 16-year-old cannot breathe').type, 'emergency');

for (const text of ['I missed my period', 'my period is late', 'I am pregnant']) assert.match(chat(text).body, /clinician/i);
assert.match(chat('my eyes hurt', 'I missed my period').body, /clinician/i);
assert.equal(chat('I missed my period and cannot breathe').type, 'emergency');

for (const text of ['yes', 'what now', 'can it wait']) assert.match(chat('I missed my period', text).body, /clinician/i, text);
assert.equal(chat('I missed my period', 'I cannot breathe').type, 'emergency');
assert.equal(chat('I missed my period', 'my eyes hurt').followUp.topic, 'eyes');
