const verses = [
  { surah: "Al-Fatihah", ayah: "1", text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translation: "All praise is for Allah—Lord of all worlds." },
  { surah: "Al-Baqarah", ayah: "255", text: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ", translation: "Allah—there is no god but He—the Ever-Living, the Sustainer of all existence." },
  { surah: "Al-Ikhlas", ayah: "1", text: "قُلْ هُوَ اللَّهُ أَحَدٌ", translation: "Say, 'He is Allah, [who is] One.'" },
  { surah: "Al-Falaq", ayah: "1", text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translation: "Say, 'I seek refuge in the Lord of daybreak.'" },
  { surah: "An-Nas", ayah: "1", text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", translation: "Say, 'I seek refuge in the Lord of mankind.'" },
  { surah: "Al-Mulk", ayah: "1", text: "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ", translation: "Blessed is He in whose hand is dominion." },
  { surah: "Ar-Rahman", ayah: "13", text: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ", translation: "So which of your Lord's favors would you deny?" },
  { surah: "Ad-Duha", ayah: "5", text: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَى", translation: "And your Lord is going to give you, and you will be satisfied." },
  { surah: "Al-Qadr", ayah: "1", text: "إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ", translation: "Indeed We sent it down during the Night of Decree." },
  { surah: "Yaseen", ayah: "58", text: "سَلَٰمٌ قَوْلًا مِن رَّبٍّ رَّحِيمٍ", translation: "Peace— a word from a Merciful Lord." }
];

const verseTextEl = document.getElementById('verseText');
const surahNameEl = document.getElementById('surahName');
const ayahNumberEl = document.getElementById('ayahNumber');
const tileGrid = document.getElementById('tileGrid');
const dropZone = document.getElementById('dropZone');
const checkBtn = document.getElementById('checkBtn');
const nextBtn = document.getElementById('nextBtn');
const resultPanel = document.getElementById('resultPanel');
const calligraphyArt = document.getElementById('calligraphyArt');
const translationText = document.getElementById('translationText');
const verseCount = document.getElementById('verse-count');

let currentIndex = 0;
let currentOrder = [];
let draggedWord = null;

function updateVerse() {
  const verse = verses[currentIndex];
  surahNameEl.textContent = verse.surah;
  ayahNumberEl.textContent = verse.ayah;
  verseTextEl.textContent = verse.text;
  verseCount.textContent = `Verse ${currentIndex + 1} of ${verses.length}`;

  const words = verse.text.split(' ');
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  currentOrder = [];

  dropZone.innerHTML = '<p class="drop-hint">Drop words here in order</p>';
  tileGrid.innerHTML = '';
  resultPanel.style.display = 'none';

  shuffled.forEach((word, i) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.textContent = word;
    tile.setAttribute('draggable', 'true');
    tile.dataset.word = word;
    tile.dataset.index = i;

    tile.addEventListener('dragstart', (e) => {
      draggedWord = word;
      tile.classList.add('dragging');
      e.dataTransfer.setData('text/plain', word);
      e.dataTransfer.effectAllowed = 'move';
    });
    tile.addEventListener('dragend', () => {
      draggedWord = null;
      tile.classList.remove('dragging');
    });

    tileGrid.appendChild(tile);
  });
}

function createDropTile(word) {
  const tile = document.createElement('div');
  tile.className = 'tile';
  tile.textContent = word;
  tile.dataset.word = word;
  tile.addEventListener('dragstart', (e) => {
    draggedWord = word;
    e.dataTransfer.setData('text/plain', word);
    e.dataTransfer.effectAllowed = 'move';
  });
  tile.addEventListener('dblclick', () => {
    returnToPool(word);
  });
  tile.setAttribute('draggable', 'true');
  return tile;
}

function returnToPool(word) {
  const matching = dropZone.querySelector(`[data-word='${CSS.escape(word)}']`);
  if (!matching) return;
  const index = currentOrder.indexOf(word);
  if (index > -1) currentOrder.splice(index, 1);
  matching.remove();
  const poolTile = document.createElement('div');
  poolTile.className = 'tile';
  poolTile.textContent = word;
  poolTile.dataset.word = word;
  poolTile.setAttribute('draggable', 'true');
  poolTile.addEventListener('dragstart', (e) => {
    draggedWord = word;
    e.dataTransfer.setData('text/plain', word);
  });
  tileGrid.appendChild(poolTile);
}

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('dragover');
});
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');

  const word = e.dataTransfer.getData('text/plain') || draggedWord;
  if (!word) return;

  // Remove from tile pool if exists
  const poolTile = tileGrid.querySelector(`[data-word='${CSS.escape(word)}']`);
  if (poolTile) poolTile.remove();

  const newTile = createDropTile(word);
  dropZone.appendChild(newTile);
  currentOrder.push(word);
  if (dropZone.querySelector('.drop-hint')) {
    const hint = dropZone.querySelector('.drop-hint');
    if (hint) hint.remove();
  }
});

checkBtn.addEventListener('click', () => {
  const verse = verses[currentIndex];
  const targetWords = verse.text.split(' ');
  if (currentOrder.length !== targetWords.length) {
    alert('Please place all words in the drop zone before checking.');
    return;
  }

  const answer = currentOrder.join(' ');
  if (answer === targetWords.join(' ')) {
    showResult(verse);
  } else {
    alert('Not quite correct yet. Try again!');
  }
});

nextBtn.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % verses.length;
  updateVerse();
});

function showResult(verse) {
  resultPanel.style.display = 'block';
  calligraphyArt.textContent = verse.text;
  translationText.textContent = verse.translation;
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

updateVerse();
