import { callFunction, request } from './api.js';
import { element, formatDay, formatNumber } from './format.js';
import { createTable } from './table.js';

// Zakładka „Filmy”: formularz i lista. Tabela bugaccino_videos, dostęp tylko dla admina (RLS).

const form = document.getElementById('video-form');
const title = document.getElementById('video-title');
const errorText = document.getElementById('video-error');
const cancelButton = document.getElementById('video-cancel');

let editedId = null;
let onChange;

const numberColumn = (label, key) => ({
  label,
  value: (video) => video[key],
  text: (video) => formatNumber(video[key]),
});

const showTable = createTable(
  document.getElementById('videos'),
  [
    { label: 'Nr', value: (video) => video.number, text: (video) => `#${video.number}` },
    { label: 'Data', value: (video) => video.published_on, text: (video) => `${formatDay(video.published_on)}.${video.published_on.slice(0, 4)}` },
    numberColumn('Wyświetlenia', 'views'),
    numberColumn('Polubienia', 'likes'),
    numberColumn('Komentarze', 'comments'),
    numberColumn('Obserwujący', 'followers'),
    numberColumn('Gracze: 1 dzień', 'players_1'),
    numberColumn('3 dni', 'players_3'),
    numberColumn('7 dni', 'players_7'),
    { label: '', text: createActions },
  ],
  'Nie ma jeszcze żadnego filmu',
);

export function loadVideos() {
  return callFunction('bugaccino_admin_videos');
}

export function showVideos(videos) {
  showTable(videos);
}

export function setupVideos(changed) {
  onChange = changed;
  cancelButton.addEventListener('click', () => edit(null));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const video = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(video)) if (key !== 'published_on') video[key] = Number(video[key]);
    const isSaved = await save(() =>
      editedId
        ? request(`bugaccino_videos?id=eq.${editedId}`, 'PATCH', video)
        : request('bugaccino_videos', 'POST', video),
    );
    if (isSaved) edit(null);
  });
}

function createActions(video) {
  const actions = element('span', 'group');
  const editButton = element('button', '', 'Edytuj');
  const deleteButton = element('button', '', 'Usuń');
  editButton.type = deleteButton.type = 'button';
  editButton.addEventListener('click', () => edit(video));
  deleteButton.addEventListener('click', () => {
    if (!confirm(`Usunąć film #${video.number}? Tego nie da się cofnąć.`)) return;
    if (editedId === video.id) edit(null);
    save(() => request(`bugaccino_videos?id=eq.${video.id}`, 'DELETE'));
  });
  actions.append(editButton, deleteButton);
  return actions;
}

function edit(video) {
  editedId = video?.id ?? null;
  errorText.textContent = '';
  form.reset();
  if (video) for (const input of form.querySelectorAll('input')) input.value = video[input.name];
  title.textContent = video ? `Edytuj film #${video.number}` : 'Dodaj film';
  cancelButton.hidden = !video;
  if (video) form.elements.views.focus();
}

async function save(send) {
  errorText.textContent = '';
  const buttons = form.querySelectorAll('button');
  for (const button of buttons) button.disabled = true;
  try {
    await send();
    onChange();
    return true;
  } catch (error) {
    errorText.textContent =
      error.code === '23505' ? 'Film o tym numerze już jest na liście. Użyj „Edytuj”.' : `Nie udało się zapisać. ${error.message}`;
    return false;
  } finally {
    for (const button of buttons) button.disabled = false;
  }
}
