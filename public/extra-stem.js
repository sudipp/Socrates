/* Extra STEM subjects. Loaded by bank.js (Node) or via <script> (browser). */
(function (root) {
  const build = (P) => {
    const K = (id, name, rows) => ({ id, name, problems: rows.map((r) => P(r[0], r[1], r[2], r[3], r[4])) });

    return [
      {
        extend: 'math',
        skills: [
          K('exponents', 'Exponents & roots', [
            [`What is 2^5?`, ['32'], '32', ['Multiply 2 by itself 5 times. What do you get after 2 × 2 × 2?', 'That is 8. Two more factors of 2.'], '2×2×2×2×2 = 32.'],
            [`What is the square root of 81?`, ['9'], '9', ['Which number times itself is 81?', 'It is between 8 and 10.'], '9 × 9 = 81.'],
            [`What is x³ when x = 3?`, ['27'], '27', ['The little 3 means multiply x by itself how many times?', '3 × 3 = 9. Now one more 3.'], '3 × 3 × 3 = 27.'],
          ]),
          K('ratios', 'Ratios & proportions', [
            [`Simplify the ratio 12:8.`, ['3:2', '3/2'], '3:2', ['What is the largest number that divides both 12 and 8?', 'Divide both by 4.'], '12 ÷ 4 = 3 and 8 ÷ 4 = 2, so 3:2.'],
            [`A recipe uses 2 cups of flour for 12 cookies. How many cups for 36 cookies?`, ['6'], '6', ['How many times bigger is 36 than 12?', 'It is 3 times bigger, so scale the flour the same way.'], '36 is 3 × 12, so flour is 3 × 2 = 6 cups.'],
            [`If 3 pens cost $6, how many dollars do 5 pens cost?`, ['10'], '$10', ['First find the cost of one pen.', 'One pen is $2. Multiply by 5.'], 'Unit price $2, so 5 pens cost $10.'],
          ]),
          K('systems', 'Systems of equations', [
            [`If x + y = 10 and x − y = 2, what is x?`, ['6', 'x=6'], 'x = 6', ['What happens if you add the two equations together?', 'You get 2x = 12.'], 'Adding eliminates y: 2x = 12, so x = 6.'],
            [`If x + y = 10 and x = 6, what is y?`, ['4', 'y=4'], 'y = 4', ['Substitute x = 6 into the first equation.', '6 + y = 10.'], 'y = 10 − 6 = 4.'],
            [`Solve y = 2x and x + y = 9. What is x?`, ['3', 'x=3'], 'x = 3', ['Substitute 2x in place of y in the second equation.', 'That gives x + 2x = 9.'], '3x = 9, so x = 3.'],
          ]),
        ],
      },
      {
        id: 'geometry', name: 'Geometry', icon: '△', color: '#8b5cf6', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('area', 'Area & perimeter', [
            [`A rectangle is 7 cm by 4 cm. What is its area in square cm?`, ['28'], '28', ['Which operation gives the area of a rectangle?', 'Multiply length by width.'], 'Area = 7 × 4 = 28.'],
            [`What is the perimeter of a rectangle that is 7 cm by 4 cm?`, ['22'], '22 cm', ['Perimeter is the distance around. How many sides are there, and how long is each?', 'Two sides of 7 and two sides of 4.'], '7 + 4 + 7 + 4 = 22.'],
            [`A triangle has base 10 and height 6. What is its area?`, ['30'], '30', ['A triangle is half of what rectangle?', 'Area = ½ × base × height.'], '½ × 10 × 6 = 30.'],
          ]),
          K('angles', 'Angles & triangles', [
            [`Two angles of a triangle are 50° and 60°. What is the third angle in degrees?`, ['70'], '70°', ['What do the three angles of a triangle always add up to?', 'They sum to 180°. Subtract the two you know.'], '180 − 50 − 60 = 70.'],
            [`A right triangle has legs 3 and 4. How long is the hypotenuse?`, ['5'], '5', ['Which theorem relates the three sides of a right triangle?', 'a² + b² = c². What is 9 + 16?'], '9 + 16 = 25, and the square root of 25 is 5.'],
            [`Two angles are supplementary and one is 110°. What is the other, in degrees?`, ['70'], '70°', ['Supplementary angles add up to what?', 'They add to 180°.'], '180 − 110 = 70.'],
          ]),
          K('circles', 'Circles', [
            [`What is the area of a circle with radius 3, in terms of π?`, ['9pi', '9π'], '9π', ['What is the area formula for a circle?', 'A = πr². What is 3 squared?'], 'A = π × 3² = 9π.'],
            [`What is the circumference of a circle with radius 5, in terms of π?`, ['10pi', '10π'], '10π', ['Circumference is 2πr. What is 2 times 5?', 'Write the number in front of π.'], 'C = 2π × 5 = 10π.'],
            [`A circle's diameter is 12. What is its radius?`, ['6'], '6', ['How are diameter and radius related?', 'The radius is half the diameter.'], '12 ÷ 2 = 6.'],
          ]),
        ],
      },
      {
        id: 'stats', name: 'Statistics & Probability', icon: '📊', color: '#0ea5e9', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('averages', 'Mean, median & mode', [
            [`What is the mean of 2, 4, 6, 8?`, ['5'], '5', ['How do you compute a mean?', 'Add them all, then divide by how many there are. The sum is 20.'], '20 ÷ 4 = 5.'],
            [`What is the median of 3, 9, 1, 7, 5?`, ['5'], '5', ['What should you do with the numbers before finding the middle?', 'Sorted: 1, 3, 5, 7, 9. Which is in the middle?'], 'Sorted list has 5 in the middle.'],
            [`What is the mode of 2, 3, 3, 5, 7, 3, 2?`, ['3'], '3', ['The mode is the value that appears how often?', 'Count how many times each number appears.'], '3 appears three times, more than any other.'],
          ]),
          K('probability', 'Probability', [
            [`A fair die is rolled. What is the probability of rolling an even number?`, ['1/2', '0.5', '50%', '3/6'], '1/2', ['How many outcomes are there in total, and how many are even?', 'The even ones are 2, 4 and 6.'], '3 favorable out of 6 = 1/2.'],
            [`Two fair coins are flipped. What is the probability both land heads?`, ['1/4', '0.25', '25%'], '1/4', ['What is the chance one coin is heads?', 'For independent events, multiply: ½ × ½.'], '½ × ½ = 1/4.'],
            [`A bag has 3 red and 2 blue marbles. What is the probability of drawing a blue marble?`, ['2/5', '0.4', '40%'], '2/5', ['How many marbles are in the bag altogether?', 'There are 5, and 2 are blue.'], 'Blue / total = 2/5.'],
          ]),
        ],
      },
      {
        id: 'calculus', name: 'Calculus', icon: '∫', color: '#7c3aed', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('derivatives', 'Derivatives', [
            [`What is the derivative of x²?`, ['2x'], '2x', ['Recall the power rule: bring the exponent down in front.', 'Then subtract 1 from the exponent.'], 'Power rule: d/dx xⁿ = n·xⁿ⁻¹, so 2x.'],
            [`What is the derivative of 5x³?`, ['15x^2', '15x2'], '15x²', ['Apply the power rule to x³ first.', 'Then multiply by the constant 5.'], '5 × 3x² = 15x².'],
            [`What is the slope of the tangent line to y = x² at x = 3?`, ['6'], '6', ['The slope of the tangent is given by which quantity?', 'The derivative is 2x. Plug in x = 3.'], 'dy/dx = 2x, so at x = 3 the slope is 6.'],
          ]),
          K('integrals', 'Integrals & limits', [
            [`What is the limit of (x² − 1)/(x − 1) as x approaches 1?`, ['2'], '2', ['Can you plug in x = 1 directly? What goes wrong?', 'Factor the top as (x − 1)(x + 1) and cancel.'], 'The expression simplifies to x + 1, which approaches 2.'],
            [`What is the antiderivative of 2x? (ignore the constant)`, ['x^2', 'x2'], 'x²', ['Which function has derivative 2x?', 'Reverse the power rule.'], 'd/dx x² = 2x, so the antiderivative is x² + C.'],
            [`Evaluate the definite integral of x dx from 0 to 2.`, ['2'], '2', ['First find the antiderivative of x.', 'It is x²/2. Evaluate at 2 and subtract the value at 0.'], '2²/2 − 0 = 2.'],
          ]),
        ],
      },
      {
        id: 'physics', name: 'Physics', icon: '⚛', color: '#f97316', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('motion', 'Motion', [
            [`A car travels 120 km in 2 hours. What is its average speed in km/h?`, ['60'], '60 km/h', ['Which formula connects distance, speed and time?', 'speed = distance ÷ time.'], '120 ÷ 2 = 60 km/h.'],
            [`An object accelerates from rest at 3 m/s² for 4 seconds. What is its final speed in m/s?`, ['12'], '12 m/s', ['Acceleration is the change in speed per second.', 'Multiply 3 by 4.'], 'v = a·t = 3 × 4 = 12 m/s.'],
            [`An object falls from rest for 2 seconds (g = 10 m/s²). How far does it fall, in meters?`, ['20'], '20 m', ['Use d = ½ g t².', 'Square the time first: 2² = 4.'], 'd = ½ × 10 × 4 = 20 m.'],
          ]),
          K('forces', "Newton's laws", [
            [`What net force in newtons accelerates a 5 kg mass at 2 m/s²?`, ['10'], '10 N', ["Recall Newton's second law.", 'F = m × a.'], 'F = 5 × 2 = 10 N.'],
            [`You push a wall with 30 N. How hard does the wall push back, in N?`, ['30'], '30 N', ["Think about Newton's third law.", 'Action and reaction forces are equal and opposite.'], 'The wall pushes back with equal force: 30 N.'],
            [`What is the weight in newtons of a 10 kg object? Use g = 10 m/s².`, ['100'], '100 N', ['Weight is the force of gravity on a mass.', 'W = m × g.'], 'W = 10 × 10 = 100 N.'],
          ]),
          K('energy', 'Work & energy', [
            [`What is the kinetic energy of a 2 kg object moving at 3 m/s? (KE = ½mv²)`, ['9'], '9 J', ['Square the speed first.', '3² = 9, then multiply by ½ and by 2.'], '½ × 2 × 9 = 9 J.'],
            [`How much work in joules is done by pushing with 10 N over 5 m?`, ['50'], '50 J', ['Work is force times distance.', '10 × 5.'], 'W = F·d = 50 J.'],
            [`What is the gravitational potential energy of a 2 kg mass 5 m high? Use g = 10.`, ['100'], '100 J', ['PE = m × g × h.', '2 × 10 × 5.'], 'PE = 2 × 10 × 5 = 100 J.'],
          ]),
          K('electric', 'Electricity', [
            [`A 12 V battery drives current through a 4 ohm resistor. What is the current in amps?`, ['3'], '3 A', ["Recall Ohm's law: V = I × R.", 'Solve for I: divide V by R.'], 'I = 12 ÷ 4 = 3 A.'],
            [`What is the voltage across a 5 ohm resistor carrying 2 A?`, ['10'], '10 V', ['V = I × R.', 'Multiply 2 by 5.'], 'V = 2 × 5 = 10 V.'],
            [`What is the power in watts of a device using 6 V and 2 A?`, ['12'], '12 W', ['Power = voltage × current.', '6 × 2.'], 'P = V·I = 12 W.'],
          ]),
        ],
      },
      {
        id: 'biology', name: 'Biology', icon: '🧬', color: '#22c55e', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('cells', 'Cells', [
            [`Which organelle is called the powerhouse of the cell?`, ['mitochondria', 'mitochondrion'], 'Mitochondria', ['It makes most of the cell\'s ATP energy.', 'It starts with "mito".'], 'Mitochondria produce ATP through cellular respiration.'],
            [`Which organelle carries out photosynthesis in plant cells?`, ['chloroplast', 'chloroplasts'], 'Chloroplast', ['It contains green chlorophyll.', 'It starts with "chloro".'], 'Chloroplasts capture sunlight to make sugar.'],
            [`Which structure controls what enters and leaves a cell?`, ['cell membrane', 'membrane', 'plasma membrane'], 'Cell membrane', ['It is the outer boundary of an animal cell.', 'It is a thin, flexible layer.'], 'The cell membrane is selectively permeable.'],
          ]),
          K('genetics', 'Genetics', [
            [`In a Punnett square for Bb × Bb, what fraction of offspring are bb?`, ['1/4', '0.25', '25%'], '1/4', ['List the four boxes: BB, Bb, bB, bb.', 'How many of the four are bb?'], 'One of four boxes is bb.'],
            [`Tall (T) is dominant over short (t). What is the phenotype of a plant with genotype Tt?`, ['tall'], 'Tall', ['A dominant allele shows up even when only one copy is present.', 'Tt has one T. What does it look like?'], 'The dominant T masks the recessive t.'],
            [`What molecule carries genetic information? Give the three-letter abbreviation.`, ['dna'], 'DNA', ['Its shape is a double helix.', 'Deoxyribonucleic acid.'], 'DNA stores genetic instructions.'],
          ]),
          K('body', 'Human body', [
            [`Which organ pumps blood around the body?`, ['heart'], 'Heart', ['It beats about 60 to 100 times per minute.', 'It sits in your chest.'], 'The heart is a muscular pump.'],
            [`Which gas do we breathe in that our cells need for respiration?`, ['oxygen'], 'Oxygen', ['It makes up about 21% of air.', 'It is the O in O₂.'], 'Cells use oxygen to release energy from food.'],
            [`Does most nutrient absorption happen in the stomach or the small intestine?`, ['small intestine'], 'Small intestine', ['The stomach mostly churns and starts digesting.', 'The small intestine has finger-like villi.'], 'Villi in the small intestine absorb nutrients into the blood.'],
          ]),
          K('ecology', 'Ecology', [
            [`In a food chain, what do we call organisms that make their own food, like plants?`, ['producers', 'producer', 'autotrophs', 'autotroph'], 'Producers', ['They sit at the bottom of the food chain.', 'They produce energy from sunlight.'], 'Producers (autotrophs) make food through photosynthesis.'],
            [`What do we call an animal that eats only plants?`, ['herbivore', 'herbivores'], 'Herbivore', ['"Herb" refers to plants.', 'Cows and deer are examples.'], 'Herbivores eat plants only.'],
            [`What process do plants use to turn sunlight, water and carbon dioxide into sugar?`, ['photosynthesis'], 'Photosynthesis', ['"Photo" means light.', '"Synthesis" means putting together.'], 'Photosynthesis stores light energy in sugar.'],
          ]),
        ],
      },
      {
        id: 'earth', name: 'Earth & Space', icon: '🌍', color: '#14b8a6', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('solar', 'Solar system', [
            [`Which planet is closest to the Sun?`, ['mercury'], 'Mercury', ['It is the smallest planet too.', 'It starts with M.'], 'Mercury orbits closest to the Sun.'],
            [`Which is the largest planet in our solar system?`, ['jupiter'], 'Jupiter', ['It is a gas giant with a Great Red Spot.', 'It starts with J.'], 'Jupiter is more than twice as massive as all other planets combined.'],
            [`What force keeps the planets in orbit around the Sun?`, ['gravity'], 'Gravity', ['It is the same force that pulls an apple to the ground.', 'It starts with g.'], 'The Sun\'s gravity bends planets\' paths into orbits.'],
          ]),
          K('earthsci', 'Earth science', [
            [`What is the name for water vapor turning into liquid droplets?`, ['condensation'], 'Condensation', ['It forms clouds and dew.', 'It starts with "cond".'], 'Cooling vapor condenses into droplets.'],
            [`Which layer of the Earth do we live on: crust, mantle or core?`, ['crust'], 'Crust', ['It is the thinnest, outermost layer.', 'It is like the skin of an apple.'], 'The crust is the thin rocky surface.'],
            [`Rock formed from cooled magma or lava is which type: igneous, sedimentary or metamorphic?`, ['igneous'], 'Igneous', ['The name comes from the Latin word for fire.', 'Granite and basalt are examples.'], 'Igneous rock forms when molten rock cools.'],
          ]),
        ],
      },
      {
        id: 'environment', name: 'Environmental Science', icon: '♻', color: '#65a30d', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('climate', 'Climate & energy', [
            [`Which gas is the main greenhouse gas released by burning fossil fuels?`, ['carbon dioxide', 'co2'], 'Carbon dioxide', ['It is made of one carbon and two oxygen atoms.', 'Its formula is CO₂.'], 'CO₂ traps heat in the atmosphere.'],
            [`Is solar energy renewable or nonrenewable?`, ['renewable'], 'Renewable', ['Will the Sun run out in our lifetimes?', 'Renewable sources replenish naturally.'], 'Solar energy is renewable.'],
            [`What do we call the variety of living species in an ecosystem?`, ['biodiversity'], 'Biodiversity', ['"Bio" means life.', 'It combines "biological" and "diversity".'], 'Biodiversity keeps ecosystems resilient.'],
          ]),
          K('resources', 'Resources & waste', [
            [`Coal, oil and natural gas are called what kind of fuels?`, ['fossil', 'fossil fuel', 'fossil fuels'], 'Fossil fuels', ['They formed from ancient plants and animals.', 'They are named after fossils.'], 'Fossil fuels formed over millions of years.'],
            [`What do we call the cutting down of large areas of forest?`, ['deforestation'], 'Deforestation', ['The prefix "de" means removing.', 'It is removing forests.'], 'Deforestation destroys habitats and releases carbon.'],
            [`Fill in the waste motto: reduce, reuse and ___.`, ['recycle'], 'Recycle', ['What can you do with an old can so it becomes a new one?', 'It starts with "re".'], 'Reduce, reuse, recycle.'],
          ]),
        ],
      },
      {
        id: 'cs', name: 'Computer Science', icon: '💻', color: '#06b6d4', cat: 'STEM', micLang: 'en-US',
        skills: [
          K('prog', 'Programming basics', [
            [`In Python, what does print(2 + 3 * 4) output?`, ['14'], '14', ['Which operation happens first: addition or multiplication?', 'Multiplication first: 3 × 4 = 12.'], 'Order of operations: 2 + 12 = 14.'],
            [`What is the term for a named container that stores a value in a program?`, ['variable', 'a variable'], 'Variable', ['Its value can vary.', 'x = 5 creates one.'], 'A variable stores a value under a name.'],
            [`How many times does this loop run: for i in range(5)?`, ['5'], '5', ['range(5) produces how many numbers?', 'They are 0, 1, 2, 3 and 4.'], 'range(5) yields 5 values, so the loop runs 5 times.'],
          ]),
          K('binary', 'Binary & logic', [
            [`What is binary 101 in decimal?`, ['5'], '5', ['The places are 4s, 2s and 1s.', '1×4 + 0×2 + 1×1.'], '4 + 0 + 1 = 5.'],
            [`What is decimal 6 in binary?`, ['110'], '110', ['6 = 4 + 2. Which places are on?', 'The 4s and 2s are on; the 1s are off.'], '6 = 4 + 2 = 110 in binary.'],
            [`What does True AND False evaluate to?`, ['false'], 'False', ['AND needs both sides to be what?', 'Is one side false?'], 'AND is true only if both are true.'],
          ]),
        ],
      },
      {
        id: 'testprep', name: 'Test Prep (SAT-style)', icon: '✎', color: '#e11d48', cat: 'Test prep', micLang: 'en-US',
        skills: [
          K('satmath', 'SAT-style algebra', [
            [`If 3x + 2 = 17, what is 6x + 4?`, ['34'], '34', ['Notice that 6x + 4 is double 3x + 2.', 'So double 17.'], '2(3x + 2) = 2 × 17 = 34.'],
            [`What is the slope of the line through (0, 1) and (2, 5)?`, ['2'], '2', ['Slope is rise over run.', 'Rise = 5 − 1 = 4, run = 2.'], '4 ÷ 2 = 2.'],
            [`If f(x) = 2x + 3, what is f(4)?`, ['11'], '11', ['Replace x with 4.', '2 × 4 + 3.'], 'f(4) = 8 + 3 = 11.'],
          ]),
          K('vocab', 'Vocabulary', [
            [`What is a synonym for 'benevolent': kind or cruel?`, ['kind'], 'Kind', ['"Bene" means good.', 'Is a benevolent person good or bad?'], 'Benevolent means well-meaning and kind.'],
            [`'Ephemeral' means lasting a very short time. Is a rainbow ephemeral: yes or no?`, ['yes'], 'Yes', ['How long does a rainbow stay in the sky?', 'Usually only minutes.'], 'A rainbow is ephemeral.'],
            [`What does the prefix 'anti-' mean: against or with?`, ['against'], 'Against', ['Think of antibiotics, anti-war, antifreeze.', 'Are they for or against something?'], 'Anti- means against.'],
          ]),
        ],
      },
    ];
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else root.Tutor.addSubjects(build(root.Tutor.P));
})(typeof window !== 'undefined' ? window : this);
