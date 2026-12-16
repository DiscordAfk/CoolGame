const find = selector => document.querySelector(selector);
const popup = find('#popup'), content = find('#content');
find('#close').onclick = () => popup.close();

// Галерея из пяти кадров Unity
const titles = ['Главное меню','Выбор действия','Пример на сложение','Поражение','Победа'];
titles.forEach((title,index)=>{
  const card = document.createElement('button');
  card.innerHTML = '<img alt="" src="images/'+(index+1)+'.webp">'+title;
  card.onclick = () => showSlide(index);
  find('#grid').append(card);
});

let slide = 0;
function showSlide(index) {
  slide = (index + titles.length) % titles.length;
  content.innerHTML = `<img src="images/${slide+1}.webp" alt="${titles[slide]}">
    <div class="pager"><button aria-label="Назад">←</button>
    <div aria-live="polite">${titles[slide]} · ${slide+1} / ${titles.length}</div>
    <button aria-label="Вперёд">→</button></div>`;
  find('.pager button:first-child').onclick = () => showSlide(slide-1);
  find('.pager button:last-child').onclick = () => showSlide(slide+1);
  if (!popup.open) popup.showModal();
}
popup.onkeydown = event => {
  if (!find('.pager')) return;
  if (event.key === 'ArrowLeft') showSlide(slide-1);
  if (event.key === 'ArrowRight') showSlide(slide+1);
};

// Отдельная веб-версия раунда
const tasks = {
  '+': [[2,2],[5,4],[8,7],[13,9],[26,15]],
  '−': [[4,1],[9,4],[16,8],[23,7],[41,19]],
  '×': [[2,3],[4,2],[5,5],[6,7],[9,8]],
  '÷': [[6,2],[12,3],[25,5],[42,7],[72,9]]
};
function choose(){
  content.innerHTML = '<h3>Выбери действие</h3><div class="actions"></div>';
  for(const sign of Object.keys(tasks)){
    const button = document.createElement('button');
    const names = {'+':'Сложение','−':'Вычитание','×':'Умножение','÷':'Деление'};
    button.innerHTML = sign+'<small>'+names[sign]+'</small>';
    button.onclick = () => round(sign,0);
    find('.actions').append(button);
  }
  if(!popup.open) popup.showModal();
}
find('#play').onclick = choose;
function round(sign,score){
  const [a,b] = tasks[sign][score];
  const result = {'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[sign];
  content.innerHTML = '<b>Пример '+(score+1)+' из 5</b><progress aria-label="Решено" max="5" value="'+score+'"></progress><h2>'+a+' '+sign+' '+b+' = ?</h2><form><input aria-label="Ответ" type="number" required inputmode="numeric"><button>Проверить</button></form>';
  const answer = find('dialog input');
  answer.focus();
  find('dialog form').onsubmit = event => {
    event.preventDefault();
    const correct = answer.valueAsNumber === result;
    if (correct) score++;
    if (correct && score < 5) return round(sign,score);
    const stars = [0,1,1,2,2,3][score];
    // Сохранение лучшего результата
    const recordKey = 'bestScore_' + sign;
    const oldRecord = Number(localStorage.getItem(recordKey)) || 0;

    const bestScore = Math.max(score, oldRecord);
    const newRecord = score > oldRecord;

    localStorage.setItem(recordKey, bestScore);

    const bestStars = [0,1,1,2,2,3][bestScore];
    content.innerHTML = `
    <h3>${correct ? 'Победа!' : 'Попробуй ещё!'}</h3>

    <div class="current-result">
      <p>Твой результат</p>
      <div class="result-stars">
        ${'★'.repeat(stars)}${'☆'.repeat(3-stars)}
      </div>
      <p>${score} из 5</p>
    </div>

    <div class="best-result">
      <h4>🏆 Лучший результат</h4>
      <div class="result-stars">
        ${'★'.repeat(bestStars)}${'☆'.repeat(3-bestStars)}
      </div>
      <p>${bestScore} из 5</p>
      ${newRecord ? '<strong>Новый рекорд!</strong>' : ''}
    </div>

    <button>Ещё раз</button>
  `;
    find('#content button').onclick = choose;
  };
}

// Сообщение остаётся на устройстве до ручной отправки
const feedback = find('#feedback');
const promptText = find('#hint').textContent;
feedback.oninput = () => {
  find('#draft').hidden = true;
  find('#draft textarea').value = '';
  find('#hint').textContent = promptText;
};
feedback.onsubmit = event => {
  event.preventDefault();
  const fields = new FormData(feedback);
  if (!fields.get('author').trim() || !fields.get('message').trim()) {
    find('#hint').textContent = 'Заполни имя и сообщение.';
    return;
  }
  find('#draft textarea').value = fields.get('author')+' ('+fields.get('email')+')\n'+fields.get('message');
  find('#draft').hidden = false;
  find('#hint').textContent = 'Скопируй текст и отправь его в Telegram. Можно удалить email перед отправкой.';
  find('#draft textarea').select();
};
find('#copy').onclick = async () => {
  const box = find('#draft textarea');
  try {
    await navigator.clipboard.writeText(box.value);
    find('#hint').textContent = 'Скопировано. Вставь текст в чат Telegram и проверь перед отправкой.';
  } catch {
    box.select();
    find('#hint').textContent = 'Текст выделен. Выбери «Копировать» или нажми Ctrl+C.';
  }
};
