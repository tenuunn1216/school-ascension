/** Geography, history and society. */
import { gen, lines, table } from './build.ts';
export const geography = [
  ...table('geography', 'capital', `Japan|Tokyo|1;South Korea|Seoul|1;China|Beijing|1;Russia|Moscow|1;France|Paris|1;Germany|Berlin|1;Italy|Rome|1;Spain|Madrid|1;United Kingdom|London|1;Egypt|Cairo|1;Kazakhstan|Astana|2;Turkey|Ankara|2;Canada|Ottawa|2;Australia|Canberra|2;Brazil|Brasília|2;India|New Delhi|1;Thailand|Bangkok|2;Vietnam|Hanoi|2;Norway|Oslo|2;Sweden|Stockholm|2;Finland|Helsinki|2;Poland|Warsaw|2;Greece|Athens|1;Argentina|Buenos Aires|2;Peru|Lima|2;Kenya|Nairobi|2;Morocco|Rabat|3;New Zealand|Wellington|2;Iran|Tehran|2;Uzbekistan|Tashkent|2;Kyrgyzstan|Bishkek|2;Hungary|Budapest|2;Austria|Vienna|2;Switzerland|Bern|3;Portugal|Lisbon|2;Cuba|Havana|2;Nepal|Kathmandu|2;Ethiopia|Addis Ababa|3;Chile|Santiago|2;Iceland|Reykjavík|3`, [{ q: (a) => `What is the capital of ${a}?`, ans: 1 }], (a, b) => `${b} is the capital of ${a}.`),
  ...table('geography', 'aimag', `Arkhangai|Tsetserleg|2;Övörkhangai|Arvaikheer|2;Khövsgöl|Mörön|2;Ömnögovi|Dalanzadgad|2;Dornod|Choibalsan|2;Khovd|Khovd|9;Uvs|Ulaangom|3;Zavkhan|Uliastai|3;Selenge|Sükhbaatar|3;Khentii|Chinggis City|2;Bayankhongor|Bayankhongor|9;Dornogovi|Sainshand|3;Töv|Zuunmod|2;Dundgovi|Mandalgovi|3;Sükhbaatar|Baruun-Urt|3;Govi-Altai|Altai|3`.split(';').filter((x) => !x.endsWith('|9')).join(';'), [{ q: (a) => `Which town is the centre of ${a} aimag?`, ans: 1 }], (a, b) => `${b} is the centre of ${a} aimag.`),
  ...table('geography', 'continent', `Sahara Desert|Africa|1;Amazon River|South America|1;Himalaya|Asia|1;Alps|Europe|1;Great Barrier Reef|Oceania|2;Mississippi River|North America|2;Antarctic Peninsula|Antarctica|1`, [{ q: (a) => `Where is the ${a}?`, ans: 1 }], (a, b) => `The ${a} is in ${b}.`),
  ...lines('geography', 'physical', `
1|A piece of land with water on all sides is...|An island|A peninsula|A plateau|A delta >> An island is surrounded by water. A peninsula still touches the mainland on one side.
1|Land with water on three sides is...|A peninsula|An island|A basin|A canyon >> A peninsula keeps one side joined to the mainland.
1|Which line divides Earth into north and south?|The Equator|The Prime Meridian|The Tropic of Cancer >> The Equator is 0° latitude, halfway between the poles.
2|0° longitude is called the...|Prime Meridian|Equator|Arctic Circle >> The Prime Meridian runs through Greenwich and is 0° longitude.
1|Wearing away of rock by wind and water is...|Erosion|Eruption|Evaporation >> Erosion removes and carries rock and soil.
2|A triangle of land built where a river meets the sea:|A delta|A fjord|A crater|A dune >> The river slows down and drops its sediment, which builds a delta.
2|A long time without enough rain is a...|Drought|Flood|Monsoon|Blizzard >> A drought is a long period of unusually low rainfall.
2|Mongolia's terrible winter that kills livestock is called...|Dzud|Naadam|Ovoo|Khadag >> A dzud is a harsh winter in which animals cannot find or reach grass.
2|Permanently frozen ground is...|Permafrost|Lava|Loess|Topsoil >> Permafrost stays below 0 °C for at least two years.
2|Grassland with few trees and cold winters is...|Steppe|Rainforest|Mangrove|Tundra >> Steppe is dry, temperate grassland.
2|Cold land near the Arctic with no trees is...|Tundra|Savanna|Steppe|Taiga >> In the tundra it is too cold for trees to grow.
2|The northern belt of conifer forest is called...|Taiga|Savanna|Steppe|Tundra >> The taiga is the great conifer forest of the north.
2|The smallest continent is...|Australia|Europe|Antarctica|South America >> Australia is the smallest of the seven continents.
1|The largest continent is...|Asia|Africa|Europe|North America >> Asia has about 30% of all land.
2|The largest hot desert is the...|Sahara|Gobi|Kalahari|Atacama >> The Sahara covers about 9 million km².
2|The deepest lake in the world is...|Baikal|Victoria|Khövsgöl|Superior >> Lake Baikal is about 1,640 m deep.
2|Mongolia shares borders with Russia and...|China|Kazakhstan|Japan|Korea >> Mongolia has only two neighbours: Russia and China.
3|A country with no sea coast is...|Landlocked|Coastal|Insular|Tropical >> Landlocked countries, like Mongolia, have no sea coast.
2|The largest lake in Mongolia by area is...|Uvs|Khövsgöl|Khyargas|Terkhiin Tsagaan >> Uvs Lake has the largest surface. Khövsgöl is deeper and holds far more water.
2|The longest river that flows in Mongolia is...|Orkhon|Tuul|Zavkhan|Eg >> The Orkhon is about 1,124 km long.
3|Outer layer of the Earth is the...|Crust|Mantle|Core|Corona >> We live on the crust, a thin layer of solid rock.
2|The centre of the Earth is the...|Core|Crust|Mantle|Atmosphere >> The core is mostly iron and nickel.
2|A tool that measures earthquakes:|Seismograph|Barometer|Compass|Thermometer >> A seismograph records ground movement.
2|A barometer measures...|Air pressure|Temperature|Rainfall|Wind direction >> Falling air pressure often means bad weather is coming.
2|An anemometer measures...|Wind speed|Humidity|Depth|Height >> The cups spin faster in stronger wind.
1|On most maps, north is at the...|Top|Bottom|Left|Right >> By convention north is at the top.
2|Map scale 1:1000. 5 cm on the map is...|50 m|5 m|500 m|5 km >> 5 cm × 1000 = 5000 cm = 50 m.
3|Map scale 1:50 000. 2 cm on the map is...|1 km|10 km|100 m|2 km >> 2 cm × 50 000 = 100 000 cm = 1 km.
2|Brown lines that join places of equal height are...|Contour lines|Borders|Rivers|Meridians >> Close contour lines mean a steep slope.
2|Close contour lines mean the land is...|Steep|Flat|Wet|Forested >> Height changes quickly over a short distance.
3|Mongolia is dry mainly because it is...|Far from the sea|Near the Equator|Below sea level|An island >> Moist sea air loses its rain long before it reaches Mongolia.
2|One full turn of the Earth takes...|24 hours|30 days|365 days|12 hours >> The Earth's rotation gives day and night.
2|The seasons happen because Earth's axis is...|Tilted|Vertical|Frozen|Moving outward >> The tilt of about 23.5° changes how directly sunlight arrives.
3|How many main time zones is the world divided into?|24|12|60|7 >> 360° ÷ 24 hours gives 15° for each zone.
3|Earth turns 15° each...|Hour|Minute|Day|Week >> 360° in 24 hours is 15° per hour.
2|The gas that makes up most of the air is...|Nitrogen|Oxygen|Carbon dioxide|Argon >> Air is about 78% nitrogen and 21% oxygen.
2|Moving from villages to cities is called...|Urbanisation|Erosion|Emigration|Irrigation >> Urbanisation is growth in the share of people who live in towns.
2|A renewable energy source:|Wind|Coal|Oil|Natural gas >> Wind does not run out. Coal, oil and gas do.
3|Why does overgrazing harm the steppe?|Roots die and soil blows away|Grass grows too fast|Rivers freeze|It rains more >> Roots hold the soil. Without them wind carries it off.
2|Which animal suits a desert best?|Camel|Reindeer|Penguin|Walrus >> Camels save water and their feet do not sink into sand.
2|Which people of northern Mongolia herd reindeer?|Tsaatan|Kazakh|Buryat|Bayad >> The Tsaatan (Dukha) herd reindeer near Khövsgöl.`),
];
const DATES: [string, number][] = [['The Xiongnu state was founded', -209], ['The Göktürk khaganate was founded', 552], ['Temüjin became Chinggis Khaan', 1206], ['Chinggis Khaan died', 1227], ['Ögedei became Great Khan', 1229], ['The Yuan dynasty was proclaimed', 1271], ['The Yuan court left Dadu (Beijing)', 1368], ['Columbus reached the Americas', 1492], ['The American Declaration of Independence', 1776], ['The French Revolution began', 1789], ['Mongolia declared independence from the Qing', 1911], ['World War I began', 1914], ['The Mongolian People’s Revolution', 1921], ['The Mongolian People’s Republic was proclaimed', 1924], ['World War II began in Europe', 1939], ['The battles of Khalkhin Gol', 1939.4], ['World War II ended', 1945], ['Mongolia joined the United Nations', 1961], ['The first human flew to space', 1961.3], ['People first walked on the Moon', 1969], ['J. Gurragchaa flew to space', 1981], ['The Berlin Wall fell', 1989], ['Mongolia’s democratic constitution took effect', 1992]];
const yr = (n: number) => (n < 0 ? `${-n} BCE` : String(Math.floor(n)));
export const history = [
  ...DATES.flatMap(([e, y], i) => (['The first human flew to space', 'The Göktürk khaganate was founded'].includes(e) ? [] : gen('history', `date${i}`, y === 1206 || y === 1969 ? 1 : y < 0 || y === 1229 || y === 1924 ? 3 : 2, 1, () => { const Y = Math.floor(y), d = y < 0 ? [-391, 44, 209] : y > 1900 ? [Y + 10, Y - 9, Y + 4] : [Y + 62, Y - 74, Y + 118]; return [`${e}. In which year?`, yr(Y), d.filter((x) => x < 2020).concat(Y - 16).map(yr), `${e} in ${yr(Y)}.`]; }))),
  ...gen('history', 'first', 2, 44, (i) => { const a = DATES[i % DATES.length], b = DATES[(i * 5 + 3 + (i >> 4)) % DATES.length]; if (Math.abs(a[1] - b[1]) < 20) return; const f = a[1] < b[1] ? a : b, l = f === a ? b : a; return ['Which happened first?', f[0], [l[0]], `${f[0]}: ${yr(f[1])}. ${l[0]}: ${yr(l[1])}.`]; }),
  ...lines('history', 'people', `
1|Chinggis Khaan's name at birth was...|Temüjin|Jamukha|Tolui|Batu >> He was named Temüjin and became Chinggis Khaan in 1206.
2|Chinggis Khaan's mother was...|Hö'elün|Börte|Mandukhai|Sorkhagtani >> Hö'elün raised her children alone after Yesügei was killed.
2|Chinggis Khaan's first wife was...|Börte|Hö'elün|Mandukhai|Töregene >> Börte was the mother of Jochi, Chagatai, Ögedei and Tolui.
2|The third son of Chinggis who became Great Khan:|Ögedei|Jochi|Chagatai|Tolui >> Ögedei was chosen as the second Great Khan in 1229.
2|The queen who reunited the Mongols in the 1400s:|Mandukhai|Börte|Cleopatra|Wu Zetian >> Mandukhai the Wise raised Batmönkh Dayan Khan and restored unity.
2|The founder of the Yuan dynasty:|Khubilai Khaan|Batu Khaan|Güyük Khaan|Altan Khaan >> Khubilai, grandson of Chinggis, proclaimed it in 1271.
2|Batu Khaan founded the...|Golden Horde|Yuan dynasty|Ilkhanate|Ming dynasty >> Batu ruled the north-west part of the empire.
3|Hülegü founded the...|Ilkhanate|Golden Horde|Yuan dynasty|Qing dynasty >> The Ilkhanate was centred on Persia.
2|The first Mongolian sculptor-saint, Undur Gegeen, was...|Zanabazar|Choibalsan|Natsagdorj|Sükhbaatar >> Zanabazar made famous bronze sculptures and the Soyombo script.
3|The Soyombo script was created in 1686 by...|Zanabazar|Tata-tonga|Phagspa|Ligdan Khan >> Its first letter sign is on the Mongolian flag.
2|A hero of the 1921 revolution is...|D. Sükhbaatar|Ögedei|Zanabazar|Altan Khaan >> Sükhbaatar led the people's army in 1921.
2|The first Mongolian in space was...|J. Gurragchaa|D. Sükhbaatar|B. Rinchen|Y. Gagarin >> He flew on Soyuz 39 in March 1981.
1|The first person to walk on the Moon was...|Neil Armstrong|Yuri Gagarin|Marco Polo|Isaac Newton >> Apollo 11 landed in July 1969.
1|The first human in space was...|Yuri Gagarin|Neil Armstrong|Laika|J. Gurragchaa >> Gagarin flew on 12 April 1961.
2|The Venetian who wrote about Khubilai's court:|Marco Polo|Columbus|Magellan|Vasco da Gama >> His travels made the empire famous in Europe.
2|The trade routes between China and Europe are the...|Silk Road|Spice Canal|Iron Line|Amber Bridge >> Silk was one of many goods carried along them.
2|"Pax Mongolica" describes a time of...|Safer trade across Eurasia|Constant winter|Only sea trade|No writing >> One empire protected roads and merchants.
3|A paiza was...|A travel pass for messengers|A kind of soup|A siege tower|A winter coat >> The tablet let its owner use horses and shelter at relay stations.
3|Chinggis Khaan's code of law was the...|Ikh Zasag (Yassa)|Magna Carta|Code of Hammurabi|Twelve Tables >> The Ikh Zasag set common rules for the whole state.
2|The army of the empire was organised in groups of...|10, 100, 1000|7, 70, 700|12, 144|5, 25, 125 >> The decimal system made orders quick and clear.
3|A kurultai was...|A council of nobles|A horse race|A tax on salt|A bow >> Great Khans were chosen at a kurultai.
2|Writing, cities and pottery appeared before...|The printing press|Stone tools|Fire|Cave painting >> Writing began over 5,000 years ago; Gutenberg's press is from about 1440.
2|The earliest period of these is the...|Stone Age|Bronze Age|Iron Age|Middle Ages >> People used stone tools long before they worked metal.
2|The pyramids of Giza were built in...|Egypt|Mexico|Greece|Persia >> They are about 4,500 years old.
2|Democracy was practised early in ancient...|Athens|Sparta|Troy|Babylon >> Citizens of Athens voted directly.
2|Which tells us most directly what people thought then?|A diary from that time|A modern film|A rumour|A new novel >> A diary is a primary source.
2|A source made during the event itself is...|Primary|Secondary|Fictional|Random >> Primary sources come from the time they describe.
2|A textbook about the 13th century is a...|Secondary source|Primary source|Artefact|Legend >> It was written later, using other sources.
3|Two sources disagree. A historian first...|Asks who wrote each and why|Picks the longer one|Ignores both|Votes >> Purpose and point of view shape every source.
2|The study of the past through objects is...|Archaeology|Astrology|Biology|Geometry >> Archaeologists dig up and study objects and remains.
2|The steam engine is linked with the...|Industrial Revolution|Ice Age|Renaissance|Bronze Age >> Steam powered factories, trains and ships.
2|"Renaissance" means...|Rebirth|Revolution|Kingdom|Winter >> It was a rebirth of interest in art and learning.
3|The Mongolian alphabet changed officially to Cyrillic in the...|1940s|1920s|1990s|1810s >> The decision was made in 1941 and the change came by 1946.
2|The 1990 changes in Mongolia brought...|Multi-party democracy|A new empire|A king|A return to the Yuan >> Peaceful protests led to the first free elections.
3|The deer stones of Mongolia date mainly from the...|Bronze Age|Middle Ages|20th century|Ice Age >> They are roughly 3,000 years old.
3|The Orkhon inscriptions were left by the...|Göktürks|Xiongnu|Romans|Manchus >> They are 8th-century Turkic monuments.
2|Naadam's three games are wrestling, archery and...|Horse racing|Chess|Swimming|Fencing >> They are known as the three games of men, now open to others too.
2|The Nine White Banners stood for...|The Mongol state in peace|War|A harvest|A sea voyage >> The black banner was for war, the white for peace.
2|World War II ended in...|1945|1918|1939|1961 >> Germany and Japan both surrendered in 1945.`),
];
export const social = [
  ...table('social', 'term', `Democracy|Rule by the people, through voting;Monarchy|Rule by a king or queen;Constitution|The highest law of a state;Parliament|The body that makes laws;Court|The body that judges disputes;Inflation|A general rise in prices;Tax|Money paid to the state for public services;Budget|A plan for income and spending;Export|Selling goods to another country;Import|Buying goods from another country;Unemployment|Wanting work but having none;Census|An official count of the population;Culture|Shared customs, language and beliefs;Stereotype|A fixed idea about a whole group;Discrimination|Unfair treatment because of a group;Minority|A smaller group within a society;Migration|Moving to live in another place;Globalisation|Growing links between countries;Monopoly|One seller controls the market;Demand|How much people want to buy;Supply|How much sellers offer;Public good|Something all can use, like street lights;Referendum|A direct vote on one question;Propaganda|Biased messages to change opinions;Citizenship|Legal membership of a state;Human rights|Rights every person has;Compromise|Each side gives up something;Mediation|A neutral person helps both sides talk;Role model|Someone whose behaviour others copy;Peer pressure|Influence from people your own age;Social norm|An unwritten rule of behaviour;GDP|Value of everything a country produces in a year`, [{ q: (_, b) => `${b}. What is this called?`, ans: 0 }, { q: (a) => `${a} means...`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...lines('social', 'reason', `
2|Price rises. Most buyers will...|Buy less|Buy more|Pay nothing|Not notice >> When price goes up, quantity demanded usually falls.
2|A very cold winter. The price of coal will probably...|Rise|Fall|Vanish|Stay fixed for ever >> Demand grows while supply stays the same.
2|Mongolia's parliament is called the...|State Great Khural|Senate|Duma|Diet >> It is the Ulsyn Ikh Khural.
1|Voting in secret protects people from...|Pressure|Paper|Rain|Numbers >> Nobody can punish you for a vote they cannot see.
2|In Mongolia you can vote from the age of...|18|16|21|25 >> Citizens can vote at 18.
2|Why split power between institutions?|So no one can rule without limits|To slow the internet|To raise prices|To avoid laws >> Each part can check the others.
2|A company dumps waste in a river. Who pays the real cost?|People living downstream|Only the buyers|Nobody|The fish market alone >> Economists call this an external cost.
3|A factory's smoke harms neighbours. This is a negative...|Externality|Dividend|Subsidy|Census >> It is a cost for people outside the deal.
2|The fairest way to judge a news story is to...|Compare several sources|Count its likes|Trust the headline|Ask the author's friend >> Independent sources make mistakes easier to see.
2|A poll asks only the football team about school food. The problem?|The sample is not representative|It is too honest|Too many people|It is secret >> One group cannot speak for the whole school.
3|Two things rise together. This proves...|Only that they are correlated|One causes the other|Both are false|Neither exists >> Correlation is not causation.
2|A tradition and a new law clash. A good first step?|Discuss with the people affected|Ban all traditions|Ignore the law|Do nothing for ever >> People accept change more when they take part in it.
2|A good rule is...|Clear and the same for everyone|Secret|Changed daily|Only for new students >> Rules work when people know them and trust them.
3|The "veil of ignorance" asks you to design rules...|Not knowing your own place|Only for friends|In secret|For the past >> If you could be anyone, you design fairer rules.`),
];
