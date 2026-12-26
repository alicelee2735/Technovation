/* The words of the new quest pages must follow the template. No browser needed. The shape of page is described at the top of data/quests.js. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { all, questText } = require('../translations/check.js');
/* Quests whose words Alessandra has delivered. Add an id here only when her words are in. */
const DELIVERED = ['understand-renting', 'find-housing-help', 'utilities-services', 'school-enrollment'];
/* Her own sentences that are 20 words or longer. We report them and don't change them. */
const LONG_ON_PURPOSE = [
  'A small landlord is a person (or a company owned only by people) with no more than two rental properties and no more than four rental units in total.',
  'The landlord may use the deposit for rent you did not pay, for damage that you or your guests caused, and for cleaning the home back to how it was when you moved in.',
  'When you plan to move out: you can ask the landlord for an inspection in the two weeks before you leave.',
  'After you move out, the landlord has 21 days to send you a list of the deductions and to return the rest of your deposit.',
  'If the repairs take longer than 21 days, the landlord must send a good-faith estimate first, then the final list and your money within 14 days after the work is done.',
  'If you think the landlord kept too much money: in a court case, the landlord must prove the deductions were reasonable.',
  'For one-time help with the bill, or if a shut-off is close: use the Find Services In Your Area tool at csd.ca.gov/Pages/FindServicesInYourArea.aspx?ct=Energy_Bill.',
  'LIHEAP (below) can also help with a bill, and SMUD lists another program that gives a one-time credit to your bill, called HEAP.',
  'If you get a shut-off notice, or you can’t find help: use the Find Services In Your Area tool in step 8 below.'
];
const plain = s => s.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const both = x => x?.text ? [x.text, x.no211] : [x], text = x => x?.text || x;
const sentences = s => plain(s).split(/(?<=[.?!]”?)\s+/).filter(Boolean), length = s => s.split(/\s+/).filter(w => /[\p{L}\p{N}_]/u.test(w)).length;
const pages = QUESTS.list.filter(q => q.page), insteads = p => (p.company?.answers || []).map(a => a.instead).filter(Boolean), said = q => [...q.page.say, ...(q.page.wrong?.say || []), ...insteads(q.page).flatMap(x => x.say)], words = q => [...questText(q), ...said(q)];
const isText = s => typeof s === 'string' && s.trim() === s && s.length > 0, each = run => pages.forEach(q => run(q.page, q.id, q));

