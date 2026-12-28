(() => {
  "use strict";

  const groups = [
    { title: "ОСНОВНОЕ", items: [
      ["Главная", "⌂", "overview"],
      ["Погода", "☼", "weather"],
      ["Контроль активности", "◷", "activity"],
      ["Управление Windows", "◈", "system"],
      ["Производительность", "⌁", "performance"],
      ["Диагностика", "⌕", "diagnostics"]
    ]},
    { title: "УПРАВЛЕНИЕ", items: [
      ["Контроль приложений", "◉", "app-control"],
      ["Приложения", "▦", "apps"],
      ["Автозагрузка", "↗", "startup"],
      ["Службы Windows", "⚙", "services"],
      ["Горячие клавиши", "⌨", "hotkeys"],
      ["Автоматизация", "◇", "automation"]
    ]},
    { title: "ФАЙЛЫ И ОБСЛУЖИВАНИЕ", items: [
      ["Конвертер", "⇄", "converter"],
      ["Анализ дисков", "▤", "disks"],
      ["Очистка ПК", "⌫", "cleaner"],
      ["Файловый менеджер", "▧", "files"],
      ["Восстановление данных", "↶", "recovery"],
      ["Резервные копии", "⤺", "backup"]
    ]},
    { title: "ПЕРСОНАЛИЗАЦИЯ И БЕЗОПАСНОСТЬ", items: [
      ["Персонализация", "✧", "personalization"],
      ["Питание", "ϟ", "power"],
      ["Сеть", "⌘", "network"],
      ["Безопасность", "⬡", "security"],
      ["AUREON Vault", "▣", "vault"]
    ]},
    { title: "РАСШИРЕНИЯ", items: [
      ["AI-ассистент AUREON", "◎", "assistant"],
      ["Органайзер и профили", "▣", "profiles"],
      ["Уведомления и события", "◌", "events"],
      ["Инструменты разработчика", "</>", "developer"],
      ["Расширения и настройки", "⚙", "settings"],
      ["Доп. функции", "✦", "extras"]
    ]}
  ];

  const descriptions = {
    "Погода": ["Погодный центр для любого города", "Ищите города по всему миру и смотрите текущие условия, почасовой и дневной прогноз, осадки, порывы ветра, восход и закат солнца.", ["Поиск города по названию и стране","Текущая погода и ощущаемая температура","Почасовой прогноз и вероятность осадков","Количество осадков и тип осадков","Скорость и порывы ветра, направление","Восход, закат и длина светового дня","Влажность, давление, облачность и УФ-индекс","Избранные города и единицы измерения"]],
    "Контроль активности": ["История использования компьютера", "Учитывайте время в приложениях, изучайте активность по часам и управляйте локальной историей.", ["Хронология активности","Статистика приложений","Категории и цели","Экспорт отчётов"]],
    "Управление Windows": ["Настройки и системные компоненты", "Единая точка доступа к настройкам Windows, системным параметрам и административным инструментам.", ["Системная информация","Параметры Windows","Компоненты системы","Быстрые действия"]],
    "Производительность": ["Мониторинг ресурсов ПК", "Нагрузка процессора, оперативная память, графика, накопители и динамика использования ресурсов.", ["CPU и RAM","GPU и накопители","История нагрузки","Процессы и ресурсы"]],
    "Диагностика": ["Проверка состояния компьютера", "Сбор диагностических сведений, поиск распространённых проблем и формирование понятных отчётов.", ["Состояние Windows","Проверка компонентов","Системные журналы","Отчёты диагностики"]],
    "Контроль приложений": ["Зависшие программы и блокировки файлов", "Поиск неотвечающих приложений и определение процессов, которые мешают удалить или изменить файл.", ["Зависшие окна","Кто использует файл","Безопасное завершение","История операций"]],
    "Приложения": ["Управление установленными программами", "Каталог приложений, сведения об установке, запуск и безопасное удаление поддерживаемых программ.", ["Список программ","Источники установки","Запуск и ярлыки","Удаление приложений"]],
    "Автозагрузка": ["Что запускается вместе с Windows", "Просматривайте источники автозапуска и управляйте запуском программ после входа в систему.", ["Приложения автозагрузки","Задержка запуска","Расположение записи","История изменений"]],
    "Службы Windows": ["Системные службы", "Просмотр состояния служб и безопасное управление ими с объяснением последствий.", ["Список служб","Состояние и тип запуска","Зависимости","Контроль изменений"]],
    "Горячие клавиши": ["Каталог и собственные сочетания", "Ищите сочетания Windows и приложений, создавайте собственные команды AUREON и проверяйте конфликты.", ["Каталог Windows","Сочетания AUREON","Свои комбинации","Конфликты и ошибки"]],
    "Автоматизация": ["Сценарии управления ПК", "Создавайте последовательности действий, условия и триггеры с предварительной проверкой.", ["Конструктор сценариев","Триггеры и условия","Расписание","Журнал выполнения"]],
    "Конвертер": ["Конвертация и обработка файлов", "Преобразуйте изображения, видео, аудио, документы, архивы и структурированные данные.", ["Форматы и конвертация","Качество и сжатие","Удаление фона","Очередь и история"]],
    "Анализ дисков": ["Карта занятого пространства", "Находите крупные папки и файлы, изучайте распределение места и готовьте безопасную очистку.", ["Карта диска","Крупные файлы","Дерево каталогов","Дубликаты"]],
    "Очистка ПК": ["Безопасное освобождение места", "Анализируйте временные файлы и кэш, предварительно просматривайте результат и контролируйте очистку.", ["Быстрая очистка","Глубокий анализ","Предпросмотр удаления","История очистки"]],
    "Файловый менеджер": ["Файлы и папки в одном окне", "Управляйте файлами, используйте быстрый поиск и выполняйте операции с понятными подтверждениями.", ["Обзор дисков","Файловые операции","Поиск","Избранные папки"]],
    "Восстановление данных": ["Поиск удалённых файлов", "Сканирование поддерживаемых файловых систем и восстановление на другой накопитель.", ["Быстрое сканирование","Глубокое сканирование","Предпросмотр","Восстановление на другой диск"]],
    "Резервные копии": ["Защита важных данных и настроек", "Создавайте резервные копии выбранных данных и восстанавливайте их после проверки.", ["Профили резервирования","Расписание","История копий","Восстановление"]],
    "Персонализация": ["Рабочий стол и внешний вид Windows", "Управляйте обоями, темами и параметрами оформления из единого пространства.", ["Живые обои","Темы и цвета","Рабочий стол","Экран блокировки"]],
    "Питание": ["Энергопотребление и режимы работы", "Переключайте профили питания и анализируйте влияние настроек на производительность.", ["Профили питания","Экран и сон","Энергопотребление","Быстрые режимы"]],
    "Сеть": ["Сетевые подключения и диагностика", "Просматривайте адаптеры, проверяйте подключение и анализируйте основные сетевые параметры.", ["Сетевые адаптеры","Подключения","DNS и IP","Диагностика сети"]],
    "Безопасность": ["Контроль безопасности Windows", "Проверяйте важные настройки, разрешения, автозагрузку и подозрительные изменения.", ["Состояние защиты","Разрешения","Проверка автозапуска","Журнал безопасности"]],
    "AUREON Vault": ["Локальное защищённое хранилище", "Храните учётные данные локально. Доступ к секретам должен проходить через Windows Hello и явное подтверждение.", ["Зашифрованное хранилище","Windows Hello","Браузерное расширение","Журнал доступа"]],
    "AI-ассистент AUREON": ["Управление компьютером на естественном языке", "Ассистент сможет объяснять состояние системы и предлагать действия, которые пользователь предварительно подтверждает.", ["Текстовые команды","Голосовой ввод","План действий","Подтверждение операций"]],
    "Органайзер и профили": ["Наборы настроек под разные задачи", "Сохраняйте профили системы и переключайтесь между рабочими конфигурациями.", ["Профили ПК","Наборы настроек","Быстрое переключение","Импорт и экспорт"]],
    "Уведомления и события": ["Единая история событий", "Собирайте важные уведомления модулей, ошибки и результаты операций в одном журнале.", ["Центр уведомлений","События системы","Ошибки модулей","Фильтры и поиск"]],
    "Инструменты разработчика": ["Диагностика и техническая информация", "Инструменты для просмотра логов, проверки модулей и анализа работы самого AUREON.", ["Журнал приложения","Состояние модулей","Диагностический экспорт","Информация о сборке"]],
    "Расширения и настройки": ["Настройка AUREON", "Управляйте поведением приложения, локальными данными, обновлениями и подключаемыми расширениями.", ["Общие настройки","Модули и расширения","Обновления","Резервирование настроек"]],
    "Доп. функции": ["Дополнительные инструменты", "Вспомогательные возможности, которые расширяют управление Windows и обслуживание компьютера.", ["Контроль приложений","Горячие клавиши","Конвертер","Новые инструменты"]]
  };

  const statusByWorkspace = {
    "Главная": "Интерфейс",
    "Погода": "Спецификация",
    "Контроль активности": "Планируется",
    "Управление Windows": "Планируется",
    "Производительность": "Планируется",
    "Диагностика": "Планируется",
    "Контроль приложений": "Спецификация",
    "Горячие клавиши": "Спецификация",
    "AUREON Vault": "Спецификация",
    "Конвертер": "Спецификация"
  };

  const navigation = document.getElementById("navigation");
  const content = document.getElementById("page-content");
  const pageTitle = document.getElementById("page-title");
  const breadcrumb = document.getElementById("breadcrumb");
  const search = document.getElementById("nav-search");
  const toastRegion = document.getElementById("toast-region");
  let activeWorkspace = "Главная";
  let toastTimer;

  const allItems = groups.flatMap(group => group.items);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

  function toast(message) {
    toastRegion.textContent = message;
    toastRegion.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastRegion.classList.remove("visible"), 2600);
  }

  function buildNavigation(filter = "") {
    navigation.replaceChildren();
    const query = filter.trim().toLocaleLowerCase("ru");
    for (const group of groups) {
      const matches = group.items.filter(([name]) => name.toLocaleLowerCase("ru").includes(query));
      if (!matches.length) continue;
      const heading = document.createElement("div");
      heading.className = "nav-group-title";
      heading.textContent = group.title;
      navigation.appendChild(heading);
      for (const [name, icon, key] of matches) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "nav-item" + (name === activeWorkspace ? " active" : "");
        button.dataset.workspace = name;
        button.setAttribute("aria-current", name === activeWorkspace ? "page" : "false");
        const glyph = document.createElement("span");
        glyph.className = "nav-icon";
        glyph.setAttribute("aria-hidden", "true");
        glyph.textContent = icon;
        const label = document.createElement("span");
        label.className = "nav-label";
        label.textContent = name;
        button.append(glyph, label);
        button.addEventListener("click", () => selectWorkspace(name));
        navigation.appendChild(button);
      }
    }
    if (!navigation.children.length) {
      const empty = document.createElement("div");
      empty.className = "nav-empty";
      empty.textContent = "Ничего не найдено";
      navigation.appendChild(empty);
    }
  }

  function card(title, description, status = "В плане") {
    return `<article class="feature-card"><div class="feature-card-top"><span class="feature-mark">✦</span><span class="feature-status">${esc(status)}</span></div><h3>${esc(title)}</h3><p>${esc(description)}</p></article>`;
  }

  function renderDashboard() {
    const quick = ["Контроль активности","Производительность","Очистка ПК","Конвертер","Контроль приложений","Персонализация"];
    content.innerHTML = `
      <section class="welcome-block">
        <div class="welcome-copy"><div class="eyebrow">ПЕРСОНАЛЬНЫЙ ЦЕНТР УПРАВЛЕНИЯ</div><h2>Всё под контролем.<br><span>В одном пространстве.</span></h2><p>AUREON объединяет управление Windows, обслуживание ПК, аналитику и автоматизацию. Выберите рабочее пространство, чтобы начать.</p></div>
        <div class="welcome-emblem"><div class="emblem-ring ring-a"></div><div class="emblem-ring ring-b"></div><div class="emblem-core">A</div><span class="emblem-caption">AUREON / CORE</span></div>
      </section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">СОСТОЯНИЕ СИСТЕМЫ</div><h2>Сводка компьютера</h2></div><span class="availability"><i></i> ОЖИДАЕТ ПОДКЛЮЧЕНИЯ</span></div>
        <div class="system-grid">
          <article class="system-card"><span class="system-icon">⌁</span><div class="system-name">Процессор</div><div class="system-value">—</div><div class="system-foot">Нет данных от системного модуля</div></article>
          <article class="system-card"><span class="system-icon">▤</span><div class="system-name">Оперативная память</div><div class="system-value">—</div><div class="system-foot">Мониторинг ещё не подключён</div></article>
          <article class="system-card"><span class="system-icon">◫</span><div class="system-name">Накопители</div><div class="system-value">—</div><div class="system-foot">Анализ дисков ещё не подключён</div></article>
          <article class="system-card"><span class="system-icon">⌘</span><div class="system-name">Сеть</div><div class="system-value">—</div><div class="system-foot">Сетевой монитор не подключён</div></article>
        </div>
      </section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">БЫСТРЫЙ ДОСТУП</div><h2>Рабочие пространства</h2></div><span class="section-hint">Выберите нужный инструмент</span></div>
        <div class="quick-grid">${quick.map(name => { const meta = descriptions[name]; return `<button class="quick-card" type="button" data-open="${esc(name)}"><span class="quick-arrow">↗</span><span class="quick-kicker">AUREON MODULE</span><strong>${esc(name)}</strong><span>${esc(meta ? meta[0] : "Открыть рабочее пространство")}</span></button>`; }).join("")}</div>
      </section>
      <section class="section-block foundation-block"><div class="section-heading"><div><div class="eyebrow">ПРОЕКТ</div><h2>Текущий статус основы</h2></div><span class="phase-label">PRE-ALPHA · 0.2.0</span></div>
        <div class="foundation-grid"><div class="foundation-item"><span class="foundation-check">✓</span><div><strong>WebView2 интерфейс</strong><small>Нативное окно и локальные UI-ресурсы</small></div><span class="foundation-state">ЕСТЬ</span></div><div class="foundation-item"><span class="foundation-check">✓</span><div><strong>Навигация рабочих пространств</strong><small>Группы разделов, поиск и отдельные экраны</small></div><span class="foundation-state">ЕСТЬ</span></div><div class="foundation-item"><span class="foundation-pending">○</span><div><strong>Системный C++ bridge</strong><small>Безопасный обмен командами и результатами</small></div><span class="foundation-state pending-text">В РАБОТЕ ПЛАНА</span></div><div class="foundation-item"><span class="foundation-pending">○</span><div><strong>SQLite и журнал операций</strong><small>Локальные данные, разрешения и аудит</small></div><span class="foundation-state pending-text">В ПЛАНЕ</span></div></div>
      </section>`;
    content.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => selectWorkspace(button.dataset.open)));
  }

  function renderWorkspace(name) {
    const meta = descriptions[name] || ["Рабочее пространство AUREON", "Раздел будет развиваться как независимый модуль единого центра управления.", ["Обзор","Инструменты","Настройки","История"]];
    const status = statusByWorkspace[name] || "Планируется";
    const features = meta[2].map((item, index) => card(item, featureDescription(item, name), status)).join("");
    content.innerHTML = `
      <section class="workspace-intro"><div class="workspace-icon">${esc((allItems.find(item => item[0] === name) || ["","✦"])[1])}</div><div class="workspace-copy"><div class="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО / ${esc(status.toUpperCase())}</div><h2>${esc(meta[0])}</h2><p>${esc(meta[1])}</p></div><span class="workspace-status">${esc(status)}</span></section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">ВОЗМОЖНОСТИ МОДУЛЯ</div><h2>Инструменты раздела</h2></div><span class="section-hint">${meta[2].length} направления</span></div><div class="feature-grid">${features}</div></section>
      <section class="module-note"><div class="note-symbol">i</div><div><strong>Модуль пока не подключён</strong><p>Этот экран описывает планируемые возможности. AUREON пока не выполняет здесь системные операции и не показывает фиктивные данные. Функции появятся после реализации нативного обработчика и проверки на Windows.</p></div></section>
      <section class="section-block next-block"><div class="eyebrow">СЛЕДУЮЩИЙ ЭТАП</div><h2>Подключение реальных функций</h2><p>Для этого раздела потребуется нативный модуль C++, типизированный интерфейс обмена, обработка ошибок и тестирование. Опасные операции должны требовать подтверждения.</p></section>`;
  }

  function featureDescription(item, workspace) {
    const map = {
      "Удаление фона":"Выделение объекта, прозрачный экспорт и ручная коррекция маски.",
      "Качество и сжатие":"Настройка качества, размера и параметров кодирования.",
      "Очередь и история":"Пакетная обработка, прогресс, отмена и журнал результатов.",
      "Зависшие окна":"Поиск неотвечающих окон с безопасным закрытием.",
      "Кто использует файл":"Определение приложений, блокирующих файл перед удалением.",
      "Хронология активности":"Локальная временная шкала использования приложений.",
      "Статистика приложений":"Время работы приложений без сбора нажатий клавиш.",
      "Windows Hello":"Проверка пользователя перед доступом к сохранённым секретам.",
      "Живые обои":"Управление фоновыми сценами и параметрами рабочего стола."
    };
    return map[item] || "Отдельный инструмент модуля «" + workspace + "» с локальной обработкой и понятным состоянием операции.";
  }

  function selectWorkspace(name) {
    if (!allItems.some(item => item[0] === name)) return;
    activeWorkspace = name;
    pageTitle.textContent = name;
    breadcrumb.textContent = name === "Главная" ? "ОБЗОР" : name.toLocaleUpperCase("ru");
    buildNavigation(search.value);
    if (name === "Главная") renderDashboard();
    else renderWorkspace(name);
    document.title = "AUREON — " + name;
    document.getElementById("sidebar").classList.remove("mobile-open");
    window.scrollTo({top: 0, behavior: "smooth"});
  }

  search.addEventListener("input", () => buildNavigation(search.value));
  search.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      const first = navigation.querySelector(".nav-item");
      if (first) first.click();
    }
    if (event.key === "Escape") {
      search.value = "";
      buildNavigation();
      search.blur();
    }
  });
  document.getElementById("brand-home").addEventListener("click", event => {
    event.preventDefault();
    selectWorkspace("Главная");
  });
  document.getElementById("mobile-menu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("mobile-open");
  });
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
      search.select();
    }
    if (event.key === "Escape") document.getElementById("sidebar").classList.remove("mobile-open");
  });

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.postMessage({type: "ui-ready", version: "0.3.0"});
  }
  buildNavigation();
  selectWorkspace("Главная");
})();