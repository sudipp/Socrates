/* Question bank + offline Socratic engine. Works in browser (window.Tutor) and Node (module.exports). */
(function (root) {
  const P = (q, a, show, hints, why, b) => ({ q, a, show, hints, why, b: b || [q] });

  const SUBJECTS = [
    {
      id: 'math', name: 'Math', icon: '∑', color: '#6366f1', cat: 'STEM', micLang: 'en-US',
      skills: [
        {
          id: 'linear', name: 'Solving linear equations',
          problems: [
            P('Solve 3x + 5 = 20. What is x?', ['5', 'x=5'], 'x = 5',
              ['What is the very first thing you could do to get the 3x term by itself?', 'Try subtracting 5 from both sides. What equation do you get?', 'You have 3x = 15. What do you divide both sides by?'],
              'Undo operations in reverse order: subtract 5, then divide by 3.'),
            P('Solve 2(x − 4) = 10.', ['9', 'x=9'], 'x = 9',
              ['You could distribute the 2, or divide both sides by 2 first. Which feels easier?', 'Dividing both sides by 2 gives x − 4 = 5. What next?', 'To undo the − 4, what do you do to both sides?'],
              'Dividing first keeps the numbers small: x − 4 = 5, so x = 9.'),
            P('Solve 5x − 7 = 2x + 8.', ['5', 'x=5'], 'x = 5',
              ['There are x terms on both sides. How could you collect them on one side?', 'Subtract 2x from both sides. What is left?', 'You should have 3x − 7 = 8. Add 7 to both sides, then divide.'],
              'Collect like terms: 3x = 15, so x = 5.'),
          ],
        },
        {
          id: 'fractions', name: 'Fractions',
          problems: [
            P('What is 1/2 + 1/3?', ['5/6'], '5/6',
              ['Can you add fractions with different denominators directly? What do we need first?', 'What is the smallest number that both 2 and 3 divide into?', 'Rewrite each fraction with denominator 6: 3/6 + 2/6. Now add the tops.'],
              'Use a common denominator of 6: 3/6 + 2/6 = 5/6.'),
            P('What is 3/4 × 2/5? Simplify if you can.', ['3/10', '6/20', '0.3'], '3/10',
              ['With multiplication, do you need a common denominator?', 'Multiply the numerators together and the denominators together. What do you get?', 'You got 6/20. Is there a number that divides both 6 and 20?'],
              '6/20 simplifies by dividing both by 2 to get 3/10.'),
            P('What is 2/3 ÷ 4/9?', ['3/2', '1.5', '18/12', '1 1/2'], '3/2 (or 1½)',
              ['What does dividing by a fraction mean in terms of multiplication?', 'Keep the first fraction, flip the second. What multiplication do you get?', 'That is 2/3 × 9/4 = 18/12. Can it simplify?'],
              'Dividing by 4/9 is multiplying by 9/4: 18/12 = 3/2.'),
          ],
        },
        {
          id: 'factoring', name: 'Factoring quadratics',
          problems: [
            P('Factor x² + 5x + 6.', ['(x+2)(x+3)', '(x+3)(x+2)'], '(x + 2)(x + 3)',
              ['You need two numbers. What should they multiply to?', 'They multiply to 6 and add to 5. What pairs multiply to 6?', 'Of 1×6 and 2×3, which pair adds to 5?'],
              '2 × 3 = 6 and 2 + 3 = 5, so (x + 2)(x + 3).'),
            P('Factor x² − 9.', ['(x+3)(x-3)', '(x-3)(x+3)'], '(x + 3)(x − 3)',
              ['Is there a middle x term here? What does that tell you about the two numbers?', 'This is a difference of two perfect squares. What is the square root of 9?', 'A² − B² factors as (A + B)(A − B). What are A and B?'],
              'Difference of squares: x² − 3² = (x + 3)(x − 3).'),
            P('Factor x² − 5x + 6.', ['(x-2)(x-3)', '(x-3)(x-2)'], '(x − 2)(x − 3)',
              ['What two numbers multiply to +6 and add to −5?', 'Since the product is positive but the sum is negative, what must be true about the signs?', 'Try −2 and −3.'],
              '(−2)(−3) = 6 and −2 + −3 = −5.'),
          ],
        },
        {
          id: 'percent', name: 'Percentages',
          problems: [
            P('What is 20% of 80?', ['16'], '16',
              ['What fraction is 20%?', '20% is 1/5. What is one fifth of 80?', 'Or: 10% of 80 is 8. How many tens of percent is 20%?'],
              '20% = 0.2, and 0.2 × 80 = 16.'),
            P('A $50 shirt is 30% off. What is the sale price in dollars?', ['35'], '$35',
              ['First, how much money is 30% of $50?', 'You find the discount is $15. Do we subtract it or add it?', '50 − 15 = ?'],
              'Discount = 15, so price = 50 − 15 = $35. (Or pay 70%: 0.7 × 50.)'),
            P('A price rises from 40 to 50. What is the percent increase?', ['25'], '25%',
              ['Percent change compares the change to which number: the old or the new?', 'The change is 10. Divide it by the original, 40. What fraction?', '10/40 as a percent is?'],
              'Increase ÷ original = 10/40 = 0.25 = 25%.'),
          ],
        },
      ],
    },
    {
      id: 'chemistry', name: 'Chemistry', icon: '⚗', color: '#10b981', cat: 'STEM', micLang: 'en-US',
      skills: [
        {
          id: 'atoms', name: 'Atoms & the periodic table',
          problems: [
            P('An atom has 8 protons. Which element is it?', ['oxygen'], 'Oxygen',
              ['Which number on the periodic table tells you the proton count?', 'That is the atomic number. Which element has atomic number 8?', 'It is the gas we breathe.'],
              'Atomic number = number of protons; 8 is oxygen.'),
            P('A neutral sodium atom has 11 protons. How many electrons does it have?', ['11'], '11',
              ['What is the overall charge of a neutral atom?', 'Each proton is +1 and each electron is −1. What must balance?', 'So how many electrons cancel 11 protons?'],
              'Neutral means equal protons and electrons.'),
            P('How many valence electrons does an atom in group 17, like chlorine, have?', ['7'], '7',
              ['Valence electrons relate to the group number. Do you remember the pattern?', 'For main-group elements, group 1 has 1, group 2 has 2, group 13 has 3...', 'Group 17 follows that pattern: 17 minus 10 is...'],
              'Group 17 (halogens) has 7 valence electrons, one short of a full shell.'),
          ],
        },
        {
          id: 'balancing', name: 'Balancing equations',
          problems: [
            P('Balance H₂ + O₂ → H₂O. What coefficient goes in front of H₂O?', ['2', '2h2o'], '2',
              ['Count the oxygen atoms on each side. Are they equal?', 'There are 2 O on the left and 1 on the right. What could you put in front of H₂O to fix oxygen?', 'Then count hydrogens. What goes in front of H₂?'],
              'The balanced equation is 2H₂ + O₂ → 2H₂O.'),
            P('Balance N₂ + H₂ → NH₃. What coefficient goes in front of H₂?', ['3', '3h2'], '3',
              ['Start with nitrogen. How many N on each side?', 'To balance N you need 2 NH₃. How many hydrogens is that?', '2 NH₃ has 6 H. How many H₂ molecules make 6 H?'],
              'N₂ + 3H₂ → 2NH₃.'),
            P('Balance CH₄ + O₂ → CO₂ + H₂O. What coefficient goes in front of O₂?', ['2', '2o2'], '2',
              ['Balance carbon first. Is it already balanced?', 'Hydrogen: 4 on the left means you need how many H₂O?', 'Now count the oxygens on the right: 2 + 2. How many O₂ give that?'],
              'CH₄ + 2O₂ → CO₂ + 2H₂O.'),
          ],
        },
        {
          id: 'moles', name: 'Moles & molar mass',
          problems: [
            P('What is the molar mass of water, H₂O, in g/mol? (H = 1, O = 16)', ['18', '18.0', '18.02'], '18 g/mol',
              ['How many hydrogen atoms and how many oxygen atoms are in one H₂O?', 'Two H and one O. What is the mass contribution of each?', '2 × 1 + 16 = ?'],
              '2(1) + 16 = 18 g/mol.'),
            P('What is the molar mass of CO₂? (C = 12, O = 16)', ['44', '44.0', '44.01'], '44 g/mol',
              ['How many atoms of each element are in CO₂?', 'One carbon and two oxygens. Write the sum.', '12 + 2 × 16 = ?'],
              '12 + 32 = 44 g/mol.'),
            P('How many moles are in 36 g of water (molar mass 18 g/mol)?', ['2'], '2 mol',
              ['Which conversion links grams and moles?', 'moles = grams ÷ molar mass. Plug in your numbers.', '36 ÷ 18 = ?'],
              'moles = mass ÷ molar mass = 36 / 18 = 2 mol.'),
          ],
        },
        {
          id: 'ph', name: 'Acids, bases & pH',
          problems: [
            P('A solution has pH 3. Is it acidic, basic, or neutral?', ['acidic', 'acid'], 'Acidic',
              ['Where is the neutral point on the pH scale?', 'Neutral is 7. Is 3 above or below it?', 'Below 7 means what kind of solution?'],
              'pH below 7 is acidic, above 7 is basic.'),
            P('What is the pH of pure water at 25°C?', ['7'], '7',
              ['Pure water is neither acidic nor basic. What does that suggest?', 'It sits at the middle of the 0 to 14 scale.', 'What is the midpoint?'],
              'Pure water is neutral: pH 7.'),
            P('If [H⁺] = 1 × 10⁻⁴ M, what is the pH?', ['4'], '4',
              ['What is the formula connecting pH and [H⁺]?', 'pH = −log[H⁺]. What is log of 10⁻⁴?', 'log(10⁻⁴) = −4. Now apply the minus sign.'],
              'pH = −log(10⁻⁴) = 4.'),
          ],
        },
      ],
    },
    {
      id: 'history', name: 'History', icon: '🏛', color: '#f59e0b', cat: 'Humanities', micLang: 'en-US',
      skills: [
        {
          id: 'rome', name: 'Ancient Rome',
          problems: [
            P('Who became the first Roman emperor in 27 BCE, ending the Republic?', ['augustus', 'octavian', 'caesar augustus'], 'Augustus (Octavian)',
              ['Julius Caesar was killed in 44 BCE. Who was his adopted heir?', 'His heir defeated Mark Antony and Cleopatra. What was his name before he became emperor?', 'The month of August is named after him.'],
              'Octavian took the title Augustus and became the first emperor.'),
            P('In what year BCE was Julius Caesar assassinated?', ['44', '44bce'], '44 BCE',
              ['It was on the Ides of March. Do you remember the decade?', 'It happened a few years after he crossed the Rubicon in 49 BCE. Narrow it down.', 'It is between 50 and 40 BCE. Think of the mid 40s.'],
              'The Ides of March, 44 BCE, killed by senators who feared he wanted to be king.'),
            P('Which emperor issued the Edict of Milan in 313 CE, tolerating Christianity?', ['constantine', 'constantine the great', 'constantine i'], 'Constantine',
              ['This emperor later moved the capital east. Which city did he found?', 'That city was named after him: Constantinople.', 'So what was his name?'],
              'Constantine legalized Christianity and founded Constantinople.'),
          ],
        },
        {
          id: 'revolution', name: 'American Revolution',
          problems: [
            P('Colonists protested taxes with the slogan "No taxation without ___." Fill in the blank.', ['representation'], 'Representation',
              ['What did colonists lack in the British Parliament?', 'They had no elected voice there. What is that called?', 'It starts with "repre-".'],
              'Colonists had no elected members in Parliament.'),
            P('In what year was the Declaration of Independence adopted?', ['1776'], '1776',
              ['Think about the Fourth of July. Which year do we celebrate as the birth of the nation?', 'It is in the 1700s, in the 1770s.', 'It is 17-something. Count back 24 years from 1800.'],
              'Adopted on July 4, 1776, mostly drafted by Thomas Jefferson.'),
            P('Who commanded the Continental Army?', ['washington', 'george washington'], 'George Washington',
              ['He later became the first president. Do you recall who?', 'He crossed the Delaware on Christmas night 1776.', 'First name George.'],
              'Washington led the army and later became the first US president.'),
          ],
        },
        {
          id: 'industrial', name: 'Industrial Revolution',
          problems: [
            P('In which country did the Industrial Revolution begin?', ['britain', 'england', 'great britain', 'uk', 'united kingdom'], 'Britain',
              ['It started in the late 1700s in a European island nation with lots of coal. Which one?', 'Think of Manchester and its textile mills.', 'Is it England, which is part of which country?'],
              'Britain had coal, capital, and colonial markets.'),
            P('Which inventor improved the steam engine and patented his design in 1769?', ['watt', 'james watt'], 'James Watt',
              ['The unit of power is named after him. What is it?', 'The unit is the watt.', 'His first name is James.'],
              'James Watt\'s separate condenser made steam engines far more efficient.'),
            P('Which fuel powered most steam engines and factories?', ['coal'], 'Coal',
              ['Britain had lots of it underground. What is it?', 'It is a black rock that burns.', 'Starts with c.'],
              'Coal mining grew enormously to fuel steam engines and ironworks.'),
          ],
        },
        {
          id: 'ww1', name: 'World War I',
          problems: [
            P('In which city was Archduke Franz Ferdinand assassinated in 1914?', ['sarajevo'], 'Sarajevo',
              ['It is in the Balkans, in Bosnia. Do you remember the capital?', 'It later hosted the 1984 Winter Olympics.', 'It begins with S.'],
              'The assassination in Sarajevo set off the July Crisis and a chain reaction of alliances.'),
            P('In WWI, the Allies fought the ___ Powers. Fill in the blank.', ['central'], 'Central',
              ['Germany and Austria-Hungary were in the middle of Europe. How might that name them?', 'The word is a synonym of "middle".', 'It starts with c.'],
              'Germany, Austria-Hungary and the Ottoman Empire were the Central Powers.'),
            P('Which 1919 treaty ended the war with Germany?', ['versailles', 'treaty of versailles'], 'Treaty of Versailles',
              ['It was signed in a famous palace near Paris.', 'The Hall of Mirrors. Which palace?', 'It starts with V.'],
              'The Treaty of Versailles imposed reparations and territorial losses on Germany.'),
          ],
        },
      ],
    },
    {
      id: 'spanish', name: 'Spanish', icon: 'ñ', color: '#ef4444', cat: 'Languages', micLang: 'es-ES',
      skills: [
        {
          id: 'greetings', name: 'Greetings & basics',
          problems: [
            P(`How do you say 'good morning' in Spanish?`, ['buenos dias'], 'Buenos días',
              [`'Good' is "bueno". 'Morning' is "día". Is 'day' singular or plural in this greeting?`, 'The greeting uses "buenos" plus the word for day.', 'Say "buenos" and the word for days.'],
              `"Buenos días" is plural, literally 'good days'.`, ['Good morning → ?']),
            P('What does "¿Cómo te llamas?" mean in English?', ['name', 'whats your name', 'what is your name', 'what are you called'], 'What is your name?',
              [`Look at the verb "llamas". Do you recognize "llamar", 'to call'?`, `Literally, 'How do you call yourself?' What question is this?`, 'We ask this when we meet someone: what is your ___?'],
              `"¿Cómo te llamas?" means 'What is your name?'`, ['¿Cómo te llamas?']),
            P('What does "Mucho gusto" mean?', ['nice to meet you', 'pleased to meet you', 'pleasure to meet you', 'a pleasure', 'glad to meet you'], 'Nice to meet you',
              [`"Mucho" means 'much' or 'a lot'. "Gusto" is related to 'pleasure'. When might you say it?`, 'It is what you say after hearing someone\'s name.', `Think: 'much pleasure'. Say it in natural English.`],
              `"Mucho gusto" means 'nice to meet you'.`, ['Mucho gusto']),
          ],
        },
        {
          id: 'serestar', name: 'Ser vs. estar',
          problems: [
            P('Fill in the blank: "Yo ___ de México." (ser or estar, conjugated)', ['soy'], 'soy',
              ['Is origin a permanent identity or a temporary condition?', 'For origin and identity we use "ser". What is the "yo" form of "ser"?', 'The yo form is only three letters and starts with "so".'],
              '"Yo soy de México." Ser is for identity and origin.', ['Yo ___ de México.']),
            P('Fill in the blank: "Ella ___ cansada." (she is tired)', ['esta'], 'está',
              ['Is being tired permanent or temporary?', 'Temporary conditions and feelings use "estar". How do you conjugate "estar" for ella?', 'It looks like "estar" without the r, with an accent: es...'],
              '"Ella está cansada." Estar is for states and conditions.', ['Ella ___ cansada.']),
            P('Fill in the blank: "Nosotros ___ estudiantes." (we are students)', ['somos'], 'somos',
              ['Being a student is part of who we are. Ser or estar?', 'Use "ser". What is the "nosotros" form?', 'Yo soy, tú eres, él es, nosotros...'],
              '"Nosotros somos estudiantes."', ['Nosotros ___ estudiantes.']),
          ],
        },
        {
          id: 'ar-verbs', name: 'Present tense -ar verbs',
          problems: [
            P('Conjugate "hablar" for "yo" (I speak).', ['hablo'], 'hablo',
              ['What is the stem of "hablar" once you remove "-ar"?', 'The stem is "habl-". What ending do -ar verbs take for "yo"?', 'The yo ending is "-o".'],
              'Yo hablo: stem + "-o".', ['yo hablar → ?']),
            P('Conjugate "cantar" for "tú" (you sing).', ['cantas'], 'cantas',
              ['Remove "-ar" to get the stem "cant-". Now, what ending goes with tú?', 'Tú verbs end with "-as".', 'Add "-as" to the stem.'],
              'Tú cantas: stem + "-as".', ['tú cantar → ?']),
            P('Conjugate "bailar" for "nosotros" (we dance).', ['bailamos'], 'bailamos',
              ['What is the stem of "bailar"?', 'The nosotros ending for -ar verbs is "-amos".', 'Stem "bail-" plus "-amos".'],
              'Nosotros bailamos: stem + "-amos".', ['nosotros bailar → ?']),
          ],
        },
        {
          id: 'numcolors', name: 'Numbers & colors',
          problems: [
            P('What is "diez" plus "cinco" in Spanish? Write the Spanish word.', ['quince'], 'quince',
              ['First, what are diez and cinco as numbers?', 'Ten plus five is fifteen. How do you say fifteen in Spanish?', 'Starts with "q", like "quinientos".'],
              '10 + 5 = 15 = quince.', ['diez + cinco = ?']),
            P('What color is "rojo" in English?', ['red'], 'red',
              ['Think of a stop sign or a ripe tomato.', 'It is also the color of fire trucks.', 'Starts with r.'],
              '"Rojo" means red.', ['rojo']),
            P(`How do you say 'blue' in Spanish?`, ['azul'], 'azul',
              [`The word is related to 'azure'. Does that ring a bell?`, 'It starts with "a" and ends with "l".', 'a z u ...'],
              `"Azul" means 'blue'.`, ['blue → ?']),
          ],
        },
      ],
    },
  ];

  const NUM_WORDS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };
  const NUM_RE = new RegExp('\\b(' + Object.keys(NUM_WORDS).join('|') + ')\\b', 'g');

  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/²/g, '^2')
      .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[−–—]/g, '-')
      .replace(/×/g, '*')
      .replace(/['’]/g, '')
      .replace(/(\d),(?=\d{3})/g, '$1')
      .replace(/[$¿?¡!"“”«»,;:]/g, ' ')
      .replace(/\.(?=\s|$)/g, '')
      .replace(NUM_RE, (w) => NUM_WORDS[w])
      .replace(/\s*=\s*/g, '=')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function matches(text, accepts) {
    const t = norm(text);
    const compact = t.replace(/\s+/g, '');
    return accepts.some((a) => {
      const re = new RegExp('(?<![\\w.\\-])' + esc(norm(a)) + '(?![\\w.])');
      return re.test(t) || re.test(compact);
    });
  }

  const wantsHint = (t) =>
    /\b(hint|help|stuck|dont know|don't know|no idea|idk|not sure|clue)\b/i.test(t) ||
    (/\?\s*$/.test(t) && t.trim().split(/\s+/).length <= 8);
  const wantsExplain = (t) => /(explain|teach me|teach this|lesson|confused|(don'?t|do not|dont) (understand|get it)|how does (this|that|it) work|what does (this|that) mean|walk me through)/i.test(t);
  const wantsReveal = (t) => /(give up|show me|tell me the answer|what is the answer|what's the answer|just tell|reveal|\bskip\b)/i.test(t);

  const PRAISE = ['Exactly right!', 'Nice work!', 'Yes, that is it!', 'You nailed it!', 'Correct, well done!'];

  function createSession(subject, skill, name) {
    return { subject, skill, name: name || 'there', i: 0, attempts: 0, hintLevel: 0, turns: 0, done: false };
  }

  const lessonFor = (s) => LESSONS[`${s.subject.id}/${s.skill.id}`];

  function ask(s, prefix) {
    const p = s.skill.problems[s.i];
    return { say: (prefix ? prefix + ' ' : '') + p.q, board: p.b };
  }

  // Teach first: a short lesson with a worked example, then the first question.
  function start(s) {
    const lesson = lessonFor(s);
    if (!lesson) {
      const r = ask(s, `Hi ${s.name}! Today we are working on ${s.skill.name}. Here is the first question.`);
      return { ...r, events: [] };
    }
    const p = s.skill.problems[s.i];
    return {
      say: `Hi ${s.name}! Today we are learning ${s.skill.name}. ${lesson.say} Now it is your turn to try one. ${p.q}`,
      board: lesson.board,
      events: [],
    };
  }

  function explain(s) {
    const lesson = lessonFor(s);
    const p = s.skill.problems[s.i];
    if (!lesson) return { say: `Let's slow down. ${p.hints[0]}`, board: p.b, events: [{ type: 'hint' }] };
    return {
      say: `No problem, let me explain it again. ${lesson.say} Now, back to the question. ${p.q}`,
      board: lesson.board,
      events: [{ type: 'hint' }],
    };
  }

  function advance(s, lead, events) {
    s.i += 1;
    s.attempts = 0;
    s.hintLevel = 0;
    if (s.i >= s.skill.problems.length) {
      s.done = true;
      return { say: `${lead} That wraps up ${s.skill.name}. Great effort! End the session to see your summary, or keep chatting with me.`, board: [], events, done: true };
    }
    return { ...ask(s, `${lead} Next one:`), events };
  }

  function turn(s, text) {
    s.turns += 1;
    if (s.done) {
      return { say: 'We have finished this skill. Tap End session for your summary, or pick another skill from the home screen.', board: [], events: [], done: true };
    }
    const p = s.skill.problems[s.i];

    if (matches(text, p.a)) {
      const hinted = s.hintLevel > 0 || s.attempts > 0;
      const lead = `${PRAISE[(s.i + s.turns) % PRAISE.length]}${hinted ? ' You worked through it.' : ''} ${p.why}`;
      return advance(s, lead, [{ type: 'correct', hinted }]);
    }

    if (wantsExplain(text)) return explain(s);

    if (wantsReveal(text) || (s.attempts >= 2 && !wantsHint(text))) {
      return advance(s, `Let's walk through it together. The answer is ${p.show}. ${p.why}`, [{ type: 'reveal' }]);
    }

    const h = p.hints[Math.min(s.hintLevel, p.hints.length - 1)];
    s.hintLevel += 1;
    if (wantsHint(text)) {
      return { say: `No problem, here is a nudge. ${h}`, board: p.b, events: [{ type: 'hint' }] };
    }
    s.attempts += 1;
    return { say: `Not quite, but let's look at your thinking. ${h}`, board: p.b, events: [{ type: 'incorrect' }] };
  }

  // `extend` entries add skills to an existing subject; others are appended as new subjects
  function addSubjects(list) {
    for (const s of list) {
      if (s.extend) SUBJECTS.find((x) => x.id === s.extend).skills.push(...s.skills);
      else SUBJECTS.push(s);
    }
  }

  const LESSONS = {};
  const api = { SUBJECTS, LESSONS, P, addSubjects, norm, matches, createSession, start, turn };
  if (typeof module !== 'undefined' && module.exports) {
    ['./extra-stem.js', './extra-humanities.js'].forEach((f) => addSubjects(require(f)(P)));
    Object.assign(LESSONS, require('./lessons.js'));
    module.exports = api;
  } else root.Tutor = api;
})(typeof window !== 'undefined' ? window : this);
