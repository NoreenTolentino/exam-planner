const field = (label, input) => `<label>${label}${input}</label>`;
const formButtons =
  '<div class="actions"><button class="btn primary">Save</button><button type="button" class="btn" data-act="close">Cancel</button></div>';

function toast(text, undo) {
  $('toast').innerHTML = `${text}${undo ? '<button id="undo" type="button">Undo</button>' : ''}`;
  $('toast').hidden = false;
  if (undo)
    $('undo').onclick = () => {
      undo();
      $('toast').hidden = true;
    };
  clearTimeout(toast.timer);
  toast.timer = setTimeout(
    () => {
      $('toast').hidden = true;
    },
    undo ? 5000 : 2200,
  );
}

function popup(html) {
  $('dialog').innerHTML = html;
  if (!$('dialog').open) $('dialog').showModal();
}

function removeWithUndo(label, remove) {
  if ($('dialog').open) $('dialog').close();
  const backup = JSON.stringify(db);
  const hash = location.hash;
  remove();
  save();
  toast(label, () => {
    db = JSON.parse(backup);
    location.hash = hash;
    save();
  });
}

function subjectForm(id) {
  const s = find(id);
  popup(`<form id="subjectForm" class="stack"><h2>${s ? 'Edit' : 'New'} subject</h2>
    ${field('Subject', `<input name="name" value="${esc(s?.name)}" maxlength="60" required>`)}
    ${field('Exam date', `<input name="date" type="date" value="${s?.date || ''}" required>`)}
    ${field('Notes (room, coverage, time)', `<input name="notes" value="${esc(s?.notes)}" maxlength="120">`)}${formButtons}
    ${s ? button('removeSubject', 'Delete subject', s.id, 'danger') : ''}</form>`);
  $('subjectForm').onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    $('dialog').close();
    if (s) Object.assign(s, data);
    else {
      const created = { id: uid(), ...data, topics: [] };
      db.push(created);
      location.hash = created.id;
    }
    save();
    toast('Saved');
  };
}

function topicMenu(id) {
  popup(`<div class="stack"><h2>${esc(currentSubject().topics.find((t) => t.id === id).text)}</h2>
    ${button('editTopic', 'Edit topic', id)}${button('removeTopic', 'Delete topic', id, 'danger')}${button('close', 'Cancel')}</div>`);
}

function topicForm(id) {
  const topic = currentSubject().topics.find((t) => t.id === id);
  popup(`<form id="topicEdit" class="stack"><h2>Edit topic</h2>
    ${field('Topic', `<input name="text" value="${esc(topic.text)}" maxlength="80" required>`)}
    ${field('Note (optional)', `<input name="note" value="${esc(topic.note)}" maxlength="120">`)}${formButtons}</form>`);
  $('topicEdit').onsubmit = (e) => {
    e.preventDefault();
    Object.assign(topic, Object.fromEntries(new FormData(e.target)));
    $('dialog').close();
    save();
    toast('Saved');
  };
}

const actions = {
  new: () => subjectForm(),
  close: () => $('dialog').close(),
  tab: (value) => {
    tab = value;
    render();
  },
  editSubject: subjectForm,
  topicMenu,
  editTopic: topicForm,
  removeSubject: (id) =>
    removeWithUndo('Subject deleted', () => {
      db = db.filter((s) => s.id !== id);
      location.hash = '';
    }),
  removeTopic: (id) => {
    const subject = currentSubject();
    removeWithUndo('Topic deleted', () => {
      subject.topics = subject.topics.filter((t) => t.id !== id);
    });
  },
};

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-act]');
  if (target) actions[target.dataset.act]?.(target.dataset.id);
});

document.addEventListener('change', (e) => {
  if (!e.target.dataset.topic) return;
  currentSubject().topics.find((t) => t.id === e.target.dataset.topic).done = e.target.checked;
  save();
});

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'topicForm') return;
  e.preventDefault();
  currentSubject().topics.push({ id: uid(), text: e.target.text.value.trim(), note: '', done: false });
  save();
  $('topicForm').text.focus();
});

window.onhashchange = () => {
  window.scrollTo(0, 0);
  render();
};
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});