/** The questions of version 1, kept word for word. Format: difficulty|prompt|right|wrong|wrong. New banks are in the other files here. */
export const CLASSIC: Record<string, string> = {
  first: "1|Which shape has three sides?|Triangle|Square|Circle\n\
1|3 + 4 = ?|7|6|8\n\
1|Mix blue and yellow. You get...|Green|Purple|Orange\n\
1|Which number comes after 19?|20|18|21\n\
1|How many sides does a square have?|4|3|5\n\
1|Mix red and yellow. You get...|Orange|Green|Purple\n\
2|Which is the largest?|31|13|30\n\
2|15 − 8 = ?|7|6|9\n\
2|Which shape has no corners?|Circle|Triangle|Rectangle\n\
2|Next in the pattern: 2, 4, 6, ...|8|7|10\n\
3|How many sides does a hexagon have?|6|5|8\n\
3|Half of 18 is...|9|8|6",
  registry: "1|Which document proves you may enter this school?|Registration seal|Lunch menu|Bus ticket\n\
1|A form asks for your date of birth. You write...|Day, month and year|Your favourite month|Today's date\n\
1|Your fee is 100 coins. You have paid 60. How much is left?|40|60|160\n\
1|Your name is misspelled on a form. Best action?|Ask for a correction|Sign it anyway|Throw it away\n\
2|Find the seal that matches the code KH-204|KH-204|KH-240|HK-204\n\
2|Find the seal that matches the code TS-718|TS-718|TS-781|ST-718\n\
2|Three forms cost 15 coins each. Total?|45|35|30\n\
3|Find the seal that matches the code MZ-9681|MZ-9681|MZ-9861|MZ-6981\n\
3|Fee 250, discount 20%. You pay...|200|230|225",
  finance: "1|Income 500, expenses 350. What is the balance?|150|250|850\n\
1|Money you owe is called a...|Liability|Asset|Income\n\
1|Something valuable you own is an...|Asset|Expense|Debt\n\
2|Assets 900, liabilities 400. Equity is...|500|1300|400\n\
2|Assets = Liabilities + ?|Equity|Revenue|Expenses\n\
2|Save 40 a week. After 6 weeks you have...|240|200|280\n\
2|Which is a fixed cost?|Monthly rent|Extra snacks|Repair parts used\n\
3|1000 at 10% compound interest for 2 years becomes...|1210|1200|1100\n\
3|Revenue 800, costs 600. Profit margin?|25%|33%|20%\n\
3|Double-entry bookkeeping records every event as...|A debit and a credit|Two debits|Two incomes",
  sport: "1|Best thing to do before hard exercise?|Warm up|Eat a big meal|Hold your breath\n\
1|How many players of one basketball team are on court?|5|6|11\n\
2|A muscle that bends the elbow:|Biceps|Triceps|Calf\n\
2|After exercise, pulse should...|Slowly fall|Stay at maximum|Stop\n\
3|Which energy system fuels a long run?|Aerobic|Anaerobic|Static",
  geography: "1|What is the capital of Mongolia?|Ulaanbaatar|Darkhan|Erdenet\n\
1|Which desert lies in southern Mongolia?|Gobi|Sahara|Atacama\n\
1|Which climate is hot and very dry?|Desert|Tropical rainforest|Polar\n\
1|The largest ocean is the...|Pacific|Atlantic|Indian\n\
2|The highest peak in Mongolia is...|Khüiten Peak|Bogd Khan|Otgontenger\n\
2|The deepest lake in Mongolia is...|Khövsgöl|Uvs|Khyargas\n\
2|Lines running east to west on a map show...|Latitude|Longitude|Altitude\n\
2|Mountains form where plates...|Collide|Sleep|Melt fully\n\
3|Which river carries Mongolian water toward Lake Baikal?|Selenge|Kherlen|Zavkhan\n\
3|Permanently frozen ground is called...|Permafrost|Loess|Moraine\n\
3|The San Andreas is which kind of boundary?|Transform|Divergent|Convergent",
  english: "1|She ___ to school every day.|goes|go|going\n\
1|Opposite of \"ancient\":|modern|old|broken\n\
1|Synonym of \"quick\":|rapid|slow|quiet\n\
1|They ___ playing now.|are|is|am\n\
1|I have lived here ___ 2020.|since|for|from to\n\
2|If it rains, we ___ inside.|will stay|stayed|would stayed\n\
2|Synonym of \"brave\":|courageous|fearful|careless\n\
2|He is taller ___ his brother.|than|then|that\n\
2|The book ___ by a student in 2019.|was written|wrote|has write\n\
2|\"Break the ice\" means...|Start a friendly talk|Freeze water|End a game\n\
3|If I ___ you, I would apologise.|were|am|will be\n\
3|\"Meticulous\" means...|Very careful|Very loud|Very late\n\
3|Hardly ___ arrived when it began.|had we|we had|have we\n\
3|\"The path was long, yet Bat smiled.\" Bat feels...|Hopeful|Defeated|Confused\n\
3|Antonym of \"scarce\":|abundant|rare|tiny",
  physics: "1|The unit of force is the...|Newton|Joule|Watt\n\
1|An object keeps moving unless a force acts. This is...|Inertia|Gravity|Friction\n\
1|Friction acts ___ the motion.|Against|With|Above\n\
2|F = m × a. If m = 4 kg and a = 3 m/s², F =|12 N|7 N|1.3 N\n\
2|Momentum equals...|mass × velocity|mass ÷ velocity|force × distance\n\
2|Every action has an equal and opposite...|Reaction|Friction|Energy\n\
2|A 2 kg ball at 5 m/s has kinetic energy...|25 J|10 J|50 J\n\
3|In an elastic collision, what is also conserved?|Kinetic energy|Temperature|Friction\n\
3|Double the distance: gravity becomes...|One quarter|One half|Double\n\
3|Free fall from rest for 2 s (g = 10). Speed?|20 m/s|10 m/s|40 m/s\n\
3|\"The same laws move the apple and the moon.\" It means...|Physics is universal|Apples orbit Earth|The moon is light",
  motion: "1|A longer pendulum swings...|More slowly|Faster|Not at all\n\
1|A ball bounces back because of...|Elastic force|Magic|Magnetism\n\
2|A heavier pendulum bob (same length) swings with...|The same period|Half the period|Double the period\n\
2|In circular motion the net force points...|To the centre|Outward|Upward\n\
2|A skater pulls in their arms. They spin...|Faster|Slower|Backward\n\
3|Two equal balls collide elastically head on. They...|Swap velocities|Both stop|Both double speed\n\
3|An object balances when supported at its...|Centre of mass|Highest point|Widest edge",
  social: "1|Giving everyone exactly the same is...|Equality|Equity|Liberty\n\
1|Giving people what they need to reach the same chance is...|Equity|Equality|Profit\n\
1|Which is a duty of a citizen?|Following the law|Winning elections|Owning land\n\
2|Supply falls and demand stays. Price usually...|Rises|Falls|Disappears\n\
2|Splitting power between courts, parliament and government is...|Separation of powers|Inflation|Monarchy\n\
2|A village well is drying up. The fairest first step?|Agree on shared limits|First come, first served|Sell it to one family\n\
3|A resource everyone overuses is called the tragedy of the...|Commons|Market|Crown\n\
3|What you give up when you choose is the...|Opportunity cost|Sunk cost|Tax\n\
3|Society teaching its norms to children is...|Socialisation|Stratification|Urbanisation",
  history: "1|In which year was the Great Mongol State founded?|1206|1368|1921\n\
1|Which came first?|Bronze Age|Iron Age|Space Age\n\
1|The first Great Khan of the Mongol Empire was...|Chinggis Khaan|Khubilai Khaan|Ögedei Khaan\n\
2|The great work written about 1240 is...|The Secret History of the Mongols|The Silk Atlas|The Book of Ice\n\
2|The capital built in the Orkhon valley was...|Karakorum|Samarkand|Beijing\n\
2|Printing spread. A likely effect?|More people read|Fewer schools|Ships vanished\n\
2|Which state ruled the steppe before the Mongols?|Xiongnu|Aztec|Inca\n\
3|Khubilai proclaimed the Yuan dynasty in...|1271|1206|1405\n\
3|Put in order: first to last|Xiongnu, Türk, Mongol|Mongol, Türk, Xiongnu|Türk, Mongol, Xiongnu\n\
3|The relay horse stations of the empire were called...|Örtöö|Deel|Morin khuur",
  mind: "1|A healthy way to lower stress:|Slow breathing|Skipping sleep|Hiding everything\n\
1|Remembering gets stronger when you...|Review over several days|Read once|Never rest\n\
2|Seeing a face in a cloud is...|Pattern seeking by the brain|A real face|Bad eyesight\n\
2|Doing two hard tasks at once usually...|Lowers performance|Doubles speed|Has no effect\n\
2|Which sign in a dream shows it is false?|The details keep changing|It has colours|It has people\n\
3|Noticing only facts that agree with you is...|Confirmation bias|Empathy|Reflex\n\
3|Short-term memory holds roughly...|4 to 7 items|100 items|1 item",
  script: "1|Which word means WATER (ус)?|ᠤᠰᠤ|ᠭᠠᠯ|ᠮᠣᠷᠢ\n\
1|Which word means FIRE (гал)?|ᠭᠠᠯ|ᠤᠰᠤ|ᠨᠣᠮ\n\
1|Which word means BOOK (ном)?|ᠨᠣᠮ|ᠮᠣᠷᠢ|ᠰᠠᠷᠠ\n\
1|Which word means HORSE (морь)?|ᠮᠣᠷᠢ|ᠨᠠᠷᠠ|ᠤᠰᠤ\n\
2|Which word means WIND (салхи)?|ᠰᠠᠯᠬᠢ|ᠰᠠᠷᠠ|ᠠᠭᠤᠯᠠ\n\
2|Which word means MOUNTAIN (уул)?|ᠠᠭᠤᠯᠠ|ᠭᠡᠷᠡᠯ|ᠰᠠᠯᠬᠢ\n\
2|Which word means LIGHT (гэрэл)?|ᠭᠡᠷᠡᠯ|ᠭᠠᠯ|ᠡᠷᠳᠡᠮ\n\
2|Which word means SUN (нар)?|ᠨᠠᠷᠠ|ᠰᠠᠷᠠ|ᠨᠣᠮ\n\
3|Which word means KNOWLEDGE (эрдэм)?|ᠡᠷᠳᠡᠮ|ᠭᠡᠷᠡᠯ|ᠪᠢᠴᠢᠭ\n\
3|Which word means SCRIPT (бичиг)?|ᠪᠢᠴᠢᠭ|ᠡᠷᠳᠡᠮ|ᠮᠣᠩᠭᠣᠯ\n\
3|Which word means MONGOL (монгол)?|ᠮᠣᠩᠭᠣᠯ|ᠮᠣᠷᠢ|ᠪᠢᠴᠢᠭ",
  literature: "1|\"Her smile was the sunrise.\" This is a...|Metaphor|Simile|Rhyme\n\
1|\"As brave as a wolf\" is a...|Simile|Metaphor|Plot\n\
1|The part where a story reaches its peak is the...|Climax|Introduction|Title\n\
2|\"The wind whispered.\" This is...|Personification|Hyperbole|Irony\n\
2|A road that splits in a story often symbolises...|A choice|Hunger|Winter\n\
2|Order of a plot:|Introduction, rising action, climax, resolution|Climax, title, resolution, rhyme|Resolution, climax, introduction, rising action\n\
3|Who is considered a founder of modern Mongolian literature?|D. Natsagdorj|Homer|Marco Polo\n\
3|A hero is told \"safe travels\" just before disaster. This is...|Dramatic irony|Alliteration|Onomatopoeia\n\
3|A hint about later events is called...|Foreshadowing|Flashback|Dialogue",
  dilemma: "1|Two friends want the last seat. Fair choice?|Take turns or draw lots|The louder one wins|Break the seat\n\
1|A new student sits alone. You...|Invite them over|Ignore them|Laugh\n\
2|Your team wins by a scoring mistake. You...|Tell the referee|Stay silent|Blame them\n\
2|One member did no group work. First step?|Ask what happened|Shout at them|Delete their name\n\
2|One horse in eight can win. Your fair chance with one pick?|1 in 8|1 in 2|8 in 1\n\
3|You can help 1 person a lot or 5 people a little. Best start?|Compare needs openly|Choose at random|Help nobody\n\
3|In a debate, attacking the person instead of the idea is...|Ad hominem|Evidence|Consensus",
  ict: "1|Which tag makes the largest HTML heading?|<h1>|<h6>|<p>\n\
1|Binary 101 equals...|5|3|101\n\
1|Which language styles a web page?|CSS|HTML|SQL\n\
1|A step-by-step solution is called...|An algorithm|A pixel|A cable\n\
2|let x = 2; x = x * 3; What is x?|6|5|23\n\
2|display: ___ lays items in a row.|flex|paint|jump\n\
2|In technical drawing, hidden edges are drawn as...|Dashed lines|Thick red lines|Dots only\n\
2|for (i=0; i<3; i++) runs how many times?|3|2|4\n\
3|[1,2,3].length === ?|3|2|6\n\
3|Binary 11010 equals...|26|22|28\n\
3|Bug: if (a = 5) always runs. The fix?|Use ===|Delete a|Use =>\n\
3|typeof '7' returns...|string|number|char",
  biology: "1|The control centre of a cell is the...|Nucleus|Membrane|Vacuole\n\
1|Plants make food by...|Photosynthesis|Digestion|Hibernation\n\
1|Grass → sheep → wolf. The producer is...|Grass|Sheep|Wolf\n\
2|The powerhouse of the cell is the...|Mitochondrion|Ribosome|Nucleus\n\
2|Photosynthesis releases...|Oxygen|Carbon dioxide|Nitrogen\n\
2|Which organ pumps blood?|Heart|Liver|Lung\n\
2|The molecule carrying genetic information is...|DNA|Glucose|Water\n\
3|Parents Aa × Aa. Chance of aa?|25%|50%|75%\n\
3|The process by which helpful traits spread is...|Natural selection|Osmosis|Erosion\n\
3|Proteins are built at the...|Ribosome|Vacuole|Cell wall",
  chemistry: "1|H₂O is...|Water|Oxygen|Salt\n\
1|The symbol for oxygen is...|O|Ox|G\n\
1|Ice turning into water is...|Melting|Boiling|Rusting\n\
2|Table salt is...|NaCl|KOH|CO₂\n\
2|The symbol Fe stands for...|Iron|Fluorine|Lead\n\
2|A solution with pH 3 is...|Acidic|Neutral|Basic\n\
2|The atomic number counts...|Protons|Neutrons|Molecules\n\
3|Balance: 2H₂ + O₂ → ?|2H₂O|H₂O|H₂O₂\n\
3|A bond that shares electrons is...|Covalent|Ionic|Magnetic\n\
3|How many atoms are in one CO₂ molecule?|3|2|4\n\
3|Noble gases react rarely because their outer shell is...|Full|Empty|Magnetic",
  life: "1|Three deadlines this week. You start with...|The one due first|The easiest one only|None of them\n\
1|You broke a classroom window. You...|Tell the truth and help fix it|Hide|Blame a friend\n\
1|You failed a test. Next step?|Study the mistakes|Give up|Blame the test\n\
2|Your team disagrees. A good leader...|Listens, then decides|Decides alone in secret|Leaves\n\
2|Two classmates argue. You help them to...|Hear each other|Pick a winner|Argue louder\n\
2|An online message makes you angry. Best move?|Wait before replying|Reply at once|Share it widely\n\
2|A claim sounds amazing. A critical thinker...|Checks the source|Believes it|Shares it first\n\
3|A shortcut helps you but harms the team. You...|Refuse and explain why|Take it quietly|Blame the rules\n\
3|You have 3 hours and 5 tasks. Best plan?|Rank by importance and time|Do all at once|Wait for energy\n\
3|A teammate keeps failing. Strong teams...|Share the load and teach|Replace them instantly|Say nothing",
  comm: "1|A friend is upset. You say...|\"Do you want to talk about it?\"|\"Get over it.\"|\"That is nothing.\"\n\
1|First impression: the interviewer greets you. You...|Greet back with a calm smile|Look at your phone|Say nothing\n\
1|You do not understand a task. You say...|\"Could you explain that part again?\"|\"This is stupid.\"|Nothing at all\n\
2|You disagree in a meeting. Best opening?|\"I see it differently, because...\"|\"You are wrong.\"|\"Whatever.\"\n\
2|You interrupted someone. You say...|\"Sorry, please finish.\"|\"I was faster.\"|\"So anyway...\"\n\
2|A formal email begins with...|Dear Ms. Sarnai,|Yo!|Hey hey\n\
2|Someone praises your work. You say...|\"Thank you, I worked hard on it.\"|\"I know.\"|\"It is terrible.\"\n\
3|Feedback that helps is...|Specific and kind|Vague and loud|Public and harsh\n\
3|\"I feel ignored when...\" is better than \"You always...\" because it...|Describes, not accuses|Is shorter|Wins the fight\n\
3|Crossed arms and short answers may mean...|They feel uneasy|They love this|They are asleep",
  food: "1|Which food gives the most protein?|Beans|Candy|Lettuce\n\
1|Before cooking you should...|Wash your hands|Run around|Close your eyes\n\
2|Buuz are cooked by...|Steaming|Freezing|Baking in sand\n\
2|Vitamin C is high in...|Sea buckthorn|White bread|Salt\n\
3|Airag is made from...|Mare's milk|Rice|Apples",
  clean: "1|Wet floor sign. You...|Walk around slowly|Sprint|Remove the sign\n\
1|Outdoor shoes inside the hall?|Change to indoor shoes|Wear both|Keep them on\n\
2|Paper, plastic, food. You should...|Sort them|Mix them|Hide them\n\
2|Wash hands for at least...|20 seconds|2 seconds|1 second",
};
