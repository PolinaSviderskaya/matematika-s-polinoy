const STORE_KEY = 'polina_scrapbook_tests_v1';
function getTests(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'[]')}catch{return []}}
function saveTests(tests){localStorage.setItem(STORE_KEY,JSON.stringify(tests))}
function renderTestList(){
 const host=document.getElementById('test-list'); if(!host)return;
 const tests=getTests();
 if(!tests.length){host.innerHTML='<article class="test-item"><h2>Пока нет тестов</h2><p>Создай первый тест, добавив вопросы и варианты ответов.</p></article>';return}
 host.innerHTML=tests.map(t=>`<article class="test-item"><h2>${escapeHTML(t.title)}</h2><p>${escapeHTML(t.description||'Математическая тренировка')} · ${t.questions.length} вопросов</p><a href="test-pass.html?id=${encodeURIComponent(t.id)}">Пройти тест →</a></article>`).join('');
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function initBuilder(){
 const host=document.getElementById('questions');let count=0;
 function addQuestion(){count++;const box=document.createElement('section');box.className='question-editor';box.dataset.question='';box.innerHTML=`<h3>Вопрос ${count}</h3><label>Текст вопроса<input class="q-text" required placeholder="Введите вопрос"></label><div class="options"></div><button type="button" class="button button-outline add-option">＋ Вариант ответа</button><label>Номер правильного варианта (начиная с 1)<input class="q-correct" type="number" min="1" value="1" required></label>`;host.appendChild(box);const opts=box.querySelector('.options');for(let i=0;i<2;i++)addOption(opts);box.querySelector('.add-option').addEventListener('click',()=>addOption(opts));}
 function addOption(host){const row=document.createElement('div');row.className='option-row';row.innerHTML='<input class="q-option" required placeholder="Вариант ответа"><button type="button" aria-label="Удалить вариант">×</button>';row.querySelector('button').onclick=()=>row.remove();host.appendChild(row)}
 document.getElementById('add-question').addEventListener('click',addQuestion);
 addQuestion();
 document.getElementById('create-test-form').addEventListener('submit',e=>{e.preventDefault();const questions=[...host.querySelectorAll('.question-editor')].map(q=>({text:q.querySelector('.q-text').value.trim(),options:[...q.querySelectorAll('.q-option')].map(x=>x.value.trim()).filter(Boolean),correct:Number(q.querySelector('.q-correct').value)-1}));if(questions.some(q=>!q.text||q.options.length<2||q.correct<0||q.correct>=q.options.length)){alert('Проверь вопросы: нужно минимум два варианта и корректный номер правильного ответа.');return}const tests=getTests();tests.push({id:Date.now().toString(36),title:document.getElementById('test-title').value.trim(),description:document.getElementById('test-description').value.trim(),questions});saveTests(tests);location.href='tests.html';});
}
function initQuiz(){
 const id=new URLSearchParams(location.search).get('id');const test=getTests().find(t=>t.id===id);const form=document.getElementById('quiz-form');
 if(!test){form.innerHTML='<p>Тест не найден. Вернись к списку тестов.</p><a href="tests.html">Все тесты →</a>';return}
 document.getElementById('quiz-title').textContent=test.title;document.getElementById('quiz-description').textContent=test.description||'Выбери правильный ответ в каждом вопросе.';
 form.innerHTML=test.questions.map((q,i)=>`<section class="quiz-question"><h3>${i+1}. ${escapeHTML(q.text)}</h3>${q.options.map((o,j)=>`<label class="quiz-option"><input type="radio" name="q${i}" value="${j}" required> ${escapeHTML(o)}</label>`).join('')}</section>`).join('')+'<button class="button button-red" type="submit">Проверить ответы ↗</button>';
 form.addEventListener('submit',e=>{e.preventDefault();let score=0;test.questions.forEach((q,i)=>{const picked=form.querySelector(`input[name="q${i}"]:checked`);if(picked&&Number(picked.value)===q.correct)score++});const percent=Math.round(score/test.questions.length*100);document.getElementById('quiz-result').className='quiz-result';document.getElementById('quiz-result').textContent=`Твой результат: ${score} из ${test.questions.length} (${percent}%). ${percent>=80?'Отличная работа!':percent>=50?'Хорошее начало — продолжай тренироваться!':'Не сдавайся: разберём ошибки и попробуем ещё раз!'}`;});
}
