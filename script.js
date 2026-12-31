const DATA_URL = "./registlet/registlet.json";

const levelSelect = document.querySelector("#level");
const keywordInput = document.querySelector("#keyword");
const countText = document.querySelector("#count");
const registletList = document.querySelector("#list");

async function fetchJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error fetching ${url}: ${response.status}`);
  }

  return response.json();
}

function formatText(text) {
  return text.replace(/`([^`]+)`/g, "<code>$1</code>");
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\w -]/g, "")
    .replaceAll(" ", "-");
}

function addLevelOptions(dungeons) {
  for (const dungeon of dungeons) {
    const label = `${dungeon.lv} - ${dungeon.map}`;
    levelSelect.add(new Option(label, dungeon.lv));
  }
}

function createCard(registlet) {
  const slug = toSlug(registlet.name);
  const note = registlet.note
    ? `<p><i>Note: ${formatText(registlet.note)}</i></p>`
    : "";
  const rarity = registlet.rarity ? `<br>Rarity: ${registlet.rarity}` : "";

  return `
    <article id="${slug}">
      <h2><a href="#${slug}">${registlet.name}</a></h2>
      <p>(Lv: ${formatLevels(registlet.lv)})</p>
      <div class="detail">
        <p>${formatText(registlet.detail)}</p>
        ${note}
      </div>
      <p>Max Level: ${registlet.max_lv}${rarity}</p>
    </article>
  `;
}

function showList(registlets) {
  const level = Number(levelSelect.value); // 0 = "All"
  const keyword = keywordInput.value.trim().toLowerCase();

  const found = registlets.filter((registlet) => {
    const matchLevel = level === 0 || registlet.lv.includes(level);
    const matchKeyword =
      registlet.name.toLowerCase().includes(keyword) ||
      registlet.detail.toLowerCase().includes(keyword);

    return matchLevel && matchKeyword;
  });

  countText.textContent = `Registlet found: ${found.length}`;
  registletList.innerHTML =
    found.map(createCard).join("") || "<p>NOT FOUND</p>";
}

let dungeonLevels = [];

// parameter = normal array, not nested
function formatLevels(levels) {
  const groups = []; // nested array, example once filled with data: [[10, 30, 50], [220]] or [[220], [290]]

  for (const lv of levels) {
    const group = groups.at(-1); // one of the nested array inside groups
    const previousLv = dungeonLevels[dungeonLevels.indexOf(lv) - 1];

    if (group && group.at(-1) === previousLv) {
      group.push(lv); // consecutive dungeon levels, go to this nested array inside groups
    } else {
      groups.push([lv]); // not consecutive, make new nested array inside groups
    }
  }

  return groups
    .map((group) =>
      group.length >= 3 ? `${group[0]} - ${group.at(-1)}` : group.join(", "),
    )
    .join(", ");
}

function debounce(fn, delay) {
  let timer;

  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

async function init() {
  let data;

  try {
    data = await fetchJSON(DATA_URL);
  } catch (error) {
    console.error(error);
    countText.textContent = "Failed to load the registlet data.";
    return;
  }

  function handleSearch() {
    showList(data.registlet);
    window.scrollTo(0, 0);
  }

  dungeonLevels = data.stoodie.map((dungeon) => dungeon.lv);
  addLevelOptions(data.stoodie);
  showList(data.registlet);

  levelSelect.addEventListener("input", handleSearch);
  keywordInput.addEventListener("input", debounce(handleSearch, 250));

  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

init();
