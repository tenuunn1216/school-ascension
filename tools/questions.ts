/** Prints how many validated questions each teacher has. Run: node tools/questions.ts */
import { BANK, ITEMS_ALL, REJECTED, SUBJECT_NAMES, TEACHER } from '../src/data/questions.ts';
for (const [s, l] of Object.entries(BANK)) console.log(SUBJECT_NAMES[s as keyof typeof BANK].padEnd(22), TEACHER[s as keyof typeof BANK].padEnd(12), String(l.length).padStart(4), 'questions', String(new Set(l.map((x) => x.fact)).size).padStart(4), 'separate facts', [1, 2, 3].map((t) => l.filter((x) => x.tier === t).length).join('/'));
console.log('total', ITEMS_ALL.length, 'rejected', REJECTED.length, REJECTED.slice(0, 20));
