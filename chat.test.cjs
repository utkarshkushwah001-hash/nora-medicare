const assert = require("node:assert/strict");
const {answer} = require("./dist/engine.js");
const start = answer("I\u2019m not feeling well.");
assert.equal(start.followUp.topic,"unwell");
for (const prompt of ["my eye hurt","my eyes are hurting","my eyes hurt"]) {
  const eyes = answer(prompt,start.followUp);
  assert.equal(eyes.followUp.topic,"eyes");
  for (const text of ["I also feel itchy in my eyes","also itchy"]) {
    const itch = answer(text,eyes.followUp);
    assert.match(itch.body,/itching alongside the pain/);
    assert.notEqual(itch.question,eyes.question);
    const later = answer("since yesterday",itch.followUp);
    assert.equal(later.followUp.duration,"yesterday");
    assert.equal(later.followUp.itch,true);
    assert.notEqual(later.body,itch.body);
  }
  assert.equal(answer("I can't see",eyes.followUp).type,"emergency");
  assert.equal(answer("light hurts",eyes.followUp).type,"urgent");
  assert.equal(answer("my chest hurts",eyes.followUp).type,"emergency");
  const back = answer("my back hurts",eyes.followUp);
  assert.equal(back.followUp.topic,"back");
  assert.equal(back.followUp.itch,undefined);
  assert.match(answer("lower back",back.followUp).body,/warm pack/);
  assert.equal(answer("both legs are numb",back.followUp).type,"emergency");
}
assert.equal(answer("my back hurts",start.followUp).followUp.topic,"back");
console.log("Chat checks passed");

// Fictional fever-medicine requests should explain uses without bypassing safety routes.
const feverMedicine = answer('which medicine i should take for low fever');
assert.match(feverMedicine.body, /Paracetamol/);
assert.match(feverMedicine.body, /cannot tell whether/);
assert.match(answer('can i take paracetamol').body, /pain and fever/i);
assert.equal(answer('medicine for fever and I cannot breathe').type, 'emergency');
for (const prompt of ['medicine for fever in my child', 'pregnant and medicine for fever', 'how much medicine for fever']) {
  assert.doesNotMatch(answer(prompt).body, /Ibuprofen/);
}
