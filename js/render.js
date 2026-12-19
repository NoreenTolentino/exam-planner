let tab = 'Upcoming';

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

function subjectRow(s) {
  const { done, total } = progress(s);
  return `<a class="row-card tone-${countdown(s).tone || 'plain'}" href="#${s.id}">${ring(s)}
    <div><h2>${esc(s.name)}</h2>${chip(s)}<p>${fmtDate(s.date)}, ${done} of ${total} topics</p></div></a>`;
}

function renderHome() {
  const topics = db.flatMap((s) => s.topics);
  const done = topics.filter((t) => t.done).length;
  const next = db.filter((s) => !isPast(s)).sort(byDate)[0];

  $('today').textContent = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
  $('summary').innerHTML = `<div class="hero"><small>Next exam</small>
      ${next ? `<h2>${esc(next.name)}</h2><strong>${countdown(next).label}</strong><p>${fmtDate(next.date)}</p>` : '<h2>Nothing scheduled</h2><p>Tap + to add a subject.</p>'}</div>
    <div class="tiles">
      <div class="tile"><span>Readiness</span><strong>${topics.length ? Math.round((done / topics.length) * 100) : 0}%</strong></div>
      <div class="tile"><span>Topics done</span><strong>${done} / ${topics.length}</strong></div>
    </div>`;

  document.querySelectorAll('.tab').forEach((el) => el.classList.toggle('on', el.dataset.id === tab));
  const shown = db.filter((s) => (tab === 'Past') === isPast(s)).sort(byDate);
  const message = db.length ? `No ${tab.toLowerCase()} exams.` : 'No exams yet. Tap + to add your first subject.';
  $('list').innerHTML = shown.map(subjectRow).join('') || `<p class="empty">${message}</p>`;
}

function topicRow(topic) {
  const note = topic.note ? `<small>${esc(topic.note)}</small>` : '';
  return `<li class="${topic.done ? 'done' : ''}">
    <label><input type="checkbox" data-topic="${topic.id}" ${topic.done ? 'checked' : ''}><span>${esc(topic.text)}${note}</span></label>
    <button class="more" data-act="topicMenu" data-id="${topic.id}" aria-label="Topic options">&#8943;</button></li>`;
}

function renderDetail(s) {
  const { done, total } = progress(s);
  const { days } = countdown(s);
  $('detail').innerHTML = `<header class="appbar">
      <a class="back" href="#" aria-label="Back">&lsaquo;</a><b>${esc(s.name)}</b>
      <button class="text-btn" data-act="editSubject" data-id="${s.id}">Edit</button>
    </header>
    <div class="detail-body">
      <div class="summary">${ring(s, 'big')}${chip(s)}
        <div class="days"><strong>${days >= 0 ? days : '-'}</strong><span>${days >= 0 ? 'days to go' : 'exam passed'}</span></div>
        <p>${fmtDate(s.date)}</p>${s.notes ? `<p class="notes">${esc(s.notes)}</p>` : ''}</div>
      <h2 class="section">Topics <small>${done} of ${total} done</small></h2>
      <ul class="items">${s.topics.map(topicRow).join('') || '<li class="empty-row">No topics yet. Add the first one below.</li>'}</ul>
    </div>
    <form id="topicForm" class="addbar"><input name="text" placeholder="Add a topic" maxlength="80" required><button class="btn primary">Add</button></form>`;
}

function render() {
  const subject = currentSubject();
  $('home').hidden = !!subject;
  $('detail').hidden = !subject;
  $('tabbar').hidden = !!subject;
  if (subject) renderDetail(subject);
  else renderHome();
}