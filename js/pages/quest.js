/* One quest: quest.html?id=find-housing-help. The words are in data/quests.js. Add &from=town for a quest opened in a room of the town. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, S, URLS } = U;
const asked = new URLSearchParams(location.search), id = asked.get('id') || '', fromTown = asked.get('from') === 'town';
/* A quest whose page is not ready opens the old task. A wrong address opens all steps. */
if (!QUESTS.isOpen(id)) { location.replace(QUESTS.get(id) ? fromTown ? QUESTS.fromTown(id) : QUESTS.url(id) : URLS.plan + '#all'); return; }
const q = QUESTS.get(id), page = q.page, task = U.taskById(id), building = TOWN.of(id), door = `${URLS.town}#${building.id}`, TICKS = 'bring-' + id, COMPANY = 'company-' + id;
/* Some quests ask one question first. The answer is kept like a tick (a list of yes and no), and can replace some parts of the page. */
const chosen = () => page.company?.answers.find((_, i) => S.steps[COMPANY]?.[i]);
let p = page;
/* In El Dorado and Sutter 2-1-1 works only during disasters, so some lines have another version there. */
const county = PLACE.county(S.place || PLACE.find(S.county)) || ANSWERS.get().place?.county || '', has211 = HELPLINES.has211(county);
const line = x => !x ? '' : typeof x === 'string' ? rich(x) : has211 ? rich(x.text) : x.no211 && rich(x.no211);
const name = () => ANSWERS.get().name || S.name;
const plan = () => { if (!ANSWERS.done()) return null; const x = PLANNER.plan(ANSWERS.get(), y => U.finished({ id: y })), list = [x.today, ...x.week, ...x.month].filter(Boolean); return { n: list.indexOf(id) + 1, total: list.length, why: PLANNER.reason(x.reasons[id]) }; };
let going = false;

