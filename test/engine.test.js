const assert = require('assert');
const T = require('../public/bank.js');

// every problem accepts each of its own answers
const ids = new Set();
let problemCount = 0;
for (const sub of T.SUBJECTS) {
  assert(!ids.has(sub.id), `duplicate subject ${sub.id}`);
  ids.add(sub.id);
  assert(sub.cat && sub.micLang && sub.color && sub.icon, `${sub.id} missing metadata`);
  const skillIds = new Set();
  for (const sk of sub.skills) {
    assert(!skillIds.has(sk.id), `duplicate skill ${sub.id}/${sk.id}`);
    skillIds.add(sk.id);
    const lesson = T.LESSONS[`${sub.id}/${sk.id}`];
    assert(lesson && lesson.say.length > 80 && lesson.board.length >= 2 && lesson.board.length <= 4, `${sub.id}/${sk.id} needs a lesson (explanation + 2 to 4 board lines)`);
    sk.problems.forEach((p, i) => {
      problemCount++;
      for (const a of p.a) assert(T.matches(`I think it is ${a}`, p.a), `${sub.id}/${sk.id}#${i} rejects "${a}"`);
      assert(p.hints.length >= 2, `${sk.id}#${i} needs hints`);
      assert(!T.matches('', p.a) && !T.matches('no idea', p.a), `${sub.id}/${sk.id}#${i} matches junk`);
    });
  }
}
assert(T.SUBJECTS.length === 23, 'expected 23 subjects');
console.log(`${T.SUBJECTS.length} subjects, ${problemCount} problems`);

const m = (t, a) => T.matches(t, a);
assert(m('x = 5', ['5', 'x=5']));
assert(!m('x = 15', ['5', 'x=5']));
assert(!m('x = -5', ['5']));
assert(m('five', ['5']));
assert(m('(x + 3)(x − 3)', ['(x+3)(x-3)']));
assert(m('está', ['esta']));
assert(m("What's your name?", ['whats your name']));
assert(m('2H2 + O2 -> 2H2O', ['2h2o']));
assert(!m('3', ['2']));

// full flow: wrong -> hint -> correct -> reveal -> finish
const sub = T.SUBJECTS[0], skill = sub.skills[0];
const s = T.createSession(sub, skill, 'Sam');
// teaches first: lesson and worked example come before the first question
const opening = T.start(s);
assert(/Hi Sam/.test(opening.say));
assert(opening.say.includes(T.LESSONS['math/linear'].say) && opening.say.includes(skill.problems[0].q), 'start should teach, then ask');
assert.deepStrictEqual(opening.board, T.LESSONS['math/linear'].board);
let r = T.turn(s, '7');
assert.strictEqual(r.events[0].type, 'incorrect');
// "confused" / "teach me" re-teaches the lesson instead of just hinting or counting as a wrong answer
for (const t of ["I'm confused", 'Please explain this to me', "I don't understand"]) {
  r = T.turn(s, t);
  assert(r.say.includes(T.LESSONS['math/linear'].say) && r.say.includes(skill.problems[0].q), `"${t}" should re-explain`);
  assert.strictEqual(r.events[0].type, 'hint');
}
r = T.turn(s, 'I need a hint');
assert.strictEqual(r.events[0].type, 'hint');
r = T.turn(s, 'x = 5');
assert.deepStrictEqual(r.events[0], { type: 'correct', hinted: true });
r = T.turn(s, 'no'); r = T.turn(s, 'nope'); r = T.turn(s, 'nah');
assert.strictEqual(r.events[0].type, 'reveal');
r = T.turn(s, '5');
assert(r.done && s.done);

console.log('engine tests passed');
