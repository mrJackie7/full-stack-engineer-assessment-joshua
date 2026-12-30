const form = document.getElementById('handover-form');
const status = document.getElementById('status');
const errorBox = document.getElementById('error');
const results = document.getElementById('results');
const warningsList = document.getElementById('warnings');
const dateInput = document.getElementById('morning-date');
let busy = false;
let retryAction = loadSample;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function setBusy(value, message) {
  busy = value;
  form.setAttribute('aria-busy', String(value));
  document.getElementById('generate').disabled = value;
  document.getElementById('load-sample').disabled = value;
  document.getElementById('retry').disabled = value;
  status.textContent = message;
}

function showError(error) {
  document.getElementById('error-text').textContent = error instanceof Error ? error.message : 'Request failed.';
  errorBox.hidden = false;
}

async function readResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    const details = Array.isArray(data.details) ? data.details.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('\n') : '';
    throw new Error(`${data.error || 'Request failed'}${details ? `\n${details}` : ''}`);
  }
  return data;
}

function render(data) {
  results.replaceChildren();
  warningsList.replaceChildren(...data.warnings.map(text => element('li', text)));
  document.getElementById('warnings-title').textContent = `Review flags (${data.warnings.length})`;
  document.getElementById('warnings-section').hidden = data.warnings.length === 0;
  const labels = { act: 'Act first', pending: 'Follow up', fyi: 'For awareness' };
  for (const priority of ['act', 'pending', 'fyi']) {
    const items = data.items.filter(item => item.priority === priority);
    if (!items.length) continue;
    const group = element('section', undefined, `group ${priority}`);
    group.append(element('h2', `${labels[priority]} · ${items.length}`));
    for (const item of items) {
      const card = element('article');
      card.append(element('h3', `${item.category}${item.room ? ` · Room ${item.room}` : ''}`));
      card.append(element('p', `${item.state.replaceAll('_', ' ')}${item.reviewRequired ? ' · Review flagged' : ''}`, 'state'));
      const latestSource = data.sources[item.refs.at(-1)];
      card.append(element('p', `Original entry · ${latestSource.context}`, 'source-context'));
      card.append(element('p', item.text, 'item-text'));
      const details = element('details');
      details.append(element('summary', `Inspect original evidence (${item.refs.length})`));
      for (const ref of item.refs) {
        const source = data.sources[ref];
        const block = element('div', undefined, 'source');
        block.append(element('p', `${ref} · ${source.context}`, 'source-context'));
        if (source.room || source.guest) block.append(element('p', [source.room ? `Room ${source.room}` : '', source.guest].filter(Boolean).join(' · ')));
        block.append(element('blockquote', source.text));
        details.append(block);
      }
      card.append(details);
      group.append(card);
    }
    results.append(group);
  }
  const coverage = document.getElementById('coverage');
  coverage.replaceChildren(...data.coverage.map(entry => element('li', `${entry.ref} · ${entry.disposition} · ${entry.reason}`)));
  document.getElementById('coverage-details').hidden = false;
}

async function generate() {
  if (busy) return;
  retryAction = generate;
  errorBox.hidden = true;
  results.replaceChildren();
  document.getElementById('warnings-section').hidden = true;
  document.getElementById('coverage-details').hidden = true;
  setBusy(true, 'Generating handover…');
  try {
    const request = {
      hotel: { id: document.getElementById('hotel-id').value, name: document.getElementById('hotel-name').value, timezone: document.getElementById('timezone').value },
      morningDate: dateInput.value,
      events: JSON.parse(document.getElementById('events').value),
      proseText: document.getElementById('prose').value,
    };
    const response = await fetch('/handover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal: AbortSignal.timeout(20000) });
    const data = await readResponse(response);
    render(data);
    setBusy(false, `${data.items.length} items for ${data.morningDate}. Shift cutoff is 07:00 ${request.hotel.timezone}.`);
  } catch (error) {
    setBusy(false, 'Handover could not be generated.');
    showError(error);
  }
}

async function loadSample() {
  if (busy) return;
  retryAction = loadSample;
  errorBox.hidden = true;
  setBusy(true, 'Loading sample input…');
  try {
    const sample = await readResponse(await fetch('/sample', { signal: AbortSignal.timeout(20000) }));
    document.getElementById('hotel-id').value = sample.hotel.id;
    document.getElementById('hotel-name').value = sample.hotel.name;
    document.getElementById('timezone').value = sample.hotel.timezone;
    document.getElementById('events').value = JSON.stringify(sample.events, null, 2);
    document.getElementById('prose').value = sample.proseText;
    const latest = sample.events.map(event => event.timestamp).sort().at(-1);
    if (!dateInput.value && latest) dateInput.value = latest.slice(0, 10);
    setBusy(false, 'Sample ready. Choose a morning and generate.');
  } catch (error) {
    setBusy(false, 'Sample could not be loaded.');
    showError(error);
  }
}

form.addEventListener('submit', event => { event.preventDefault(); generate(); });
document.getElementById('load-sample').addEventListener('click', loadSample);
document.getElementById('retry').addEventListener('click', () => retryAction());
loadSample();
