/** Physics, chemistry, biology, computing and mathematics. Numbers are computed, never typed by hand. */
import { gen, item, lines, table } from './build.ts';
const cyc = <T,>(a: T[], i: number) => a[i % a.length];
export const physics = [
  ...table('physics', 'unit', `Force|newton|1;Energy|joule|1;Power|watt|1;Electric current|ampere|1;Voltage|volt|1;Resistance|ohm|2;Frequency|hertz|2;Pressure|pascal|2;Electric charge|coulomb|3;Temperature (SI)|kelvin|2;Mass|kilogram|1;Length|metre|1;Amount of substance|mole|2`, [{ q: (a) => `The SI unit of ${a.replace(' (SI)', '').toLowerCase()} is the...`, ans: 1 }, { q: (_, b) => `The ${b} measures...`, ans: 0 }], (a, b) => `${a.replace(' (SI)', '')} is measured in the ${b}.`, false),
  ...gen('physics', 'newton2', 2, 14, (i) => { const m = 2 + (i % 7), a = 2 + ((i * 3) % 6); return [`A ${m} kg box accelerates at ${a} m/s². Net force?`, `${m * a} N`, [`${m + a} N`, `${m * a * 2} N`, `${m * a + m} N`], `F = m × a = ${m} × ${a} = ${m * a} N.`]; }),
  ...gen('physics', 'momentum', 2, 10, (i) => { const m = 2 + i, v = 3 + ((i * 5) % 7); return [`A ${m} kg ball moves at ${v} m/s. Momentum?`, `${m * v} kg·m/s`, [`${m + v} kg·m/s`, `${m * v * v} kg·m/s`, `${m * v + 5} kg·m/s`], `p = m × v = ${m} × ${v} = ${m * v} kg·m/s.`]; }),
  ...gen('physics', 'speed', 1, 12, (i) => { const v = 4 + i, t = 2 + (i % 5); return [`You walk ${v * t} m in ${t} s. Speed?`, `${v} m/s`, [`${v * t - t} m/s`, `${v + 2} m/s`, `${v * t * t} m/s`], `Speed = distance ÷ time = ${v * t} ÷ ${t} = ${v} m/s.`]; }),
  ...gen('physics', 'ohm', 3, 10, (i) => { const I = 2 + (i % 4), R = 3 + i; return [`Current ${I} A through ${R} Ω. Voltage?`, `${I * R} V`, [`${I + R} V`, `${I * R + I} V`, `${R} V`], `V = I × R = ${I} × ${R} = ${I * R} V.`]; }),
  ...gen('physics', 'kinetic', 3, 8, (i) => { const m = 2 * (1 + (i % 4)), v = 3 + i; return [`Kinetic energy of ${m} kg at ${v} m/s?`, `${(m * v * v) / 2} J`, [`${m * v} J`, `${m * v * v} J`, `${(m * v * v) / 2 + 10} J`], `½ × ${m} × ${v}² = ${(m * v * v) / 2} J.`]; }),
  ...gen('physics', 'weight', 2, 8, (i) => { const m = 3 + i * 2; return [`Weight of ${m} kg on Earth (g = 10 m/s²)?`, `${m * 10} N`, [`${m} N`, `${m * 10} kg`, `${m * 5} N`], `Weight = m × g = ${m} × 10 = ${m * 10} N. Mass is in kilograms, weight in newtons.`]; }),
  ...lines('physics', 'idea', `
1|A book on a table does not move. The forces are...|Balanced|Missing|Growing|All downward >> Gravity pulls down, the table pushes up equally.
1|You jump off a boat and it moves backward. Which law?|Newton's third law|Newton's first law|Law of gravity|Ohm's law >> You push the boat, the boat pushes you.
1|A bus brakes and you lean forward because of...|Inertia|Magnetism|Sound|Electricity >> Your body tends to keep moving.
2|In a vacuum, a feather and a hammer dropped together...|Land together|The hammer lands first|The feather lands first|Both float >> Without air resistance all objects fall at the same rate.
2|Sound cannot travel through...|A vacuum|Water|Steel|Air >> Sound needs matter to travel through.
1|Which is faster?|Light|Sound|A jet|A bullet >> Light travels at about 300,000 km/s.
2|A straw looks bent in water because of...|Refraction|Reflection|Friction|Inertia >> Light changes direction when it enters water.
1|You see yourself in a mirror because of...|Reflection|Refraction|Radiation only|Gravity >> Light bounces off the mirror.
2|A higher pitch means a higher...|Frequency|Mass|Voltage|Speed of light >> More vibrations each second sound higher.
2|A louder sound has a larger...|Amplitude|Frequency|Wavelength|Mass >> Amplitude is the size of the vibration.
2|A ball at the top of its path has mostly...|Potential energy|Kinetic energy|Sound energy|No energy >> Height stores energy.
2|Energy cannot be created or destroyed, only...|Changed in form|Lost for ever|Painted|Frozen >> This is the conservation of energy.
2|Heat moving through a metal spoon is...|Conduction|Convection|Radiation|Evaporation >> Heat passes from particle to particle.
2|Warm air rising in a ger is...|Convection|Conduction|Radiation|Refraction >> Warm air is less dense and rises.
2|The Sun's heat reaches us by...|Radiation|Conduction|Convection|Friction >> Space is nearly empty, so only radiation works.
2|Like poles of two magnets...|Repel|Attract|Melt|Spin for ever >> Like poles repel, unlike poles attract.
2|A thick bulb filament and a thin one: thin wire has...|More resistance|Less resistance|No resistance|More mass >> A thinner wire leaves less room for the current.
3|In a series circuit, one lamp breaks. The others...|Go out|Get brighter|Do not change|Explode >> There is only one path for the current.
3|In a parallel circuit, one lamp breaks. The others...|Stay on|Go out|Reverse|Go slower >> Each lamp has its own path.
3|Work is done only when a force...|Moves something|Is large|Is upward|Is felt >> Work = force × distance in its direction.
2|A lever makes lifting easier by increasing the...|Distance from the pivot|Mass of the load|Friction|Gravity >> A longer arm needs less force.
2|Snowshoes work because they reduce...|Pressure|Weight|Gravity|Temperature >> The same weight is spread over a larger area.
2|An object floats when it is less ___ than the water.|Dense|Heavy|Large|Cold >> Density decides whether it floats, not weight alone.
3|Gravity between two objects gets stronger when they are...|Closer|Colder|Darker|Louder >> Gravity weakens with the square of distance.
3|Acceleration is the change of ___ over time.|Velocity|Mass|Distance|Energy >> a = Δv ÷ Δt.`),
];
export const motion = [
  ...gen('motion', 'bounce', 2, 10, (i) => { const h = 80 + i * 20, k = cyc([50, 25, 75], i); return [`A ball dropped from ${h} cm returns ${k}% of the height. How high?`, `${(h * k) / 100} cm`, [`${h} cm`, `${(h * k) / 100 + 15} cm`, `${h - 10} cm`], `${k}% of ${h} cm is ${(h * k) / 100} cm. The rest became heat and sound.`]; }),
  ...gen('motion', 'fall', 3, 6, (i) => { const t = 1 + i; return [`g = 10 m/s². Speed after falling ${t} s from rest?`, `${10 * t} m/s`, [`${5 * t * t + 1} m/s`, `${10 + t} m/s`, `${20 * t} m/s`], `v = g × t = 10 × ${t} = ${10 * t} m/s.`]; }),
  ...gen('motion', 'lever', 3, 10, (i) => { const a = 2 + (i % 4), m = 6 + 3 * (i % 3), b = cyc([3, 1, 6], i); if ((a * m) % b) return; return [`${m} kg sits ${a} m from the pivot. Balance it at ${b} m with...`, `${(a * m) / b} kg`, [`${m} kg`, `${(a * m) / b + 3} kg`, `${a * b} kg`], `Both sides need equal turning effect: ${m} × ${a} = ${(a * m) / b} × ${b}.`]; }),
  ...gen('motion', 'period', 2, 8, (i) => { const n = 10, T = 1.2 + i * 0.2; return [`10 swings take ${(T * n).toFixed(0)} s. One swing takes...`, `${(Math.round(T * n) / n).toFixed(1)} s`, [`${Math.round(T * n)} s`, `${(Math.round(T * n) / n + 0.5).toFixed(1)} s`, '10 s'], 'Divide the total time by the number of swings.']; }),
  ...lines('motion', 'trick', `
1|Pull a tablecloth quickly. The plates stay because of...|Inertia|Glue|Magnetism|Luck >> The cloth moves too fast to drag the plates along.
1|Spin a bucket of water overhead. The water stays in because the bucket...|Keeps pushing it round|Is sticky|Has no gravity|Is cold >> The bottom of the bucket keeps changing the water's direction.
2|Blow between two hanging sheets of paper. They...|Move together|Fly apart|Catch fire|Do nothing >> Faster air has lower pressure between them.
2|A spinning top stays up because of its...|Angular momentum|Weight|Colour|Magnetism >> Spin resists changes of direction.
2|Which rolls down a ramp first?|A solid ball|A hollow ball|An empty can|A ring >> Less of a solid ball's energy goes into spinning.
2|A raw egg spins badly and a boiled egg spins well because the raw one is...|Liquid inside|Heavier|Colder|Round >> The liquid lags behind the shell.
2|Two magnets, one flipped. They now...|Push apart|Stop working|Melt|Get heavier >> Same poles face each other.
1|A rubber ball bounces higher than clay because it is more...|Elastic|Heavy|Wet|Blue >> Elastic things spring back to shape.
2|An ice skater stops turning faster by...|Stretching arms out|Pulling arms in|Closing eyes|Jumping >> Mass farther from the centre slows the spin.
2|Why do racing cars sit low?|A low centre of mass is stable|To hide|To save paint|To see better >> A low centre of mass is harder to tip over.
3|At the highest point of a throw, the ball's vertical speed is...|Zero|Maximum|Equal to g|Negative >> It stops rising for an instant, but it still accelerates downward.
3|Throw a ball forward and drop one at once from the same height. They land...|Together|Thrown one first|Dropped one first|Never >> Vertical motion does not depend on horizontal motion.
2|Friction in a machine mostly turns motion into...|Heat|Light|Gravity|Mass >> That is why engines need oil and cooling.
2|A heavier sled of the same shape on flat snow is harder to...|Start and stop|See|Paint|Hear >> More mass means more inertia.
2|The pendulum swings widest. Its speed there is...|Zero|Highest|Average|Infinite >> At the ends all the energy is potential.
2|A pendulum moves fastest at...|The bottom|The left end|The right end|Every point equally >> All the height has become speed.
3|Double the length of a pendulum four times over (×4). Its period...|Doubles|Stays the same|Halves|Becomes ×4 >> Period grows with the square root of length.
2|On the Moon you could jump...|Higher|Lower|The same|Not at all >> The Moon's gravity is about one sixth of Earth's.
2|A magician's coin "vanishes". A physicist asks first:|Where did it go? Matter does not vanish|Is it cursed?|Who cares?|What colour is it? >> Matter is conserved, so it must be somewhere.`),
];
const EL = `Hydrogen|H|1;Helium|He|1;Carbon|C|1;Nitrogen|N|1;Oxygen|O|1;Fluorine|F|2;Neon|Ne|2;Sodium|Na|2;Magnesium|Mg|2;Aluminium|Al|2;Silicon|Si|2;Phosphorus|P|2;Sulfur|S|2;Chlorine|Cl|2;Potassium|K|2;Calcium|Ca|1;Iron|Fe|2;Copper|Cu|2;Zinc|Zn|2;Silver|Ag|2;Tin|Sn|3;Iodine|I|2;Gold|Au|2;Mercury|Hg|3;Lead|Pb|3`;
export const chemistry = [
  ...table('chemistry', 'symbol', EL, [{ q: (a) => `The symbol for ${a.toLowerCase()} is...`, ans: 1 }, { q: (_, b) => `Which element has the symbol ${b}?`, ans: 0 }], (a, b) => `${a} has the symbol ${b}.`),
  ...table('chemistry', 'number', `Hydrogen|1|1;Helium|2|1;Lithium|3|2;Carbon|6|2;Nitrogen|7|2;Oxygen|8|2;Fluorine|9|3;Neon|10|3;Sodium|11|3;Magnesium|12|3;Chlorine|17|3;Calcium|20|3`, [{ q: (a) => `How many protons does ${a.toLowerCase()} have?`, ans: 1 }], (a, b) => `${a} has atomic number ${b}, so it has ${b} protons.`, false),
  ...table('chemistry', 'formula', `Water|H₂O|1;Carbon dioxide|CO₂|1;Table salt|NaCl|1;Methane|CH₄|2;Ammonia|NH₃|2;Glucose|C₆H₁₂O₆|3;Ozone|O₃|2;Hydrogen peroxide|H₂O₂|2;Carbon monoxide|CO|2;Calcium carbonate|CaCO₃|3`, [{ q: (a) => `The formula of ${a.toLowerCase()} is...`, ans: 1 }, { q: (_, b) => `${b} is...`, ans: 0 }], (a, b) => `${a} is ${b}.`),
  ...gen('chemistry', 'atoms', 2, 10, (i) => { const M: [string, number, string][] = [['H₂O', 3, '2 H + 1 O'], ['CH₄', 5, '1 C + 4 H'], ['NH₃', 4, '1 N + 3 H'], ['CaCO₃', 5, '1 Ca + 1 C + 3 O'], ['C₆H₁₂O₆', 24, '6 C + 12 H + 6 O'], ['H₂O₂', 4, '2 H + 2 O'], ['NaCl', 2, '1 Na + 1 Cl'], ['O₃', 3, '3 O'], ['C₂H₆', 8, '2 C + 6 H'], ['Al₂O₃', 5, '2 Al + 3 O']], [f, n, w] = M[i]; return [`How many atoms are in one ${f}?`, n, [n + 1, n - 1, n + 2], `${f}: ${w} = ${n} atoms.`]; }),
  ...gen('chemistry', 'ph', 2, 9, (i) => { const p = [1, 3, 5, 6, 7, 8, 10, 12, 13][i], k = p < 7 ? 'Acidic' : p > 7 ? 'Basic' : 'Neutral'; return [`A solution has pH ${p}. It is...`, k, ['Acidic', 'Basic', 'Neutral'], `Below 7 is acidic, 7 is neutral, above 7 is basic.`]; }),
  ...lines('chemistry', 'idea', `
1|Liquid water becoming gas is...|Evaporation|Freezing|Condensation|Melting >> Particles gain energy and escape into the air.
1|Water drops on a cold window come from...|Condensation|Evaporation|Melting|Burning >> Water vapour cools and turns back to liquid.
2|A solid turning straight into gas is...|Sublimation|Condensation|Freezing|Fusion >> Dry ice does this at normal pressure.
2|A pure substance of only one kind of atom is...|An element|A compound|A mixture|A solution >> Every element has its own atomic number.
2|Two or more elements bonded together make...|A compound|An element|A mixture only|An isotope >> Water is a compound of hydrogen and oxygen.
2|Salt stirred into water makes...|A solution|A new element|A metal|A gas >> The salt dissolves but can be recovered.
2|How can you get salt back from salt water?|Let the water evaporate|Filter it|Use a magnet|Freeze the salt >> Dissolved salt passes through a filter, but it stays when water evaporates.
2|How can you separate iron filings from sand?|With a magnet|With a filter|By freezing|By shaking >> Iron is magnetic, sand is not.
2|Rust forms when iron meets oxygen and...|Water|Sugar|Gold|Helium >> Rusting is a slow oxidation.
2|Burning needs fuel, heat and...|Oxygen|Nitrogen|Salt|Light >> Take away one and the fire stops.
2|A sign of a chemical change:|A new substance forms|It changes shape|It is cut in half|It gets wet >> Shape changes are physical.
1|Which is a physical change?|Ice melting|Wood burning|Iron rusting|Milk souring >> It is still water.
2|A catalyst makes a reaction...|Faster|Colder|Impossible|Heavier >> It is not used up.
2|Electrons have a ___ charge.|Negative|Positive|Neutral|Changing >> Protons are positive, neutrons neutral.
2|The centre of an atom is its...|Nucleus|Shell|Electron|Bond >> It holds protons and neutrons.
3|Atoms of the same element with different numbers of neutrons are...|Isotopes|Ions|Molecules|Alloys >> Carbon-12 and carbon-14 are isotopes.
3|An atom that lost or gained electrons is...|An ion|An isotope|A molecule|A mixture >> Na⁺ lost one electron.
3|Metal atom gives an electron to a non-metal. This bond is...|Ionic|Covalent|Hydrogen|Metallic >> Opposite charges attract.
2|Columns of the periodic table are called...|Groups|Periods|Rows|Shells >> Elements in one group behave alike.
2|Rows of the periodic table are called...|Periods|Groups|Families|Columns >> Each new period starts a new electron shell.
2|In a reaction, total mass...|Stays the same|Doubles|Vanishes|Always falls >> Atoms are only rearranged.
3|Acid + base gives salt and...|Water|Hydrogen|Oxygen|Gold >> This is neutralisation.
2|Why wear goggles in a lab?|To protect your eyes|To look clever|To read faster|To stay warm >> Eyes are the easiest part to injure.
2|Steel is an alloy mostly of...|Iron|Gold|Copper|Lead >> Steel is iron with a little carbon.
2|Bronze is copper mixed with...|Tin|Iron|Gold|Carbon >> Bronze gave its name to the Bronze Age.`),
];
export const biology = [
  ...table('biology', 'cell', `Nucleus|Holds the DNA|1;Mitochondrion|Releases energy from food|2;Ribosome|Builds proteins|2;Chloroplast|Carries out photosynthesis|2;Cell membrane|Controls what goes in and out|2;Cell wall|Gives plant cells stiff support|2;Vacuole|Stores water and sap|2;Cytoplasm|The jelly where reactions happen|2`, [{ q: (_, b) => `${b}. Which cell part?`, ans: 0 }, { q: (a) => `What does the ${a.toLowerCase()} do?`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...table('biology', 'organ', `Heart|Pumps blood|1;Lungs|Exchange oxygen and carbon dioxide|1;Stomach|Breaks food down with acid|1;Kidneys|Filter the blood and make urine|2;Liver|Makes bile and removes toxins|2;Brain|Controls the body|1;Small intestine|Absorbs nutrients|2;Large intestine|Absorbs water from waste|2;Skin|Protects and helps control temperature|1;Pancreas|Makes insulin|3`, [{ q: (_, b) => `${b}. Which organ?`, ans: 0 }, { q: (a) => `Main job of the ${a.toLowerCase()}?`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...table('biology', 'class', `Snow leopard|Mammal;White-naped crane|Bird;Frog|Amphibian;Lizard|Reptile;Trout|Fish;Bee|Insect;Spider|Arachnid`, [{ q: (a) => `A ${a.toLowerCase()} is...`, ans: 1, tier: 1 }], (a, b) => `A ${a.toLowerCase()} belongs to this group: ${b.toLowerCase()}.`, false),
  ...table('biology', 'gobi', `Snow leopard|Irves;Wild camel|Khavtgai;Moose|Khandgai;Saiga antelope|Bökhön;Gobi bear|Mazaalai;Ibex|Yangir;Reindeer|Tsaa buga;White-naped crane|Tsen togoruu`, [{ q: (_, b) => `The Mongolian name “${b}” is which animal?`, ans: 0, tier: 2 }], (a, b) => `${b} is the Mongolian name of the ${a.toLowerCase()}.`, false),
  ...gen('biology', 'cross', 3, 8, (i) => { const C: [string, string, string, string][] = [['Aa × Aa', 'aa', '25%', 'AA, Aa, Aa, aa: one in four is aa.'], ['Aa × aa', 'aa', '50%', 'Aa, Aa, aa, aa: two in four are aa.'], ['AA × aa', 'Aa', '100%', 'Every child gets one A and one a.'], ['Aa × Aa', 'Aa', '50%', 'AA, Aa, Aa, aa: two in four are Aa.'], ['AA × Aa', 'AA', '50%', 'AA, AA, Aa, Aa: two in four are AA.'], ['Aa × Aa', 'at least one A', '75%', 'Only aa has no A, so three in four have one.'], ['aa × aa', 'aa', '100%', 'There is no A to pass on.'], ['AA × Aa', 'aa', '0%', 'AA always passes on an A.']], c = C[i]; return [`Parents ${c[0]}. Chance of ${c[1]}?`, c[2], ['25%', '50%', '75%', '100%', '0%'], c[3]]; }),
  ...lines('biology', 'life', `
1|Photosynthesis needs water, light and...|Carbon dioxide|Oxygen|Nitrogen|Salt >> Plants take CO₂ from the air and make sugar.
1|An animal that eats only plants is a...|Herbivore|Carnivore|Omnivore|Predator >> Herbivores include sheep, camels and reindeer.
1|An animal that eats both plants and meat is an...|Omnivore|Herbivore|Carnivore|Insect >> Bears are omnivores.
1|Fungi and bacteria that break down dead matter are...|Decomposers|Producers|Predators|Parasites >> They return nutrients to the soil.
2|Wolves disappear. At first, the number of deer will...|Rise|Fall|Stay exactly the same|Become zero >> Fewer predators, more deer. Later the grass may run out.
2|Too many deer, too little grass. Next, deer numbers will...|Fall|Rise for ever|Double|Not change >> Food limits the population.
2|All the living and non-living things in a place form an...|Ecosystem|Organ|Atom|Orbit >> Soil, water, plants and animals all belong to it.
2|A useful trait that helps an animal survive is an...|Adaptation|Accident|Infection|Organ >> Thick fur is an adaptation to cold.
2|A camel's hump stores mostly...|Fat|Water|Milk|Air >> The fat gives energy when food is scarce.
2|A snow leopard's long tail helps it...|Balance|Breathe|Hear|Digest >> It also wraps around the body for warmth.
2|The saiga's large nose helps to...|Warm and filter the air|Dig holes|Store food|Sing only >> It warms cold winter air and filters dust in summer.
2|Reindeer can dig for lichen because their hooves are...|Wide and sharp-edged|Soft|Very small|Hot >> Wide hooves also act like snowshoes.
2|Blood cells that fight infection are...|White blood cells|Red blood cells|Platelets|Nerves >> Red cells carry oxygen; platelets help clotting.
2|Which cells carry oxygen?|Red blood cells|White blood cells|Platelets|Skin cells >> Haemoglobin in red cells binds oxygen.
2|Vaccines train the...|Immune system|Digestive system|Skeleton|Lungs only >> The body learns to recognise a germ.
2|Antibiotics work against...|Bacteria|Viruses|Broken bones|Allergies >> They do not work on viruses such as a cold.
2|Dividing one cell into two identical cells is...|Mitosis|Meiosis|Osmosis|Digestion >> The body grows and heals by mitosis.
3|Cell division that makes egg and sperm cells is...|Meiosis|Mitosis|Osmosis|Fusion >> Meiosis halves the number of chromosomes.
3|Humans normally have ___ chromosomes in a body cell.|46|23|48|64 >> 23 pairs, half from each parent.
3|In DNA, A pairs with...|T|G|C|U only >> A with T and G with C.
3|Movement of water through a membrane is...|Osmosis|Mitosis|Respiration|Erosion >> Water moves toward the more concentrated side.
2|How many chambers has a human heart?|4|2|3|6 >> Two atria and two ventricles.
1|The largest organ of the human body is the...|Skin|Liver|Brain|Heart >> An adult has nearly 2 m² of it.
2|Insects have ___ legs.|6|8|10|4 >> Spiders have 8, so they are not insects.
2|A whale is a...|Mammal|Fish|Reptile|Amphibian >> It breathes air and feeds its young milk.
2|A habitat is...|Where an organism lives|What it eats|How it sleeps|Its Latin name >> It provides food, water and shelter.
3|A species with very few animals left is...|Endangered|Extinct|Invasive|Domestic >> The Gobi bear is critically endangered.
2|The energy in almost every food chain starts with...|The Sun|A wolf|The soil|The Moon >> Plants turn sunlight into food.`),
];
const bin = (n: number) => n.toString(2);
export const ict = [
  ...gen('ict', 'bin2dec', 2, 22, (i) => { const n = 4 + i; return [`Binary ${bin(n)} in decimal?`, n, [n + 1, n - 1, n + 2, +bin(n)], `${[...bin(n)].map((b, k, a) => (b === '1' ? 2 ** (a.length - 1 - k) : 0)).filter(Boolean).join(' + ')} = ${n}.`]; }),
  ...gen('ict', 'dec2bin', 3, 12, (i) => { const n = 5 + i * 2; return [`Decimal ${n} in binary?`, bin(n), [bin(n + 1), bin(n - 2), bin(n + 3)], `${n} = ${[...bin(n)].map((b, k, a) => (b === '1' ? 2 ** (a.length - 1 - k) : 0)).filter(Boolean).join(' + ')}, so ${bin(n)}.`]; }),
  ...gen('ict', 'loop', 2, 12, (i) => { const a = i % 3, b = a + 3 + (i % 5), eq = i % 2; return [`for (i = ${a}; i <${eq ? '=' : ''} ${b}; i++)  How many times?`, b - a + eq, [b - a + eq + 1, b - a + eq - 1, b], `i runs from ${a} to ${eq ? b : b - 1}: ${b - a + eq} times.`]; }),
  ...gen('ict', 'trace', 2, 14, (i) => { const a = 2 + (i % 5), b = 3 + (i % 4), op = cyc(['+', '*', '-'], i), r = op === '+' ? a + b : op === '*' ? a * b : a - b; return [`let x = ${a}; x = x ${op} ${b}; x = x + 1;  x is...`, r + 1, [r, r + 2, a + 1, a * b + 2], `After the first step x = ${r}. Then add 1: ${r + 1}.`]; }),
  ...gen('ict', 'index', 2, 8, (i) => { const A = ['cat', 'dog', 'yak', 'fox', 'elk'], k = i % 4; return i < 4 ? [`["cat","dog","yak","fox","elk"][${k}] is...`, A[k], [A[k + 1], A[(k + 3) % 5], 'undefined'], `Indexes start at 0, so index ${k} is the ${['first', 'second', 'third', 'fourth'][k]} item.`] : undefined; }),
  ...gen('ict', 'logic', 2, 8, (i) => { const a = !!(i & 1), b = !!(i & 2), and = i < 4, r = and ? a && b : a || b; return [`${a} ${and ? '&&' : '||'} ${b}  gives...`, String(r), [String(!r)], and ? '&& is true only when both sides are true.' : '|| is true when at least one side is true.']; }),
  ...gen('ict', 'mod', 3, 10, (i) => { const a = 13 + i * 3, b = 4 + (i % 5); return [`${a} % ${b} = ?`, a % b, [Math.floor(a / b), (a % b) + 1, (a % b) + 2, b], `${a} = ${b} × ${Math.floor(a / b)} + ${a % b}. % gives the remainder.`]; }),
  ...table('ict', 'html', `<p>|A paragraph|1;<a>|A link|1;<img>|A picture|1;<ul>|A list with bullets|2;<ol>|A numbered list|2;<table>|A table|1;<button>|A button|1;<h1>|The main heading|1;<form>|A form|2;<video>|A video|1`, [{ q: (a) => `In HTML, ${a} makes...`, ans: 1 }, { q: (_, b) => `${b} in HTML uses...`, ans: 0 }], (a, b) => `${a} makes ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...table('ict', 'css', `color|Text colour;background|Colour behind an element;font-size|Size of the letters;margin|Space outside the border;padding|Space inside the border;border-radius|Rounded corners;width|How wide something is;opacity|How see-through it is`, [{ q: (_, b) => `${b}. Which CSS property?`, ans: 0 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...table('ict', 'word', `Variable|A named place to keep a value|1;Function|A block of code you can call by name|1;Loop|Repeats code|1;Condition|Runs code only if something is true|1;Array|An ordered list of values|2;String|A piece of text|1;Boolean|True or false|1;Compiler|Translates code for the computer|2;Bug|A mistake in a program|1;Debugging|Finding and fixing mistakes|1;Algorithm|A step-by-step method|1;Database|Organised storage for data|2;Encryption|Scrambling data so others cannot read it|2;Firewall|Filters network traffic|2;Pixel|The smallest dot of a picture|1;Recursion|A function that calls itself|3;Vector image|A picture made of shapes, sharp at any size|2;Prototype|An early test version of a design|2;Version control|Keeps the history of changes to files|2`, [{ q: (_, b) => `${b}. What is it called?`, ans: 0 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...lines('ict', 'debug', `
2|let name = "Bat  ← What is wrong?|A quote is missing|The name is too short|let is not allowed|Nothing >> The string is never closed.
2|if (score = 10) always runs because = means...|Assign|Compare|Add|Not equal >> Use === to compare.
2|A loop never ends. The first thing to check?|Whether the counter changes|The screen colour|The file name|The keyboard >> If the condition never becomes false, the loop runs for ever.
3|"5" + 3 in JavaScript gives...|"53"|8|2|An error >> With a string, + joins instead of adding.
3|list[list.length] gives...|undefined|The last item|The first item|0 >> The last item is at length − 1.
2|The safest password is...|Long and unique|123456|Your birthday|The same everywhere >> Length helps most, and one leak should not open every account.
2|A link in an email asks for your password. You...|Do not enter it and check the sender|Enter it fast|Forward it|Reply with it >> This is how phishing works.
2|8 bits make one...|Byte|Pixel|Kilobyte|Hertz >> One byte can hold 256 different values.
3|How many values can 3 bits show?|8|3|6|9 >> 2 × 2 × 2 = 8.
2|Scale 1:2 in a technical drawing means the drawing is...|Half the real size|Twice the size|Real size|Two pages >> 1 unit on paper is 2 units in reality.
2|In a technical drawing, a thin dash-dot line marks...|A centre line|A hidden edge|A cut|A border >> Dashed lines are hidden edges.
2|Good design starts with...|What the user needs|The colour|The logo|The price >> Find the problem first, then draw.
2|Contrast between text and background matters because it...|Makes reading easier|Saves ink|Is a law of physics|Uses less memory >> Low contrast is hard to read, above all for people with weak sight.
3|A list of 1000 sorted names. Binary search needs about...|10 steps|1000 steps|500 steps|100 steps >> Each step halves the list: 2¹⁰ = 1024.`),
];
const uniq = (...n: number[]) => n;
export const math = [
  ...gen('math', 'linear', 1, 16, (i) => { const a = 2 + (i % 7), x = 2 + ((i * 5) % 9), c = 1 + (i % 8); return [`${a}x + ${c} = ${a * x + c}.  x = ?`, x, uniq(x + 1, x - 1, x + 2), `Subtract ${c}: ${a}x = ${a * x}. Divide by ${a}: x = ${x}.`]; }),
  ...gen('math', 'order', 1, 12, (i) => { const a = 2 + (i % 6), b = 3 + (i % 5), c = 2 + (i % 7); return [`${c} + ${a} × ${b} = ?`, c + a * b, uniq((c + a) * b, c * a + b, c + a * b + 2), `Multiply first: ${a} × ${b} = ${a * b}. Then add ${c}.`]; }),
  ...gen('math', 'angle', 1, 12, (i) => { const a = 30 + (i % 6) * 10, b = 40 + (i % 4) * 15, c = 180 - a - b; return [`Triangle: ${a}° and ${b}°. The third angle?`, `${c}°`, [`${c + 10}°`, `${c - 10}°`, `${360 - a - b}°`], `Angles of a triangle add to 180°: 180 − ${a} − ${b} = ${c}.`]; }),
  ...gen('math', 'percent', 1, 14, (i) => { const p = cyc([10, 20, 25, 50, 75, 5, 30], i), n = 40 * (1 + (i % 5)) + (p === 25 || p === 75 ? 0 : 20); return [`${p}% of ${n} = ?`, (p * n) / 100, uniq((p * n) / 100 + 5, (p * n) / 50, p), `${p}/100 × ${n} = ${(p * n) / 100}.`]; }),
  ...gen('math', 'area', 1, 10, (i) => { const a = 4 + i, b = 3 + (i % 4) * 2; return i % 2 ? [`Area of a triangle: base ${a * 2}, height ${b}?`, a * b, uniq(a * 2 * b, a + b, a * b + b), `½ × ${a * 2} × ${b} = ${a * b}.`] : [`Perimeter of a ${a} by ${b} rectangle?`, 2 * (a + b), uniq(a * b, a + b, 2 * (a + b) + 2), `2 × (${a} + ${b}) = ${2 * (a + b)}.`]; }),
  ...gen('math', 'sequence', 1, 12, (i) => { const s = 2 + (i % 5), d = 3 + (i % 6); return i % 3 === 2 ? [`Next: ${s}, ${s * 2}, ${s * 4}, ${s * 8}, ...`, s * 16, uniq(s * 10, s * 12, s * 14), `Each number doubles: ${s * 8} × 2 = ${s * 16}.`] : [`Next: ${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}, ...`, s + 4 * d, uniq(s + 4 * d + 1, s + 5 * d, s + 4 * d - 2), `Add ${d} each time.`]; }),
  ...gen('math', 'fx', 2, 12, (i) => { const a = 2 + (i % 5), c = 1 + (i % 7); return i % 2 ? [`f(x) = x² − ${c}.  f(${a}) = ?`, a * a - c, uniq(2 * a - c, a * a + c, a * a - c + 3), `${a}² − ${c} = ${a * a} − ${c} = ${a * a - c}.`] : [`f(x) = ${c + 1}x + ${a}.  f(−1) = ?`, a - c - 1, uniq(a + c + 1, c + 1 - a + 1, a - c + 1), `${c + 1} × (−1) + ${a} = ${a - c - 1}.`]; }),
  ...gen('math', 'pythag', 2, 8, (i) => { const [a, b, c] = cyc([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20], [20, 21, 29]], i); return [`Right triangle, legs ${a} and ${b}. Hypotenuse?`, c, uniq(c + 1, c - 1, a + b), `√(${a}² + ${b}²) = √${c * c} = ${c}.`]; }),
  ...gen('math', 'slope', 2, 10, (i) => { const m = 2 + (i % 5), x = 1 + (i % 3), y = 1 + (i % 4); return [`Slope through (${x}, ${y}) and (${x + 2}, ${y + 2 * m})?`, m, uniq(2 * m, m + 1, m - 1), `Rise ÷ run = ${2 * m} ÷ 2 = ${m}.`]; }),
  ...gen('math', 'mean', 2, 10, (i) => { const b = 5 + i, d = 1 + (i % 4); return i % 2 ? [`Mean of ${b - d}, ${b}, ${b + d}, ${b + 4}?`, b + 1, uniq(b, b + 2, b + 4), `Sum ${4 * b + 4} ÷ 4 = ${b + 1}.`] : [`Median of ${b + 6}, ${b}, ${b + 2}, ${b - 3}, ${b + 9}?`, b + 2, uniq(b, b + 6, b + 3), `In order: ${b - 3}, ${b}, ${b + 2}, ${b + 6}, ${b + 9}. The middle is ${b + 2}.`]; }),
  ...gen('math', 'power', 2, 12, (i) => { const b = 2 + (i % 4), m = 2 + (i % 3), n = 1 + (i % 4); return i % 2 ? [`${b}^${m} × ${b}^${n} = ${b}^?`, m + n, uniq(m * n + 1 === m + n ? m * n + 2 : m * n, m + n + 1, m + n + 2), `Same base: add the powers. ${m} + ${n} = ${m + n}.`] : [`√${(b + 4 + i) ** 2} = ?`, b + 4 + i, uniq(b + 5 + i, b + 3 + i, b + 6 + i), `${b + 4 + i} × ${b + 4 + i} = ${(b + 4 + i) ** 2}.`]; }),
  ...gen('math', 'die', 2, 1, () => ['A fair die. P(a number above 4) = ?', '1/3', ['1/2', '1/6', '2/3'], '5 and 6 are two of six results: 2/6 = 1/3.']),
  ...lines('math', 'chance', `
2|A bag has 3 red and 2 blue balls. P(red)?|3/5|2/5|3/2|1/3 >> 3 red out of 5 balls.
2|P(rain) = 0.3. P(no rain) = ?|0.7|0.3|1.3|0.03 >> The two chances add to 1.
3|Two fair dice. P(sum is 7)?|1/6|1/12|7/36|1/7 >> 6 of the 36 results make 7.
3|Three fair coins. P(all heads)?|1/8|1/3|1/6|1/4 >> ½ × ½ × ½ = 1/8.
3|How many ways can 3 people stand in a line?|6|3|9|12 >> 3 × 2 × 1 = 6.
3|How many pairs can you choose from 5 people?|10|20|5|25 >> 5 × 4 ÷ 2 = 10.
2|tan 45° = ?|1|0|√3|1/2 >> Opposite and adjacent sides are equal.
2|cos 0° = ?|1|0|−1|1/2 >> At 0° the adjacent side equals the hypotenuse.
2|sin 90° = ?|1|0|1/2|−1 >> The sine reaches its maximum at 90°.
3|cos 60° = ?|1/2|√3/2|1|0 >> In a 30-60-90 triangle the short leg is half the hypotenuse.
2|All squares are rectangles. ABCD is a square. So ABCD is...|A rectangle|A circle|Not a rectangle|Unknown >> This follows directly from the rule.
3|"If it rains, the ground is wet." The ground is dry. So...|It did not rain|It rained|It may have rained|Nothing follows >> This is the contrapositive.
3|"If it rains, the ground is wet." The ground is wet. So...|We cannot be sure it rained|It rained|It did not rain|It will rain >> Something else could have wet the ground.
2|The sum of the angles of a quadrilateral is...|360°|180°|270°|540° >> It splits into two triangles: 2 × 180°.
2|A prime number:|17|21|27|33 >> 17 divides only by 1 and 17.
2|Not a prime number:|51|47|53|59 >> 51 = 3 × 17.
2|The circumference of a circle with radius r is...|2πr|πr²|πr|2r >> πr² is the area.`),
  ...gen('math', 'quad', 3, 14, (i) => { const a = 1 + (i % 6), b = a + 1 + (i % 4); return [`x² − ${a + b}x + ${a * b} = 0.  Roots?`, `${a} and ${b}`, [`−${a} and −${b}`, `${a + b} and 1`, `${a + 1} and ${b + 1}`], `${a} + ${b} = ${a + b} and ${a} × ${b} = ${a * b}.`]; }),
  ...gen('math', 'deriv', 3, 14, (i) => { const n = 2 + (i % 3), c = 2 + (i % 7), sup = ['', '', '²', '³', '⁴'], p = (k: number) => (k === 1 ? 'x' : `x${sup[k]}`); return [`d/dx ( x${sup[n]} + ${c}x ) = ?`, `${n}${p(n - 1)} + ${c}`, [`${p(n - 1)} + ${c}`, `${n}x${sup[n]} + ${c}`, `${n}${p(n - 1)} + ${c}x`], `Bring the power down and lower it by one. The derivative of ${c}x is ${c}.`]; }),
  ...gen('math', 'integral', 3, 8, (i) => { const a = 2 + i; return [`∫ 2x dx from 0 to ${a} = ?`, a * a, uniq(2 * a === a * a ? 2 * a + 1 : 2 * a, a * a + 1, a * a * 2), `The antiderivative is x²: ${a}² − 0 = ${a * a}.`]; }),
  ...gen('math', 'log', 3, 10, (i) => { const b = cyc([2, 3, 10, 5], i), n = 2 + (i % 3); return [`log base ${b} of ${b ** n} = ?`, n, uniq(n + 1, n - 1, b === n ? n + 2 : b), `${b}^${n} = ${b ** n}.`]; }),
  ...gen('math', 'system', 3, 10, (i) => { const x = 3 + i, y = 1 + (i % 4); return [`x + y = ${x + y},  x − y = ${x - y}.  x = ?`, x, uniq(y === x ? x + 3 : y, x + 1, x + y), `Add the two: 2x = ${2 * x}, so x = ${x}.`]; }),
];
export const finance = [
  ...gen('finance', 'balance', 1, 10, (i) => { const a = 300 + i * 50, b = 120 + i * 30; return [`Income ${a}, expenses ${b}. Balance?`, a - b, uniq(a + b, a - b + 50, b), `${a} − ${b} = ${a - b}.`]; }),
  ...gen('finance', 'equity', 2, 8, (i) => { const a = 800 + i * 100, b = 300 + i * 40; return [`Assets ${a}, liabilities ${b}. Equity?`, a - b, uniq(a + b, a - b + 100, b), `Equity = assets − liabilities = ${a - b}.`]; }),
  ...gen('finance', 'interest', 2, 8, (i) => { const p = 1000 + i * 200, r = cyc([5, 10, 8, 4], i); return [`${p} at ${r}% simple interest for 1 year earns...`, (p * r) / 100, uniq((p * r) / 100 + 20, r * 10 + 5, p / 20 + 3), `${r}% of ${p} is ${(p * r) / 100}.`]; }),
  ...gen('finance', 'discount', 2, 8, (i) => { const p = 80 + i * 40, d = cyc([10, 25, 50, 20], i); return [`Price ${p}, discount ${d}%. You pay...`, p - (p * d) / 100, uniq((p * d) / 100, p - d, p), `${d}% of ${p} is ${(p * d) / 100}. ${p} − ${(p * d) / 100} = ${p - (p * d) / 100}.`]; }),
  ...gen('finance', 'saving', 1, 8, (i) => { const w = 15 + i * 5, n = 4 + (i % 6); return [`You need ${w * n} and save ${w} a week. How many weeks?`, n, uniq(n + 1, n - 1, n + 3), `${w * n} ÷ ${w} = ${n}.`]; }),
  ...gen('finance', 'profit', 2, 8, (i) => { const c = 20 + i * 5, s = c + 8 + i * 2, n = 5 + i; return [`Buy at ${c}, sell at ${s}, ${n} pieces. Profit?`, (s - c) * n, uniq(s * n, (s - c) * n + 10, c * n), `(${s} − ${c}) × ${n} = ${(s - c) * n}.`]; }),
  ...table('finance', 'term', `Asset|Something valuable you own|1;Liability|Money you owe|1;Revenue|Money earned from sales|2;Expense|Money spent to run things|1;Profit|What remains after costs|1;Loss|When costs are higher than income|1;Interest|The price of borrowed money|2;Loan|Money you must pay back|1;Receipt|Proof that you paid|1;Invoice|A request to be paid|2;Audit|An independent check of the accounts|2;Ledger|The main book of accounts|2;Debit|An entry on the left side|3;Credit|An entry on the right side|3;Cash flow|Money moving in and out|2;Depreciation|The falling value of equipment over time|3`, [{ q: (_, b) => `${b}. What is it called?`, ans: 0 }, { q: (a) => `${a}:`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...lines('finance', 'care', `
2|The books do not balance. First step?|Check each entry again|Change the total|Throw away receipts|Blame the bank >> Errors are found by tracing entries, not by forcing the total.
2|An offer promises to double your money in a week. It is probably...|A scam|A normal loan|A tax|A receipt >> High return with "no risk" is the classic warning sign.
1|A need, not a want:|Winter boots|A third game console|Gold laces|Extra stickers >> Needs come first in a budget.
2|Why keep an emergency fund?|For surprises you cannot plan|To show friends|To avoid school|To pay less tax >> Without it, one surprise becomes a debt.
2|You find 5000 extra in the class fund. You...|Report it and check the records|Keep it|Spend it on snacks|Say nothing >> Someone's mistake is in the records.
3|Double-entry bookkeeping means every deal is recorded...|In two accounts|Twice by mistake|In two languages|On two days >> One debit and one equal credit.`),
];
void item;
