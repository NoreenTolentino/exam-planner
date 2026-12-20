const FILTERS = ['All', 'Upcoming', 'Past'];
let filter = 'All';

const button = (act, label, id = '', style = '') =>
  `<button class="btn ${style}" data-act="${act}" data-id="${id}">${label}</button>`;
const currentSubject = () => find(location.hash.slice(1));
const byDate = (a, b) => isPast(a) - isPast(b) || (isPast(a) ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));

function ring(s, size = '') {
  const { pct } = progress(s);
  const color = pct >= 80 ? '#16a34a' : pct >= 40 ? '#0284c7' : '#f59e0b';
  return `<div class="ring ${size}" style="--p:${pct}; --c:${color}"><b>${pct}%</b></div>`;
}

function chip(s) {
  const { label, tone } = countdown(s);
  return `<span class="chip ${tone}">${label}</span>`;
}

function card(s) {
  const { done, total } = progress(s);
  return `<a class="card lift tone-${countdown(s).tone || 'plain'}" href="#${s.id}">${ring(s)}
    <div><h2>${esc(s.name)}</h2>${chip(s)}<p>${fmtDate(s.date)}, ${done} of ${total} topics done</p></div></a>`;
}

function renderHome() {
  const topics = db.flatMap((s) => s.topics);
  const done = topics.filter((t) => t.done).length;
  const next = db.filter((s) => !isPast(s)).sort(byDate)[0];
  const stats = [
    ['Subjects', db.length],
    ['Next exam', next ? `${esc(next.name)}<small>${countdown(next).label}</small>` : 'None'],
    ['Overall readiness', `${topics.length ? Math.round((done / topics.length) * 100) : 0}%`],
    ['Topics done', `${done} / ${topics.length}`],
  ];
  $('summary').innerHTML = stats
    .map(([label, value]) => `<div class="stat"><span>${label}</span><strong>${value}</strong></div>`)
    .join('');
  $('filters').innerHTML = FILTERS.map(
    (f) => `<button class="pill ${f === filter ? 'on' : ''}" data-act="filter" data-id="${f}">${f}</button>`,
  ).join('');

  const shown = db.filter((s) => filter === 'All' || (filter === 'Past') === isPast(s)).sort(byDate);
  $('list').innerHTML = shown.length
    ? shown.map(card).join('')
    : `<div class="empty"><h2>${db.length ? 'Nothing here' : 'No exams yet'}</h2>
        <p>${db.length ? 'No subject matches this filter.' : 'Add a subject, then list the topics you need to study.'}</p>${button('new', 'New subject', '', 'primary')}</div>`;
}

function topicRow(topic) {
  const note = topic.note ? `<small>${esc(topic.note)}</small>` : '';
  return `<li class="${topic.done ? 'done' : ''}">
    <label><input type="checkbox" data-topic="${topic.id}" ${topic.done ? 'checked' : ''}><span>${esc(topic.text)}${note}</span></label>
    <span class="row-actions">${button('editTopic', 'Edit', topic.id, 'small')}${button('removeTopic', 'Delete', topic.id, 'small')}</span></li>`;
}

function renderDetail(s) {
  const { done, total } = progress(s);
  const { days } = countdown(s);
  $('detail').innerHTML = `<a class="back" href="#">&larr; All subjects</a>
    <div class="detail-grid">
      <aside class="card summary">${ring(s, 'big')}<h1>${esc(s.name)}</h1>${chip(s)}
        <div class="days"><strong>${days >= 0 ? days : '-'}</strong><span>${days >= 0 ? 'days to go' : 'exam passed'}</span></div>
        <p>${fmtDate(s.date)}</p><p>${done} of ${total} topics done</p>
        ${s.notes ? `<p class="notes">${esc(s.notes)}</p>` : ''}
        <div class="actions">${button('editSubject', 'Edit', s.id)}${button('removeSubject', 'Delete', s.id, 'danger')}</div>
      </aside>
      <section class="card">
        <h2>Topics to study</h2>
        <ul class="items">${s.topics.map(topicRow).join('') || '<li class="empty-row">No topics yet. Add the first one below.</li>'}</ul>
        <form id="topicForm" class="add"><input name="text" placeholder="Add a topic" maxlength="80" required><button class="btn primary">Add</button></form>
      </section>
    </div>`;
}

function render() {
  const subject = currentSubject();
  $('home').hidden = !!subject;
  $('detail').hidden = !subject;
  if (subject) renderDetail(subject);
  else renderHome();
}