const top = () => {
  const x = plan(), who = name();
  return `<section class="quest-top"><div class="in"><div>${fromTown ? `<a class="quest-back" id="to-town" href="${door}">${t('Back to town')}</a>` : `<a class="quest-back" id="to-plan" href="${URLS.plan}${x ? '' : '#all'}">${x ? t('My Plan') : t('All steps')}</a>`}
<p class="quest-where">${esc(TOWN.label(building))}${x?.n ? ` · ${t('Quest {n} of {total} in your plan', x)}` : ''}</p><h1 id="task-title" tabindex="-1">${esc(task.title)}</h1><p class="quest-time">${rich(p.time)}${q.cost ? ' ' + t(q.cost) : ''}</p></div><img class="quest-house" src="assets/town/building-${building.id}.png" alt="" width="224" height="160">
<div class="plan-imi"><img src="assets/town/portrait-welcome.png" alt="Imi" width="72" height="72" data-art><div class="says"><p>${who ? t(p.imi.named, { name: esc(who) }) : t(p.imi.plain)}</p></div></div>${x?.why ? `<p class="quest-because">${x.why}</p>` : ''}</div></section>`;
};
const bring = () => `<section class="card" id="bring"><h2>${p.bring.ask ? t('Ask before you pay') : t('Bring')}</h2><ul class="ticks">${p.bring.items.map((x, i) => `<li><label><input type="checkbox" id="tick-${i}" data-do="tick" data-value="${i}" ${S.steps[TICKS]?.[i] ? 'checked' : ''}><span>${rich(x)}</span></label></li>`).join('')}</ul>${p.bring.note ? `<p>${rich(p.bring.note)}</p>` : ''}</section>`;
const company = () => { const now = chosen(); return page.company ? `<div class="company" id="company" role="group" aria-labelledby="company-title"><h3 id="company-title">${rich(page.company.question)}</h3><div class="company-answers">${page.company.answers.map((x, i) => `<button type="button" id="company-${x.id}" data-do="company" data-value="${i}" aria-pressed="${x === now}">${rich(x.name)}</button>`).join('')}</div><p role="status" id="company-note">${now?.note ? rich(now.note) : ''}</p></div>` : ''; };
const steps = () => { const stuck = line(p.stuck); return `<section id="steps"><h2>${t('Steps')}</h2>${company()}<ol class="do-steps">${p.steps.map((x, i) => `<li id="step-${i + 1}"><span aria-hidden="true">${i + 1}</span><p>${line(x)}</p></li>`).join('')}</ol>${stuck ? `<p class="stuck">${stuck}</p>` : ''}</section>`; };
/* ___ is a gap that the person fills in: Listen pauses there. */
const aloud = x => x.join(' ').replace(/_+/g, '…'), lines = x => `<ul class="say-lines" lang="en">${x.map(y => `<li>“${esc(y)}”</li>`).join('')}</ul>`;
const say = () => `<section class="card" id="words"><h2>${t('What you can say')}</h2>${lines(p.say)}<div class="actions">${U.listen(aloud(p.say))}</div></section>`;
const wrong = () => { const w = p.wrong; return `<section class="read" id="wrong"><h2>${rich(w.title)}</h2>${w.before ? `<p>${rich(w.before)}</p>` : ''}${w.say.length ? `${lines(w.say)}<div class="actions">${U.listen(aloud(w.say), 'say-wrong')}</div>` : ''}<p>${rich(!has211 && w.after211 || w.after)}</p></section>`; };
/* Notes from the old task page are never lost. A person without notes does not see this part. */
const notes = () => S.journey[id]?.notes ? U.more('mine', t('Your notes'), `<label class="vh" for="notes">${t('Your notes for {task}', { task: esc(task.title) })}</label><textarea id="notes" data-notes="${id}" rows="4" maxlength="1200">${esc(S.journey[id].notes)}</textarea><p class="help">${t('Don’t write case or document numbers.')}</p>`) : '';
const end = () => {
  const done = STAMPS.has(id), next = U.after(task), home = `<a id="to-building" href="${door}">${t('Back to {building}', { building: esc(TOWN.label(building)) })}</a>`;
  if (!done) return `<div class="actions"><button type="button" class="btn" id="finish" data-do="status" data-task="${id}" data-value="completed" data-return="done-title">${t('Done, give me my stamp')}</button><a class="btn quiet" id="not-now" href="${URLS.plan}${ANSWERS.done() ? '' : '#all'}">${t('Not now')}</a>${home}</div>`;
  return `<div class="stamped"><img src="assets/town/stamp.png" alt="" width="96" height="96" data-stamp="${id}"><div><h2 id="done-title" tabindex="-1">${t('You finished this task.')}</h2><a href="${URLS.book}#${building.id}">${t('Open my Journey Book')}</a></div></div>${going ? '' : `<div class="actions">${next ? `<a class="btn" id="next-task" href="${fromTown ? QUESTS.fromTown(next.id) : QUESTS.url(next.id)}">${t('Next: {task}', { task: esc(next.title) })}</a>` : ''}<button type="button" class="link" id="undo" data-do="status" data-task="${id}" data-value="in-progress" data-return="finish">${t('Not done yet')}</button>${ANSWERS.done() ? `<a href="${URLS.plan}">${t('Back to My Plan')}</a>` : ''}${home}</div>`}`;
};
const date = new Date(q.checked + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' });
const sources = () => `<p class="source" id="sources">${p.sources.length > 1 ? t('Sources:') : t('Source:')} ${p.sources.map(x => U.out(x.url, t(x.name))).join('; ')}. <span id="checked">${t('Last checked {date}', { date })}.</span></p>`;
U.start(() => { p = { ...page, ...chosen()?.instead }; const hard = line(p.today); return `${top()}<div class="in quest-page">
<div class="duo"><div class="stack">${hard ? `<section class="hard-now" id="today"><h2>${t('If today is hard')}</h2><p>${hard}</p></section>` : ''}<section class="read" id="know"><h2>${t('Know this')}</h2>${p.know.map(x => `<p>${rich(x)}</p>`).join('')}</section></div>${bring()}</div>
<div class="duo">${steps()}${say()}</div>
<div class="narrow">${wrong()}<section class="quest-end" aria-live="polite">${end()}</section>${notes()}${sources()}${U.keepBar()}</div></div>`; });
document.title = `${task.title} | Imminent`;

/* The first tick starts the quest. */
U.act.tick = b => { const s = [...(S.steps[TICKS] || [])]; s[+b.dataset.value] = b.checked; S.steps[TICKS] = Array.from(s, Boolean); if (b.checked && U.status(task) === 'not-started') U.setStatus(id, 'in-progress'); U.save(); };
/* The words above the buttons can change too, so the page moves with the button that was pressed. */
U.act.company = b => { const top = b.getBoundingClientRect().top; S.steps[COMPANY] = page.company.answers.map((_, i) => i === +b.dataset.value); U.save(); U.draw(b.id); scrollBy({ top: document.getElementById(b.id).getBoundingClientRect().top - top, behavior: 'instant' }); };
document.addEventListener('input', ev => { if (ev.target.id === 'notes') { S.journey[id].notes = ev.target.value; U.save(); } });
/* The stamp, after the page is drawn again. From the town, the person sees only the stamp for a moment and goes back to the room. */
window.addEventListener('imminent:stamp', ev => {
  if (ev.detail.id !== id) return;
  going = fromTown;
  queueMicrotask(async () => { await STAMPS.play(id); if (going) setTimeout(() => { going = false; if (STAMPS.has(id)) location.replace(door.replace('#', `?done=${id}#`)); }, 700); });
});
addEventListener('pageshow', ev => { if (ev.persisted) { going = false; U.draw(); } });
});