test('only quests with delivered words have a page', () => assert.deepEqual(pages.map(q => q.id), DELIVERED));
test('every part of the template is there, with the right shape', () => each((p, id) => {
  assert.deepEqual(Object.keys(p).filter(k => !['today', 'stuck', 'company'].includes(k)).sort(), ['bring', 'imi', 'know', 'say', 'sources', 'steps', 'time', 'wrong'], id);
  assert.ok([p.time, p.imi.named, p.imi.plain, ...p.sources.map(s => s.name), ...p.know, ...p.bring.items, ...p.steps.map(text), ...p.say].every(isText), id); assert.ok(p.bring.items.length && (p.bring.ask || isText(p.bring.note)), id);
  assert.ok(p.imi.named.includes('{name}') && !p.imi.plain.includes('{'), id);
  if (p.wrong) assert.ok(isText(p.wrong.title) && isText(p.wrong.after) && p.wrong.say.every(isText), id);
}));
/* The SMUD text has seven steps of its own, and then the two last steps that everyone gets. */
test('the question before the steps: SMUD has its own text, the other answers keep the usual text', () => {
  assert.deepEqual(pages.filter(q => q.page.company).map(q => q.id), ['utilities-services']);
  const p = QUESTS.get('utilities-services').page, [smud, other, unsure] = p.company.answers, x = smud.instead;
  assert.deepEqual([smud.id, other.id, unsure.id], ['smud', 'other', 'unsure']); assert.ok(!other.instead && !unsure.instead && isText(unsure.note)); assert.deepEqual(Object.keys(x).sort(), ['know', 'say', 'sources', 'steps', 'today']);
  assert.equal(x.steps.length, 9); assert.deepEqual(x.steps.slice(7), p.steps.slice(3)); assert.deepEqual(x.know.slice(2), p.know.slice(1)); assert.doesNotMatch([...x.know, ...x.steps.map(text), ...x.say].join(' '), /CARE|FERA/);
  /* “Go to step 8” must open the step with the tool. */
  assert.match(text(x.today), /\(#step-8\)/); assert.match(text(x.steps[7]), /Find Services In Your Area/); assert.match(text(p.today), /\(#step-4\)/); assert.match(text(p.steps[3]), /Find Services In Your Area/);
});
test('3 to 6 steps, with one bold action verb at most', () => each((p, id) => { assert.ok(p.steps.length >= 3 && p.steps.length <= 6, id); [p, ...insteads(p)].flatMap(x => x.steps).flatMap(both).forEach(s => assert.match(s, /^[^*]*(\*\*[A-Za-z ]+\*\*[ .][^*]+)?$/)); }));
test('3 to 6 lines to say', () => each((p, id) => [p, ...insteads(p)].forEach(x => assert.ok(x.say.length >= 3 && x.say.length <= 6, id))));
test('every sentence has fewer than 20 words', () => pages.forEach(q => assert.deepEqual(words(q).flatMap(sentences).filter(s => length(s) >= 20 && !LONG_ON_PURPOSE.includes(s)), [], q.id)));
test('one or two official sources (School has four), over https, with a date that is not in the future', () => each((p, id, q) => {
  [p, ...insteads(p)].forEach(x => assert.ok(x.sources.length >= 1 && x.sources.length <= (id === 'school-enrollment' ? 4 : 2), id)); [p, ...insteads(p)].flatMap(x => x.sources).forEach(s => { assert.deepEqual(Object.keys(s).sort(), ['name', 'url']); assert.equal(new URL(s.url).protocol, 'https:', id); assert.match(new URL(s.url).hostname, /\.gov$|^www\.smud\.org$/, id); });
  assert.match(q.checked || '', /^\d{4}-\d{2}-\d{2}$/, id); assert.ok(new Date(q.checked) <= new Date(), id);
  words(q).flatMap(s => [...s.matchAll(/\]\((https?:[^)]+)\)/g)]).forEach(m => assert.ok(['211.org', 'www.findhelp.org', 'www.smud.org', 'www.communityresourceproject.org'].includes(new URL(m[1]).hostname) || /\.gov$/.test(new URL(m[1]).hostname), `${id}: only a place the text names: ${m[1]}`));
}));
test('no "you should consider", and no note to ourselves in the live words', () => pages.forEach(q => words(q).forEach(s => { assert.doesNotMatch(s, /you should consider/i); assert.doesNotMatch(s, /\[check\]|\(check\)|\bcheck:|\bCHECK\b|unconfirmed|\bTODO\b|\bTBC\b/i); })));
test('where 2-1-1 works only during disasters, there is a sentence without it', () => each((p, id) => { [p.today, p.stuck, ...p.steps, ...insteads(p).flatMap(x => [x.today, ...x.steps])].filter(Boolean).forEach(x => { if (/2-?1-?1/.test(text(x))) { assert.equal(typeof x.no211, 'string', id); assert.doesNotMatch(x.no211, /(call|dial)\W+2-?1-?1/i); } }); if (/2-?1-?1/.test(plain(p.wrong?.after || ''))) { assert.ok(isText(p.wrong.after211), id); assert.doesNotMatch(p.wrong.after211, /2-?1-?1/); } }));
test('translations/check.js finds every word to translate, and keeps what is said aloud in English', () => pages.forEach(q => { questText(q).forEach(s => assert.ok(all.has(s), s)); said(q).filter(s => !questText(q).includes(s)).forEach(s => assert.ok(!all.has(s), s)); }));
/* Catches a new part of page that nobody added to questText. */
test('no text in page is forgotten', () => each((p, id, q) => {
  const known = new Set([...words(q), ...[p, ...insteads(p)].flatMap(x => x.sources).map(s => s.url), ...(p.company?.answers || []).map(a => a.id)]), look = x => typeof x === 'string' ? x ? [x] : [] : x && typeof x === 'object' ? Object.values(x).flatMap(look) : [];
  assert.deepEqual(look(p).filter(s => !known.has(s)), [], id);
}));
test('all three language files have the same sentences', () => {
  const keys = ['es', 'ko', 'zh'].map(l => { let list; new Function('Imminent', fs.readFileSync(path.join(__dirname, `../js/lang/${l}.js`), 'utf8'))({ add: x => { list = x; } }); return Object.keys(list).sort(); });
  assert.deepEqual(keys[1], keys[0]); assert.deepEqual(keys[2], keys[0]);
});
