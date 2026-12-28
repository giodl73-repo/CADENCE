const input = document.getElementById("history-search");
const count = document.getElementById("history-count");
const rows = [...document.querySelectorAll("main table tbody tr")]
  .map(row => [row, row.textContent.toLowerCase()]);

function update() {
  const words = input.value.toLowerCase().trim().split(/\s+/);
  let visible = 0;
  for (const [row, content] of rows) {
    row.hidden = !words.every(word => content.includes(word));
    if (!row.hidden) visible++;
  }
  count.textContent = `${visible} of ${rows.length} entries`;
}

input.addEventListener("input", update);
update();
