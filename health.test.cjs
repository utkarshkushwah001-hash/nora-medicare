const assert = require("node:assert/strict");
const {answer,lookup}=require("./dist/engine");
function chat(...texts) {
  let state, reply;
  for(const text of texts) { reply=answer(text,state);state=reply.followUp; }
  return reply;
}
for(const msg of ["saans nahi aa rahi","सांस नहीं आ रही","seene mein dard","chest pain and medicine for fever","I took too many pills"])
  assert.equal(chat(msg).type,"emergency",msg);
for(const msg of ["I am 12","I take warfarin","I have liver disease","I am pregnant","I am allergic to aspirin","I take metformin","my child is sick"])
  assert.doesNotMatch(chat(msg,"medicine for headache").body,/paracetamol/i,msg);
assert.match(chat("I have fevr","which medicine?").body,/paracetamol/i);
assert.match(chat("मुझे बुखार है","कल से").body,/कल से/);
assert.match(chat("mujhe khansi hai aur bukhar hai").body,/Khansi/);
assert.match(chat("can antibiotics cure a cold").body,/do not treat/);
assert.match(chat("heartburn","which medicine?").body,/antacids/i);
assert.equal(chat("I have hay fever").followUp.topic,"hay");
assert.equal(lookup("loratadine and ramipril").length,2);
for(const topic of ["sunburn","sprained ankle","insect bite","mouth ulcer","athlete's foot","hay fever"])
  assert.ok(chat(topic).links.some(link=>link.url.includes("nhs.uk")),topic);
assert.notEqual(chat("I feel unwell").body,chat("I feel unwell","I feel unwell").body);
console.log("Health safety and multilingual checks passed");
