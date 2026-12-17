/** Psychology, communication, planning, life skills and school life. Written by hand. */
import { gen, lines, table } from './build.ts';
export const mind = [
  ...table('mind', 'term', `Confirmation bias|Noticing only what agrees with you|2;Empathy|Understanding how another person feels|1;Memory|Keeping and finding information|1;Attention|Choosing what to focus on|1;Habit|An action repeated until it is automatic|1;Motivation|What makes you want to act|1;Stress|The body's reaction to pressure|1;Placebo effect|Feeling better because you expect to|3;Conditioning|Learning by linking events|3;Optical illusion|A picture that tricks the eye|1;Procrastination|Putting off what you should do|2;Resilience|Recovering after difficulty|2;Self-esteem|How you value yourself|2;Introvert|Recharges by being alone|2;Extrovert|Recharges with other people|2;Bystander effect|Everyone waits for someone else to help|3;Halo effect|One good trait makes us assume others|3;Working memory|Holds a few items while you use them|3;REM sleep|The stage with the most dreams|2;Nightmare|A frightening dream|1;Déjà vu|Feeling you have lived this before|2;Phobia|A strong, lasting fear of something|2;Anchoring|The first number you hear pulls your guess|3;Growth mindset|Believing ability can be developed|2`, [{ q: (_, b) => `${b}. What is it called?`, ans: 0 }, { q: (a) => `${a}:`, ans: 1 }], (a, b) => `${a}: ${b.charAt(0).toLowerCase() + b.slice(1)}.`, false),
  ...lines('mind', 'apply', `
1|The best way to remember words for months:|Short reviews spread over weeks|One long night|Reading once|Copying without thinking >> Spaced practice beats cramming.
2|Testing yourself helps memory more than...|Rereading|Sleeping|Explaining it|Practice >> Pulling an answer out of memory strengthens it.
2|You study in silence, then sleep. Sleep helps to...|Fix memories|Erase everything|Stop the heart|Grow taller overnight >> The brain sorts and stores the day's learning.
2|Phone on the desk, switched off. Attention is often...|Still a little worse|Much better|Perfect|Not affected at all by anything >> Several studies found that seeing it is enough to distract some people.
2|In a dream, how can you test whether you are awake?|Read a line of text twice|Ask a dream friend|Close your eyes|Run fast >> Text tends to change between looks in dreams.
2|You remember the event clearly, but your friend's version differs. So...|Memory can be wrong in both|You must be right|Your friend is lying|It never happened >> Memory is rebuilt each time we recall it.
2|A teacher smiles at your first answer, so you answer more. This is...|Positive reinforcement|Punishment|A reflex|An illusion >> A reward makes behaviour more likely.
3|A dog hears a bell before food many times. Later the bell alone causes...|Salivation|Sleep|Anger|Nothing ever >> This is Pavlov's classical conditioning.
2|Before an exam your heart beats fast. A helpful thought:|My body is getting ready|I will surely fail|I must stop my heart|Everyone is watching >> Reading the feeling as readiness can improve performance.
2|Which is the healthiest reaction to a mistake?|What can I change next time?|I am stupid|It was not me|I quit >> It treats the mistake as information.
2|Someone seems cold today. The most careful guess?|They may have their own problem|They hate me|They are evil|They are asleep >> We often blame character and forget the situation.
3|Asking only happy people whether the plan works is...|A biased sample|An experiment|A dream|A reflex >> You learn nothing about the others.
1|Which of these is real evidence that this is a dream?|The clock shows a new time at each look|It feels strange|I am tired|It is dark >> Details that will not stay fixed are the classic sign.
2|You feel anger rising. The most useful first step:|Notice and name it|Act at once|Hide it for years|Blame someone >> Naming a feeling gives you a moment to choose.`),
];
export const comm = lines('comm', 'talk', `
1|A classmate looks lost on the first day. You say...|"Can I show you where the room is?"|"New people are slow."|"Not my problem."|Nothing, but you stare >> A small, concrete offer is easy to accept.
1|Someone tells you a problem. Good listening starts with...|Letting them finish|Telling your bigger problem|Checking messages|Giving orders >> People often need to be heard before they need advice.
2|Your friend cancelled again. You say...|"I was looking forward to it. Is everything all right?"|"You always ruin things."|"Fine." (it is not fine)|"I never liked you." >> It says how you feel and leaves room for an answer.
2|You must say no to a request. Best:|"I can't today, but I can on Friday."|"Maybe, I don't know, perhaps..."|Agree and do not come|"Why would I?" >> Clear, kind and with another option.
2|In an interview: "What is your weakness?" You answer...|A real one and what you do about it|"I have none."|"People."|A long silence >> Honesty with a plan shows self-awareness.
1|You are introduced to a guest. First you...|Say hello and your name|Ask their salary|Look at the floor|Laugh >> Names open a conversation.
2|A message looks rude. Before answering, you...|Ask what they meant|Reply with a worse one|Show everyone|Block them at once >> Text loses tone, so misreading is common.
2|Your teammate's idea has a flaw. You say...|"I like this part. How would we handle that part?"|"Bad idea."|Nothing, then complain later|"Let me do it." >> It keeps the idea alive and points at the problem.
2|Which apology is complete?|"I was late and you waited. I'm sorry. I'll set an alarm."|"Sorry if you felt bad."|"Sorry, but you also..."|"Whatever, sorry." >> It names the action, the effect and the change.
2|Two friends are shouting. You...|Suggest a break, then hear each one|Shout louder|Film it|Choose your favourite >> Nobody listens while shouting.
1|A good question to start a conversation:|"What are you reading?"|"Are you boring?"|"Why are you like that?"|"Do you know who I am?" >> Open, friendly questions invite more than yes or no.
2|An open question is...|"How did the project go?"|"Did it go well?"|"Is it finished?"|"Yes or no?" >> Open questions cannot be answered with one word.
2|You present to the class. Where do you look?|Around at different people|At your shoes|Only at the screen|At the clock >> Eye contact keeps people with you.
2|Your voice shakes in a speech. You...|Pause, breathe, go on|Run out|Speak twice as fast|Apologise five times >> A pause feels long only to the speaker.
2|A younger student asks the same thing a third time. You...|Explain it in another way|Say it louder|Sigh and leave|Laugh >> If it did not work twice, change the explanation.
2|Feedback on an essay. Most useful:|"The opening is strong. The second example needs a source."|"Nice."|"Terrible."|"I would have written it better." >> Specific feedback can be acted on.
2|You get criticism you disagree with. First you...|Ask for an example|Deny everything|List their mistakes|Cry silently at once >> An example shows whether there is something in it.
3|"You never help!" becomes better as...|"I need help with the dishes tonight."|"You are lazy."|"Forget it."|"Everyone says so." >> A request is easier to answer than an accusation.
2|A shy teammate is silent in the meeting. You...|"Sarnai, what do you think? Take your time."|Ignore it|"Say something!"|Speak for them >> An invitation without pressure.
2|Writing to a teacher about a late task. Best start:|"Dear teacher, I am writing about my late essay."|"hey i didnt do it lol"|"URGENT!!!"|An empty email >> Greeting, then the subject.
2|A joke hurt someone. You meant no harm. You...|Say sorry for the effect|"Learn to take a joke."|Repeat it|Say they are too soft >> The effect matters even when the intention was good.
2|Friends gossip about a student who is absent. You...|"Let's ask them instead."|Add a story|Record it|Laugh along >> You would want the same when you are not there.
2|Someone speaks your language slowly. You...|Wait and speak clearly|Finish every sentence for them|Shout|Switch to slang >> Patience helps more than volume.
3|Body language that shows you listen:|Turned toward them, nodding|Arms crossed, looking away|Looking at the door|Tapping the table >> Attention is visible.
2|A group chat is full of anger at 23:00. You write...|"Let's talk about it tomorrow in person."|A longer angry message|Names of the guilty|20 stickers >> Tired people write things they regret.
2|You did not hear the name of the person you met. You...|"Sorry, could you say your name again?"|Guess|Call them "you" for ever|Avoid them >> Asking once is polite. Guessing for a year is not.
3|Negotiating: the other side wants the hall on the same day. You ask...|"What do you need it for?"|"Who do you think you are?"|"Can you give up?"|"Is that all?" >> Needs often fit together even when demands do not.
3|A friend says "I'm fine" with red eyes. You...|"I'm here if you want to talk."|"Good!"|"You look awful."|Tell the class >> Notice, offer, do not push.
2|To thank someone well, you...|Say what exactly helped|Say "thx"|Promise money|Wait a year >> "Your notes saved my exam" means more than "thanks".
2|You want to join a conversation. You...|Listen first, then add something related|Change the topic|Interrupt|Stand very close >> Listening shows you the topic and the mood.
3|A good summary in a debate is one that...|The other side agrees is fair|Makes them look silly|Is loud|Leaves out their best point >> If you can state their view fairly, you understood it.
2|Praise in public, and correct...|In private|On stage|By poster|In the group chat >> Being corrected in public makes people defend themselves.
2|You forgot a promise. You...|Admit it before they ask|Hope they forgot|Invent an accident|Blame traffic >> Honesty early costs less than trust later.
2|A stranger online asks for your address. You...|Refuse and tell an adult|Send it|Send a friend's|Ask for theirs >> Personal details stay private.
3|"I hear that the noise bothers you." This sentence is...|Reflecting back|An order|An insult|A joke >> Repeating the meaning shows you understood.
2|You are the only one who disagrees. You...|Say it calmly with a reason|Stay silent, then blame them|Leave|Insult the group >> One reasoned objection can save a project.
1|Entering a full classroom late, you...|Come in quietly and sit down|Explain loudly|Slam the door|Greet everyone one by one >> Explain after class.
2|A phone call rings while your friend is talking. You...|Let it ring, or ask first|Answer without a word|Watch videos|Walk away >> The person in front of you comes first.
2|You must tell bad news. You...|Say it clearly and kindly, soon|Hide it|Send a sticker|Let someone else be blamed >> Waiting makes most bad news worse.
3|Silence after a question in class means...|People may be thinking|Nobody cares|The class is over|You failed >> Give it five seconds.`);
export const reflect = lines('reflect', 'self', `
1|You lost. The most useful question tonight:|What would I do differently?|Who can I blame?|Why me?|How do I hide it? >> It is the only one that changes the next match.
1|A friend succeeded and you feel envy. You...|Notice it and congratulate them|Deny the success|Stop talking to them|Spread a rumour >> A feeling is not a decision.
2|You were angry and said something cruel. Reflection means...|Asking what set you off|Forgetting it|Proving you were right|Waiting for them >> If you know the trigger, you can catch it next time.
2|You got 60%. Last month it was 45%. This is...|Progress|A disaster|Luck, so ignore it|The end >> Compare yourself with who you were.
2|A hard year ends. A good journal question:|What did I learn about myself?|Who was the worst?|How do I forget it?|What is the date? >> Reflection turns events into experience.
2|You keep avoiding one subject. The honest step:|Ask what makes it frightening|Say it is useless|Hide the book|Change school >> Avoidance usually protects us from a feeling.
2|Someone else's view feels wrong. First...|Try to explain it in their words|Prove it false|Leave the room|Laugh >> You cannot judge a view you cannot explain.
2|Responsibility means...|Answering for what you did|Being punished|Never making mistakes|Doing everything alone >> It includes putting things right.
2|Your group won, though you did little. You...|Say who did the work|Take the prize quietly|Take the credit|Avoid the question >> Others remember who was honest.
2|Forgiving someone means...|Letting go of revenge|Saying it was fine|Forgetting it all|Trusting at once >> You can forgive and still be careful.
2|You feel sad without a reason. A good first step:|Tell someone you trust|Pretend|Stay awake|Post a riddle online >> Feelings get lighter when shared.
3|A belief you have held since childhood meets new facts. You...|Examine it again|Reject the facts|Reject everything|Change the subject >> Keeping a belief after testing it makes it yours.
2|Everyone says you are "the funny one". Today you are not. You...|Are allowed to be quiet|Must make jokes|Must stay home|Owe them an excuse >> A role is not the whole person.
2|You helped, and nobody thanked you. You...|Know why you did it|Stop helping for ever|Tell everyone|Demand a prize >> The reason matters more than the applause.
3|You made a choice with the facts you had, and it failed. It was...|A fair decision with a bad result|A stupid decision|Fate|Someone's trick >> Judge a decision by what you could know then.
2|What is a strength used too much? Example:|Careful becomes afraid to start|Kind becomes tall|Fast becomes slow|Strong becomes blue >> Every strength has a shadow.
2|You are afraid of leaving school. That fear shows...|Something here matters to you|You are weak|You must stay|Nothing >> Fear points at what we value.
3|To know whether you have changed, compare...|How you handle the same problem|Your photos|Your shoe size|Your friends' marks >> Behaviour under pressure is a good mirror.
2|Two goals clash: rest and revision. You...|Plan a little of both|Do neither|Choose by guilt|Ask for a third >> Guilt is a poor planner.
2|Someone points out a fault you know you have. You...|Thank them and work on it|Point out theirs|Pretend not to hear|Give up >> You already agreed with them in silence.
2|The best time to ask for help is...|Before it becomes an emergency|After the deadline|Never|When you are famous >> Early help is cheaper help.
3|Which is a value, not a goal?|Honesty|A gold medal|Grade A|A new phone >> You reach a goal. You live a value.
2|You want to be braver. Start with...|One small scary thing a week|The scariest thing today|Waiting|Reading about brave people only >> Courage grows with practice in small steps.
2|A promise to yourself that you broke. You...|Make it smaller and try again|Never promise again|Lie|Promise three more >> Too big is the usual reason it broke.`);
export const plan = [
  ...gen('plan', 'finish', 2, 12, (i) => { const st = 15 + (i % 4), a = 20 + (i % 5) * 10, b = 30 + (i % 3) * 15, t = st * 60 + a + b, f = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; return [`Start at ${st}:00. Homework ${a} min, then cleaning ${b} min. Finished at...`, f(t), [f(t + 15), f(t - 10), f(t + 60)], `${a} + ${b} = ${a + b} minutes after ${st}:00.`]; }),
  ...gen('plan', 'days', 2, 10, (i) => { const d = 3 + (i % 5), p = 6 + (i % 4) * 2; return [`${p * d} pages in ${d} days. Pages each day?`, p, [p + 2, p - 2, p + 5], `${p * d} ÷ ${d} = ${p}.`]; }),
  ...lines('plan', 'order', `
1|Test tomorrow, film tonight, essay next week. First?|Revise for the test|Watch the film|Write the essay|Sleep all day >> It is both important and close.
1|A big project feels impossible. You...|Split it into small steps|Wait for a free month|Start at the end|Tell nobody >> The first small step is the one that counts.
2|Urgent but not important:|A ringing phone during study|A final exam|Your health|A long-term goal >> It shouts, but it can wait.
2|Important but not urgent:|Reviewing a little every day|A fire alarm|A ringing phone|A sale that ends today >> These tasks are easy to skip and cost most later.
2|You have 2 free hours and 5 hours of wishes. You...|Choose the two most important|Start all five|Do the loudest|Do nothing >> Planning is deciding what to leave out.
2|Your plan has no free minutes. What is wrong?|Nothing can go wrong in it|It is too short|It is too pretty|It is on paper >> Leave room for surprises.
2|A task always takes longer than you think. Next time you...|Add extra time|Skip it|Work in secret|Blame the clock >> Nearly everyone underestimates.
2|The best moment for the hardest task is...|When you have most energy|Just before sleep|During lunch|Never >> Match difficulty with energy.
2|Studying 3 hours without a break is usually...|Less effective than with breaks|The best way|Impossible|Required >> Attention falls without rest.
2|Friend invites you, deadline tonight. You say...|"Tomorrow? I have to finish this."|"Yes!" and fail|"Never ask again."|Nothing >> Offer another time and keep both.
2|You forgot a deadline. First step:|Tell the teacher today|Hide for a week|Copy someone|Change your name >> Options shrink every day.
3|Which task can you give to someone else?|Printing the posters|Your own exam|Your apology|Your sleep >> Share what others can do, keep what only you can.
2|A to-do list of 30 items. Better:|Pick three for today|Add ten more|Rewrite it nicely|Lose it >> Three finished beats thirty started.
2|Goal: "Get better at English." A better version:|"Learn 10 words every weekday"|"Be perfect"|"Try more"|"English!" >> You can see whether you did it.
2|You work best with your phone...|In another room|In your hand|On loud|In both hands >> Out of sight costs the least willpower.
3|Two meetings at the same time. You...|Tell one early and find another time|Go to neither|Go to one and say nothing|Clone yourself >> Early notice is respect.
2|Sunday evening. The smartest five minutes:|Look at the coming week|Panic|Count holidays|Start a film >> Surprises are fewer when you looked ahead.
2|Estimate: reading 1 page takes 2 minutes. 40 pages take...|80 minutes|40 minutes|20 minutes|2 hours 40 >> 40 × 2 = 80.
3|Task B needs A finished. Task C needs B. Which first?|A|B|C|Any >> Follow the chain of dependencies.
2|A short break is most restful when you...|Move and look away from screens|Scroll videos|Worry|Start new homework >> Eyes and head need something different.
3|Multitasking feels fast because you...|Switch often|Finish more|Use two brains|Sleep less >> Switching costs time and adds mistakes.`),
];
export const life = lines('life', 'lead', `
1|You are captain and the team is losing. You...|Keep calm and give one clear instruction|Blame the weakest|Stop playing|Shout at the referee >> A team borrows its mood from the captain.
1|A student drops all their books. You...|Help to pick them up|Step over|Film it|Laugh >> Small help is still leadership.
2|You see cheating in an exam you studied hard for. You...|Keep working and tell the teacher after|Join in|Announce it loudly|Fight them >> You protect fairness without wrecking the exam.
2|Your mistake cost the team the match. You...|Say so, then train that skill|Stay silent|Blame the ball|Leave the team >> Trust survives mistakes. It does not survive lies.
2|A rule seems unfair. The strongest response:|Suggest a better one with reasons|Break it in secret|Complain only|Ignore all rules >> People change rules for good arguments.
2|Two team members both want to lead. You suggest...|Each leads the part they know best|A fight|No leader ever|You lead everything >> Leadership can be shared.
2|A friend asks you to lie to their parents. You...|Offer to go with them and tell the truth|Lie well|Laugh and tell everyone|Never speak again >> Support the friend, not the lie.
2|You have a good idea, and a quiet student said it first. You...|Say it was theirs|Present it as yours|Say nothing|Say it was bad >> Credit costs nothing and builds trust.
3|Everyone agrees very quickly on a risky plan. You...|Ask what could go wrong|Agree faster|Leave|Celebrate >> Fast agreement often hides fear of objecting.
3|A trolley of problems and one hour. You help first...|The person in most danger|Your best friend|The loudest|The richest >> Urgency and need come before friendship.
2|New information proves your plan wrong. You...|Change the plan and say why|Hide the information|Continue|Blame the source >> Changing your mind for a reason is strength.
2|A shortcut wins the prize but breaks the rules. You...|Compete without it|Take it once|Take it and hide|Tell others to take it >> A win you cannot explain is not a win.
2|The job nobody wants. A leader...|Does it first, then shares it round|Gives it to the newest|Pretends it is done|Cancels it >> People follow what you do.
2|A teammate is grieving. You...|Ask what would help|Give them extra work|Avoid them|Tell them to smile >> People need different things. Ask.
2|You promised two people the same Saturday. You...|Tell both today and fix it|Wait until Saturday|Go to the better one quietly|Switch off your phone >> Honest and early.
3|Good decision with incomplete facts means...|Best choice now, ready to adjust|Waiting for ever|Guessing with eyes closed|Copying others >> Waiting is also a decision.
2|What turns a group into a team?|A shared goal|The same T-shirt|The same age|A loud leader >> A shirt helps, but a goal decides.
2|Someone copied your homework and got praised. You...|Talk to them first|Destroy their bag|Stop doing homework|Copy theirs >> Give them the chance to put it right.
3|Two groups need the hall, and only one can have it. The fairest judge is...|Someone with nothing to gain|The bigger group|The louder group|Your friend >> Neutral people are trusted by both sides.
2|You find a wallet with money and an ID. You...|Return it with everything inside|Take a small reward yourself|Leave it|Keep the wallet only >> The ID makes it easy. Do it today.
2|A rumour hurts a student. You can stop it by...|Not passing it on|Passing it to one person|Adding a detail|Waiting >> A rumour lives only while people carry it.
3|The best reason to follow a safety rule is...|It protects people|Someone is watching|Everyone does|It is written in red >> Then you follow it when nobody looks.
2|An experiment fails three times. The group is tired. You...|Change one thing and try again|Fake the result|Change everything|Break the equipment >> Change one thing and you learn which thing matters.
2|A classmate is mocked for an accent. You...|Stand beside them and speak up|Laugh quietly|Look away|Imitate it >> One voice is often enough to stop it.
2|You can stay comfortable or try something new. After school you should...|Try, with a plan for failing|Never change|Choose by a coin|Wait for permission >> A safe place is where you practise, not where you stay.
3|The Crown in this school belongs to the person who...|Can leave it on the stand and walk on|Is strongest|Arrived first|Wants it most >> The lesson was never the Crown.
3|Physics, history and ethics agree: an action has...|Consequences|No meaning|Only one cause|A colour >> Reactions, effects and responsibility are the same idea in three rooms.
3|A map, a map scale and a budget are all...|Models of something bigger|Pictures|Laws|Secrets >> A model leaves things out so you can think.
3|A scientist and a judge both need...|Evidence|A uniform|A hammer|A crown >> Both decide from what can be shown.
3|A bug, a typo and a wrong note are fixed the same way:|Find it, change it, test again|Ignore it|Start from zero|Blame the tool >> Debugging works on almost everything.`);
export const dilemma = lines('dilemma', 'case', `
1|Last piece of cake, three people. Fairest:|Cut it in three|The eldest takes it|The fastest takes it|Nobody eats, ever >> Sharing first, rules second.
2|One cuts the cake, the other chooses first. This works because...|The cutter wants equal pieces|It is slow|Cake is heavy|The chooser is kind >> The rule makes fairness useful for both.
2|A friend cheats in a game for fun. You...|Say it is more fun without it|Cheat more|Stop being friends|Tell the newspaper >> Match the size of the answer to the size of the problem.
2|Your group must choose a leader. Fairest method:|A vote after everyone speaks|The tallest|Last year's again|Whoever shouts >> People accept a result when they were heard.
2|You promised secrecy, but your friend is in danger. You...|Tell an adult who can help|Keep the secret|Tell the class|Wait a month >> Safety is more important than a secret.
3|Breaking a small promise would prevent a big harm. Most people think...|You should prevent the harm|Promises never bend|Harm is fine|Nothing matters >> Duties have different weights.
2|A four-sided shagai bone lands as horse, camel, sheep or goat. Are all sides equally likely?|No, the bone is uneven|Yes, always 1 in 4|Only on Sundays|Horse never appears >> Unlike a die, the shape favours some sides.
2|You won four throws in a row. Your next throw is...|Not affected by the last ones|Sure to win|Sure to lose|Impossible >> The bone has no memory.
3|Believing "I lost, so I must win next" is the...|Gambler's fallacy|Halo effect|Law of gravity|Golden rule >> Independent events do not balance themselves.
2|An argument says: "Everyone thinks so." The weakness?|Popular is not the same as true|It is too long|It is polite|It has numbers >> Popularity is not evidence.
3|"Either you agree or you hate our school." This is a...|False choice|Strong proof|Metaphor|Fact >> There are many positions between the two.
2|A good debater first...|Understands the other side|Talks fastest|Interrupts|Wears a tie >> You cannot answer what you did not understand.
3|The "golden rule" says...|Treat others as you want to be treated|Gold is best|The winner decides|Never lose >> Versions of it exist in many cultures.
2|You are the referee, and your best friend broke a rule. You...|Give the normal penalty|Look away|Double it|Leave the field >> Fair means the same for a friend.
2|A lost dog, a late lesson. You...|Call the owner's number and go to class|Ignore it|Skip the whole day|Keep the dog >> Often there is a third option.
3|Two people want one orange: one the juice, one the peel. The best solution comes from...|Asking why each wants it|Cutting it in half|A race|Throwing it away >> Half each would waste half of what each needs.
2|A classmate broke a rule because they were hungry. You think about...|The reason and the rule|Only the rule|Only your lunch|Nothing >> Understanding is not the same as excusing.
2|The team wants to exclude the slowest runner. You say...|"We trained together. We run together."|"Good idea."|"Let them carry bags."|Nothing >> Who you include says what the team is.
3|A choice where every option costs something is a...|Dilemma|Mistake|Puzzle with one answer|Trick >> You choose which cost you can stand behind.`);
export const extra = [
  ...lines('first', 'more', `
1|5 + 6 = ?|11|10|12|56 >> Count on from 6: 7, 8, 9, 10, 11.
1|9 − 4 = ?|5|4|6|13 >> Four steps back from nine.
1|2 + 2 + 2 = ?|6|4|8|222 >> Three twos make six.
1|Which is the smallest?|3|30|13|33 >> 3 is the only one-digit number.
1|Mix red and blue. You get...|Purple|Green|Orange|Yellow >> Red and blue make purple.
1|How many days are in a week?|7|5|10|12 >> Monday to Sunday.
1|How many legs has a horse?|4|2|6|8 >> Two in front, two behind.
1|What comes after Wednesday?|Thursday|Tuesday|Friday|Sunday >> Monday, Tuesday, Wednesday, Thursday.
1|Which animal says "moo"?|Cow|Cat|Bird|Fish >> Cows moo.
1|Which letter comes after C?|D|B|E|A >> A, B, C, D.
2|10 + 10 − 5 = ?|15|25|5|20 >> 20 minus 5.
2|Which number is even?|8|7|9|5 >> Even numbers share into two equal groups.
2|Which number is odd?|9|8|4|10 >> One is left over when you share 9 by two.
2|Half of 12 is...|6|4|8|24 >> 6 and 6 make 12.
2|How many months are in a year?|12|10|7|30 >> January to December.
2|Next: 5, 10, 15, ...|20|16|25|18 >> Add five each time.
2|Which one is a season?|Autumn|Monday|June|Morning >> Spring, summer, autumn, winter.
2|A clock's long hand shows the...|Minutes|Hours|Days|Seconds only >> The short hand shows hours.
3|4 × 3 = ?|12|7|10|43 >> Four groups of three.
3|How many corners has a cube?|8|6|4|12 >> Four on top, four below.
3|20 ÷ 4 = ?|5|4|6|16 >> 4 × 5 = 20.`),
  ...lines('registry', 'more', `
1|You move to a new home. You should...|Update your address|Change your name|Do nothing|Hide >> The school must be able to reach your family.
1|The form says "block capitals". You write your name in...|Large printed letters|Small letters|Joined handwriting|Numbers >> Block capitals are large printed letters.
2|A student born in March 2010 is how old in May 2025?|15|14|16|25 >> The birthday in March has already passed.
2|Queue number 47, now serving 39. How many are before you?|7|8|9|6 >> Numbers 40 to 46: seven people.
2|The record says you graduated tomorrow. This is...|An impossible date|A compliment|Normal|A discount >> An event cannot be recorded as finished before it happens.
2|Which copy can you trust?|The one with a seal and signature|The prettiest|The newest rumour|The longest >> A seal shows who stands behind it.
2|Alphabetical order: which name is first?|Anar|Bold|Davaa|Temuulen >> A comes before B.
3|Doors open 08:15. Registration takes 12 minutes. Ready at...|08:27|08:25|08:32|09:15 >> 15 + 12 = 27.
3|Codes follow a rule: A2, B4, C6, ...|D8|D7|E8|D10 >> Next letter, two more each time.`),
  ...lines('sport', 'more', `
1|Cooling down after exercise helps you...|Recover slowly and safely|Run faster at once|Grow taller|Sleep in class >> The heart returns to normal step by step.
1|The best drink during sport is usually...|Water|Coffee|Soda|Nothing >> You lose water when you sweat.
2|Good jumping technique lands with knees...|Bent|Locked|Crossed|Behind you >> Bent knees absorb the landing.
2|A player is hurt. First you...|Stop and call for help|Finish the point|Move them quickly|Film >> Safety before the score.
2|In basketball a shot from far outside the arc is worth...|3 points|2 points|1 point|5 points >> Inside the arc it is 2.
2|Football: how many players does one team field?|11|10|9|7 >> Ten players and a goalkeeper.
2|Volleyball: how many players on court for one team?|6|5|7|11 >> Three in front, three at the back.
2|Mongolian wrestling: you lose when...|Your knee, elbow or body touches the ground|You step back|You speak|The sun goes behind a cloud >> A knee, elbow or the body on the ground ends the bout.
2|Training the same muscle every day without rest leads to...|Injury or tiredness|Endless growth|Better sleep|Nothing >> Muscles grow during rest.
3|Interval training means...|Hard and easy parts in turn|Only slow running|One long sprint|No breaks >> It trains the heart in less time.`),
  ...lines('food', 'more', `
1|Which belongs to a balanced lunch?|Vegetables|Only sweets|Only soda|Only salt >> Variety gives vitamins and energy.
2|Iron in food helps your...|Blood|Hair colour|Ears|Shoes >> Iron is part of haemoglobin.
2|Calcium builds strong...|Bones and teeth|Eyes|Nails only|Voice >> Milk products are a good source.
2|Raw meat and salad should be cut on...|Different boards|The same board|The floor|A book >> Germs from the meat could reach the salad.
2|Khuushuur is...|Fried|Frozen|Boiled in milk|Eaten raw >> Buuz are steamed, khuushuur are fried.
2|Suutei tsai is tea with milk and...|Salt|Pepper|Vinegar|Cocoa >> Salty milk tea is the classic Mongolian drink.
3|Boortsog is...|Fried dough|Dried cheese|Horse meat|A soup >> Aaruul is the dried curd.`),
  ...lines('clean', 'more', `
1|Chewing gum goes...|In the bin|Under the desk|On the floor|Behind your ear >> She will find it. She always does.
1|You spill tea. You...|Wipe it up now|Walk away|Cover it with paper|Blame physics >> A wet floor is dangerous.
2|Which wastes least water?|Turning the tap off while soaping|Letting it run|Washing twice|Using a bucket each time >> A running tap uses several litres a minute.
2|Why are indoor shoes used in Mongolian schools?|To keep dirt and dust outside|To be taller|For running|For secrets >> Clean floors mean cleaner air.
2|The correct order is...|Sweep, then mop|Mop, then sweep|Only perfume|Only sweep the middle >> Wet dust turns into mud.`),
];
