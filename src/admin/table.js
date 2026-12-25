import { element } from './format.js';

// Tabela z sortowaniem. columns: [{ label, value(row), text(row) }], bez value kolumna się nie sortuje.
// Zwraca funkcję, która podmienia wiersze i zachowuje wybrane sortowanie.
export function createTable(table, columns, emptyText) {
  let rows = [];
  let sorted = null; // { column, descending }

  const head = element('thead');
  const body = element('tbody');
  const headRow = element('tr');
  head.append(headRow);
  table.append(head, body);

  for (const column of columns) {
    const cell = element('th');
    cell.scope = 'col';
    if (column.value) {
      const button = element('button', '', column.label);
      button.type = 'button';
      button.addEventListener('click', () => {
        sorted = { column, descending: sorted?.column === column ? !sorted.descending : true };
        draw();
      });
      cell.append(button);
    } else {
      cell.textContent = column.label;
    }
    headRow.append(cell);
  }

  function draw() {
    columns.forEach((column, index) => {
      const cell = headRow.children[index];
      const isSorted = sorted?.column === column;
      if (isSorted) cell.setAttribute('aria-sort', sorted.descending ? 'descending' : 'ascending');
      else cell.removeAttribute('aria-sort');
      if (column.value) {
        cell.firstChild.textContent = column.label + (isSorted ? (sorted.descending ? ' ↓' : ' ↑') : '');
      }
    });

    const list = sorted ? [...rows].sort(compare) : rows;
    body.replaceChildren(
      ...list.map((row) => {
        const line = element('tr');
        for (const column of columns) {
          const cell = element('td');
          cell.append(column.text(row));
          line.append(cell);
        }
        return line;
      }),
    );
    if (!rows.length) {
      const cell = element('td', '', emptyText);
      cell.colSpan = columns.length;
      const line = element('tr');
      line.append(cell);
      body.append(line);
    }
  }

  function compare(a, b) {
    const first = sorted.column.value(a) ?? '';
    const second = sorted.column.value(b) ?? '';
    const order =
      typeof first === 'number' && typeof second === 'number'
        ? first - second
        : String(first).localeCompare(String(second), 'pl', { numeric: true });
    return sorted.descending ? -order : order;
  }

  return (newRows) => {
    rows = newRows;
    draw();
  };
}
