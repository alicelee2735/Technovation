/* Know your rights. The exact text of Alessandra's document, December 26, 2026. Do not add a fact that is not on one of the four official pages.
   One part is open at a time: rights.html#door, #letter, #helper, #scams, #daily. Without a part in the address, the door is open. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, URLS } = U;
const AG = 'https://oag.ca.gov/system/files/attachments/press-docs/Know%20Your%20Immigration%20Rights%5B88%5D.pdf';
const say = (...lines) => `<section class="card"><h2>${t('What you can say')}</h2><ul class="say-lines" lang="en">${lines.map(x => `<li>“${x}”</li>`).join('')}</ul><div class="actions">${U.listen(lines.join(' '))}</div></section>`;
const list = (...lines) => `<ul class="rule-list">${lines.map(x => `<li>${x}</li>`).join('')}</ul>`;
const source = x => `<p class="source">${x}</p>`;
/* Each part: the button, the title, and the text. */
const PARTS = {
  door: [t('Someone is at my door'), t('If immigration agents come to your door'), () => `<div class="duo"><div class="stack">${list(
    t('You generally do not have to open the door.'),
    t('You can ask the agents to show you a warrant. A judicial warrant is signed by a judge. An immigration administrative warrant is issued by immigration authorities. Do not open the door just because an agent says they have a warrant.'),
    t('You can say you do not consent to a search. If an agent searches anyway, do not physically resist.'),
    t('You have the right to remain silent. You do not have to answer questions about where you were born, your immigration status or how you came into the country.'),
    t('Do not lie, and do not show false documents.'),
    t('Do not sign papers you do not understand or have not shown to a lawyer.'),
    t('If you are detained, ask for a lawyer.'))}
<p>${t('If you are stopped in public: stay calm. Running away can make detention more likely. You may peacefully watch and document what happens where the law allows. Do not threaten, push or block agents.')}</p></div>
${say('I do not consent to a search.', 'I choose to remain silent.', 'I want to speak to a lawyer.', 'I will not sign anything until I talk to a lawyer.', 'Can you show me a warrant signed by a judge?')}</div>
<div class="narrow stack"><section><h3>${t('Need a lawyer?')}</h3><p>${rich('The government usually does not provide a free lawyer in immigration cases. You can ask for a list of free or low-cost legal help ([see below](#helper)).')}</p></section>
<section><h3>${t('If an agent may have acted unlawfully')}</h3><p>${rich('Call [911](tel:911) if a crime is happening or someone is in danger. Otherwise you can report it to the California Department of Justice at [oag.ca.gov/reportmisconduct](https://oag.ca.gov/reportmisconduct).')}</p></section>
${source(rich('Source: California Department of Developmental Services, “[Your Rights During Federal Immigration Enforcement](https://www.dds.ca.gov/newsletter/your-rights-during-federal-immigration-enforcement/),” October 28, 2026. Last checked December 26, 2026.'))}</div>`],
  letter: [t('I got a letter'), t('I got a letter I don’t understand'), () => `<div class="narrow"><p>${rich('Do not sign papers you do not understand or have not shown to a lawyer. Ask a lawyer or an accredited representative to read your letter with you ([see below](#helper)). We cannot read it for you, and this page cannot tell you what to do about your case.')}</p></div>`],
  helper: [t('Find a trusted legal helper'), t('Find a trusted legal helper'), () => `<div class="narrow">${list(
    t('Only two kinds of helper can give you immigration legal advice: a lawyer, or an accredited representative who works for an organization the U.S. Department of Justice has recognized. An accredited representative is not a lawyer.'),
    rich('If you are in immigration court: the Department of Justice keeps [a list of nonprofits and lawyers](https://www.justice.gov/eoir/list-pro-bono-legal-service-providers) who give free legal help in those cases.'),
    rich('If you want to find a legal helper by place, our [Find help near me page](find-help.html#legal) lists groups. Call first, and ask: “Do you give free or low-cost immigration legal help?”'),
    rich('The California Attorney General’s guide also points to [lawhelpca.org](https://www.lawhelpca.org/) and [immigrationlawhelp.org](https://www.immigrationlawhelp.org/) for legal aid search.'))}
${source(rich('Sources: U.S. Department of Justice, [Executive Office for Immigration Review](https://www.justice.gov/eoir/legal-representation-icor); [Federal Trade Commission](https://consumer.ftc.gov/articles/avoid-immigration-scams-and-get-real-help). Last checked December 26, 2026.'))}</div>`],
  scams: [t('Avoid scams'), t('Avoid scams'), () => `<div class="duo"><div><p>${t('Be careful if someone:')}</p><ul class="dots">${[
    t('calls themselves a “notario”, an accountant or a consultant and offers immigration help. In the U.S. they are not lawyers'),
    t('asks you to sign blank forms'),
    t('charges you for official forms. USCIS forms are free'),
    t('keeps your original documents'),
    t('has a website that looks like a government site but does not end in .gov'),
    t('wants payment by gift card, wire transfer, a payment app or cryptocurrency')].map(x => `<li>${x}</li>`).join('')}</ul>
<p>${rich('If you were scammed, report it at [ReportFraud.ftc.gov](https://reportfraud.ftc.gov).')}</p></div>
${say('Are you a lawyer or an accredited representative?', 'Please give me a copy of everything before I sign.', 'I need time to think about it.')}</div>
<div class="narrow">${source(rich('Source: Federal Trade Commission, “[Avoid Immigration Scams and Get Real Help](https://consumer.ftc.gov/articles/avoid-immigration-scams-and-get-real-help).” Last checked December 26, 2026.'))}</div>`],
  daily: [t('My rights at home, school and the hospital'), t('Your rights at home, at school and at the hospital'), () => `<div class="narrow">${list(
    rich('**Housing:** You can apply for a home without sharing your immigration status. A landlord may ask only if you apply for federally funded affordable housing. A landlord may not threaten to tell immigration agencies about you.'),
    rich('**School:** Every child has the right to a free public school education, whatever their status. You never need to show a Social Security number or immigration status to enroll.'),
    rich('**Health:** Everyone, whatever their status, has the right to emergency medical care under federal law.'))}
${source(`${t('Source:')} ${U.out(AG, t('California Attorney General, “Know Your Immigration Rights”'))}. ${t('Last checked {date}', { date: new Date('2026-12-26T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}.`)}</div>`]
};
/* “Skip to content” adds #main to the address: that must not change the part. */
let open = 'door';
const read = () => { const h = U.hash(); if (Object.hasOwn(PARTS, h)) open = h; else if (h !== 'main') open = 'door'; };
read();
U.start(() => {
  const who = ANSWERS.get().name || U.S.name, [, title, text] = PARTS[open];
  return `<section class="quest-top"><div class="in"><div><h1 id="page-title" tabindex="-1">${t('Know your rights')}</h1><p class="rights-line" id="limit">${rich('General information, not legal advice. In an emergency, call [911](tel:911).')}</p></div><img class="quest-house" src="assets/town/building-rights.png" alt="" width="224" height="160">
<div class="plan-imi"><img src="assets/town/portrait-welcome.png" alt="Imi" width="72" height="72" data-art><div class="says"><p>${who ? t('{name}, you have rights, whatever your status. Let’s go through the ones that matter most.', { name: esc(who) }) : t('You have rights, whatever your status. Let’s go through the ones that matter most.')}</p></div></div></div></section>
<div class="in quest-page"><nav class="pick-one" aria-labelledby="pick"><h2 id="pick">${t('Pick what you need')}</h2><ul>${Object.entries(PARTS).map(([k, [button]]) => `<li><a href="#${k}" ${k === open ? 'aria-current="true"' : ''}>${button}</a></li>`).join('')}</ul></nav>
<section id="${open}" aria-labelledby="part-title"><h2 id="part-title" tabindex="-1">${title}</h2><div class="stack">${text()}</div></section>
<section class="unsure"><p>${t('If something feels wrong and you are not sure who to ask:')}</p><div class="actions"><a class="btn" href="${URLS.ask}">${t('Talk to Imi')}</a><a class="btn quiet" href="${URLS.find}">${t('Find help near me')}</a></div></section></div>`;
});
addEventListener('hashchange', () => { if (U.hash() === 'main') return; window.speechSynthesis?.cancel(); read(); U.draw(); U.go(U.hash() ? '#part-title' : '#page-title'); });
});
