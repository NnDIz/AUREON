(() => {
  "use strict";
  const workspaces = [
    ["Главная","⌂"],["Контроль активности","◷"],["Управление Windows","◈"],["Доп. функции","✦"],["Контроль приложений","◉"],["Конвертер","⇄"],["Персонализация","✧"],["AUREON Vault","▣"],["Горячие клавиши","⌨"],
    ["Автозагрузка","↗"],["Производительность","⌁"],["Анализ дисков","▤"],
    ["Очистка ПК","⌫"],["Автоматизация","◇"],["Сеть","⌘"],
    ["Приложения","▦"],["AI-ассистент AUREON","◎"],["Восстановление данных","↶"],
    ["Диагностика","⌕"],["Резервные копии","⤺"],["Файловый менеджер","▧"],
    ["Безопасность","⬡"],["Питание","ϟ"],["Органайзер и профили","▣"],
    ["Уведомления и события","◉"],["Инструменты разработчика","</>"],["Расширения и настройки","⚙"]
  ];
  const navigation=document.getElementById("navigation");
  const title=document.getElementById("page-title");
  const panelTitle=document.getElementById("panel-title");
  const description=document.getElementById("panel-description");

  function selectWorkspace(name){
    title.textContent=name;
    panelTitle.textContent=name==="Главная"?"Добро пожаловать в AUREON":name;
    description.textContent=name==="Главная"
      ?"Оболочка приложения готова. Функции Windows будут подключаться через защищённый интерфейс C++ с подтверждением действий, меняющих систему."
      :"Раздел «"+name+"» добавлен в навигацию. Его реальные функции будут подключены отдельным проверяемым модулем.";
    navigation.querySelectorAll(".nav-item").forEach(button=>{
      const active=button.dataset.workspace===name;
      button.classList.toggle("active",active);
      button.setAttribute("aria-current",active?"page":"false");
    });
  }

  for(const [name,icon] of workspaces){
    const button=document.createElement("button");
    button.type="button";
    button.className="nav-item";
    button.dataset.workspace=name;
    const glyph=document.createElement("span");
    glyph.className="nav-icon";
    glyph.setAttribute("aria-hidden","true");
    glyph.textContent=icon;
    const label=document.createElement("span");
    label.textContent=name;
    button.append(glyph,label);
    button.addEventListener("click",()=>selectWorkspace(name));
    navigation.appendChild(button);
  }

  // Native actions stay unavailable until the C++ permission and audit layers exist.
  if(window.chrome&&window.chrome.webview){
    window.chrome.webview.postMessage({type:"ui-ready",version:"0.2.0"});
  }
  selectWorkspace("Главная");
})();
