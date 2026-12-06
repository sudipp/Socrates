/* Extra humanities, social studies, languages and electives. */
(function (root) {
  const build = (P) => {
    const K = (id, name, rows) => ({ id, name, problems: rows.map((r) => P(r[0], r[1], r[2], r[3], r[4])) });

    const lang = (id, name, icon, color, micLang, greet, grammar, numbers) => ({
      id, name, icon, color, cat: 'Languages', micLang,
      skills: [K('greetings', 'Greetings & basics', greet), K('grammar', 'Grammar', grammar), K('numcolors', 'Numbers & colors', numbers)],
    });

    return [
      {
        extend: 'history',
        skills: [
          K('egypt', 'Ancient Egypt', [
            [`What river was the lifeblood of ancient Egypt?`, ['nile', 'the nile'], 'The Nile', ['It floods every year and fertilized the farmland.', 'It flows north into the Mediterranean.'], 'The Nile\'s annual floods made farming possible.'],
            [`What were the huge triangular tombs of the pharaohs called?`, ['pyramids', 'pyramid'], 'Pyramids', ['The most famous ones are at Giza.', 'They have a four-sided triangular shape.'], 'Pyramids were royal tombs.'],
            [`What was the ancient Egyptian picture-writing system called?`, ['hieroglyphics', 'hieroglyphs', 'hieroglyphic'], 'Hieroglyphs', ['The Rosetta Stone helped decode it.', 'It starts with "hiero".'], 'Hieroglyphs combine pictures and sounds.'],
          ]),
          K('civilwar', 'US Civil War', [
            [`Who was US president during the Civil War?`, ['lincoln', 'abraham lincoln'], 'Abraham Lincoln', ['He gave the Gettysburg Address.', 'He was the 16th president.'], 'Lincoln led the Union.'],
            [`In the Civil War, was the Union the North or the South?`, ['north', 'the north'], 'The North', ['The Confederacy was the group of seceding states.', 'The Union stayed with the federal government.'], 'The Union was the Northern states.'],
            [`In what year did the US Civil War begin?`, ['1861'], '1861', ['It began at Fort Sumter.', 'It was in the early 1860s, after Lincoln was elected.'], 'Fort Sumter was attacked in April 1861.'],
          ]),
          K('ww2', 'World War II', [
            [`In what year did World War II begin in Europe?`, ['1939'], '1939', ['Germany invaded Poland.', 'It was the last year of the 1930s.'], 'Germany invaded Poland on September 1, 1939.'],
            [`What was the Allied invasion of Normandy on June 6, 1944 called?`, ['d-day', 'd day', 'dday', 'overlord'], 'D-Day', ['It is a single letter plus a word.', 'The code name was Operation Overlord.'], 'D-Day opened the Western Front.'],
            [`Which country was led by Adolf Hitler?`, ['germany', 'nazi germany'], 'Germany', ['He led the Nazi Party.', 'It is in central Europe, and its capital is Berlin.'], 'Hitler was Germany\'s dictator.'],
          ]),
          K('coldwar', 'The Cold War', [
            [`The Cold War was mainly between the US and which other superpower?`, ['soviet union', 'ussr', 'soviet', 'russia', 'the soviet union'], 'The Soviet Union', ['Its capital was Moscow.', 'Its abbreviation is USSR.'], 'The US and USSR competed without direct war.'],
            [`What wall dividing a German city fell in 1989?`, ['berlin wall', 'berlin'], 'The Berlin Wall', ['It split East and West of a German city.', 'It was named after that city.'], 'The Berlin Wall fell on November 9, 1989.'],
            [`What was the 1960s competition to reach the Moon called?`, ['space race', 'the space race'], 'The Space Race', ['It was a race in the final frontier.', 'Apollo 11 won it in 1969.'], 'The US landed on the Moon in 1969.'],
          ]),
        ],
      },
      {
        id: 'english', name: 'English & Writing', icon: '✍', color: '#d946ef', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('pos', 'Parts of speech', [
            [`In "The quick fox jumps", which word is the verb?`, ['jumps'], 'jumps', ['A verb shows an action.', 'What does the fox do?'], '"Jumps" is the action word.'],
            [`In "She wore a red hat", which word is the adjective?`, ['red'], 'red', ['An adjective describes a noun.', 'Which word describes the hat?'], '"Red" describes the hat.'],
            [`Is "quickly" a noun, a verb or an adverb?`, ['adverb'], 'Adverb', ['Many words ending in -ly describe how an action is done.', 'It modifies verbs.'], '"Quickly" is an adverb.'],
          ]),
          K('grammar', 'Grammar & usage', [
            [`Which fits: "Their", "There" or "They're" going to the park?`, ['theyre', 'they are'], "They're", ['Can you replace it with "they are"?', 'The contraction of "they are".'], '"They\'re" = "they are".'],
            [`Which punctuation mark ends a question? Say its name.`, ['question mark'], 'Question mark', ['It looks like a curled hook with a dot.', 'It is called a "question ___".'], 'A question ends with a question mark.'],
            [`Complete: "She gave the book to you and ___." (I or me)`, ['me'], 'me', ['Would you say "she gave the book to I"?', 'After "to" use an object pronoun.'], 'Object pronoun: "to you and me".'],
          ]),
          K('devices', 'Literary devices', [
            [`"The wind whispered through the trees" is an example of which device: personification, simile or metaphor?`, ['personification'], 'Personification', ['Can wind actually whisper?', 'Human actions are given to a non-human thing.'], 'Wind is given a human trait.'],
            [`"Her smile was as bright as the sun" uses "as". Is that a simile or a metaphor?`, ['simile'], 'Simile', ['Similes compare using "like" or "as".', 'Metaphors say one thing IS another.'], 'It uses "as", so it is a simile.'],
            [`What do we call the central struggle in a story?`, ['conflict'], 'Conflict', ['It can be person versus person, or versus nature.', 'It starts with c.'], 'Conflict drives the plot.'],
          ]),
          K('essay', 'Essay writing', [
            [`What is the sentence that states the main argument of an essay called?`, ['thesis', 'thesis statement'], 'Thesis statement', ['It usually comes at the end of the introduction.', 'It starts with th.'], 'The thesis is the central claim.'],
            [`What do we call a paragraph's opening sentence that introduces its main idea?`, ['topic sentence'], 'Topic sentence', ['It tells the reader what the paragraph is about.', 'It begins with "topic".'], 'The topic sentence frames the paragraph.'],
            [`Which comes first in a standard essay: the introduction or the conclusion?`, ['introduction', 'intro'], 'Introduction', ['What does the reader meet first?', 'The conclusion wraps things up.'], 'Essays begin with an introduction.'],
          ]),
        ],
      },
      {
        id: 'geography', name: 'Geography', icon: '🗺', color: '#0d9488', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('capitals', 'World capitals', [
            [`What is the capital of France?`, ['paris'], 'Paris', ['The Eiffel Tower is there.', 'It starts with P.'], 'Paris is the capital of France.'],
            [`What is the capital of Japan?`, ['tokyo'], 'Tokyo', ['It is one of the largest cities in the world.', 'It starts with T.'], 'Tokyo is the capital of Japan.'],
            [`What is the capital of Brazil?`, ['brasilia'], 'Brasília', ['It is not Rio de Janeiro or São Paulo.', 'It is a planned city that starts with B.'], 'Brasília became the capital in 1960.'],
          ]),
          K('maps', 'Continents & oceans', [
            [`What is the largest ocean?`, ['pacific', 'pacific ocean'], 'Pacific', ['It covers about a third of Earth\'s surface.', 'It starts with P.'], 'The Pacific is the largest and deepest ocean.'],
            [`Which continent is Egypt in?`, ['africa'], 'Africa', ['The Nile flows through it.', 'It is south of Europe.'], 'Egypt is in northeast Africa.'],
            [`What is the longest river in South America?`, ['amazon', 'amazon river', 'the amazon'], 'The Amazon', ['It flows through a huge rainforest.', 'It starts with A.'], 'The Amazon is South America\'s longest river.'],
          ]),
          K('physical', 'Physical geography', [
            [`What imaginary line at 0° latitude divides Earth into northern and southern hemispheres?`, ['equator', 'the equator'], 'The Equator', ['It is the hottest region on average.', 'It starts with e.'], 'The Equator is at 0° latitude.'],
            [`Which mountain has the highest peak above sea level?`, ['everest', 'mount everest'], 'Mount Everest', ['It is in the Himalayas.', 'It is on the Nepal-Tibet border.'], 'Everest stands about 8,849 m tall.'],
            [`Which is the largest hot desert in the world?`, ['sahara', 'the sahara'], 'The Sahara', ['It is in North Africa.', 'It starts with S.'], 'The Sahara covers much of North Africa.'],
          ]),
        ],
      },
      {
        id: 'civics', name: 'Government & Civics', icon: '⚖', color: '#475569', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('branches', 'US government', [
            [`How many branches does the US government have?`, ['3'], '3', ['The branches check and balance each other.', 'They are legislative, executive and judicial.'], 'Three branches.'],
            [`Which branch makes the laws?`, ['legislative', 'congress'], 'Legislative (Congress)', ['Congress is made of the House and Senate.', 'It starts with l.'], 'The legislative branch writes laws.'],
            [`Who is the head of the executive branch?`, ['president', 'the president'], 'The President', ['This person lives in the White House.', 'It starts with p.'], 'The President leads the executive branch.'],
          ]),
          K('constitution', 'The Constitution', [
            [`What are the first ten amendments to the Constitution called?`, ['bill of rights', 'the bill of rights'], 'Bill of Rights', ['They protect individual freedoms.', 'It starts with "bill".'], 'The Bill of Rights was ratified in 1791.'],
            [`Which amendment protects freedom of speech?`, ['1', 'first', '1st'], 'The First Amendment', ['It also protects religion, press and assembly.', 'It is the first one in the list.'], 'The First Amendment protects speech.'],
            [`How many senators does each state have?`, ['2'], '2', ['Is it based on population?', 'Each state is equal in the Senate.'], 'Two senators per state.'],
          ]),
        ],
      },
      {
        id: 'economics', name: 'Economics', icon: '💰', color: '#ca8a04', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('supply', 'Supply & demand', [
            [`If demand rises and supply stays the same, does the price usually go up or down?`, ['up', 'rise', 'increase'], 'Up', ['More buyers are competing for the same goods.', 'Think of concert tickets.'], 'Higher demand with fixed supply pushes prices up.'],
            [`What is the word for not having enough resources to satisfy all wants?`, ['scarcity'], 'Scarcity', ['It starts with s.', 'It is the basic economic problem.'], 'Scarcity forces choices.'],
            [`If a store has too much unsold stock, what will it likely do to the price?`, ['lower', 'decrease', 'drop', 'reduce', 'cut'], 'Lower it', ['The store wants to attract more buyers.', 'Think of a clearance sale.'], 'Excess supply pushes prices down.'],
          ]),
          K('finance', 'Personal finance', [
            [`You earn $200 and save 25%. How many dollars do you save?`, ['50'], '$50', ['25% is one fourth.', 'One fourth of 200.'], '0.25 × 200 = 50.'],
            [`When a bank pays you for keeping money in savings, what do you earn: interest or tax?`, ['interest'], 'Interest', ['Which one grows your money?', 'It starts with i.'], 'Interest is the payment for saving.'],
            [`Simple interest: $100 at 5% per year for 2 years. How many dollars of interest?`, ['10'], '$10', ['Interest = principal × rate × time.', '100 × 0.05 × 2.'], '100 × 0.05 × 2 = 10.'],
          ]),
        ],
      },
      {
        id: 'psychology', name: 'Psychology', icon: '🧠', color: '#ec4899', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('intro', 'Intro psychology', [
            [`Who is known as the father of psychoanalysis?`, ['freud', 'sigmund freud'], 'Sigmund Freud', ['He studied the unconscious mind.', 'His last name starts with F.'], 'Freud founded psychoanalysis.'],
            [`Pavlov's dogs demonstrated which type of conditioning?`, ['classical', 'classical conditioning'], 'Classical', ['They learned to associate a bell with food.', 'The opposite is operant conditioning.'], 'Pavlov discovered classical conditioning.'],
            [`What is the term for the brain's ability to change and adapt?`, ['neuroplasticity', 'plasticity'], 'Neuroplasticity', ['"Neuro" means nerve.', 'It combines "neuro" and "plastic".'], 'The brain rewires with learning.'],
          ]),
        ],
      },
      {
        id: 'art', name: 'Art & Music', icon: '🎨', color: '#f43f5e', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('arthistory', 'Art history', [
            [`Who painted the Mona Lisa?`, ['leonardo', 'da vinci', 'leonardo da vinci'], 'Leonardo da Vinci', ['He was a Renaissance polymath.', 'His first name is Leonardo.'], 'Leonardo painted it in the early 1500s.'],
            [`Who painted The Starry Night?`, ['van gogh', 'vincent van gogh'], 'Vincent van Gogh', ['He was a Dutch post-impressionist.', 'His first name is Vincent.'], 'Van Gogh painted it in 1889.'],
            [`Which art movement is Claude Monet associated with?`, ['impressionism', 'impressionist'], 'Impressionism', ['It focuses on light and brief impressions.', 'It starts with "impression".'], 'Monet\'s "Impression, Sunrise" named the movement.'],
          ]),
          K('music', 'Music basics', [
            [`How many beats does a whole note get in 4/4 time?`, ['4'], '4', ['A whole note fills the whole measure.', 'The top number is 4.'], 'A whole note lasts four beats.'],
            [`How many beats does a half note get in 4/4 time?`, ['2'], '2', ['Half of a whole note.', 'Half of 4.'], 'A half note lasts two beats.'],
            [`How many lines does a musical staff have?`, ['5'], '5', ['It is a small number.', 'More than 4, fewer than 6.'], 'A staff has five lines.'],
          ]),
        ],
      },
      {
        id: 'health', name: 'Health & Nutrition', icon: '🍎', color: '#84cc16', cat: 'Humanities', micLang: 'en-US',
        skills: [
          K('nutrition', 'Nutrition', [
            [`Which nutrient is the body's main source of energy?`, ['carbohydrates', 'carbohydrate', 'carbs', 'carb'], 'Carbohydrates', ['Bread, rice and pasta are rich in it.', 'It starts with "carb".'], 'Carbs break down into glucose.'],
            [`Which vitamin do we make when our skin is exposed to sunlight?`, ['vitamin d', 'd'], 'Vitamin D', ['It helps absorb calcium.', 'It is the letter after C.'], 'Sunlight triggers vitamin D production.'],
            [`Which mineral builds strong bones: calcium or iron?`, ['calcium'], 'Calcium', ['Milk is a source.', 'Iron is for blood.'], 'Calcium strengthens bones.'],
          ]),
        ],
      },
      lang('french', 'French', 'Fr', '#2563eb', 'fr-FR',
        [
          [`How do you say 'hello' in French?`, ['bonjour', 'salut'], 'Bonjour', ['It literally means "good day".', 'It starts with "bon".'], '"Bonjour" is hello.'],
          [`What does "Merci beaucoup" mean?`, ['thank you very much', 'thanks a lot', 'thank you so much', 'many thanks', 'thank you a lot'], 'Thank you very much', ['"Merci" is thank you.', '"Beaucoup" means a lot.'], '"Merci beaucoup" = thank you very much.'],
          [`How do you say 'goodbye' in French?`, ['au revoir', 'adieu'], 'Au revoir', ['It literally means "until we see again".', 'It starts with "au".'], '"Au revoir" is goodbye.'],
        ],
        [
          [`Fill in the blank: "Je ___ étudiant." (être)`, ['suis'], 'suis', ['Which verb means "to be"?', 'Je suis, tu es, il est...'], '"Je suis étudiant."'],
          [`Conjugate "parler" for "nous".`, ['parlons'], 'parlons', ['Remove -er to get "parl-".', 'The nous ending for -er verbs is -ons.'], 'Nous parlons.'],
          [`What is the French word for 'the' before a feminine noun like "table"?`, ['la'], 'la', ['The masculine is "le".', 'The feminine is two letters starting with l.'], 'La table.'],
        ],
        [
          [`What is "trois" plus "deux" in French? Write the French word.`, ['cinq'], 'cinq', ['3 + 2 = ?', 'It starts with "c".'], '3 + 2 = 5 = cinq.'],
          [`What does "rouge" mean in English?`, ['red'], 'red', ['Think of a stop sign.', 'It starts with r.'], '"Rouge" means red.'],
          [`How do you say 'blue' in French?`, ['bleu', 'bleue'], 'bleu', ['It looks similar to the English word.', 'b l e ...'], '"Bleu" means blue.'],
        ]),
      lang('german', 'German', 'De', '#eab308', 'de-DE',
        [
          [`How do you say 'hello' in German?`, ['hallo', 'guten tag'], 'Hallo', ['It looks like English.', 'It starts with H.'], '"Hallo" is hello.'],
          [`What does "Danke" mean in English?`, ['thank you', 'thanks'], 'Thank you', ['You say it when someone helps you.', 'It sounds like "thanks".'], '"Danke" means thanks.'],
          [`How do you say 'good morning' in German?`, ['guten morgen'], 'Guten Morgen', ['"Guten" means good.', '"Morgen" means morning.'], '"Guten Morgen."'],
        ],
        [
          [`Fill in the blank: "Ich ___ Student." (sein)`, ['bin'], 'bin', ['Ich bin, du bist, er ist...', 'It is three letters starting with b.'], '"Ich bin Student."'],
          [`Conjugate "machen" for "wir".`, ['machen'], 'machen', ['For wir, the verb matches the infinitive.', 'Wir machen.'], 'Wir machen.'],
          [`What is the German word for 'and'?`, ['und'], 'und', ['It looks like "under" without the "er".', 'u n ...'], '"Und" means and.'],
        ],
        [
          [`What is "drei" plus "vier" in German? Write the German word.`, ['sieben'], 'sieben', ['3 + 4 = ?', 'It starts with "s".'], '3 + 4 = 7 = sieben.'],
          [`What does "rot" mean in English?`, ['red'], 'red', ['Think of a rose.', 'It starts with r.'], '"Rot" means red.'],
          [`How do you say 'blue' in German?`, ['blau'], 'blau', ['It looks similar to the English word.', 'b l a ...'], '"Blau" means blue.'],
        ]),
      lang('italian', 'Italian', 'It', '#16a34a', 'it-IT',
        [
          [`How do you say 'good evening' in Italian?`, ['buonasera', 'buona sera'], 'Buonasera', ['"Buona" means good.', '"Sera" means evening.'], '"Buonasera."'],
          [`What does "Grazie" mean in English?`, ['thank you', 'thanks'], 'Thank you', ['You say it after receiving a gift.', 'It sounds like "gratitude".'], '"Grazie" means thank you.'],
          [`What does "Come stai?" mean in English?`, ['how are you'], 'How are you?', ['"Come" means how.', '"Stai" is the "you" form of the verb "to be/stay".'], '"Come stai?" = How are you?'],
        ],
        [
          [`Fill in the blank: "Io ___ italiano." (essere)`, ['sono'], 'sono', ['Io sono, tu sei, lui è...', 'It starts with "so".'], '"Io sono italiano."'],
          [`Conjugate "parlare" for "io".`, ['parlo'], 'parlo', ['Remove -are to get "parl-".', 'The io ending is -o.'], 'Io parlo.'],
          [`What does "casa" mean in English?`, ['house', 'home'], 'House or home', ['Think "casa" in "casita".', 'It is where you live.'], '"Casa" means house/home.'],
        ],
        [
          [`What is "due" plus "tre" in Italian? Write the Italian word.`, ['cinque'], 'cinque', ['2 + 3 = ?', 'It starts with "c".'], '2 + 3 = 5 = cinque.'],
          [`What does "rosso" mean in English?`, ['red'], 'red', ['Think of a rose.', 'It starts with r.'], '"Rosso" means red.'],
          [`How do you say 'blue' in Italian? The word is "bl..."`, ['blu'], 'blu', ['It is very short.', 'Three letters: b l u.'], '"Blu" means blue.'],
        ]),
    ];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else root.Tutor.addSubjects(build(root.Tutor.P));
})(typeof window !== 'undefined' ? window : this);
