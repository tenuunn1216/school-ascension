/** English, literature and the Mongolian script. */
import { gen, lines, table } from './build.ts';
export const english = [
  ...table('english', 'past', `go|went|1;see|saw|1;eat|ate|1;take|took|1;write|wrote|1;speak|spoke|1;bring|brought|2;buy|bought|1;catch|caught|2;teach|taught|2;think|thought|1;fly|flew|2;grow|grew|2;know|knew|1;throw|threw|2;drive|drove|2;ride|rode|2;sing|sang|2;swim|swam|2;begin|began|2;choose|chose|2;forget|forgot|2;give|gave|1;hide|hid|2;break|broke|2;wake|woke|2;wear|wore|2;find|found|1;keep|kept|1;leave|left|1;lose|lost|2;sleep|slept|1;stand|stood|2;tell|told|1;understand|understood|2`, [{ q: (a) => `Past simple of "${a}":`, ans: 1 }], (a, b) => `The past simple of "${a}" is "${b}".`),
  ...table('english', 'participle', `go|gone|2;see|seen|2;eat|eaten|2;write|written|2;speak|spoken|2;fly|flown|3;drive|driven|2;swim|swum|3;begin|begun|3;choose|chosen|2;break|broken|2;wear|worn|3;forget|forgotten|2;take|taken|2;know|known|2`, [{ q: (a) => `I have ___ (${a})`, ans: 1 }], (a, b) => `The past participle of "${a}" is "${b}".`, false),
  ...table('english', 'synonym', `big|large|1;angry|furious|2;happy|glad|1;clever|intelligent|1;begin|start|1;help|assist|2;hard|difficult|1;tired|exhausted|2;strange|odd|2;huge|enormous|2;important|essential|2;quiet|silent|1;polite|courteous|3;rich|wealthy|2;correct|accurate|2;answer|reply|1;buy|purchase|2;careful|cautious|2;funny|humorous|2;stubborn|obstinate|3;honest|truthful|2;lazy|idle|3`, [{ q: (a) => `Closest in meaning to "${a}":`, ans: 1 }], (a, b) => `"${b}" means nearly the same as "${a}".`),
  ...table('english', 'opposite', `generous|selfish|2;expand|shrink|2;arrive|depart|2;success|failure|1;ancient|modern|1;temporary|permanent|2;victory|defeat|2;accept|refuse|1;public|private|1;increase|decrease|1;artificial|natural|2;guilty|innocent|2;optimist|pessimist|2;maximum|minimum|1;rare|common|2;shallow|deep|1;strict|lenient|3;reveal|conceal|3`, [{ q: (a) => `Opposite of "${a}":`, ans: 1 }], (a, b) => `"${b}" is the opposite of "${a}".`),
  ...lines('english', 'grammar', `
1|I am good ___ drawing.|at|in|on|with >> We say "good at" something.
1|She is interested ___ history.|in|on|at|for >> We say "interested in".
2|It depends ___ the weather.|on|of|from|at >> "Depend" is followed by "on".
1|The lesson starts ___ nine o'clock.|at|in|on|by the >> Use "at" for clock times.
1|My birthday is ___ June.|in|on|at|of >> Use "in" for months.
1|The test is ___ Monday.|on|in|at|for >> Use "on" for days.
2|If I ___ you, I would apologise.|were|am|will be|been >> The second conditional uses "were" for every person.
3|If she had studied, she ___ passed.|would have|will have|would|had >> Third conditional: if + had + participle, would have + participle.
2|He asked me where I ___.|lived|live did|do live|living >> Reported speech moves the present back into the past.
2|This is the girl ___ won the race.|who|which|whose|whom she >> Use "who" for people.
2|That is the boy ___ dog ran away.|whose|who|which|who's >> "Whose" shows that something belongs to him.
1|There ___ many books on the desk.|are|is|am|be >> "Books" is plural.
1|___ apple a day keeps the doctor away.|An|A|The an|Some >> Use "an" before a vowel sound.
2|She has been studying ___ two hours.|for|since|from|during of >> "For" goes with a length of time; "since" with a starting point.
2|Neither Bat nor Saraa ___ late.|is|are|be|were being >> With "neither...nor", the verb agrees with the nearer subject.
2|The letter ___ yesterday.|was sent|sent|is send|has sending >> Passive: was + past participle.
2|You ___ smoke in school. It is forbidden.|must not|don't have to|might|should >> "Must not" means it is forbidden. "Don't have to" means it is not necessary.
2|I ___ my homework already.|have done|did have|doing|has done >> "Already" goes with the present perfect.
2|While I ___, the phone rang.|was reading|read|have read|am reading >> A long action interrupted by a short one uses the past continuous.
1|This bag is heavier ___ mine.|than|then|as|that >> Comparatives take "than".
1|He is the ___ student in class.|tallest|taller|most tall|tall >> Use the superlative with "the".
2|She speaks English very ___.|well|good|goodly|best >> "Well" is the adverb of "good".
2|How ___ water do you drink?|much|many|few|a lot >> Water is uncountable.
2|I have only a ___ friends here, but they are great.|few|little|much|less >> "Few" goes with countable nouns.
2|"Their" in "their house" shows...|possession|place|time|a short form of "they are" >> "Their" = belonging to them. "They're" = they are.
1|Choose the correct spelling:|necessary|neccessary|necesary|neccesary >> One c, two s.
2|Choose the correct spelling:|accommodate|accomodate|acommodate|acomodate >> Two c, two m.
1|Choose the correct spelling:|because|becouse|becuase|beacause >> b-e-c-a-u-s-e.
2|"Break a leg!" means...|Good luck|Be careful|Run away|Go to hospital >> Actors say it before a show.
2|"It costs an arm and a leg" means it is...|very expensive|dangerous|free|broken >> It is an idiom for a high price.
2|"Once in a blue moon" means...|very rarely|every night|at sea|once a month >> A blue moon is a rare event.
2|"To hit the books" means to...|study hard|throw books|stop reading|fail >> It is an informal phrase for studying.
2|"Under the weather" means...|slightly ill|outside|in the rain|very happy >> It is a soft way to say you feel unwell.
3|"To bite off more than you can chew" means to...|take on too much|eat fast|be rude|speak quietly >> You accepted a task that is too big.
2|"Prefix" in "unhappy" is...|un-|happy|-py|-y >> A prefix comes at the front of a word.
2|"Careless" ends with a suffix that means...|without|full of|again|before >> -less = without; -ful = full of.
3|Which sentence is in the active voice?|The cat chased the mouse.|The mouse was chased.|The mouse got chased.|It was chased by a cat. >> In the active voice the subject does the action.
2|Which is a question tag? "You are ready, ___"|aren't you?|don't you?|isn't it you?|are you not it? >> Positive sentence, negative tag, same verb.`),
];
export const literature = [
  ...table('literature', 'device', `Simile|Compares using "like" or "as"|1;Metaphor|Says one thing is another|1;Personification|Gives human actions to things|2;Alliteration|Repeats first sounds|2;Hyperbole|Exaggerates on purpose|2;Onomatopoeia|A word that sounds like its meaning|2;Irony|The opposite of what is expected|2;Foreshadowing|A hint about what comes later|2;Flashback|A jump back to an earlier time|1;Symbol|An object that stands for an idea|2;Theme|The main idea of a work|1;Setting|Where and when a story happens|1;Protagonist|The main character|1;Antagonist|The one who opposes the hero|1;Narrator|The voice that tells the story|1;Stanza|A group of lines in a poem|2;Rhyme|Matching end sounds|1;Monologue|A long speech by one character|2;Dialogue|Conversation between characters|1;Fable|A short tale with a moral, often with animals|2;Biography|The story of a real life, by another person|2;Autobiography|The story of the writer's own life|2;Tragedy|A serious play with a sad ending|2;Comedy|A play meant to amuse|1;Epic|A long poem about heroes|2;Haiku|A three-line poem from Japan|2;Genre|A type or kind of writing|2;Mood|The feeling a text gives the reader|2;Oxymoron|Two opposite words side by side|3;Allegory|A story with a hidden second meaning|3`, [{ q: (_, b) => `${b}. This is...`, ans: 0 }, { q: (a) => `${a}:`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...table('literature', 'author', `Hamlet|William Shakespeare|2;Don Quixote|Miguel de Cervantes|2;The Little Prince|Antoine de Saint-Exupéry|1;War and Peace|Leo Tolstoy|2;Crime and Punishment|Fyodor Dostoevsky|3;The Odyssey|Homer|2;Oliver Twist|Charles Dickens|2;Pride and Prejudice|Jane Austen|2;1984|George Orwell|2;The Old Man and the Sea|Ernest Hemingway|2;Harry Potter|J. K. Rowling|1;The Hobbit|J. R. R. Tolkien|1;Frankenstein|Mary Shelley|2;The Jungle Book|Rudyard Kipling|2;Around the World in Eighty Days|Jules Verne|2;The Adventures of Tom Sawyer|Mark Twain|2`, [{ q: (a) => `Who wrote "${a}"?`, ans: 1 }], (a, b) => `"${a}" was written by ${b}.`),
  ...lines('literature', 'mongol', `
2|"My Native Land" (Миний нутаг) was written by...|D. Natsagdorj|B. Yavuukhulan|G. Navaannamjil|Ts. Damdinsüren >> Natsagdorj's poem describes Mongolia from the Khentii to the Gobi.
2|"The Rejected Girl" (Гологдсон хүүхэн) was written by...|Ts. Damdinsüren|D. Natsagdorj|B. Yavuukhulan|Ch. Oidov >> Damdinsüren published it in 1929.
3|"The Crystal-Clear Tamir" (Тунгалаг Тамир) was written by...|Ch. Lodoidamba|D. Natsagdorj|B. Rinchen|D. Sengee >> It is one of the best known Mongolian novels.
2|The epic hero of the western Mongols is...|Jangar|Beowulf|Odysseus|Sigurd >> The Jangar epic tells of the land of Bumba.
2|The Secret History of the Mongols begins with a grey wolf and a...|Fallow doe|Golden eagle|White camel|Black bear >> Börte Chino and Gua Maral are the legendary ancestors.
2|Three short linked observations, spoken from memory, are...|Yertöntsiin gurav (the world's three)|Haiku|Sonnets|Limericks >> Example: three whites, three greens, three empties of the world.
1|A riddle in Mongolian is called...|Onisogo|Deel|Khöömii|Toono >> An onisogo hides the answer inside a picture in words.
2|Praise poetry in Mongolian is called...|Magtaal|Onisogo|Tuuli|Khuurch >> Magtaal praises mountains, rivers and horses. A tuuli is an epic.
2|A long heroic epic in Mongolian is a...|Tuuli|Magtaal|Yerööl|Onisogo >> Tuuli can last many hours and were performed from memory.
2|Words of blessing at a wedding or feast are...|Yerööl|Tuuli|Onisogo|Zurkhai >> Yerööl wishes good fortune on the listeners.`),
  ...lines('literature', 'example', `
1|"The thunder grumbled." Which device?|Personification|Simile|Rhyme|Hyperbole >> Thunder cannot grumble like a person.
1|"I have told you a million times." Which device?|Hyperbole|Metaphor|Irony|Rhyme >> It exaggerates on purpose.
2|"Buzz" and "crash" are examples of...|Onomatopoeia|Alliteration|Irony|Simile >> They sound like what they mean.
2|"Wild winds whistled west." Which device?|Alliteration|Onomatopoeia only|Simile|Irony >> The w sound repeats at the start.
2|"Deafening silence" is...|An oxymoron|A simile|A fable|A rhyme >> Two opposite ideas stand together.
2|A fire station burns down. This is...|Irony|Simile|Alliteration|Rhyme >> The result is the opposite of what we expect.
1|"He ran like the wind." Which device?|Simile|Metaphor|Irony|Symbol >> "Like" marks a simile.
1|"Time is a thief." Which device?|Metaphor|Simile|Rhyme|Alliteration >> It says time is a thief, without "like".
2|A dove in a story about war probably stands for...|Peace|Hunger|Speed|Greed >> The dove is a common symbol of peace.
2|"I walked into the room." Told from which point of view?|First person|Second person|Third person|No person >> "I" shows a first-person narrator.
2|"She did not know he was listening." The narrator is...|Third person|First person|Second person|A character called I >> "She" and "he" show third person.
2|A story stops just as the door opens. This is a...|Cliffhanger|Prologue|Moral|Stanza >> It makes the reader want the next part.
2|The part after the climax, where things calm down:|Falling action|Rising action|Prologue|Setting >> Falling action leads to the resolution.
3|A narrator who lies or misunderstands is...|Unreliable|Omniscient|Silent|Anonymous >> The reader has to look for the truth behind the words.`),
];
/** Words in the traditional script. Please have a native reader check the spellings before using them in class. */
export const SCRIPT_WORDS: [string, string, string, number][] = [
  ['ᠤᠰᠤ', 'water', 'ус', 1], ['ᠭᠠᠯ', 'fire', 'гал', 1], ['ᠨᠣᠮ', 'book', 'ном', 1], ['ᠮᠣᠷᠢ', 'horse', 'морь', 1], ['ᠰᠠᠯᠬᠢ', 'wind', 'салхи', 2], ['ᠠᠭᠤᠯᠠ', 'mountain', 'уул', 2], ['ᠭᠡᠷᠡᠯ', 'light', 'гэрэл', 2], ['ᠨᠠᠷᠠ', 'sun', 'нар', 1], ['ᠰᠠᠷᠠ', 'moon', 'сар', 1], ['ᠡᠷᠳᠡᠮ', 'knowledge', 'эрдэм', 2], ['ᠪᠢᠴᠢᠭ', 'script', 'бичиг', 2], ['ᠮᠣᠩᠭᠣᠯ', 'Mongol', 'монгол', 1],
  ['ᠭᠡᠷ', 'home', 'гэр', 1], ['ᠡᠬᠡ', 'mother', 'эх', 1], ['ᠡᠴᠢᠭᠡ', 'father', 'эцэг', 2], ['ᠠᠬᠠ', 'elder brother', 'ах', 1], ['ᠴᠠᠰᠤ', 'snow', 'цас', 2], ['ᠴᠢᠯᠠᠭᠤ', 'stone', 'чулуу', 2], ['ᠮᠣᠳᠤ', 'tree', 'мод', 1], ['ᠭᠠᠵᠠᠷ', 'land', 'газар', 2], ['ᠨᠢᠳᠦ', 'eye', 'нүд', 2], ['ᠭᠠᠷ', 'hand', 'гар', 1], ['ᠬᠦᠮᠦᠨ', 'person', 'хүн', 1], ['ᠬᠣᠨᠢ', 'sheep', 'хонь', 2], ['ᠲᠡᠮᠡᠭᠡ', 'camel', 'тэмээ', 2], ['ᠦᠬᠡᠷ', 'cattle', 'үхэр', 2],
  ['ᠰᠤᠷᠭᠠᠭᠤᠯᠢ', 'school', 'сургууль', 2], ['ᠪᠠᠭᠰᠢ', 'teacher', 'багш', 1], ['ᠠᠯᠲᠠ', 'gold', 'алт', 2], ['ᠮᠥᠩᠭᠦ', 'silver', 'мөнгө', 2], ['ᠲᠡᠮᠦᠷ', 'iron', 'төмөр', 2], ['ᠬᠠᠭᠠᠨ', 'great khan', 'хаан', 2], ['ᠤᠯᠤᠰ', 'nation', 'улс', 2], ['ᠴᠠᠭᠠᠨ', 'white', 'цагаан', 2], ['ᠬᠠᠷᠠ', 'black', 'хар', 2], ['ᠤᠯᠠᠭᠠᠨ', 'red', 'улаан', 2], ['ᠬᠥᠬᠡ', 'blue', 'хөх', 3], ['ᠨᠢᠭᠡ', 'one', 'нэг', 1], ['ᠬᠣᠶᠠᠷ', 'two', 'хоёр', 2], ['ᠲᠠᠪᠤ', 'five', 'тав', 2], ['ᠵᠠᠮ', 'road', 'зам', 2], ['ᠬᠣᠲᠠ', 'city', 'хот', 2], ['ᠴᠠᠭ', 'time', 'цаг', 1], ['ᠡᠳᠦᠷ', 'day', 'өдөр', 2], ['ᠰᠥᠨᠢ', 'night', 'шөнө', 3], ['ᠵᠤᠨ', 'summer', 'зун', 2], ['ᠡᠪᠦᠯ', 'winter', 'өвөл', 3], ['ᠬᠠᠪᠤᠷ', 'spring', 'хавар', 3], ['ᠨᠠᠮᠤᠷ', 'autumn', 'намар', 3],
];
const W = SCRIPT_WORDS, other = (i: number, c: 0 | 1) => [1, 2, 3].map((k) => W[(i + k * 11 + 3) % W.length][c]);
export const script = [
  ...W.flatMap(([m, e, cy, t], i) => { const why = `${m} is read “${cy}” and means “${e}”.`; return gen('script', `word${i}`, t, 2, (d) => (d ? [`${m}  What does this word mean?`, e, other(i, 1), why] : [`Which word means ${e.toUpperCase()} (${cy})?`, m, other(i, 0), why])).map((x) => ({ ...x, fact: `word:${i}` })); }),
  ...lines('script', 'about', `
1|Traditional Mongolian script is written...|Top to bottom|Right to left|Bottom to top|In circles >> It runs downward in columns.
1|The columns of the script follow each other from...|Left to right|Right to left|Bottom to top|The middle out >> This is unusual: most vertical scripts go right to left.
2|The Mongolian script was adapted from the ___ script.|Uyghur|Latin|Greek|Cyrillic >> It was adapted around 1204.
2|The scribe linked with bringing the script to Temüjin is...|Tata-tonga|Marco Polo|Phagspa|Zanabazar >> Tata-tonga was a Uyghur scribe captured from the Naiman in 1204.
2|A letter's shape changes depending on its...|Place in the word|Colour|Author|Page number >> Letters have initial, medial and final forms.
3|The square script made for Khubilai Khaan was made by...|Phagspa|Zanabazar|Tata-tonga|Ligdan >> The 'Phags-pa script was introduced in 1269.
3|The "clear script" (tod bichig) was made in 1648 by...|Zaya Pandita|Zanabazar|Phagspa|Natsagdorj >> Oirat Mongols used it.
2|The long vertical line that joins the letters is like the word's...|Backbone|Hat|Shadow|Tail only >> In Mongolian it is called nuruu, the back.`),
];
