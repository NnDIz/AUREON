(function () {
  "use strict";
  const catalog = {
    "Длина": [["мм",0.001],["см",0.01],["м",1],["км",1000],["дюйм",0.0254],["фут",0.3048],["миля",1609.344]],
    "Площадь": [["мм²",0.000001],["см²",0.0001],["м²",1],["га",10000],["км²",1000000],["акр",4046.8564224]],
    "Масса": [["мг",0.000001],["г",0.001],["кг",1],["т",1000],["унция",0.028349523125],["фунт",0.45359237]],
    "Объём": [["мл",0.001],["л",1],["м³",1000],["ч. ложка",0.00492892159375],["ст. ложка",0.01478676478125],["галлон США",3.785411784]],
    "Температура": [["°C",1,0],["°F",0.5555555555555556,-17.77777777777778],["K",1,-273.15]],
    "Скорость": [["м/с",1],["км/ч",0.2777777777777778],["миль/ч",0.44704],["узел",0.5144444444444445]],
    "Время": [["мс",0.001],["с",1],["мин",60],["ч",3600],["сутки",86400],["неделя",604800]],
    "Давление": [["Па",1],["кПа",1000],["бар",100000],["атм",101325],["мм рт. ст.",133.322387415]],
    "Энергия": [["Дж",1],["кДж",1000],["кал",4.184],["ккал",4184],["Вт·ч",3600],["кВт·ч",3600000]],
    "Мощность": [["Вт",1],["кВт",1000],["МВт",1000000],["л. с.",735.49875]],
    "Размер данных": [["Б",1],["кБ",1000],["МБ",1000000],["ГБ",1000000000],["КиБ",1024],["МиБ",1048576],["ГиБ",1073741824]],
    "Скорость передачи": [["бит/с",0.125],["кбит/с",125],["Мбит/с",125000],["Гбит/с",125000000],["КБ/с",1000],["МБ/с",1000000]]
  };
  function render(host, escape, notify) {
    let category="Длина", from="км", to="м", raw="1", precision=4;
    host.innerHTML =
      '<section class="workspace-intro"><div class="workspace-icon">⇄</div><div class="workspace-copy"><div class="eyebrow">AUREON / PRECISION TOOLS</div><h2>Конвертер величин</h2><p>Быстрый локальный перевод единиц измерения без интернета. Формулы учитывают разные системы единиц и смещение температуры.</p></div><span class="workspace-status">LOCAL · READY</span></section>' +
      '<section class="converter-panel"><div class="converter-toolbar"><label>Категория<select id="cv-category">' + Object.keys(catalog).map(x=>'<option>'+escape(x)+'</option>').join("") + '</select></label><label>Точность<select id="cv-precision"><option value="2">2 знака</option><option value="4" selected>4 знака</option><option value="6">6 знаков</option><option value="8">8 знаков</option></select></label></div>' +
      '<div class="converter-flow"><label class="converter-value-card"><span>ИЗ ЧЕГО</span><input id="cv-input" type="text" inputmode="decimal" value="1" autocomplete="off"><select id="cv-from"></select></label><button type="button" id="cv-swap" class="converter-swap" aria-label="Поменять единицы местами">⇄</button><label class="converter-value-card converter-result-card"><span>РЕЗУЛЬТАТ</span><output id="cv-output">1000</output><select id="cv-to"></select></label></div>' +
      '<div class="converter-result-footer"><span id="cv-formula">1 км = 1000 м</span><button type="button" id="cv-copy" class="converter-copy">Копировать результат</button></div></section>' +
      '<section class="converter-categories"><div class="section-heading"><div><div class="eyebrow">БЫСТРЫЙ ВЫБОР</div><h2>Категории</h2></div><span class="section-hint">12 групп измерений</span></div><div class="converter-category-grid">' + Object.keys(catalog).map(x=>'<button type="button" class="converter-category-chip" data-cv-category="'+escape(x)+'">'+escape(x)+'</button>').join("") + '</div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Точность пересчёта</strong><p>Для температуры применяется отдельная формула со смещением. Размеры данных разделяют десятичные единицы (кБ, МБ, ГБ) и двоичные (КиБ, МиБ, ГиБ). Округление меняет только отображение результата.</p></div></section>';
    const categoryEl=host.querySelector("#cv-category"), fromEl=host.querySelector("#cv-from"), toEl=host.querySelector("#cv-to");
    const inputEl=host.querySelector("#cv-input"), outputEl=host.querySelector("#cv-output"), formulaEl=host.querySelector("#cv-formula");
    const units=()=>catalog[category];
    function fill() {
      const html=units().map(u=>'<option value="'+escape(u[0])+'">'+escape(u[0])+'</option>').join("");
      fromEl.innerHTML=html; toEl.innerHTML=html; fromEl.value=from; toEl.value=to;
    }
    function calculate() {
      const n=Number(String(raw).trim().replace(",","."));
      const a=units().find(u=>u[0]===from), b=units().find(u=>u[0]===to);
      if(String(raw).trim()===""||!Number.isFinite(n)||!a||!b){outputEl.textContent="—";formulaEl.textContent="Введите корректное число";return;}
      const result=(n*Number(a[1])+Number(a[2]||0)-Number(b[2]||0))/Number(b[1]);
      if(!Number.isFinite(result)){outputEl.textContent="—";formulaEl.textContent="Не удалось выполнить пересчёт";return;}
      const fmt=x=>new Intl.NumberFormat("ru-RU",{maximumFractionDigits:precision}).format(x);
      outputEl.textContent=fmt(result); outputEl.dataset.value=String(result);
      formulaEl.textContent=fmt(n)+" "+from+" = "+fmt(result)+" "+to;
    }
    function setCategory(next) {
      if(!catalog[next])return;
      category=next; from=catalog[next][0][0]; to=catalog[next][1][0];
      categoryEl.value=category; fill(); calculate();
      host.querySelectorAll("[data-cv-category]").forEach(b=>b.classList.toggle("active",b.dataset.cvCategory===category));
    }
    categoryEl.addEventListener("change",()=>setCategory(categoryEl.value));
    fromEl.addEventListener("change",()=>{from=fromEl.value;calculate();});
    toEl.addEventListener("change",()=>{to=toEl.value;calculate();});
    inputEl.addEventListener("input",()=>{raw=inputEl.value;calculate();});
    host.querySelector("#cv-precision").addEventListener("change",e=>{precision=Number(e.target.value);calculate();});
    host.querySelector("#cv-swap").addEventListener("click",()=>{const old=from;from=to;to=old;fill();calculate();});
    host.querySelector("#cv-copy").addEventListener("click",async()=>{
      if(outputEl.textContent==="—"){notify("Сначала введи корректное значение.");return;}
      try{await navigator.clipboard.writeText(outputEl.textContent);notify("Результат скопирован.");}
      catch(_){notify("Не удалось получить доступ к буферу обмена.");}
    });
    host.querySelectorAll("[data-cv-category]").forEach(b=>b.addEventListener("click",()=>setCategory(b.dataset.cvCategory)));
    fill(); calculate(); setCategory("Длина");
  }
  window.AureonConverter={render:render};
})();