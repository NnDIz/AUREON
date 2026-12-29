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

  const hotkeyCatalog = [
    ["Windows","Win + E","Открыть Проводник Windows."],
    ["Windows","Win + D","Показать рабочий стол или восстановить окна."],
    ["Windows","Win + L","Заблокировать компьютер."],
    ["Windows","Win + I","Открыть параметры Windows."],
    ["Windows","Win + R","Открыть окно «Выполнить»."],
    ["Windows","Win + V","Открыть историю буфера обмена (если включена)."],
    ["Windows","Win + Shift + S","Сделать снимок выбранной области экрана."],
    ["Windows","Win + Tab","Открыть представление задач."],
    ["Windows","Win + X","Открыть меню быстрых системных ссылок."],
    ["Windows","Win + Ctrl + D","Создать виртуальный рабочий стол."],
    ["Windows","Win + Ctrl + ← / →","Переключаться между виртуальными рабочими столами."],
    ["Windows","Ctrl + Shift + Esc","Открыть Диспетчер задач."],
    ["Windows","Alt + Tab","Переключиться между открытыми окнами."],
    ["Windows","Alt + F4","Закрыть активное окно."],
    ["Windows","Ctrl + Alt + Delete","Открыть экран параметров безопасности."],
    ["Проводник","Ctrl + N","Открыть новое окно Проводника."],
    ["Проводник","Ctrl + Shift + N","Создать новую папку."],
    ["Проводник","Alt + ←","Перейти назад."],
    ["Проводник","Alt + →","Перейти вперёд."],
    ["Проводник","Alt + ↑","Перейти в родительскую папку."],
    ["Проводник","F2","Переименовать выбранный объект."],
    ["Проводник","Delete","Переместить выбранное в Корзину."],
    ["Проводник","Shift + Delete","Удалить без помещения в Корзину. Использовать осторожно."],
    ["Проводник","Ctrl + L","Перейти к адресной строке."],
    ["Проводник","Ctrl + F","Перейти к поиску."],
    ["Текст","Ctrl + A","Выделить весь текст."],
    ["Текст","Ctrl + C","Копировать выделенное."],
    ["Текст","Ctrl + X","Вырезать выделенное."],
    ["Текст","Ctrl + V","Вставить из буфера обмена."],
    ["Текст","Ctrl + Z","Отменить последнее действие."],
    ["Текст","Ctrl + Y","Повторить отменённое действие."],
    ["Текст","Ctrl + S","Сохранить документ."],
    ["Текст","Ctrl + F","Найти текст."],
    ["Текст","Ctrl + H","Найти и заменить (если поддерживается приложением)."],
    ["Текст","Ctrl + ← / →","Перемещаться по словам."],
    ["Текст","Ctrl + Backspace","Удалить слово слева от курсора."],
    ["Браузер","Ctrl + T","Открыть новую вкладку."],
    ["Браузер","Ctrl + W","Закрыть текущую вкладку."],
    ["Браузер","Ctrl + Shift + T","Восстановить последнюю закрытую вкладку."],
    ["Браузер","Ctrl + L","Перейти к адресной строке."],
    ["Браузер","Ctrl + Tab","Перейти к следующей вкладке."],
    ["Браузер","Ctrl + Shift + Tab","Перейти к предыдущей вкладке."],
    ["Браузер","Ctrl + R","Обновить страницу."],
    ["Браузер","Ctrl + D","Добавить страницу в закладки."],
    ["Браузер","Ctrl + J","Открыть загрузки."],
    ["AUREON","Ctrl + K","Открыть поиск по разделам."],
    ["AUREON","Esc","Закрыть мобильное меню или текущую панель."]
  ];

  const customHotkeyActions = [
    ["open-home","Открыть главную"],
    ["open-search","Фокус на поиске"],
    ["open-performance","Открыть производительность"],
    ["open-startup","Открыть автозагрузку"],
    ["open-files","Открыть файловый менеджер"]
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
    "Расширения и настройки": ["Настройка AUREON", "Персонализируйте интерфейс, выберите стартовый раздел и управляйте уведомлениями. Настройки хранятся локально.", ["Цветовая схема и плотность","Анимации интерфейса","Стартовый раздел","Всплывающие уведомления"]],
    "Доп. функции": ["Дополнительные инструменты", "Вспомогательные возможности, которые расширяют управление Windows и обслуживание компьютера.", ["Контроль приложений","Горячие клавиши","Конвертер","Новые инструменты"]]
  };

  const statusByWorkspace = {
    "Главная": "Интерфейс",
    "Погода": "Бета · API",
    "Контроль активности": "Планируется",
    "Управление Windows": "Планируется",
    "Производительность": "Частично реализован",
    "Диагностика": "Планируется",
    "Контроль приложений": "Подключено · Windows",
    "Горячие клавиши": "Каталог · AUREON",
    "Персонализация": "Подключено · Windows",
    "Питание": "Подключено · Windows",
    "Питание": "Подключено · Windows",
    "AUREON Vault": "Ранний модуль · AES-GCM + DPAPI + Hello",
    "Конвертер": "Спецификация",
    "Службы Windows": "Подключено · Windows",
    "Файловый менеджер": "Подключено · Windows",
    "Расширения и настройки": "Подключено · локально"
  };

  const navigation = document.getElementById("navigation");
  const content = document.getElementById("page-content");
  const pageTitle = document.getElementById("page-title");
  const breadcrumb = document.getElementById("breadcrumb");
  const search = document.getElementById("nav-search");
  const toastRegion = document.getElementById("toast-region");
  let activeWorkspace = "Главная";
  const vaultState = { status: null, entries: [], loading: false, requestId: null, error: null, revealId: null, pendingEntryAction: null, helloVerified: false, recoveryCode: null, editingId: null, editPayload: null };
  let toastTimer;
  const bridgeState = { connected: false, databaseReady: false, info: null, requestId: null, eventsRequestId: null, processRequestId: null, recentEvents: [], processes: [], processTimer: null, processUpdatedAt: null, processSort: "cpu", processRequestInFlight: false, processActionRequestId: null, processError: null, startupItems: [], startupBackups: [], scheduledTasks: [], scheduledTaskBackups: [], scheduledTasksComplete: false, startupRequestId: null, startupLoading: false, startupError: null, startupActionRequestId: null, services: [], serviceBackups: [], serviceRequestId: null, serviceLoading: false, serviceError: null, serviceActionRequestId: null, hungWindows: [], hungRequestId: null, hungLoading: false, hungError: null, hungTimer: null, resourcePath: "", resourceUsers: [], resourceRequestId: null, resourceLoading: false, resourceError: null, filePath: "", fileParent: "", fileEntries: [], fileDrives: [], fileTruncated: false, fileSelected: null, fileBrowserRequestId: null, fileRequestedPath: "", fileLoading: false, fileError: null, fileFilter: "", fileActionRequestId: null, fileBlockers: [], fileBlockerMessage: null, wallpaperPath: "", wallpaperSelectedPath: "", wallpaperGetRequestId: null, wallpaperPickerRequestId: null, wallpaperSetRequestId: null, wallpaperError: null, powerPlans: [], powerRequestId: null, powerActionRequestId: null, powerCommandRequestId: null, powerLoading: false, powerError: null, batteryStatus: null, batteryRequestId: null, batteryLoading: false, batteryError: null, settingsRequestId: null, settingSaveRequestId: null, settings: null, settingsLoaded: false, settingsSavingKey: null, settingsError: null };

  function formatBytes(value) {
    if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) return "—";
    const gb = Number(value) / (1024 ** 3);
    return gb.toFixed(1).replace(".", ",") + " ГБ";
  }

  function requestSystemInfo() {
    if (!window.chrome || !window.chrome.webview) return;
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "sys-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    bridgeState.requestId = requestId;
    window.chrome.webview.postMessage({ type: "get-system-info", requestId });
  }

  function applySystemInfo(info) {
    bridgeState.info = info;
    if (activeWorkspace === "Главная") renderDashboard();
  }

  function updateBridgeStatus(connected, databaseReady = bridgeState.databaseReady) {
    bridgeState.connected = Boolean(connected);
    bridgeState.databaseReady = Boolean(databaseReady);
    const chip = document.getElementById("system-bridge-label");
    const indicator = document.querySelector(".system-chip .state-indicator");
    if (chip) chip.textContent = bridgeState.connected ? "СИСТЕМНЫЙ МОСТ ПОДКЛЮЧЁН" : "СИСТЕМНЫЙ МОСТ НЕ ПОДКЛЮЧЁН";
    if (indicator) indicator.classList.toggle("muted", !bridgeState.connected);
    const status = document.getElementById("system-summary-status");
    if (status) {
      status.textContent = bridgeState.connected ? "ДАННЫЕ WINDOWS ДОСТУПНЫ" : "ОЖИДАЕТ ПОДКЛЮЧЕНИЯ";
      status.classList.toggle("connected", bridgeState.connected);
    }
    const foundation = document.getElementById("bridge-foundation-state");
    if (foundation) foundation.textContent = bridgeState.connected ? "ПОДКЛЮЧЁН" : "ОЖИДАЕТ";
    const databaseState = document.getElementById("database-foundation-state");
    if (databaseState) databaseState.textContent = bridgeState.databaseReady ? "ПОДКЛЮЧЁН" : (bridgeState.connected ? "НЕДОСТУПЕН" : "ОЖИДАЕТ");
  }

  function renderSystemInfo() {
    const info = bridgeState.info;
    if (!info) return;
    const cpu = document.getElementById("system-cpu-value");
    const cpuFoot = document.getElementById("system-cpu-foot");
    const ram = document.getElementById("system-ram-value");
    const ramFoot = document.getElementById("system-ram-foot");
    const disk = document.getElementById("system-disk-value");
    const diskFoot = document.getElementById("system-disk-foot");
    const windows = document.getElementById("system-windows-value");
    const windowsFoot = document.getElementById("system-windows-foot");
    if (cpu) { cpu.textContent = info.cpu || "Не определён"; cpu.title = info.cpu || ""; }
    if (cpuFoot) cpuFoot.textContent = (info.logicalCores || "—") + " логических потоков";
    if (ram) {
      const used = Number(info.physicalMemoryBytes) - Number(info.availableMemoryBytes);
      ram.textContent = formatBytes(used);
    }
    if (ramFoot) ramFoot.textContent = formatBytes(info.physicalMemoryBytes) + " всего";
    const drives = Array.isArray(info.drives) ? info.drives : [];
    const total = drives.reduce((sum, item) => sum + Number(item.totalBytes || 0), 0);
    const free = drives.reduce((sum, item) => sum + Number(item.freeBytes || 0), 0);
    if (disk) disk.textContent = formatBytes(total - free);
    if (diskFoot) diskFoot.textContent = formatBytes(total) + " · " + drives.length + " томов";
    if (windows) windows.textContent = (info.osName || "Windows").replace("Windows ", "") + " · " + (info.build || "—");
    if (windowsFoot) windowsFoot.textContent = "Версия " + (info.osVersion || "—");
  }

  const allItems = groups.flatMap(group => group.items);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

  function toast(message) {
    if (bridgeState.settings && bridgeState.settings["notifications.enabled"] === "off") return;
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

  function requestSettings() {
    if (!window.chrome || !window.chrome.webview || !bridgeState.databaseReady) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "settings-" + Date.now();
    bridgeState.settingsRequestId = requestId;
    window.chrome.webview.postMessage({ type: "get-settings", requestId });
  }

  function applySettings() {
    if (!bridgeState.settings) return;
    const settings = bridgeState.settings;
    document.body.dataset.accent = settings["appearance.accent"] || "violet";
    document.body.classList.toggle("compact-mode", settings["appearance.density"] === "compact");
    document.body.classList.toggle("reduce-motion", settings["appearance.animations"] === "off");
  }

  function saveSetting(key, value) {
    if (!bridgeState.connected || !bridgeState.databaseReady || !bridgeState.settingsLoaded || bridgeState.settingSaveRequestId) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "setting-" + Date.now();
    bridgeState.settingSaveRequestId = requestId;
    bridgeState.settingsSavingKey = key;
    bridgeState.settingsError = null;
    const status = document.getElementById("settings-save-status");
    if (status) status.textContent = "Сохранение…";
    const hotkeyStatus = document.getElementById("hotkey-save-status");
    if (hotkeyStatus && key === "hotkeys.custom") hotkeyStatus.textContent = "Сохранение…";
    content.querySelectorAll("[data-setting-key]").forEach(field => { field.disabled = true; });
    if (key === "hotkeys.custom") content.querySelectorAll("#hotkey-add,#hotkey-capture,#hotkey-action,#hotkey-scope,#hotkey-disable-global,[data-hotkey-scope-toggle],[data-hotkey-remove]").forEach(field => { field.disabled = true; });
    window.chrome.webview.postMessage({ type: "set-setting", requestId, key, value });
  }

  function renderSettings() {
    const settings = bridgeState.settings || {
      "appearance.accent": "violet",
      "appearance.density": "comfortable",
      "appearance.animations": "on",
      "general.startPage": "Главная",
      "notifications.enabled": "on",
      "hotkeys.custom": "[]"
    };
    const disabled = !bridgeState.connected || !bridgeState.databaseReady || !bridgeState.settingsLoaded || Boolean(bridgeState.settingSaveRequestId);
    const select = (key, options) => '<select class="settings-select" data-setting-key="' + esc(key) + '" ' + (disabled ? "disabled" : "") + '>' +
      options.map(([value, label]) => '<option value="' + esc(value) + '" ' + (settings[key] === value ? "selected" : "") + '>' + esc(label) + '</option>').join("") + '</select>';
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⚙</div><div class="workspace-copy"><div class="eyebrow">ПАРАМЕТРЫ ПРИЛОЖЕНИЯ / LOCAL</div><h2>Настрой AUREON под себя</h2><p>Параметры сохраняются локально в базе AUREON и применяются к интерфейсу. Системные настройки Windows здесь не меняются.</p></div><span class="workspace-status">Локально</span></section>' +
      '<section class="settings-grid">' +
      '<article class="settings-card"><div class="settings-card-heading"><span class="settings-card-icon">◈</span><div><h3>Внешний вид</h3><p>Цвет акцента и плотность интерфейса.</p></div></div>' +
      '<label class="settings-row"><span><strong>Цвет акцента</strong><small>Основные выделения и элементы управления</small></span>' + select("appearance.accent", [["violet","Фиолетовый"],["cyan","Бирюзовый"],["blue","Синий"],["green","Зелёный"]]) + '</label>' +
      '<label class="settings-row"><span><strong>Плотность</strong><small>Высота элементов и расстояния</small></span>' + select("appearance.density", [["comfortable","Обычная"],["compact","Компактная"]]) + '</label>' +
      '<label class="settings-row"><span><strong>Анимации</strong><small>Плавные переходы и декоративные эффекты</small></span>' + select("appearance.animations", [["on","Включены"],["off","Уменьшены"]]) + '</label></article>' +
      '<article class="settings-card"><div class="settings-card-heading"><span class="settings-card-icon">⌂</span><div><h3>Поведение</h3><p>Стартовое рабочее пространство и уведомления.</p></div></div>' +
      '<label class="settings-row"><span><strong>Открывать при запуске</strong><small>Раздел, который AUREON показывает первым</small></span>' + select("general.startPage", [["Главная","Главная"],["Производительность","Производительность"],["Автозагрузка","Автозагрузка"],["Файловый менеджер","Файловый менеджер"]]) + '</label>' +
      '<label class="settings-row"><span><strong>Всплывающие уведомления</strong><small>Короткие сообщения о результатах операций</small></span>' + select("notifications.enabled", [["on","Включены"],["off","Выключены"]]) + '</label></article></section>' +
      '<section class="settings-footer"><div><strong>Хранение настроек</strong><p>' + (bridgeState.databaseReady ? 'SQLite · %LOCALAPPDATA%\\AUREON\\aureon.db' : 'Локальная база недоступна. Настройки только для просмотра.') + '</p></div><span id="settings-save-status">' +
      (bridgeState.settingsError ? esc(bridgeState.settingsError) : (bridgeState.settingSaveRequestId ? "Сохранение…" : (!bridgeState.connected ? "Ожидаем системный мост" : (!bridgeState.databaseReady ? "Локальная база недоступна" : (bridgeState.settingsLoaded ? "Все изменения сохранены" : "Загрузка настроек…"))))) + '</span></section>';
  }

  function getCustomHotkeys() {
    try {
      const raw = bridgeState.settings?.["hotkeys.custom"] || "[]";
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(item => item && typeof item.id === "string" &&
        typeof item.combo === "string" &&
        /^(?=.*(?:Ctrl|Alt))(?:(?:Ctrl|Alt|Shift)\+){1,3}(?:[A-Z0-9]|F(?:[1-9]|1[0-2]))$/.test(item.combo) &&
        (!item.scope || item.scope === "in-app" || item.scope === "global") &&
        customHotkeyActions.some(action => action[0] === item.action))
        .map(item => ({ ...item, scope: item.scope || "in-app" }));
    } catch (_) {
      return [];
    }
  }

  function renderHotkeysManager() {
    const custom = getCustomHotkeys();
    const available = bridgeState.connected && bridgeState.databaseReady && bridgeState.settingsLoaded;
    const busy = Boolean(bridgeState.settingSaveRequestId);
    const actionOptions = customHotkeyActions.map(([value, label]) =>
      '<option value="' + esc(value) + '">' + esc(label) + '</option>').join("");
    const globalCount = custom.filter(item => item.scope === "global").length;
    const rows = custom.length ? custom.map(item => {
      const label = customHotkeyActions.find(action => action[0] === item.action)?.[1] || item.action;
      const nextScope = item.scope === "global" ? "in-app" : "global";
      const scopeLabel = item.scope === "global" ? "Перевести в AUREON" : "Сделать глобальным";
      return '<article class="custom-hotkey-row"><kbd>' + esc(item.combo) + '</kbd><span>' + esc(label) + '</span><small class="hotkey-scope-tag ' + (item.scope === "global" ? "is-global" : "") + '">' + (item.scope === "global" ? "Глобально" : "В AUREON") + '</small><button type="button" class="hotkey-scope-toggle" data-hotkey-scope-toggle="' + esc(item.id) + '" data-next-scope="' + nextScope + '" ' + (busy || !available || (nextScope === "global" && globalCount >= 32) ? "disabled" : "") + '>' + scopeLabel + '</button><button type="button" class="hotkey-remove" data-hotkey-remove="' + esc(item.id) + '" ' + (busy || !available ? "disabled" : "") + '>Удалить</button></article>';
    }).join("") : '<div class="hotkey-empty">Пока нет собственных сочетаний. Добавь первое ниже.</div>';
    const catalogRows = hotkeyCatalog.map((item, index) => {
      const searchText = (item[1] + " " + item[2] + " " + item[0]).toLocaleLowerCase("ru");
      return '<article class="hotkey-catalog-row" data-hotkey-row data-category="' + esc(item[0]) + '" data-search="' + esc(searchText) + '"><span class="hotkey-category">' + esc(item[0]) + '</span><kbd>' + esc(item[1]) + '</kbd><p>' + esc(item[2]) + '</p></article>';
    }).join("");
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⌨</div><div class="workspace-copy"><div class="eyebrow">СПРАВОЧНИК / PERSONAL SHORTCUTS</div><h2>Горячие клавиши</h2><p>Справочник часто используемых сочетаний Windows и популярных приложений. Создавай собственные сочетания для навигации внутри AUREON.</p></div><span class="workspace-status">Каталог</span></section>' +
      '<section class="hotkey-custom-panel"><div class="section-heading"><div><div class="eyebrow">ТВОИ СОЧЕТАНИЯ</div><h2>Быстрые действия AUREON</h2></div><span class="section-hint">' + custom.length + ' добавлено</span></div>' +
      '<div class="hotkey-emergency-bar">' + (globalCount ? '<span>' + globalCount + ' глобальных сочетаний активно в конфигурации</span><button type="button" id="hotkey-disable-global" ' + (busy || !available ? "disabled" : "") + '>Отключить все глобальные</button>' : '<span>Глобальные сочетания не настроены</span>') + '</div>' +
      '<div class="custom-hotkey-list">' + rows + '</div>' +
      '<div class="hotkey-add-form"><label class="hotkey-field"><span>Сочетание клавиш</span><input id="hotkey-capture" type="text" readonly placeholder="Нажми комбинацию" ' + (!available || busy ? "disabled" : "") + '></label>' +
      '<label class="hotkey-field"><span>Действие</span><select id="hotkey-action" ' + (!available || busy ? "disabled" : "") + '>' + actionOptions + '</select></label>' +
      '<label class="hotkey-field"><span>Область действия</span><select id="hotkey-scope" ' + (!available || busy ? "disabled" : "") + '><option value="in-app">Только в AUREON</option><option value="global">Глобально в Windows</option></select></label>' +
      '<button type="button" id="hotkey-add" class="hotkey-add-button" ' + (!available || busy ? "disabled" : "") + '>Добавить сочетание</button></div>' +
      '<p class="hotkey-hint">Глобальные сочетания работают, даже когда AUREON свёрнут, пока приложение запущено. Требуется Ctrl или Alt; системные комбинации защищены. Если Windows или другое приложение уже заняло сочетание, AUREON сообщит об ошибке и сохранит предыдущую конфигурацию.</p>' +
      '<p class="hotkey-save-status" id="hotkey-save-status">' + (bridgeState.settingsError ? esc(bridgeState.settingsError) : (bridgeState.settingSaveRequestId ? "Сохранение…" : (available ? "Все сочетания сохранены локально." : "Подключи системный мост и локальную базу настроек."))) + '</p></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">СПРАВОЧНИК</div><h2>Сочетания Windows и приложений</h2></div><span class="section-hint hotkey-catalog-count">' + hotkeyCatalog.length + ' сочетаний</span></div>' +
      '<div class="hotkey-filter-bar"><input id="hotkey-filter" type="search" placeholder="Поиск по клавише или описанию…"><select id="hotkey-category"><option value="">Все категории</option><option>Windows</option><option>Проводник</option><option>Текст</option><option>Браузер</option><option>AUREON</option></select></div>' +
      '<div class="hotkey-catalog-list" id="hotkey-catalog-list">' + catalogRows + '</div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Границы текущей версии</strong><p>Локальные сочетания работают при активном окне AUREON. Глобальные регистрируются средствами Windows и работают, пока AUREON запущен. Кнопка аварийного отключения переводит все глобальные сочетания в локальные и сохраняет их. Любые сочетания запускают только встроенные действия AUREON; произвольные команды не поддерживаются.</p></div></section>';
  }

  function filterHotkeyCatalog() {
    const query = (document.getElementById("hotkey-filter")?.value || "").trim().toLocaleLowerCase("ru");
    const category = document.getElementById("hotkey-category")?.value || "";
    let visible = 0;
    content.querySelectorAll("[data-hotkey-row]").forEach(row => {
      const matches = (!category || row.dataset.category === category) && (!query || row.dataset.search.includes(query));
      row.hidden = !matches;
      if (matches) visible++;
    });
    const count = document.querySelector(".hotkey-catalog-count");
    if (count) count.textContent = visible + " сочетаний";
  }

  function captureHotkey(event) {
    const input = document.getElementById("hotkey-capture");
    if (!input || event.target !== input) return false;
    event.preventDefault();
    if (["Control","Alt","Shift","Meta"].includes(event.key)) return true;
    const key = /^[a-z0-9]$/i.test(event.key) ? event.key.toUpperCase() :
      (/^F(?:[1-9]|1[0-2])$/i.test(event.key) ? event.key.toUpperCase() : "");
    const modifiers = [];
    if (event.ctrlKey) modifiers.push("Ctrl");
    if (event.altKey) modifiers.push("Alt");
    if (event.shiftKey) modifiers.push("Shift");
    if (!key || (!event.ctrlKey && !event.altKey)) {
      input.value = "";
      input.dataset.combo = "";
      const status = document.getElementById("hotkey-save-status");
      if (status) status.textContent = "Используй Ctrl или Alt вместе с буквой, цифрой или F1–F12.";
      return true;
    }
    const combo = modifiers.join("+") + "+" + key;
    input.value = combo;
    input.dataset.combo = combo;
    return true;
  }

  function dispatchHotkeyAction(action) {
    if (action === "open-home") selectWorkspace("Главная");
    else if (action === "open-search") { search.focus(); search.select(); }
    else if (action === "open-performance") selectWorkspace("Производительность");
    else if (action === "open-startup") selectWorkspace("Автозагрузка");
    else if (action === "open-files") selectWorkspace("Файловый менеджер");
  }

  function runCustomHotkey(event) {
    if (!bridgeState.settingsLoaded) return false;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return false;
    const key = /^[a-z0-9]$/i.test(event.key) ? event.key.toUpperCase() :
      (/^F(?:[1-9]|1[0-2])$/i.test(event.key) ? event.key.toUpperCase() : "");
    if (!key || (!event.ctrlKey && !event.altKey)) return false;
    const modifiers = [];
    if (event.ctrlKey) modifiers.push("Ctrl");
    if (event.altKey) modifiers.push("Alt");
    if (event.shiftKey) modifiers.push("Shift");
    const combo = modifiers.join("+") + "+" + key;
    const match = getCustomHotkeys().find(item => item.combo === combo && item.scope === "in-app");
    if (!match) return false;
    event.preventDefault();
    dispatchHotkeyAction(match.action);
    return true;
  }

  function saveCustomHotkeys(next) {
    if (!bridgeState.settingsLoaded || bridgeState.settingSaveRequestId) return;
    saveSetting("hotkeys.custom", JSON.stringify(next));
  }

  function requestRecentEvents() {
    if (!window.chrome || !window.chrome.webview) return;
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "events-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    bridgeState.eventsRequestId = requestId;
    window.chrome.webview.postMessage({ type: "get-recent-events", requestId });
  }

  function renderRecentEvents() {
    const host = document.getElementById("recent-events-list");
    if (!host) return;
    if (!bridgeState.databaseReady) {
      host.innerHTML = '<div class="event-empty">Локальная база данных недоступна. Журнал не может быть загружен.</div>';
      return;
    }
    if (!bridgeState.recentEvents.length) {
      host.innerHTML = '<div class="event-empty">Пока нет записей. События появятся по мере работы AUREON.</div>';
      return;
    }
    host.innerHTML = bridgeState.recentEvents.map(item => {
      const date = item.occurredAt ? new Date(item.occurredAt) : null;
      const time = date && !Number.isNaN(date.getTime())
        ? date.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
        : "Время неизвестно";
      const severity = item.severity === "error" ? "error" : item.severity === "warning" ? "warning" : "info";
      return '<article class="event-row"><span class="event-dot ' + severity + '"></span><div class="event-copy"><strong>' + esc(item.message || item.eventKey || "Событие") + '</strong><small>' + esc(item.category || "Система") + ' · ' + esc(time) + '</small></div></article>';
    }).join("");
  }

  function renderDashboard() {
    const quick = ["Погода","Контроль активности","Производительность","Очистка ПК","Файловый менеджер","Конвертер","Контроль приложений","Персонализация"];
    content.innerHTML = `
      <section class="welcome-block">
        <div class="welcome-copy"><div class="eyebrow">ПЕРСОНАЛЬНЫЙ ЦЕНТР УПРАВЛЕНИЯ</div><h2>Всё под контролем.<br><span>В одном пространстве.</span></h2><p>AUREON объединяет управление Windows, обслуживание ПК, аналитику и автоматизацию. Выберите рабочее пространство, чтобы начать.</p></div>
        <div class="welcome-emblem"><div class="emblem-ring ring-a"></div><div class="emblem-ring ring-b"></div><div class="emblem-core">A</div><span class="emblem-caption">AUREON / CORE</span></div>
      </section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">СОСТОЯНИЕ СИСТЕМЫ</div><h2>Сводка компьютера</h2></div><span class="availability" id="system-summary-status"><i></i> ОЖИДАЕТ ПОДКЛЮЧЕНИЯ</span></div>
        <div class="system-grid">
          <article class="system-card"><span class="system-icon">⌁</span><div class="system-name">Процессор</div><div class="system-value" id="system-cpu-value">—</div><div class="system-foot" id="system-cpu-foot">Ожидаем данные Windows</div></article>
          <article class="system-card"><span class="system-icon">▤</span><div class="system-name">Оперативная память</div><div class="system-value" id="system-ram-value">—</div><div class="system-foot" id="system-ram-foot">Ожидаем данные Windows</div></article>
          <article class="system-card"><span class="system-icon">◫</span><div class="system-name">Накопители</div><div class="system-value" id="system-disk-value">—</div><div class="system-foot" id="system-disk-foot">Ожидаем данные Windows</div></article>
          <article class="system-card"><span class="system-icon">⌘</span><div class="system-name">Windows</div><div class="system-value" id="system-windows-value">—</div><div class="system-foot" id="system-windows-foot">Ожидаем данные Windows</div></article>
        </div>
      </section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">БЫСТРЫЙ ДОСТУП</div><h2>Рабочие пространства</h2></div><span class="section-hint">Выберите нужный инструмент</span></div>
        <div class="quick-grid">${quick.map(name => { const meta = descriptions[name]; return `<button class="quick-card" type="button" data-open="${esc(name)}"><span class="quick-arrow">↗</span><span class="quick-kicker">AUREON MODULE</span><strong>${esc(name)}</strong><span>${esc(meta ? meta[0] : "Открыть рабочее пространство")}</span></button>`; }).join("")}</div>
      </section>
      <section class="section-block"><div class="section-heading"><div><div class="eyebrow">ЖУРНАЛ</div><h2>Недавние события</h2></div><span class="section-hint">Локальная история AUREON</span></div><div class="event-feed" id="recent-events-list"><div class="event-empty">Ожидаем данные журнала…</div></div></section>
      <section class="section-block foundation-block"><div class="section-heading"><div><div class="eyebrow">ПРОЕКТ</div><h2>Текущий статус основы</h2></div><span class="phase-label">PRE-ALPHA · 0.4.0</span></div>
        <div class="foundation-grid"><div class="foundation-item"><span class="foundation-check">✓</span><div><strong>WebView2 интерфейс</strong><small>Нативное окно и локальные UI-ресурсы</small></div><span class="foundation-state">ЕСТЬ</span></div><div class="foundation-item"><span class="foundation-check">✓</span><div><strong>Навигация рабочих пространств</strong><small>Группы разделов, поиск и отдельные экраны</small></div><span class="foundation-state">ЕСТЬ</span></div><div class="foundation-item"><span class="foundation-pending">○</span><div><strong>Системный C++ bridge</strong><small>Типизированный запрос сведений Windows</small></div><span class="foundation-state pending-text" id="bridge-foundation-state">ОЖИДАЕТ</span></div><div class="foundation-item"><span class="foundation-pending">○</span><div><strong>SQLite и журнал операций</strong><small>Локальные данные, разрешения и аудит</small></div><span class="foundation-state pending-text">В ПЛАНЕ</span></div></div>
      </section>`;
    content.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => selectWorkspace(button.dataset.open)));
    updateBridgeStatus(bridgeState.connected);
    renderSystemInfo();
    renderRecentEvents();
    const databaseState = document.getElementById("database-foundation-state");
    if (databaseState) databaseState.textContent = bridgeState.databaseReady ? "ПОДКЛЮЧЁН" : (bridgeState.connected ? "НЕДОСТУПЕН" : "ОЖИДАЕТ");
  }


  const weatherState = { place: null, forecast: null, busy: false, favorites: [] };
  const weatherCode = code => {
    const map = {0:"Ясно",1:"Преимущественно ясно",2:"Переменная облачность",3:"Пасмурно",45:"Туман",48:"Изморозь",51:"Слабая морось",53:"Морось",55:"Сильная морось",56:"Ледяная морось",57:"Сильная ледяная морось",61:"Небольшой дождь",63:"Дождь",65:"Сильный дождь",66:"Ледяной дождь",67:"Сильный ледяной дождь",71:"Небольшой снег",73:"Снег",75:"Сильный снег",77:"Снежная крупа",80:"Ливень",81:"Сильный ливень",82:"Очень сильный ливень",85:"Снегопад",86:"Сильный снегопад",95:"Гроза",96:"Гроза с градом",99:"Сильная гроза с градом"};
    return map[code] || "Нет описания";
  };
  const weatherIcon = code => code === 0 ? "☀" : [1,2].includes(code) ? "◐" : code === 3 ? "☁" : [45,48].includes(code) ? "≋" : [71,73,75,77,85,86].includes(code) ? "❄" : [95,96,99].includes(code) ? "ϟ" : "☂";
  const weatherNum = (value, digits=0) => Number.isFinite(value) ? Number(value).toFixed(digits).replace(".",",") : "—";
  const weatherTime = value => value ? (String(value).includes("T") ? String(value).split("T")[1].slice(0,5) : String(value).slice(0,5)) : "—";
  const weatherDay = value => value ? new Date(value+"T12:00:00").toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short"}) : "—";
  function weatherSaved() {
    try { weatherState.favorites = JSON.parse(localStorage.getItem("aureon-weather-favorites") || "[]"); } catch { weatherState.favorites = []; }
  }
  function weatherStore() {
    try { localStorage.setItem("aureon-weather-favorites", JSON.stringify(weatherState.favorites)); } catch {}
  }
  function renderWeather() {
    weatherSaved();
    content.innerHTML = `
      <section class="weather-hero">
        <div><div class="eyebrow">AUREON / WEATHER INTELLIGENCE</div><h2>Погода в любой точке мира</h2><p>Подробный прогноз, осадки, ветер и солнечный цикл — в одном пространстве.</p></div>
        <div class="weather-search-wrap"><form id="weather-search-form" class="weather-search"><span>⌕</span><input id="weather-city-input" type="search" autocomplete="off" placeholder="Введите город, страну или регион" aria-label="Поиск города"><button type="submit">Найти</button></form><div id="weather-search-results" class="weather-search-results" hidden></div></div>
      </section>
      <section class="weather-favorites" id="weather-favorites"></section>
      <div id="weather-output"><section class="weather-empty"><div class="weather-empty-icon">☼</div><h3>Выберите город</h3><p>Начните с поиска. AUREON загрузит актуальные данные и прогноз из погодного сервиса.</p></section></div>
      <div class="weather-attribution">Источник прогноза: Open-Meteo · Геокодирование: Open-Meteo Geocoding API · Прогноз является оценкой и может меняться.</div>`;
    document.getElementById("weather-search-form").addEventListener("submit", event => { event.preventDefault(); searchWeather(document.getElementById("weather-city-input").value); });
    document.getElementById("weather-favorites").addEventListener("click", event => {
      const button = event.target.closest("[data-weather-favorite]");
      if (!button) return;
      const item = weatherState.favorites[Number(button.dataset.weatherFavorite)];
      if (item) loadWeather(item);
    });
    renderWeatherFavorites();
  }
  function renderWeatherFavorites() {
    const host = document.getElementById("weather-favorites");
    if (!host) return;
    host.innerHTML = weatherState.favorites.length ? '<span class="weather-fav-label">ИЗБРАННЫЕ МЕСТА</span>' + weatherState.favorites.map((p,i)=>'<button type="button" class="weather-fav" data-weather-favorite="'+i+'">'+esc(p.name)+', '+esc(p.country||"")+'</button>').join("") : "";
  }
  async function searchWeather(query) {
    const input = document.getElementById("weather-city-input");
    const results = document.getElementById("weather-search-results");
    const term = String(query||"").trim();
    if (term.length < 2) { toast("Введите не менее двух символов"); return; }
    results.hidden = false; results.innerHTML = '<div class="weather-search-state">Ищем населённые пункты…</div>';
    try {
      const url = "https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(term)+"&count=8&language=ru&format=json";
      const response = await fetch(url,{headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Сервис поиска ответил: "+response.status);
      const data = await response.json();
      const places = (data.results||[]).filter(p=>Number.isFinite(p.latitude)&&Number.isFinite(p.longitude));
      if (!places.length) { results.innerHTML='<div class="weather-search-state">Ничего не найдено. Попробуйте добавить страну или регион.</div>'; return; }
      results.innerHTML = places.map((p,i)=>'<button type="button" class="weather-result" data-weather-result="'+i+'"><strong>'+esc(p.name)+'</strong><span>'+esc([p.admin1,p.country].filter(Boolean).join(", "))+'</span><small>'+esc(p.timezone||"Часовой пояс не указан")+'</small></button>').join("");
      results.querySelectorAll("[data-weather-result]").forEach(button=>button.addEventListener("click",()=>{const p=places[Number(button.dataset.weatherResult)];results.hidden=true;loadWeather({name:p.name,country:p.country||"",admin1:p.admin1||"",latitude:p.latitude,longitude:p.longitude,timezone:p.timezone||"auto",id:p.id});}));
    } catch(error) {
      results.innerHTML='<div class="weather-search-state error">Не удалось выполнить поиск: '+esc(error.message)+'. Проверьте подключение к интернету.</div>';
    }
  }
  async function loadWeather(place) {
    weatherState.place=place; weatherState.busy=true;
    const output=document.getElementById("weather-output");
    if (!output) return;
    output.innerHTML='<div class="weather-loading"><span class="weather-spinner"></span><strong>Загружаем прогноз для '+esc(place.name)+'…</strong><small>Получаем текущие условия и прогноз по местному времени.</small></div>';
    try {
      const params=new URLSearchParams({
        latitude:String(place.latitude),longitude:String(place.longitude),timezone:"auto",forecast_days:"7",
        current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index",
        hourly:"temperature_2m,apparent_temperature,precipitation_probability,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility,uv_index",
        daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset,daylight_duration",
        wind_speed_unit:"kmh"
      });
      const response=await fetch("https://api.open-meteo.com/v1/forecast?"+params.toString(),{headers:{Accept:"application/json"}});
      if(!response.ok) throw new Error("Погодный сервис ответил: "+response.status);
      const data=await response.json();
      if(!data.current||!data.daily||!data.hourly) throw new Error("Сервис вернул неполные данные прогноза");
      weatherState.forecast=data;
      const favIndex=weatherState.favorites.findIndex(p=>p.latitude===place.latitude&&p.longitude===place.longitude);
      const current=data.current, daily=data.daily, hourly=data.hourly;
      const nowIndex=Math.max(0,hourly.time.findIndex(t=>t>=current.time));
      const hours=hourly.time.slice(nowIndex,nowIndex+24).map((time,j)=>({time,index:nowIndex+j}));
      const maxTemp=Math.max(...hours.map(x=>hourly.temperature_2m[x.index]??-100));
      const minTemp=Math.min(...hours.map(x=>hourly.temperature_2m[x.index]??100));
      const tempRange=Math.max(1,maxTemp-minTemp);
      const hourCards=hours.filter((x,j)=>j%2===0).map(x=>{
        const i=x.index, temp=hourly.temperature_2m[i], rain=hourly.precipitation_probability[i], wind=hourly.wind_speed_10m[i], gust=hourly.wind_gusts_10m[i];
        return '<article class="weather-hour"><time>'+weatherTime(x.time)+'</time><span class="weather-hour-icon">'+weatherIcon(hourly.weather_code[i])+'</span><strong>'+weatherNum(temp)+'°</strong><small>'+esc(weatherCode(hourly.weather_code[i]))+'</small><div class="weather-hour-rain">☂ '+weatherNum(rain)+'%</div><div class="weather-hour-wind">Ветер '+weatherNum(wind)+' · порывы '+weatherNum(gust)+'</div></article>';
      }).join("");
      const dayCards=daily.time.map((day,i)=>'<article class="weather-day"><div class="weather-day-name">'+esc(weatherDay(day))+'</div><div class="weather-day-icon">'+weatherIcon(daily.weather_code[i])+'</div><div class="weather-day-condition">'+esc(weatherCode(daily.weather_code[i]))+'</div><div class="weather-day-temps"><strong>'+weatherNum(daily.temperature_2m_max[i])+'°</strong><span>'+weatherNum(daily.temperature_2m_min[i])+'°</span></div><div class="weather-day-rain">Осадки: '+weatherNum(daily.precipitation_sum[i],1)+' мм · '+weatherNum(daily.precipitation_probability_max[i])+'%</div><div class="weather-day-wind">Ветер до '+weatherNum(daily.wind_speed_10m_max[i])+' км/ч<br>Порывы до '+weatherNum(daily.wind_gusts_10m_max[i])+' км/ч</div><div class="weather-sun">↑ '+weatherTime(daily.sunrise[i])+' <span>↓ '+weatherTime(daily.sunset[i])+'</span></div></article>').join("");
      const currentLabel=weatherCode(current.weather_code);
      output.innerHTML=`
        <section class="weather-current">
          <div class="weather-current-main"><div class="weather-location-line"><div><div class="eyebrow">ВЫБРАННАЯ ЛОКАЦИЯ</div><h2>${esc(place.name)}</h2><p>${esc([place.admin1,place.country].filter(Boolean).join(", "))} · ${esc(data.timezone||place.timezone||"Местное время")}</p></div><button id="weather-save-place" class="weather-save ${favIndex>=0?"saved":""}" type="button">${favIndex>=0?"★ В избранном":"☆ В избранное"}</button></div><div class="weather-now"><span class="weather-now-icon">${weatherIcon(current.weather_code)}</span><div><div class="weather-temperature">${weatherNum(current.temperature_2m)}°</div><div class="weather-condition">${esc(currentLabel)}</div><div class="weather-feels">Ощущается как ${weatherNum(current.apparent_temperature)}°</div></div></div><div class="weather-updated">Обновлено: ${weatherTime(current.time)} · данные Open-Meteo</div></div>
          <div class="weather-current-stats">
            <div><span>Влажность</span><strong>${weatherNum(current.relative_humidity_2m)}%</strong></div><div><span>Давление</span><strong>${weatherNum(current.pressure_msl)} гПа</strong></div><div><span>Облачность</span><strong>${weatherNum(current.cloud_cover)}%</strong></div><div><span>Осадки сейчас</span><strong>${weatherNum(current.precipitation,1)} мм</strong></div><div><span>Ветер</span><strong>${weatherNum(current.wind_speed_10m)} км/ч</strong></div><div><span>Порывы ветра</span><strong>${weatherNum(current.wind_gusts_10m)} км/ч</strong></div><div><span>Направление</span><strong>${weatherNum(current.wind_direction_10m)}°</strong></div><div><span>УФ-индекс</span><strong>${weatherNum(current.uv_index,1)}</strong></div><div><span>Видимость</span><strong>${weatherNum(hourly.visibility[nowIndex]/1000,1)} км</strong></div>
          </div>
        </section>
        <section class="section-block weather-section"><div class="section-heading"><div><div class="eyebrow">БЛИЖАЙШИЕ 24 ЧАСА</div><h2>Почасовой прогноз</h2></div><span class="section-hint">Вероятность осадков и ветер</span></div><div class="weather-hour-list">${hourCards}</div></section>
        <section class="section-block weather-section"><div class="section-heading"><div><div class="eyebrow">СЛЕДУЮЩИЕ 7 ДНЕЙ</div><h2>Прогноз по дням</h2></div><span class="section-hint">Температура, осадки, ветер и солнце</span></div><div class="weather-day-list">${dayCards}</div></section>
        <section class="section-block weather-section"><div class="section-heading"><div><div class="eyebrow">АТМОСФЕРНЫЕ УСЛОВИЯ</div><h2>Осадки и ветер</h2></div></div><div class="weather-detail-grid"><article class="weather-detail-card"><span>Ожидаемые осадки сегодня</span><strong>${weatherNum(daily.precipitation_sum[0],1)} мм</strong><small>Вероятность осадков: ${weatherNum(daily.precipitation_probability_max[0])}%</small><small>Дождь: ${weatherNum(daily.rain_sum?.[0],1)} мм · снег: ${weatherNum(daily.snowfall_sum?.[0],1)} см</small></article><article class="weather-detail-card"><span>Ветер сегодня</span><strong>${weatherNum(daily.wind_speed_10m_max[0])} км/ч</strong><small>Максимальные порывы: ${weatherNum(daily.wind_gusts_10m_max[0])} км/ч</small><small>Текущий ветер: ${weatherNum(current.wind_speed_10m)} км/ч</small></article><article class="weather-detail-card"><span>Солнечный цикл</span><strong>↑ ${weatherTime(daily.sunrise[0])}</strong><small>Закат: ${weatherTime(daily.sunset[0])}</small><small>Световой день: ${Number.isFinite(daily.daylight_duration[0])?Math.floor(daily.daylight_duration[0]/3600)+" ч "+Math.round(daily.daylight_duration[0]%3600/60)+" мин":"—"}</small></article></div></section>
        <div class="weather-actions"><button type="button" id="weather-refresh">↻ Обновить прогноз</button><span>Часовой пояс: ${esc(data.timezone||"—")} · Все часы указаны по местному времени</span></div>`;
      document.getElementById("weather-save-place").addEventListener("click",()=>{
        const idx=weatherState.favorites.findIndex(p=>p.latitude===place.latitude&&p.longitude===place.longitude);
        if(idx>=0) weatherState.favorites.splice(idx,1); else weatherState.favorites.unshift(place);
        weatherState.favorites=weatherState.favorites.slice(0,12); weatherStore(); renderWeatherFavorites();
        const b=document.getElementById("weather-save-place"); if(b){const saved=weatherState.favorites.some(p=>p.latitude===place.latitude&&p.longitude===place.longitude);b.textContent=saved?"★ В избранном":"☆ В избранное";b.classList.toggle("saved",saved);}
      });
      document.getElementById("weather-refresh").addEventListener("click",()=>loadWeather(place));
    } catch(error) {
      output.innerHTML='<div class="weather-error"><strong>Не удалось загрузить прогноз</strong><p>'+esc(error.message)+'</p><button id="weather-retry" type="button">Повторить</button></div>';
      document.getElementById("weather-retry")?.addEventListener("click",()=>loadWeather(place));
    } finally { weatherState.busy=false; }
  }

  function formatProcessMemory(value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
    const bytes = Number(value);
    if (bytes >= 1024 ** 3) return (bytes / (1024 ** 3)).toFixed(2).replace(".", ",") + " ГБ";
    return (bytes / (1024 ** 2)).toFixed(1).replace(".", ",") + " МБ";
  }

  function requestProcessTermination(pid, creationTime) {
    if (!window.chrome?.webview || !bridgeState.connected || bridgeState.processActionRequestId) return;
    const confirmed = window.confirm("AUREON сначала попросит приложение закрыться обычным способом. Если оно не завершится, процесс будет принудительно остановлен. Несохранённые данные могут быть потеряны. Продолжить?");
    if (!confirmed) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "kill-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    bridgeState.processActionRequestId = requestId;
    renderProcessRows();
    try {
      window.chrome.webview.postMessage({
        type: "terminate-process",
        requestId,
        pid: String(pid),
        creationTime: String(creationTime),
        forceConfirmed: true
      });
    } catch (error) {
      bridgeState.processActionRequestId = null;
      toast("Не удалось отправить команду завершения процесса.");
      renderProcessRows();
    }
  }

  function requestProcesses() {
    if (!window.chrome || !window.chrome.webview || activeWorkspace !== "Производительность" || bridgeState.processRequestInFlight) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "proc-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    bridgeState.processRequestId = requestId;
    bridgeState.processRequestInFlight = true;
    try {
      window.chrome.webview.postMessage({ type: "get-processes", requestId });
    } catch (error) {
      bridgeState.processRequestInFlight = false;
      bridgeState.processError = "Не удалось отправить запрос в системный модуль.";
      renderProcessRows();
    }
  }
  function stopProcessPolling() { if (bridgeState.processTimer) { clearInterval(bridgeState.processTimer); bridgeState.processTimer = null; } }
  function startProcessPolling() { stopProcessPolling(); requestProcesses(); bridgeState.processTimer = setInterval(requestProcesses, 3000); }
  function renderProcessRows() {
    const host = document.getElementById("process-table-body"); if (!host) return;
    const filter = (document.getElementById("process-search")?.value || "").trim().toLocaleLowerCase("ru");
    const sort = document.getElementById("process-sort")?.value || bridgeState.processSort; bridgeState.processSort = sort;
    const rows = bridgeState.processes.filter(p => p.name.toLocaleLowerCase("ru").includes(filter) || String(p.pid).includes(filter));
    rows.sort((a,b) => sort === "name" ? a.name.localeCompare(b.name,"ru") : sort === "memory" ? (Number(b.memoryBytes)||0)-(Number(a.memoryBytes)||0) : (Number(b.cpuPercent)||-1)-(Number(a.cpuPercent)||-1));
    host.innerHTML = bridgeState.processError
      ? '<tr><td colspan="6" class="process-empty process-error">'+esc(bridgeState.processError)+'</td></tr>'
      : rows.length ? rows.map(p => {
          const canTerminate = !p.protected && p.creationTime !== null && p.creationTime !== undefined;
          const action = canTerminate
            ? '<button type="button" class="process-terminate" data-pid="'+esc(p.pid)+'" data-created="'+esc(p.creationTime)+'" '+(bridgeState.processActionRequestId?'disabled':'')+'>Завершить</button>'
            : '<span class="process-action-muted">Недоступно</span>';
          return '<tr><td><strong>'+esc(p.name)+'</strong>'+(p.protected?'<span class="process-protected">ЗАЩИЩЁН</span>':'')+'</td><td>'+esc(p.pid)+'</td><td>'+(p.cpuPercent===null?'—':Number(p.cpuPercent).toFixed(1).replace(".",",")+'%')+'</td><td>'+formatProcessMemory(p.memoryBytes)+'</td><td><span class="process-access '+(p.accessible?'available':'limited')+'">'+(p.accessible?'Доступен':'Ограничен Windows')+'</span></td><td>'+action+'</td></tr>';
        }).join("")
      : '<tr><td colspan="6" class="process-empty">Нет процессов по этому запросу.</td></tr>';
    const count=document.getElementById("process-count"); if(count) count.textContent=bridgeState.processError ? "Нет данных" : rows.length+" из "+bridgeState.processes.length+" процессов";
    const updated=document.getElementById("process-updated"); if(updated) updated.textContent=bridgeState.processUpdatedAt?"Обновлено: "+bridgeState.processUpdatedAt.toLocaleTimeString("ru-RU"):"Ожидаем первый замер";
  }
  function renderPerformance() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⌁</div><div class="workspace-copy"><div class="eyebrow">AUREON / LIVE MONITOR</div><h2>Процессы и нагрузка</h2><p>Список запущенных процессов Windows с оценкой CPU и фактическим объёмом занятой физической памяти.</p></div><span class="workspace-status">РЕАЛЬНЫЕ ДАННЫЕ</span></section><section class="section-block process-panel"><div class="section-heading"><div><div class="eyebrow">МОНИТОР ПРОЦЕССОВ</div><h2>Запущенные процессы</h2></div><span class="section-hint" id="process-count">Загрузка…</span></div><div class="process-toolbar"><input id="process-search" type="search" placeholder="Поиск по имени или PID" aria-label="Поиск процессов"><select id="process-sort" aria-label="Сортировка"><option value="cpu">Сначала высокая нагрузка CPU</option><option value="memory">Сначала больше памяти</option><option value="name">По имени</option></select><button id="process-refresh" type="button">Обновить</button></div><div class="process-table-wrap"><table class="process-table"><thead><tr><th>Процесс</th><th>PID</th><th>CPU</th><th>Память</th><th>Доступ</th><th>Действие</th></tr></thead><tbody id="process-table-body"><tr><td colspan="6" class="process-empty">Получаем список процессов Windows…</td></tr></tbody></table></div><div class="process-footnote"><span id="process-updated">Ожидаем первый замер</span><span>Автообновление каждые 3 секунды · CPU нормализован по всем логическим процессорам</span></div></section><section class="module-note"><div class="note-symbol">i</div><div><strong>Почему некоторые значения недоступны?</strong><p>Windows ограничивает доступ к защищённым и системным процессам. Для них память или CPU могут отображаться как «—». Нагрузка CPU рассчитывается по двум последовательным замерам; после первого запроса значение может быть пустым.</p></div></section>';
    document.getElementById("process-search").addEventListener("input",renderProcessRows);
    document.getElementById("process-sort").addEventListener("change",renderProcessRows);
    document.getElementById("process-refresh").addEventListener("click",requestProcesses);
    document.getElementById("process-table-body").addEventListener("click", event => {
      const button = event.target.closest(".process-terminate");
      if (button && !button.disabled) requestProcessTermination(button.dataset.pid, button.dataset.created);
    });
    renderProcessRows(); if(bridgeState.connected) startProcessPolling();
  }
  function requestServices() {
    if (!window.chrome || !window.chrome.webview) {
      bridgeState.serviceError = "Системный мост недоступен. Запустите настольную версию AUREON.";
      renderServiceRows();
      return;
    }
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "services-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    bridgeState.serviceRequestId = requestId;
    bridgeState.serviceLoading = true;
    bridgeState.serviceError = null;
    renderServiceRows();
    window.chrome.webview.postMessage({ type: "get-services", requestId });
  }

  function requestServiceAction(action, itemId, itemName, startupType) {
    if (!window.chrome || !window.chrome.webview || bridgeState.serviceActionRequestId) return;
    const prompts = {
      start: "Запустить службу «" + itemName + "»?",
      stop: "Остановить службу «" + itemName + "»? Это может нарушить работу приложений и функций Windows, использующих эту службу. AUREON откажет, если обнаружит активные зависимые службы.",
      restart: "Перезапустить службу «" + itemName + "»? Связанные приложения могут временно потерять соединение или работу.",
      "set-startup": startupType === "disabled"
        ? "Отключить автоматический запуск службы «" + itemName + "»? Некоторые функции Windows или программы могут перестать работать. Исходная настройка будет сохранена для отката."
        : "Изменить тип запуска службы «" + itemName + "»? Исходная настройка будет сохранена для отката.",
      "restore-startup": "Вернуть исходный тип запуска службы «" + itemName + "»? AUREON проверит, не менялась ли настройка после создания резервной копии."
    };
    if (!window.confirm(prompts[action] || "Выполнить действие со службой «" + itemName + "»?")) return;
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "service-action-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    bridgeState.serviceActionRequestId = requestId;
    renderServiceRows();
    toast("Выполняется операция со службой…");
    const types = {
      start: "start-service",
      stop: "stop-service",
      restart: "restart-service",
      "set-startup": "set-service-startup",
      "restore-startup": "restore-service-startup"
    };
    window.chrome.webview.postMessage({
      type: types[action],
      requestId,
      itemId: String(itemId),
      startupType: startupType || "",
      confirmed: true
    });
  }

  function renderServiceRows() {
    const host = document.getElementById("services-table-body");
    if (!host) return;
    const count = document.getElementById("services-count");
    const status = document.getElementById("services-status");
    if (bridgeState.serviceLoading) {
      host.innerHTML = '<tr><td colspan="6" class="process-empty">Получаем список служб Windows…</td></tr>';
      if (status) status.textContent = "Опрос диспетчера служб Windows…";
      return;
    }
    if (bridgeState.serviceError) {
      host.innerHTML = '<tr><td colspan="6" class="process-empty process-error">' + esc(bridgeState.serviceError) + '</td></tr>';
      if (status) status.textContent = "Не удалось получить список служб";
      return;
    }
    const filter = (document.getElementById("service-search")?.value || "").trim().toLocaleLowerCase("ru");
    const mode = document.getElementById("service-filter")?.value || "all";
    const rows = bridgeState.services.filter(item => {
      const matchesText = [item.name, item.serviceName, item.description, item.binaryPath, item.account]
        .some(value => String(value || "").toLocaleLowerCase("ru").includes(filter));
      const state = Number(item.stateValue);
      const start = Number(item.startValue);
      const matchesMode = mode === "all" ||
        (mode === "running" && state === 4) ||
        (mode === "stopped" && state === 1) ||
        (mode === "automatic" && start === 2) ||
        (mode === "manual" && start === 3) ||
        (mode === "disabled" && start === 4);
      return matchesText && matchesMode;
    });
    if (count) count.textContent = rows.length + " из " + bridgeState.services.length + " служб";
    const running = bridgeState.services.filter(item => Number(item.stateValue) === 4).length;
    const stopped = bridgeState.services.filter(item => Number(item.stateValue) === 1).length;
    const disabled = bridgeState.services.filter(item => Number(item.startValue) === 4).length;
    const runningHost = document.getElementById("service-running-count");
    const stoppedHost = document.getElementById("service-stopped-count");
    const disabledHost = document.getElementById("service-disabled-count");
    if (runningHost) runningHost.textContent = String(running);
    if (stoppedHost) stoppedHost.textContent = String(stopped);
    if (disabledHost) disabledHost.textContent = String(disabled);

    host.innerHTML = rows.length ? rows.map(item => {
      const id = esc(item.id);
      const name = esc(item.name || item.serviceName || "Без названия");
      const stateClass = Number(item.stateValue) === 4 ? "running" :
        Number(item.stateValue) === 1 ? "stopped" : "pending";
      const startupLabel = item.startType === "Автоматически" && item.delayedAutoStart
        ? "Автоматически · отложенный запуск" : (item.startType || "Неизвестно");
      const protectedLabel = item.protected ? '<span class="service-protected">Системная</span>' : "";
      const actionButtons = [
        item.canStart ? '<button class="service-action-button" data-service-action="start" data-item-id="' + id + '" data-item-name="' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Запустить</button>' : "",
        item.canStop ? '<button class="service-action-button secondary" data-service-action="stop" data-item-id="' + id + '" data-item-name="' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Остановить</button>' : "",
        item.canStop ? '<button class="service-action-button secondary" data-service-action="restart" data-item-id="' + id + '" data-item-name="' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Перезапустить</button>' : ""
      ].filter(Boolean).join("");
      let startupControl = '<span class="service-action-muted">Недоступно</span>';
      if (item.canChangeStartup) {
        const options = [
          '<option value="automatic"' + (Number(item.startValue) === 2 && !item.delayedAutoStart ? " selected" : "") + '>Автоматически</option>',
          '<option value="automatic-delayed"' + (Number(item.startValue) === 2 && item.delayedAutoStart ? " selected" : "") + '>Автоматически · отложенный запуск</option>',
          '<option value="manual"' + (Number(item.startValue) === 3 ? " selected" : "") + '>Вручную</option>'
        ];
        if (!item.protected) options.push('<option value="disabled"' + (Number(item.startValue) === 4 ? " selected" : "") + '>Отключена</option>');
        startupControl = '<div class="service-startup-control"><select data-service-startup-select aria-label="Тип запуска службы ' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>' + options.join("") + '</select><button class="service-action-button tiny" data-service-action="set-startup" data-item-id="' + id + '" data-item-name="' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Применить</button></div>';
      }
      const restoreButton = item.hasBackup
        ? '<button class="service-action-button restore" data-service-action="restore-startup" data-item-id="' + id + '" data-item-name="' + esc(item.name) + '"' + (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Откатить настройку</button>'
        : "";
      return '<tr><td><strong>' + name + '</strong><small class="service-name">' + esc(item.serviceName || "") + '</small><p class="service-description">' + esc(item.description || "Описание не предоставлено Windows.") + '</p>' + protectedLabel + '</td>' +
        '<td><span class="service-state ' + stateClass + '">' + esc(item.state || "Неизвестно") + '</span><small class="service-name">' + (item.processId ? "PID " + Number(item.processId) : "Без процесса") + '</small></td>' +
        '<td>' + esc(startupLabel) + '</td><td class="service-account">' + esc(item.account || "—") + '</td>' +
        '<td class="service-binary" title="' + esc(item.binaryPath || "") + '">' + esc(item.binaryPath || "—") + '</td>' +
        '<td><div class="service-actions">' + actionButtons + startupControl + restoreButton + '</div></td></tr>';
    }).join("") : '<tr><td colspan="6" class="process-empty">Службы по заданным условиям не найдены.</td></tr>';

    const backupsHost = document.getElementById("service-backups-list");
    if (backupsHost) backupsHost.innerHTML = bridgeState.serviceBackups.length
      ? bridgeState.serviceBackups.map(item =>
        '<div class="startup-backup-row"><div><strong>' + esc(item.name || item.serviceName || "Служба") + '</strong><small>' +
        esc(item.source || "Резервная настройка") + ' · ' + esc(item.original || "—") + ' → ' + esc(item.target || "—") +
        '</small></div><button class="service-action-button restore" data-service-action="restore-startup" data-item-id="' + esc(item.id) +
        '" data-item-name="' + esc(item.name || item.serviceName || "служба") + '"' +
        (bridgeState.serviceActionRequestId ? " disabled" : "") + '>Восстановить</button></div>'
      ).join("") : '<div class="startup-backups-empty">Нет сохранённых изменений типа запуска.</div>';
    const backupCount = document.getElementById("service-backup-count");
    if (backupCount) backupCount.textContent = String(bridgeState.serviceBackups.length);
    if (status) status.textContent = "Получено служб: " + bridgeState.services.length + " · активных: " + running + " · резервных настроек: " + bridgeState.serviceBackups.length;
  }

  function renderServiceManager() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⚙</div><div class="workspace-copy"><div class="eyebrow">AUREON / WINDOWS CONTROL</div><h2>Службы Windows</h2><p>Просмотр системных служб, управление состоянием и типом запуска. Каждая операция проходит проверку и требует подтверждения.</p></div><span class="workspace-status">NATIVE CONTROL</span></section>' +
      '<section class="service-metrics"><article><span>РАБОТАЮТ</span><strong id="service-running-count">—</strong></article><article><span>ОСТАНОВЛЕНЫ</span><strong id="service-stopped-count">—</strong></article><article><span>ОТКЛЮЧЕНЫ</span><strong id="service-disabled-count">—</strong></article></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">SERVICE CONTROL MANAGER</div><h2>Список служб</h2></div><span class="section-hint" id="services-count">Ожидаем данные…</span></div>' +
      '<div class="process-toolbar service-toolbar"><input id="service-search" type="search" placeholder="Поиск по названию, описанию, служебному имени или пути" aria-label="Поиск служб"><select id="service-filter" aria-label="Фильтр служб"><option value="all">Все службы</option><option value="running">Работают</option><option value="stopped">Остановлены</option><option value="automatic">Автоматический запуск</option><option value="manual">Ручной запуск</option><option value="disabled">Отключены</option></select><button id="services-refresh" type="button">Обновить</button></div>' +
      '<div class="process-table-wrap"><table class="process-table service-table"><thead><tr><th>Служба</th><th>Состояние</th><th>Тип запуска</th><th>Учётная запись</th><th>Исполняемый файл</th><th>Управление</th></tr></thead><tbody id="services-table-body"><tr><td colspan="6" class="process-empty">Подготовка сканирования…</td></tr></tbody></table></div>' +
      '<div class="process-footnote"><span id="services-status">Ожидаем подключение системного моста</span><span>Системные службы защищены от опасных операций</span></div></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">ВОССТАНОВЛЕНИЕ НАСТРОЕК</div><h2>Резервные копии типов запуска</h2></div><span class="section-hint">' + '<span id="service-backup-count">локально</span></span></div><div id="service-backups-list" class="startup-backups-list"><div class="startup-backups-empty">Загружаем резервные настройки…</div></div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Важные ограничения</strong><p>Остановка службы может повлиять на программы и компоненты Windows. AUREON проверяет активные зависимые службы и отказывает в остановке, если они обнаружены. Для изменения типа запуска исходная настройка сохраняется перед изменением. Восстановление возможно, если настройка не менялась извне. Права Windows не обходятся; для части операций потребуются права администратора.</p></div></section>';
    document.getElementById("service-search").addEventListener("input", renderServiceRows);
    document.getElementById("service-filter").addEventListener("change", renderServiceRows);
    document.getElementById("services-refresh").addEventListener("click", requestServices);
    content.onclick = event => {
      const button = event.target.closest("[data-service-action]");
      if (!button || button.disabled) return;
      const action = button.dataset.serviceAction;
      const row = button.closest("tr");
      const startupType = action === "set-startup" ? row?.querySelector("[data-service-startup-select]")?.value : undefined;
      requestServiceAction(action, button.dataset.itemId, button.dataset.itemName, startupType);
    };
    renderServiceRows();
    if (bridgeState.connected) requestServices();
    else {
      const status = document.getElementById("services-status");
      if (status) status.textContent = "Ожидаем подключения системного моста";
    }
  }

  function requestStartupItems() {
    if (!window.chrome || !window.chrome.webview) {
      bridgeState.startupError = "Системный мост недоступен. Запустите настольную версию AUREON.";
      renderStartupRows();
      return;
    }
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "startup-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    bridgeState.startupRequestId = requestId;
    bridgeState.startupLoading = true;
    bridgeState.startupError = null;
    const status = document.getElementById("startup-status");
    if (status) status.textContent = "Сканирование реестра и папок автозагрузки…";
    renderStartupRows();
    window.chrome.webview.postMessage({ type: "get-startup-items", requestId });
  }

  function requestStartupAction(action, itemId, itemName) {
    if (!window.chrome || !window.chrome.webview || bridgeState.startupActionRequestId) return;
    const restore = action.startsWith("restore");
    const scheduledTask = String(itemId).startsWith("task-");
    const prompt = restore
      ? "Восстановить запуск задачи «" + itemName + "»?"
      : scheduledTask
        ? "Отключить задачу «" + itemName + "» в Планировщике Windows? Её настройки и действия останутся без изменений. Это может нарушить обновления, обслуживание или резервное копирование. AUREON сохранит возможность повторного включения."
        : "Отключить «" + itemName + "»?\n\nЗапись будет удалена из автозапуска, но не удалена с диска. AUREON сохранит резервную копию для восстановления.";
    if (!window.confirm(prompt)) return;
    const requestId = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : "startup-action-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    bridgeState.startupActionRequestId = requestId;
    toast(restore ? "Восстановление запуска…" : "Отключение запуска…");
    const type = scheduledTask
      ? (restore ? "restore-scheduled-task" : "disable-scheduled-task")
      : (restore ? "restore-startup-item" : "disable-startup-item");
    window.chrome.webview.postMessage({ type, requestId, itemId: String(itemId), confirmed: true });
  }

  function renderStartupRows() {
    const host = document.getElementById("startup-table-body");
    if (!host) return;
    if (bridgeState.startupLoading) {
      host.innerHTML = '<tr><td colspan="6" class="process-empty">Читаем записи автозагрузки Windows…</td></tr>';
    } else if (bridgeState.startupError) {
      host.innerHTML = '<tr><td colspan="6" class="process-empty process-error">' + esc(bridgeState.startupError) + '</td></tr>';
    } else {
      const filter = (document.getElementById("startup-search")?.value || "").trim().toLocaleLowerCase("ru");
      const rows = bridgeState.startupItems.filter(item =>
        [item.name, item.command, item.source, item.location, item.publisher]
          .some(value => String(value || "").toLocaleLowerCase("ru").includes(filter)));
      const count = document.getElementById("startup-count");
      if (count) count.textContent = rows.length + " из " + bridgeState.startupItems.length + " записей";
      host.innerHTML = rows.length ? rows.map(item => {
        const command = String(item.command || "—");
        const action = item.canToggle
          ? '<button class="startup-action-button" type="button" data-startup-action="disable" data-item-id="' + esc(item.id) + '" data-item-name="' + esc(item.name || "элемент автозагрузки") + '"' + (bridgeState.startupActionRequestId ? " disabled" : "") + '>Отключить</button>'
          : '<span class="startup-action-muted">Недоступно</span>';
        return '<tr><td><strong>' + esc(item.name || "Без названия") + '</strong><small class="startup-location">' + esc(item.location || "") + '</small></td>' +
          '<td>' + esc(item.source || "Источник не определён") + '</td>' +
          '<td>' + esc(item.publisher || "Не проверен") + '</td>' +
          '<td class="startup-command" title="' + esc(command) + '">' + esc(command) + '</td>' +
          '<td><span class="startup-state enabled">' + (item.enabled === false ? "Отключена" : "Включена") + '</span></td><td>' + action + '</td></tr>';
      }).join("") : '<tr><td colspan="6" class="process-empty">Записи не найдены.</td></tr>';
    }

    const taskHost = document.getElementById("scheduled-task-body");
    if (taskHost) {
      if (bridgeState.startupLoading) {
        taskHost.innerHTML = '<tr><td colspan="5" class="process-empty">Читаем Планировщик заданий…</td></tr>';
      } else if (!bridgeState.scheduledTasksComplete) {
        taskHost.innerHTML = '<tr><td colspan="5" class="process-empty process-error">Планировщик заданий недоступен. Остальные источники автозагрузки продолжают работать.</td></tr>';
      } else {
        const filter = (document.getElementById("startup-search")?.value || "").trim().toLocaleLowerCase("ru");
        const tasks = bridgeState.scheduledTasks.filter(item =>
          [item.name, item.command, item.location, item.trigger, item.author]
            .some(value => String(value || "").toLocaleLowerCase("ru").includes(filter)));
        const taskCount = document.getElementById("scheduled-task-count");
        if (taskCount) taskCount.textContent = tasks.length + " из " + bridgeState.scheduledTasks.length + " задач";
        taskHost.innerHTML = tasks.length ? tasks.map(item => {
          const action = item.canToggle
            ? '<button class="startup-action-button" type="button" data-startup-action="disable-task" data-item-id="' + esc(item.id) + '" data-item-name="' + esc(item.name || "задача") + '"' + (bridgeState.startupActionRequestId ? " disabled" : "") + '>Отключить</button>'
            : '<span class="startup-action-muted">' + (item.protected ? "Защищено" : "Недоступно") + '</span>';
          return '<tr><td><strong>' + esc(item.name || "Без названия") + '</strong><small class="startup-location">' + esc(item.location || "") + '</small><small class="startup-location">Автор: ' + esc(item.author || "не указан") + '</small></td>' +
            '<td>' + esc(item.trigger || "Неизвестно") + '</td><td>' + esc(item.protected ? "Системная · защищена" : (item.state || (item.enabled ? "Включена" : "Отключена"))) + '</td>' +
            '<td class="startup-command" title="' + esc(item.command || "—") + '">' + esc(item.command || "—") + '</td><td>' + action + '</td></tr>';
        }).join("") : '<tr><td colspan="5" class="process-empty">Задачи с триггером входа или запуска системы не найдены.</td></tr>';
      }
      const taskStatus = document.getElementById("scheduled-task-status");
      if (taskStatus) taskStatus.textContent = bridgeState.scheduledTasksComplete
        ? "Проверены задачи с триггерами входа пользователя и запуска системы · " + bridgeState.scheduledTasks.length
        : "Не удалось подключиться к Планировщику заданий Windows";
    }

    const backupsHost = document.getElementById("startup-backups-list");
    const allBackups = bridgeState.startupBackups.concat(bridgeState.scheduledTaskBackups);
    if (backupsHost) {
      backupsHost.innerHTML = allBackups.length ? allBackups.map(item =>
        '<div class="startup-backup-row"><div><strong>' + esc(item.name || "Без названия") + '</strong><small>' +
        esc(item.source || "Резервная копия") + '</small></div>' +
        (item.canRestore === false
          ? '<span class="startup-action-muted">' + (item.kind === "task" && !bridgeState.scheduledTasksComplete ? "Проверка недоступна" : "Задача отсутствует или изменилась") + '</span>'
          : '<button class="startup-action-button restore" type="button" data-startup-action="restore" data-item-id="' + esc(item.id) + '" data-item-name="' + esc(item.name || "элемент автозагрузки") + '"' +
            (bridgeState.startupActionRequestId ? " disabled" : "") + '>Восстановить</button>') + '</div>'
      ).join("") : '<div class="startup-backups-empty">Нет отключённых элементов с резервными копиями.</div>';
    }
    const backupCount = document.getElementById("startup-backup-count");
    if (backupCount) backupCount.textContent = String(allBackups.length);
    const status = document.getElementById("startup-status");
    if (status) status.textContent = bridgeState.startupItems.length
      ? "Сканирование завершено · " + bridgeState.startupItems.length + " записей реестра и папок"
      : "В поддерживаемых источниках активных записей не найдено";
  }

  function renderStartupManager() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">↗</div><div class="workspace-copy"><div class="eyebrow">AUREON / WINDOWS CONTROL</div><h2>Автозагрузка Windows</h2><p>Единый обзор обычной автозагрузки и задач Планировщика, которые запускаются при входе пользователя или старте системы.</p></div><span class="workspace-status">SAFE CONTROL</span></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">RUN / RUNONCE / STARTUP FOLDERS</div><h2>Обычная автозагрузка</h2></div><span class="section-hint" id="startup-count">Ожидаем данные…</span></div>' +
      '<div class="process-toolbar"><input id="startup-search" type="search" placeholder="Поиск по названию, команде, триггеру или источнику" aria-label="Поиск автозагрузки"><button id="startup-refresh" type="button">Обновить</button></div>' +
      '<div class="process-table-wrap"><table class="process-table startup-table"><thead><tr><th>Элемент</th><th>Источник</th><th>Издатель</th><th>Команда / путь</th><th>Состояние</th><th>Действие</th></tr></thead><tbody id="startup-table-body"><tr><td colspan="6" class="process-empty">Подготовка сканирования…</td></tr></tbody></table></div>' +
      '<div class="process-footnote"><span id="startup-status">Ожидаем подключение системного моста</span><span>Изменения требуют подтверждения</span></div></section>' +
      '<section class="section-block scheduled-tasks-section"><div class="section-heading"><div><div class="eyebrow">WINDOWS TASK SCHEDULER</div><h2>Задачи Планировщика</h2></div><span class="section-hint" id="scheduled-task-count">Ожидаем данные…</span></div>' +
      '<p class="startup-section-description">Показаны задачи из всех папок Планировщика, у которых есть триггер входа пользователя или запуска системы. Скрытые задачи тоже учитываются.</p>' +
      '<div class="process-table-wrap"><table class="process-table scheduled-task-table"><thead><tr><th>Задача</th><th>Триггер</th><th>Состояние</th><th>Действие / команда</th><th>Управление</th></tr></thead><tbody id="scheduled-task-body"><tr><td colspan="5" class="process-empty">Подготовка сканирования…</td></tr></tbody></table></div>' +
      '<div class="process-footnote"><span id="scheduled-task-status">Ожидаем подключения к Планировщику</span><span>Отключение меняет только Enabled, не удаляет задачу</span></div></section>' +
      '<section class="section-block startup-backups-section"><div class="section-heading"><div><div class="eyebrow">ВОЗМОЖНОСТЬ ОТКАТА</div><h2>Отключённые элементы</h2></div><span class="section-hint" id="startup-backup-count">0</span></div><div id="startup-backups-list" class="startup-backups-list"><div class="startup-backups-empty">Загружаем резервные копии…</div></div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Безопасность изменений</strong><p>Обычные записи сохраняются в резервной копии перед отключением. Для задач Планировщика AUREON сохраняет путь и отпечаток определения задачи, затем меняет только флаг Enabled. Восстановление не переписывает триггеры, действия или расписание. Защищённые системные задачи могут быть недоступны для изменения; обход прав Windows не выполняется. Издатель пока не проверяется криптографической подписью.</p></div></section>';
    document.getElementById("startup-search").addEventListener("input", renderStartupRows);
    document.getElementById("startup-refresh").addEventListener("click", requestStartupItems);
    content.onclick = event => {
      const button = event.target.closest("[data-startup-action]");
      if (!button || button.disabled) return;
      requestStartupAction(button.dataset.startupAction, button.dataset.itemId, button.dataset.itemName);
    };
    renderStartupRows();
    if (bridgeState.connected) requestStartupItems();
    else {
      const status = document.getElementById("startup-status");
      if (status) status.textContent = "Ожидаем подключения системного моста";
    }
  }


  function stopAppControlPolling() {
    if (bridgeState.hungTimer) {
      clearInterval(bridgeState.hungTimer);
      bridgeState.hungTimer = null;
    }
  }

  function requestHungWindows() {
    if (!window.chrome?.webview || !bridgeState.connected || activeWorkspace !== "Контроль приложений" || bridgeState.hungLoading) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "hung-" + Date.now();
    bridgeState.hungRequestId = requestId;
    bridgeState.hungLoading = true;
    try {
      window.chrome.webview.postMessage({ type: "get-hung-windows", requestId });
    } catch (error) {
      bridgeState.hungLoading = false;
      bridgeState.hungError = "Не удалось запросить список неотвечающих окон.";
      renderHungWindowRows();
    }
  }

  function requestResourceUsers() {
    const field = document.getElementById("resource-path");
    const path = (field?.value || bridgeState.resourcePath || "").trim();
    if (!path) {
      toast("Укажи полный путь к существующему файлу.");
      field?.focus();
      return;
    }
    if (!window.chrome?.webview || !bridgeState.connected || bridgeState.resourceLoading) {
      if (!bridgeState.connected) toast("Системный мост AUREON пока не подключён.");
      return;
    }
    bridgeState.resourcePath = path;
    bridgeState.resourceUsers = [];
    bridgeState.resourceError = null;
    bridgeState.resourceLoading = true;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "resource-" + Date.now();
    bridgeState.resourceRequestId = requestId;
    renderResourceUsers();
    try {
      window.chrome.webview.postMessage({ type: "find-resource-users", requestId, path });
    } catch (error) {
      bridgeState.resourceLoading = false;
      bridgeState.resourceError = "Не удалось отправить запрос в Restart Manager.";
      renderResourceUsers();
    }
  }

  function requestAppControlClose(pid, creationTime, force) {
    if (!window.chrome?.webview || bridgeState.processActionRequestId) return;
    const prompt = force
      ? "Принудительно завершить этот процесс? Несохранённые документы и другие данные могут быть потеряны. Продолжить?"
      : "Отправить приложению обычный запрос на закрытие? Оно сможет показать запрос на сохранение данных.";
    if (!window.confirm(prompt)) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "app-action-" + Date.now();
    bridgeState.processActionRequestId = requestId;
    if (activeWorkspace === "Контроль приложений") {
      renderHungWindowRows();
      renderResourceUsers();
    } else if (activeWorkspace === "Файловый менеджер") renderFileBlockers();
    try {
      window.chrome.webview.postMessage(force
        ? { type: "terminate-process", requestId, pid: String(pid), creationTime: String(creationTime), forceConfirmed: true }
        : { type: "close-process", requestId, pid: String(pid), creationTime: String(creationTime), confirmed: true });
    } catch (error) {
      bridgeState.processActionRequestId = null;
      toast("Не удалось отправить команду приложению.");
      if (activeWorkspace === "Контроль приложений") {
        renderHungWindowRows();
        renderResourceUsers();
      } else if (activeWorkspace === "Файловый менеджер") renderFileBlockers();
    }
  }

  function renderHungWindowRows() {
    const host = document.getElementById("hung-window-list");
    if (!host) return;
    if (bridgeState.hungLoading) {
      host.innerHTML = '<div class="app-control-empty">Проверяем окна Windows…</div>';
      return;
    }
    if (bridgeState.hungError) {
      host.innerHTML = '<div class="app-control-empty app-control-error">' + esc(bridgeState.hungError) + '</div>';
      return;
    }
    if (!bridgeState.hungWindows.length) {
      host.innerHTML = '<div class="app-control-empty"><strong>Неотвечающих окон не обнаружено</strong><span>Проверяются только видимые окна, которые Windows пометила как неотвечающие не менее 5 секунд.</span></div>';
      return;
    }
    host.innerHTML = bridgeState.hungWindows.map(item => {
      const title = item.title || item.path.split(/[\\/]/).pop() || "Окно без заголовка";
      const actions = item.canClose && item.creationTime
        ? '<div class="app-control-actions"><button type="button" class="app-control-button" data-hung-close data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? 'disabled' : '') + '>Попросить закрыться</button><button type="button" class="app-control-button danger" data-hung-force data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? 'disabled' : '') + '>Завершить принудительно</button></div>'
        : '<span class="app-control-protected">Действия заблокированы защитой Windows / AUREON</span>';
      return '<article class="app-control-row"><div class="app-control-row-main"><div class="app-control-row-title">' + esc(title) + '</div><div class="app-control-meta">PID ' + esc(item.pid) + ' · не отвечает ' + esc(item.secondsHung) + ' сек.</div><div class="app-control-path">' + esc(item.path || "Путь недоступен") + '</div></div>' + actions + '</article>';
    }).join("");
  }

  function renderResourceUsers() {
    const host = document.getElementById("resource-user-list");
    if (!host) return;
    if (bridgeState.resourceLoading) {
      host.innerHTML = '<div class="app-control-empty">Windows Restart Manager проверяет зарегистрированных пользователей файла…</div>';
      return;
    }
    if (bridgeState.resourceError) {
      host.innerHTML = '<div class="app-control-empty app-control-error">' + esc(bridgeState.resourceError) + '</div>';
      return;
    }
    if (!bridgeState.resourcePath) {
      host.innerHTML = '<div class="app-control-empty">Укажи путь к файлу и запусти диагностику.</div>';
      return;
    }
    if (!bridgeState.resourceUsers.length) {
      host.innerHTML = '<div class="app-control-empty"><strong>Restart Manager не обнаружил зарегистрированных пользователей</strong><span>Это не гарантирует, что файл свободен: некоторые открытые дескрипторы и системные блокировки могут не отображаться через этот API.</span></div>';
      return;
    }
    host.innerHTML = bridgeState.resourceUsers.map(item => {
      const name = item.appName || item.serviceName || (item.path.split(/[\\/]/).pop()) || "Неизвестное приложение";
      const actions = item.canClose && item.creationTime
        ? '<div class="app-control-actions"><button type="button" class="app-control-button" data-resource-close data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? 'disabled' : '') + '>Попросить закрыться</button><button type="button" class="app-control-button danger" data-resource-force data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? 'disabled' : '') + '>Завершить принудительно</button></div>'
        : '<span class="app-control-protected">Нельзя безопасно закрыть из AUREON</span>';
      return '<article class="app-control-row"><div class="app-control-row-main"><div class="app-control-row-title">' + esc(name) + '</div><div class="app-control-meta">PID ' + esc(item.pid) + (item.serviceName ? ' · служба ' + esc(item.serviceName) : '') + ' · сеанс ' + esc(item.sessionId) + '</div><div class="app-control-path">' + esc(item.path || "Путь процесса недоступен") + '</div></div>' + actions + '</article>';
    }).join("");
  }


  function formatFileSize(value) {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes < 1024) return bytes + " Б";
    const units = ["КБ", "МБ", "ГБ", "ТБ"];
    let amount = bytes;
    let unit = -1;
    do { amount /= 1024; unit++; } while (amount >= 1024 && unit < units.length - 1);
    return amount.toFixed(amount >= 100 ? 0 : 1).replace(".", ",") + " " + units[unit];
  }

  function requestFileBrowser(path = bridgeState.filePath) {
    if (!window.chrome?.webview || !bridgeState.connected || bridgeState.fileLoading) {
      if (!bridgeState.connected) toast("Системный мост AUREON пока не подключён.");
      return;
    }
    const requestedPath = String(path || "").trim();
    if (requestedPath.length > 32760) {
      bridgeState.fileError = "Путь слишком длинный для Windows.";
      renderFileManagerBody();
      return;
    }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "files-" + Date.now();
    bridgeState.fileBrowserRequestId = requestId;
    bridgeState.fileRequestedPath = requestedPath;
    bridgeState.fileLoading = true;
    bridgeState.fileError = null;
    renderFileManagerBody();
    try {
      window.chrome.webview.postMessage({ type: "get-file-browser", requestId, path: requestedPath });
    } catch (error) {
      bridgeState.fileLoading = false;
      bridgeState.fileError = "Не удалось запросить содержимое папки.";
      renderFileManagerBody();
    }
  }

  function requestFileDelete() {
    const item = bridgeState.fileSelected;
    if (!item || !item.canDelete || !window.chrome?.webview || !bridgeState.connected || bridgeState.fileActionRequestId) return;
    const prompt = "Переместить файл «" + item.name + "» в Корзину Windows?\n\nФайл будет удалён из текущей папки, но его можно будет восстановить из Корзины. Продолжить?";
    if (!window.confirm(prompt)) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "file-delete-" + Date.now();
    bridgeState.fileActionRequestId = requestId;
    bridgeState.fileBlockers = [];
    bridgeState.fileBlockerMessage = null;
    renderFileManagerBody();
    try {
      window.chrome.webview.postMessage({ type: "delete-file", requestId, path: item.path, confirmed: true });
    } catch (error) {
      bridgeState.fileActionRequestId = null;
      toast("Не удалось отправить запрос на удаление.");
      renderFileManagerBody();
    }
  }

  function renderFileBlockers() {
    const host = document.getElementById("file-blocker-list");
    if (!host) return;
    if (bridgeState.fileActionRequestId) {
      host.innerHTML = '<div class="file-empty">Выполняется операция с файлом…</div>';
      return;
    }
    if (!bridgeState.fileBlockers.length) {
      host.innerHTML = bridgeState.fileBlockerMessage
        ? '<div class="file-empty file-warning">' + esc(bridgeState.fileBlockerMessage) + '</div>'
        : '<div class="file-empty">Если Windows обнаружит блокирующие приложения, они появятся здесь.</div>';
      return;
    }
    const message = bridgeState.fileBlockerMessage
      ? '<div class="file-empty file-warning">' + esc(bridgeState.fileBlockerMessage) + '</div>'
      : '';
    host.innerHTML = message + bridgeState.fileBlockers.map(item => {
      const label = item.appName || item.serviceName || item.path?.split(/[\\/]/).pop() || "Неизвестный процесс";
      const actions = item.canClose && item.creationTime
        ? '<div class="file-blocker-actions"><button type="button" class="file-action-button" data-file-close data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? "disabled" : "") + '>Попросить закрыться</button><button type="button" class="file-action-button danger" data-file-force data-pid="' + esc(item.pid) + '" data-created="' + esc(item.creationTime) + '" ' + (bridgeState.processActionRequestId ? "disabled" : "") + '>Завершить принудительно</button></div>'
        : '<span class="file-protected">Защищённый процесс или недостаточно прав для безопасного действия</span>';
      return '<article class="file-blocker-row"><div class="file-blocker-main"><strong>' + esc(label) + '</strong><small>PID ' + esc(item.pid) + (item.serviceName ? ' · служба ' + esc(item.serviceName) : '') + ' · сеанс ' + esc(item.sessionId) + '</small><small class="file-blocker-path">' + esc(item.path || "Путь процесса недоступен") + '</small></div>' + actions + '</article>';
    }).join("");
  }

  function renderFileManagerBody() {
    const pathField = document.getElementById("file-current-path");
    const parentButton = document.getElementById("file-parent");
    const list = document.getElementById("file-list");
    const selectedHost = document.getElementById("file-selected");
    if (!list) return;
    if (pathField && document.activeElement !== pathField) pathField.value = (bridgeState.fileLoading || bridgeState.fileError) ? bridgeState.fileRequestedPath : bridgeState.filePath;
    if (parentButton) parentButton.disabled = !bridgeState.fileParent || bridgeState.fileLoading || Boolean(bridgeState.fileActionRequestId);
    const busy = bridgeState.fileLoading || Boolean(bridgeState.fileActionRequestId);
    const goButton = document.getElementById("file-go");
    const refreshButton = document.getElementById("file-refresh");
    const filterField = document.getElementById("file-filter");
    if (goButton) goButton.disabled = busy;
    if (refreshButton) refreshButton.disabled = busy;
    if (filterField) filterField.disabled = Boolean(bridgeState.fileActionRequestId);
    if (bridgeState.fileLoading) {
      list.innerHTML = '<div class="file-empty">Читаем содержимое папки…</div>';
    } else if (bridgeState.fileError) {
      list.innerHTML = '<div class="file-empty file-error">' + esc(bridgeState.fileError) + '</div>';
    } else if (!bridgeState.filePath) {
      list.innerHTML = bridgeState.fileDrives.length
        ? '<div class="file-drive-grid">' + bridgeState.fileDrives.map(drive =>
          '<button type="button" class="file-drive-card" data-drive-path="' + esc(drive.root) + '"><span class="file-drive-icon">▰</span><span><strong>' + esc(drive.root) + '</strong><small>' + esc(drive.label || drive.type || "Накопитель") + '</small></span><span class="file-drive-arrow">Открыть →</span></button>'
        ).join("") + '</div>'
        : '<div class="file-empty">Windows не вернула доступных дисков.</div>';
    } else {
      const query = bridgeState.fileFilter.trim().toLocaleLowerCase("ru");
      const entries = bridgeState.fileEntries.filter(item => !query || item.name.toLocaleLowerCase("ru").includes(query));
      if (!entries.length) {
        list.innerHTML = '<div class="file-empty">' + (query ? "По запросу ничего не найдено в этой папке." : "Папка пуста.") + '</div>';
      } else {
        list.innerHTML = '<div class="file-table-wrap"><table class="file-table"><thead><tr><th>Имя</th><th>Тип</th><th>Размер</th><th>Состояние</th></tr></thead><tbody>' + entries.map(item => {
          const selected = bridgeState.fileSelected?.path === item.path;
          const type = item.isDirectory ? "Папка" : (item.name.includes(".") ? item.name.split(".").pop().toUpperCase() + " · файл" : "Файл");
          const tags = [item.isHidden ? "Скрытый" : "", item.isSystem ? "Системный" : "", item.isReparsePoint ? "Ссылка" : ""].filter(Boolean).join(" · ");
          return '<tr class="' + (selected ? "selected" : "") + '" data-file-entry data-path="' + esc(item.path) + '" data-directory="' + (item.isDirectory ? "true" : "false") + '"><td><span class="file-entry-icon">' + (item.isDirectory ? "▰" : "▤") + '</span><strong>' + esc(item.name) + '</strong></td><td>' + esc(type) + '</td><td>' + (item.isDirectory ? "—" : esc(formatFileSize(item.sizeBytes))) + '</td><td>' + (tags ? '<span class="file-entry-tags">' + esc(tags) + '</span>' : '<span class="file-entry-normal">Доступен</span>') + '</td></tr>';
        }).join("") + '</tbody></table></div>' + (bridgeState.fileTruncated ? '<p class="file-footnote">Список ограничен по объёму ответа. Уточни папку или используй фильтр по имени.</p>' : "");
      }
    }

    if (selectedHost) {
      const item = bridgeState.fileSelected;
      selectedHost.innerHTML = item
        ? '<div class="file-selected-main"><span class="file-selected-icon">' + (item.isDirectory ? "▰" : "▤") + '</span><div><strong>' + esc(item.name) + '</strong><small>' + esc(item.path) + '</small><small>' + (item.isDirectory ? "Папка" : "Файл · " + formatFileSize(item.sizeBytes)) + (item.isReadOnly ? " · Только чтение" : "") + '</small></div></div>' +
          (item.isDirectory ? (item.canOpen ? '<button type="button" id="file-open-selected" class="file-action-button">Открыть папку</button>' : '<span class="file-protected">Переход по системным ссылкам отключён</span>') : (item.canDelete ? '<button type="button" id="file-delete-selected" class="file-action-button danger" ' + (bridgeState.fileActionRequestId || bridgeState.processActionRequestId ? "disabled" : "") + '>' + (bridgeState.fileBlockerMessage ? "Повторить удаление" : "Переместить в Корзину") + '</button>' : '<span class="file-protected">Удаление из AUREON для этого файла отключено</span>'))
        : '<div class="file-empty">Выбери файл или папку, чтобы увидеть свойства и доступные действия.</div>';
    }
    renderFileBlockers();
    const count = document.getElementById("file-entry-count");
    if (count) count.textContent = bridgeState.filePath ? bridgeState.fileEntries.length + " элементов" : bridgeState.fileDrives.length + " дисков";
  }

  function renderFileManager() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">▧</div><div class="workspace-copy"><div class="eyebrow">AUREON / FILE MANAGER</div><h2>Файловый менеджер</h2><p>Просматривай диски и папки Windows. Удаление выполняется через Корзину, а при отказе Windows AUREON автоматически ищет приложения, использующие файл.</p></div><span class="workspace-status">WINDOWS / NATIVE</span></section>' +
      '<section class="file-toolbar-panel"><div class="file-toolbar"><button type="button" id="file-parent" class="file-toolbar-button">← Назад</button><input id="file-current-path" type="text" spellcheck="false" placeholder="Выбери диск или введи полный путь к папке"><button type="button" id="file-go" class="file-toolbar-button primary">Перейти</button><button type="button" id="file-refresh" class="file-toolbar-button">↻</button></div><div class="file-toolbar-bottom"><input id="file-filter" type="search" placeholder="Фильтр в текущей папке" value="' + esc(bridgeState.fileFilter) + '"><span id="file-entry-count">—</span></div></section>' +
      '<section class="section-block file-browser-panel"><div class="section-heading"><div><div class="eyebrow">LOCAL STORAGE</div><h2>Содержимое</h2><p class="section-description">Выбери папку и нажми «Открыть папку». На первом этапе доступны просмотр и удаление отдельных файлов, без массовых операций.</p></div></div><div id="file-list" class="file-list"><div class="file-empty">Подключаем файловую систему Windows…</div></div><div id="file-selected" class="file-selected"><div class="file-empty">Выбери файл или папку.</div></div></section>' +
      '<section class="section-block file-browser-panel file-diagnostics-panel"><div class="section-heading"><div><div class="eyebrow">AUTOMATIC LOCK DIAGNOSTICS</div><h2>Кто мешает удалить файл</h2><p class="section-description">Если Windows откажет в перемещении файла в Корзину, AUREON автоматически запросит Windows Restart Manager и покажет зарегистрированные процессы и службы.</p></div></div><div id="file-blocker-list" class="file-list"><div class="file-empty">Диагностика появится здесь после неудачной попытки удаления.</div></div><p class="file-disclaimer">Отсутствие процессов в списке не доказывает, что файл свободен. Restart Manager видит только зарегистрированных пользователей ресурса. Системные каталоги, Program Files и ProgramData защищены от удаления из этого раздела.</p></section>';
    content.querySelector("#file-parent")?.addEventListener("click", () => requestFileBrowser(bridgeState.fileParent));
    content.querySelector("#file-go")?.addEventListener("click", () => requestFileBrowser(document.getElementById("file-current-path")?.value || ""));
    content.querySelector("#file-current-path")?.addEventListener("keydown", event => {
      if (event.key === "Enter") requestFileBrowser(event.currentTarget.value);
    });
    content.querySelector("#file-refresh")?.addEventListener("click", () => requestFileBrowser(bridgeState.filePath));
    content.querySelector("#file-filter")?.addEventListener("input", event => {
      bridgeState.fileFilter = event.currentTarget.value;
      renderFileManagerBody();
    });
        content.onclick = event => {
      if (bridgeState.fileActionRequestId) return;
      if (event.target.closest("#file-delete-selected")) { requestFileDelete(); return; }
      if (event.target.closest("#file-open-selected")) {
        const item = bridgeState.fileSelected;
        if (item?.isDirectory && item.canOpen) {
          bridgeState.fileSelected = null;
          bridgeState.resourcePath = "";
          bridgeState.fileBlockers = [];
          bridgeState.fileBlockerMessage = null;
          bridgeState.fileFilter = "";
          requestFileBrowser(item.path);
        }
        return;
      }
      const drive = event.target.closest("[data-drive-path]");
      if (drive) { bridgeState.fileSelected = null; bridgeState.resourcePath = ""; bridgeState.fileBlockers = []; bridgeState.fileBlockerMessage = null; requestFileBrowser(drive.dataset.drivePath); return; }
      const row = event.target.closest("[data-file-entry]");
      if (row) {
        const item = bridgeState.fileEntries.find(entry => entry.path === row.dataset.path);
        if (item) {
          bridgeState.fileSelected = item;
          bridgeState.resourcePath = "";
          bridgeState.fileBlockers = [];
          bridgeState.fileBlockerMessage = null;
          renderFileManagerBody();
        }
        return;
      }
      const close = event.target.closest("[data-file-close]");
      const force = event.target.closest("[data-file-force]");
      if (close || force) requestAppControlClose((close || force).dataset.pid, (close || force).dataset.created, Boolean(force));
    };
    content.ondblclick = event => {
      if (bridgeState.fileActionRequestId) return;
      const row = event.target.closest("[data-file-entry]");
      if (!row || row.dataset.directory !== "true") return;
      const item = bridgeState.fileEntries.find(entry => entry.path === row.dataset.path);
      if (item) {
        if (item.canOpen === false) { toast("Переход по символическим ссылкам и junction отключён для безопасности."); return; }
        bridgeState.fileSelected = null;
        bridgeState.resourcePath = "";
        bridgeState.fileBlockers = [];
        bridgeState.fileBlockerMessage = null;
        bridgeState.fileFilter = "";
        requestFileBrowser(item.path);
      }
    };
    if (bridgeState.connected) requestFileBrowser(bridgeState.filePath);
    else {
      bridgeState.fileError = "Системный мост AUREON пока не подключён.";
      renderFileManagerBody();
    }
  }

  function renderAppControl() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">◉</div><div class="workspace-copy"><div class="eyebrow">AUREON / APPLICATION CONTROL</div><h2>Контроль приложений</h2><p>Находи зависшие окна и выясняй, какие приложения зарегистрированы Windows как использующие файл.</p></div><span class="workspace-status">НАТИВНЫЙ МОДУЛЬ</span></section>' +
      '<section class="app-control-metrics"><article><span>ЗАВИСШИЕ ОКНА</span><strong id="hung-window-count">—</strong></article><article><span>ПОСЛЕДНЯЯ ПРОВЕРКА</span><strong id="hung-window-updated">ОЖИДАНИЕ</strong></article><article><span>РЕЖИМ</span><strong>ОБНОВЛЕНИЕ 6 СЕК</strong></article></section>' +
      '<section class="section-block app-control-panel"><div class="section-heading"><div><div class="eyebrow">WINDOWS / RESPONSIVENESS</div><h2>Зависшие приложения</h2><p class="section-description">Окно попадёт в список, если Windows считает его неотвечающим непрерывно не менее 5 секунд. Сканирование не блокирует интерфейс.</p></div><button type="button" id="app-control-refresh" class="app-control-button">Проверить сейчас</button></div><div id="hung-window-list" class="app-control-list"><div class="app-control-empty">Ожидаем подключения системного моста…</div></div></section>' +
      '<section class="section-block app-control-panel"><div class="section-heading"><div><div class="eyebrow">WINDOWS / RESTART MANAGER</div><h2>Что мешает работе с файлом</h2><p class="section-description">Укажи полный путь к существующему файлу. На первом этапе диагностика работает с файлами, не с целыми папками.</p></div></div><div class="resource-search"><input id="resource-path" type="text" spellcheck="false" placeholder="Например: C:\\Users\\User\\Downloads\\file.zip" value="' + esc(bridgeState.resourcePath) + '"><button type="button" id="resource-scan" class="app-control-button">Найти процессы</button></div><div id="resource-user-list" class="app-control-list"><div class="app-control-empty">Restart Manager покажет приложения и службы, зарегистрированные как использующие этот файл.</div></div><p class="app-control-disclaimer">Важно: Restart Manager не является универсальным просмотрщиком открытых дескрипторов. Отсутствие результатов не доказывает, что файл свободен. AUREON не закрывает процессы и не удаляет файлы автоматически.</p></section>';
    content.querySelector("#app-control-refresh")?.addEventListener("click", requestHungWindows);
    content.querySelector("#resource-scan")?.addEventListener("click", requestResourceUsers);
    content.querySelector("#resource-path")?.addEventListener("keydown", event => {
      if (event.key === "Enter") requestResourceUsers();
    });
    content.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button || button.disabled) return;
      const pid = button.dataset.pid;
      const created = button.dataset.created;
      if (button.hasAttribute("data-hung-close") || button.hasAttribute("data-resource-close"))
        requestAppControlClose(pid, created, false);
      else if (button.hasAttribute("data-hung-force") || button.hasAttribute("data-resource-force"))
        requestAppControlClose(pid, created, true);
    });
    renderHungWindowRows();
    renderResourceUsers();
    if (bridgeState.connected) requestHungWindows();
    else {
      bridgeState.hungError = "Системный мост пока не подключён.";
      renderHungWindowRows();
    }
    stopAppControlPolling();
    bridgeState.hungTimer = setInterval(requestHungWindows, 6000);
  }

  function requestWallpaper() {
    if (!bridgeState.connected || !window.chrome || !window.chrome.webview) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "wallpaper-" + Date.now();
    bridgeState.wallpaperGetRequestId = requestId;
    window.chrome.webview.postMessage({ type: "get-wallpaper", requestId });
  }

  function requestWallpaperPicker() {
    if (!bridgeState.connected || !window.chrome || !window.chrome.webview || bridgeState.wallpaperPickerRequestId) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "wallpaper-pick-" + Date.now();
    bridgeState.wallpaperPickerRequestId = requestId;
    bridgeState.wallpaperError = null;
    renderPersonalization();
    window.chrome.webview.postMessage({ type: "pick-wallpaper", requestId });
  }

  function applySelectedWallpaper() {
    const path = bridgeState.wallpaperSelectedPath;
    if (!path || !bridgeState.connected || !window.chrome || !window.chrome.webview || bridgeState.wallpaperSetRequestId) return;
    if (!window.confirm("Установить выбранное изображение как фон рабочего стола Windows? Экран блокировки не изменится.")) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "wallpaper-set-" + Date.now();
    bridgeState.wallpaperSetRequestId = requestId;
    bridgeState.wallpaperError = null;
    renderPersonalization();
    window.chrome.webview.postMessage({ type: "set-wallpaper", requestId, path, confirmed: true });
  }

  function renderPersonalization() {
    const busy = Boolean(bridgeState.wallpaperPickerRequestId || bridgeState.wallpaperSetRequestId);
    const connected = bridgeState.connected;
    const current = bridgeState.wallpaperPath;
    const selected = bridgeState.wallpaperSelectedPath;
    const error = bridgeState.wallpaperError;
    const errorText = error === "path_too_long" ? "Путь к изображению слишком длинный для системного API Windows."
      : error === "file_not_found" ? "Файл не найден. Выбери изображение ещё раз."
      : error === "unsupported_format" ? "Поддерживаются только BMP, JPG, JPEG и PNG."
      : error === "system_rejected" ? "Windows не приняла новое изображение. Проверь доступ к файлу."
      : error ? "Не удалось выполнить операцию. Код: " + error : "";
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">✧</div><div class="workspace-copy"><div class="eyebrow">WINDOWS DESKTOP / PERSONALIZATION</div><h2>Персонализация рабочего стола</h2><p>Управляй фоновым изображением рабочего стола Windows прямо из AUREON. Изменения применяются системным API Windows.</p></div><span class="workspace-status">Windows</span></section>' +
      '<section class="wallpaper-panel"><div class="section-heading"><div><div class="eyebrow">ТЕКУЩЕЕ ОФОРМЛЕНИЕ</div><h2>Обои рабочего стола</h2></div><button type="button" class="wallpaper-refresh" id="wallpaper-refresh" ' + (!connected ? "disabled" : "") + '>Обновить</button></div>' +
      '<div class="wallpaper-current"><span class="wallpaper-state-dot"></span><div><strong>Текущий фон</strong><p class="wallpaper-path">' + (current ? esc(current) : (connected ? "Windows не вернула путь к текущему фону." : "Ожидаем подключения системного моста.")) + '</p></div></div>' +
      '<div class="wallpaper-picker-card"><div class="wallpaper-picker-icon">▧</div><div class="wallpaper-picker-copy"><strong>Выбрать новое изображение</strong><p>Выбери файл на компьютере. Поддерживаются BMP, JPG, JPEG и PNG.</p>' +
      (selected ? '<p class="wallpaper-selected-path">Выбрано: ' + esc(selected) + '</p>' : '') + '</div><div class="wallpaper-actions"><button type="button" id="wallpaper-pick" class="wallpaper-secondary" ' + (!connected || busy ? "disabled" : "") + '>' + (bridgeState.wallpaperPickerRequestId ? "Открываем…" : "Выбрать файл") + '</button>' +
      (selected ? '<button type="button" id="wallpaper-apply" class="wallpaper-primary" ' + (!connected || busy ? "disabled" : "") + '>' + (bridgeState.wallpaperSetRequestId ? "Применяем…" : "Установить обои") + '</button><button type="button" id="wallpaper-clear" class="wallpaper-clear" ' + (busy ? "disabled" : "") + '>Сбросить выбор</button>' : '') +
      '</div></div>' +
      (errorText ? '<p class="wallpaper-error">' + esc(errorText) + '</p>' : '') +
      '<p class="wallpaper-note">AUREON меняет только фон рабочего стола текущего пользователя. Экран блокировки, темы Windows, цвета системы и слайд-шоу пока не затрагиваются. Файл остаётся на прежнем месте и не копируется в папку приложения.</p></section>';
  }

  function requestPowerPlans() {
    if (!bridgeState.connected || !window.chrome || !window.chrome.webview || bridgeState.powerRequestId) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "power-" + Date.now();
    bridgeState.powerRequestId = requestId;
    bridgeState.powerLoading = true;
    bridgeState.powerError = null;
    renderPowerManager();
    window.chrome.webview.postMessage({ type: "get-power-plans", requestId });
  }

  function requestBatteryStatus() {
    if (!bridgeState.connected || !window.chrome || !window.chrome.webview || bridgeState.batteryRequestId) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "battery-" + Date.now();
    bridgeState.batteryRequestId = requestId;
    bridgeState.batteryLoading = true;
    bridgeState.batteryError = null;
    renderPowerManager();
    window.chrome.webview.postMessage({ type: "get-battery-status", requestId });
  }

  function formatPowerDuration(seconds) {
    if (seconds === null || seconds === undefined || !Number.isFinite(Number(seconds))) return "—";
    const total = Math.max(0, Math.floor(Number(seconds)));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) return hours + " ч " + minutes + " мин";
    return minutes + " мин";
  }

  function applyPowerPlan(planId) {
    const plan = bridgeState.powerPlans.find(item => item.id === planId);
    if (!plan || plan.active || !bridgeState.connected || bridgeState.powerActionRequestId) return;
    if (!window.confirm("Переключить план питания Windows на «" + plan.name + "»? Это может изменить баланс производительности, энергопотребления и параметры сна.")) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "power-set-" + Date.now();
    bridgeState.powerActionRequestId = requestId;
    bridgeState.powerError = null;
    renderPowerManager();
    window.chrome.webview.postMessage({ type: "set-power-plan", requestId, planId, confirmed: true });
  }

  function requestPowerAction(action) {
    if (!bridgeState.connected || !window.chrome || !window.chrome.webview || bridgeState.powerCommandRequestId) return;
    const prompts = {
      lock: "Заблокировать текущий сеанс Windows?",
      sleep: "Перевести компьютер в спящий режим? Сохрани важную работу перед продолжением.",
      hibernate: "Перевести компьютер в режим гибернации? Сохрани важную работу перед продолжением.",
      shutdown: "Выключить компьютер? Сохрани документы и закрой важные приложения. Windows не будет принудительно завершать зависшие приложения.",
      restart: "Перезагрузить компьютер? Сохрани документы и закрой важные приложения. Windows не будет принудительно завершать зависшие приложения."
    };
    if (!prompts[action] || !window.confirm(prompts[action])) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "power-action-" + Date.now();
    bridgeState.powerCommandRequestId = requestId;
    toast("Передаю команду Windows…");
    window.chrome.webview.postMessage({ type: "power-action", requestId, action, confirmed: true });
  }

  function renderPowerManager() {
    const connected = bridgeState.connected;
    const busy = Boolean(bridgeState.powerLoading || bridgeState.powerActionRequestId || bridgeState.powerCommandRequestId);
    const plans = bridgeState.powerPlans;
    const active = plans.find(plan => plan.active);
    const battery = bridgeState.batteryStatus;
    const batteryLevel = battery && battery.batteryPercent !== null && battery.batteryPercent !== undefined ? battery.batteryPercent + "%" : "Неизвестно";
    const batterySource = battery?.acOnline === true ? "От сети" : battery?.acOnline === false ? "От батареи" : "Источник неизвестен";
    const batteryState = !battery
      ? (bridgeState.batteryLoading ? "Получаем состояние…" : (bridgeState.batteryError ? "Недоступно" : "Нет данных"))
      : !battery.available ? "Недоступно"
        : battery.batteryPresent === false ? "Батарея не обнаружена"
        : battery.batteryPresent === null ? "Статус батареи неизвестен"
          : batteryLevel;
    const batteryDetails = battery && battery.available
      ? (battery.batteryPresent
        ? (battery.charging === true ? "Заряжается" : battery.charging === false ? "Не заряжается" : "Статус зарядки неизвестен") + " · Осталось: " + formatPowerDuration(battery.remainingSeconds)
        : battery.batteryPresent === false ? "Устройство сообщает, что системная батарея не обнаружена."
          : "Windows не смогла определить наличие батареи.")
      : (bridgeState.batteryLoading ? "Читаем данные Windows…" : "Состояние батареи не удалось получить.");
    const errorText = bridgeState.powerError === "access_denied_or_failed"
      ? "Windows не смогла переключить план питания. Возможно, действие ограничено политикой устройства."
      : bridgeState.powerError === "plan_not_found"
        ? "Выбранный план больше не доступен. Обнови список."
        : bridgeState.powerError === "enumeration_failed"
          ? "Не удалось получить список планов питания Windows."
          : bridgeState.powerError === "invalid_plan_id"
            ? "Windows отклонила идентификатор плана."
            : bridgeState.powerError
              ? "Операция не выполнена: " + bridgeState.powerError
              : "";
    const cards = plans.length ? plans.map(plan =>
      '<article class="power-plan-card ' + (plan.active ? "is-active" : "") + '">' +
      '<div class="power-plan-top"><span class="power-plan-icon">' + (plan.active ? "✓" : "↗") + '</span>' +
      '<span class="power-plan-state">' + (plan.active ? "Активен" : "Доступен") + '</span></div>' +
      '<h3>' + esc(plan.name) + '</h3><p>' + (plan.active ? "Сейчас используется Windows." : "План доступен для переключения.") + '</p>' +
      '<button type="button" class="power-plan-button" data-power-plan="' + esc(plan.id) + '" ' +
      (plan.active || !connected || busy ? "disabled" : "") + '>' +
      (plan.active ? "Текущий план" : (busy ? "Подождите…" : "Выбрать план")) + '</button></article>'
    ).join("") : '<div class="power-empty">' +
      (bridgeState.powerLoading ? "Получаем список планов питания…" :
        (connected ? "Windows не вернула доступных планов питания." : "Подключи системный мост AUREON.")) + '</div>';
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">ϟ</div><div class="workspace-copy"><div class="eyebrow">WINDOWS POWER / POWER PLANS</div><h2>Управление питанием</h2><p>Блокируй сеанс, переходи в сон или гибернацию, выключай и перезагружай компьютер, а также переключай установленные схемы питания Windows.</p></div><span class="workspace-status">Windows</span></section>' +
      '<section class="power-actions-section"><div class="section-heading"><div><div class="eyebrow">БЫСТРЫЕ ДЕЙСТВИЯ</div><h2>Состояние компьютера</h2></div><span class="section-hint">Требуется подтверждение</span></div><div class="power-actions-grid">' +
      '<button type="button" class="power-action-card" data-power-action="lock" ' + (!connected || busy ? "disabled" : "") + '><span class="power-action-icon">⌑</span><strong>Заблокировать</strong><small>Защитить текущий сеанс</small></button>' +
      '<button type="button" class="power-action-card" data-power-action="sleep" ' + (!connected || busy ? "disabled" : "") + '><span class="power-action-icon">☾</span><strong>Спящий режим</strong><small>Быстрое продолжение работы</small></button>' +
      '<button type="button" class="power-action-card" data-power-action="hibernate" ' + (!connected || busy ? "disabled" : "") + '><span class="power-action-icon">◒</span><strong>Гибернация</strong><small>Сохранить сеанс на диск</small></button>' +
      '<button type="button" class="power-action-card power-action-warning" data-power-action="shutdown" ' + (!connected || busy ? "disabled" : "") + '><span class="power-action-icon">⏻</span><strong>Выключить</strong><small>Завершить работу Windows</small></button>' +
      '<button type="button" class="power-action-card power-action-warning" data-power-action="restart" ' + (!connected || busy ? "disabled" : "") + '><span class="power-action-icon">↻</span><strong>Перезагрузить</strong><small>Завершить сеанс и запустить снова</small></button>' +
      '</div></section>' +
      '<section class="power-battery-panel"><div class="power-battery-main"><div class="eyebrow">СОСТОЯНИЕ ПИТАНИЯ</div><strong>' + esc(batteryState) + '</strong><p>' + esc(batteryDetails) + '</p></div><div class="power-battery-stats"><div><span>Источник</span><strong>' + esc(batterySource) + '</strong></div><div><span>Полный заряд</span><strong>' + esc(formatPowerDuration(battery?.fullChargeSeconds)) + '</strong></div><div><span>Уровень</span><strong>' + esc(batteryLevel) + '</strong></div></div><button type="button" id="power-battery-refresh" class="power-refresh" ' + (!connected || bridgeState.batteryLoading ? "disabled" : "") + '>Обновить батарею</button></section>' +
      '<section class="power-summary"><div><div class="eyebrow">АКТИВНАЯ СХЕМА</div><strong>' + esc(active?.name || (connected ? "Не определена" : "Нет подключения")) + '</strong><p>Список строится по реально установленным в Windows схемам. AUREON не создаёт фиктивные планы.</p></div>' +
      '<button type="button" id="power-refresh" class="power-refresh" ' + (!connected || busy ? "disabled" : "") + '>Обновить список</button></section>' +
      (errorText ? '<p class="power-error">' + esc(errorText) + '</p>' : '') +
      '<section class="power-plans-grid">' + cards + '</section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Безопасные границы</strong><p>Доступны блокировка, сон, гибернация, выключение и перезагрузка, а также переключение между установленными схемами питания. Выключение и перезагрузка передаются Windows без принудительного закрытия приложений. Таймеры сна, яркость, настройки батареи, напряжение процессора и разгон пока не меняются. Изменения применяются средствами Windows и могут зависеть от производителя устройства и системных политик.</p></div></section>';
  }


  function requestVault(action, extra = {}) {
    if (!window.chrome?.webview || !bridgeState.connected) {
      vaultState.error = "Нативный системный мост AUREON не подключён.";
      renderVault();
      return;
    }
    const requestId = (window.crypto?.randomUUID) ? crypto.randomUUID() : "vault-" + Date.now();
    vaultState.requestId = requestId;
    vaultState.loading = true;
    vaultState.error = null;
    renderVault();
    window.chrome.webview.postMessage({ type: "vault-" + action, requestId, ...extra });
  }

  function vaultErrorText(code) {
    const errors = {
      storage_unavailable: "Не удалось открыть отдельную базу Vault.",
      already_initialized: "Хранилище уже создано.",
      random_generation_failed: "Windows не смогла создать криптографический ключ.",
      key_protection_failed: "Не удалось защитить ключ средствами Windows.",
      not_initialized: "Сначала создайте хранилище.",
      account_protection_failed: "Windows не смогла разблокировать ключ этой учётной записью.",
      hello_required: "Сначала пройди проверку Windows Hello.",
      hello_confirmation_expired: "Время подтверждения истекло. Пройди Windows Hello ещё раз.",
      locked: "Сначала разблокируйте хранилище.",
      invalid_payload: "Данные записи слишком велики или некорректны.",
      encryption_failed: "Не удалось зашифровать запись.",
      authentication_failed: "Проверка подлинности записи не пройдена. Данные не показаны.",
      corrupt_record: "Запись повреждена.",
      confirmation_required: "Для удаления требуется отдельное подтверждение.",
      recovery_already_configured: "Recovery-код уже настроен. Старый код нельзя показать повторно.",
      recovery_setup_failed: "Не удалось создать криптографическую обёртку recovery-ключа.",
      recovery_storage_failed: "Не удалось сохранить recovery-обёртку в базе.",
      recovery_not_configured: "Для этого Vault ещё не создан recovery-код.",
      invalid_recovery_code: "Введи recovery-код из 64 шестнадцатеричных символов.",
      unsupported_recovery_format: "Формат recovery-обёртки не поддерживается.",
      recovery_authentication_failed: "Recovery-код неверен или данные восстановления повреждены.",
      recovery_rewrap_failed: "Не удалось защитить восстановленный ключ текущей учётной записью Windows.",
      recovery_code_invalid: "Recovery-код неверен или не соответствует текущему Vault.",
      recovery_rotation_failed: "Не удалось подготовить новый recovery-код.",
      backup_source_invalid: "Не удалось прочитать базу Vault для резервирования.",
      backup_snapshot_failed: "Не удалось получить согласованный снимок базы Vault. Повтори попытку позже.",
      backup_source_corrupt: "В исходной базе обнаружена повреждённая или не прошедшая проверку запись. Резервная копия не создана.",
      backup_key_derivation_failed: "Не удалось подготовить ключ резервной копии.",
      backup_encryption_failed: "Не удалось зашифровать резервную копию.",
      backup_write_failed: "Не удалось создать файл. Выбери новое имя: существующие backup-файлы не перезаписываются.",
      backup_file_invalid: "Файл резервной копии отсутствует, пуст или превышает допустимый размер.",
      backup_format_unsupported: "Версия или формат резервной копии не поддерживается.",
      backup_length_invalid: "Размеры данных в резервной копии некорректны.",
      backup_authentication_failed: "Неверный recovery-код или резервная копия повреждена.",
      backup_stage_failed: "Не удалось подготовить восстановление.",
      backup_validation_failed: "База внутри backup не прошла проверку целостности или recovery-проверку.",
      backup_database_size_invalid: "Размер или заголовок базы внутри резервной копии некорректен.",
      backup_database_open_failed: "Не удалось открыть базу внутри резервной копии.",
      backup_database_deserialize_failed: "Не удалось прочитать структуру базы резервной копии.",
      backup_database_integrity_failed: "База внутри резервной копии повреждена.",
      backup_database_schema_invalid: "Структура базы резервной копии не соответствует AUREON Vault.",
      backup_recovery_wrapper_invalid: "В резервной копии отсутствуют корректные данные восстановления.",
      backup_recovery_authentication_failed: "Recovery-код не подходит к данным восстановления внутри копии.",
      backup_record_authentication_failed: "Одна или несколько зашифрованных записей не прошли проверку подлинности.",
      backup_verify_success: "Резервная копия проверена: формат, целостность базы и зашифрованные записи корректны.",
      backup_verify_failed: "Проверка резервной копии не пройдена.",
      backup_replace_failed: "Не удалось безопасно заменить текущую базу. Прежняя база повторно открыта.",
      backup_replace_failed_reopen_failed: "Замена не удалась, и прежнюю базу не удалось открыть автоматически. Файл восстановления сохранён рядом с базой Vault.",
      backup_rollback_reopen_failed: "Не удалось открыть ни восстановленную, ни прежнюю базу. Не удаляй файлы .restore.*.rollback и обратись за восстановлением.",
      backup_reopen_failed_rolled_back: "Новая база не открылась. Предыдущая база восстановлена.",
      storage_checkpoint_failed: "Не удалось завершить запись базы перед резервированием.",
      storage_close_failed: "Не удалось безопасно закрыть базу Vault перед восстановлением.",
      storage_flush_failed: "Не удалось сбросить изменения базы на диск.",
      dialog_cancelled: "Операция отменена."
    };
    return errors[code] || ("Операция не выполнена: " + (code || "неизвестная ошибка"));
  }

  function renderVault() {
    const s = vaultState.status;
    const unavailable = !bridgeState.connected;
    const initialized = Boolean(s?.initialized);
    const unlocked = Boolean(s?.unlocked);
    const header = '<section class="workspace-intro"><div class="workspace-icon">▣</div><div class="workspace-copy"><div class="eyebrow">ЛОКАЛЬНОЕ ХРАНИЛИЩЕ / SECURITY</div><h2>AUREON Vault</h2><p>Учётные данные хранятся в отдельной зашифрованной базе на этом компьютере. Секреты не записываются в настройки или журналы AUREON.</p></div><span class="workspace-status">' +
      (unavailable ? "Мост недоступен" : (unlocked ? "Разблокировано" : (initialized ? "Заблокировано" : "Не настроено"))) + '</span></section>';
    if (unavailable) {
      content.innerHTML = header + '<section class="vault-panel"><h3>Нужен нативный компонент Windows</h3><p>Открой AUREON как настольное приложение. В браузерном режиме доступ к системному хранилищу закрыт.</p></section>';
      return;
    }
    if (vaultState.loading && !s) {
      content.innerHTML = header + '<section class="vault-panel"><p>Проверка защищённого хранилища…</p></section>';
      return;
    }
    if (!s || s.ok === false) {
      content.innerHTML = header + '<section class="vault-panel"><h3>Состояние Vault неизвестно</h3><p>' + esc(vaultState.error || "Не удалось проверить хранилище.") + '</p><button class="vault-primary" id="vault-refresh">Повторить проверку</button></section>';
      return;
    }
    if (!initialized) {
      content.innerHTML = header +
        '<section class="vault-panel vault-setup"><div class="vault-mark">◇</div><div><div class="eyebrow">ПЕРВИЧНАЯ НАСТРОЙКА</div><h3>Создай локальное хранилище</h3><p>Будет сгенерирован случайный ключ AES-256. Windows защитит его с помощью DPAPI в рамках текущей учётной записи. Файл базы будет находиться в профиле пользователя.</p><p class="vault-warning">После создания хранилище будет заблокировано. Для каждого входа потребуется проверка Windows Hello и отдельное подтверждение в AUREON. Windows может использовать PIN вместо биометрии.</p><button class="vault-primary" id="vault-initialize" ' + (vaultState.loading ? "disabled" : "") + '>Создать защищённое хранилище</button></div></section>';
      return;
    }
    if (!unlocked) {
      content.innerHTML = header +
        '<section class="vault-panel vault-setup"><div class="vault-mark">◈</div><div><div class="eyebrow">ДВУХЭТАПНАЯ РАЗБЛОКИРОВКА</div><h3>' + (vaultState.helloVerified ? "Проверка Windows Hello пройдена" : "Подтверди личность") + '</h3><p>Сначала Windows проверит пользователя через Windows Hello. После успешной проверки появится отдельная кнопка подтверждения. Только второе действие откроет ключ Vault.</p><p class="vault-warning">Windows может использовать настроенный PIN вместо биометрии. Это проверка пользователя устройством, а не гарантия именно отпечатка или лица.</p>' + (vaultState.helloVerified ? '<button class="vault-primary" id="vault-confirm-unlock" ' + (vaultState.loading ? "disabled" : "") + '>Подтвердить и открыть Vault</button>' : '<button class="vault-primary" id="vault-unlock" ' + (vaultState.loading ? "disabled" : "") + '>Проверить через Windows Hello</button>') + '</div></section>' +
        (s.recovery_configured ? '<section class="vault-panel vault-setup"><div class="eyebrow">АВАРИЙНОЕ ВОССТАНОВЛЕНИЕ</div><h3>Войти с recovery-кодом</h3><p>Используй 64-символьный код, сохранённый при настройке. Он позволяет восстановить доступ, если DPAPI больше не может расшифровать ключ.</p><label class="vault-full">Recovery-код<input id="vault-recovery-input" type="password" maxlength="64" autocomplete="off" spellcheck="false" placeholder="64 символа A–F и 0–9"></label><button class="vault-primary" id="vault-recovery-unlock" ' + (vaultState.loading ? "disabled" : "") + '>Восстановить доступ</button></section>' : '');
      return;
    }
    const entries = vaultState.entries.map(entry => {
      const p = entry.payload || {};
      const title = p.title || "Защищённая запись";
      const username = p.username || (p.url || "Нажми «Показать», чтобы расшифровать");
      const visible = vaultState.revealId === entry.id;
      return '<article class="vault-entry"><div class="vault-entry-main"><span class="vault-entry-icon">▤</span><div><strong>' + esc(title) + '</strong><small>' + esc(username || p.url || "Личная запись") + '</small></div></div><div class="vault-entry-actions"><button data-vault-reveal="' + esc(entry.id) + '" title="Показать или скрыть пароль">' + (visible ? "Скрыть" : "Показать") + '</button><button data-vault-edit="' + esc(entry.id) + '" title="Изменить запись">Изменить</button><button data-vault-copy="' + esc(entry.id) + '" title="Копировать пароль">Копировать</button><button class="vault-danger" data-vault-delete="' + esc(entry.id) + '" title="Удалить запись">Удалить</button></div>' +
        (visible ? '<div class="vault-secret"><span>' + esc(p.password || p.note || "") + '</span><small>' + esc(p.url || "") + '</small></div>' : '') + '</article>';
    }).join("");
    content.innerHTML = header +
      '<section class="vault-toolbar"><div><div class="eyebrow">ЗАЩИЩЁННЫЕ ЗАПИСИ</div><h3>' + vaultState.entries.length + ' записей</h3></div><button class="vault-lock" id="vault-lock">Заблокировать</button></section>' +
      '<section class="vault-panel"><div class="eyebrow">ВОССТАНОВЛЕНИЕ ДОСТУПА</div>' +
      (vaultState.recoveryCode ? '<h3>Сохрани recovery-код отдельно</h3><p class="vault-warning">Он показывается только сейчас. Если потеряешь его и доступ к старой учётной записи Windows, восстановить данные будет невозможно.</p><div class="vault-recovery-code">' + esc(vaultState.recoveryCode) + '</div><label class="vault-full">Повтори recovery-код для подтверждения сохранения<input id="vault-recovery-confirm" type="password" maxlength="64" autocomplete="off" spellcheck="false" placeholder="Введи все 64 символа"></label><div class="vault-form-footer"><button id="vault-recovery-copy">Копировать код</button><button class="vault-primary" id="vault-recovery-saved" disabled>Подтвердить сохранение</button></div>' :
      (s.recovery_configured ? '<h3>Recovery-код настроен</h3><p>Код не хранится в базе и не может быть показан повторно. Храни его офлайн отдельно от компьютера.</p>' : '<h3>Создай аварийный ключ восстановления</h3><p>Случайный 256-битный код позволит восстановить Vault после потери DPAPI-доступа. Запиши его и храни отдельно от компьютера.</p><button class="vault-primary" id="vault-recovery-create" ' + (vaultState.loading ? "disabled" : "") + '>Создать recovery-код</button>')) + '</section>' +
      '<section class="vault-panel"><div class="eyebrow">BACKUP / RESTORE</div><h3>Зашифрованные резервные копии</h3><p>Копия шифруется отдельным ключом, производным от recovery-кода. Для восстановления нужен тот же код. Существующие backup-файлы не перезаписываются.</p><label class="vault-full">Recovery-код для резервирования и восстановления<input id="vault-backup-code" type="password" maxlength="64" autocomplete="off" spellcheck="false" placeholder="64 символа A–F и 0–9"></label><div class="vault-form-footer"><button id="vault-backup-export" ' + (vaultState.loading ? "disabled" : "") + '>Создать backup</button><button id="vault-backup-verify" ' + (vaultState.loading ? "disabled" : "") + '>Проверить backup</button><button id="vault-backup-restore" class="vault-primary" ' + (vaultState.loading ? "disabled" : "") + '>Восстановить из backup</button></div><p class="vault-warning">Восстановление заменяет текущее содержимое Vault. Сначала создай отдельную резервную копию текущей базы.</p><div class="vault-form-footer"><span>Старые backup-файлы останутся привязаны к прежнему recovery-коду.</span><button id="vault-recovery-rotate" ' + (vaultState.loading ? "disabled" : "") + '>Сменить recovery-код</button></div></section>' +
      '<section class="vault-panel"><div class="vault-entry-list">' + (entries || '<div class="vault-empty">Пока нет записей. Добавь первый логин или защищённую заметку.</div>') + '</div></section>' +
      '<section class="vault-panel"><div class="eyebrow">' + (vaultState.editingId ? "РЕДАКТИРОВАНИЕ" : "НОВАЯ ЗАПИСЬ") + '</div><h3>' + (vaultState.editingId ? "Изменить запись" : "Добавить учётные данные") + '</h3><div class="vault-form-grid">' + '<label>Тип записи<select id="vault-entry-type"><option value="login">Учётные данные сайта</option><option value="secure_note">Защищённая заметка</option></select></label>' +
      '<label>Название<input id="vault-title" maxlength="120" placeholder="Например, Почта"></label>' +
      '<label>Сайт<input id="vault-url" maxlength="500" placeholder="https://example.com"></label>' +
      '<label>Логин<input id="vault-username" maxlength="500" autocomplete="off"></label>' +
      '<label>Пароль<div class="vault-password-row"><input id="vault-password" maxlength="2048" type="password" autocomplete="new-password"><button type="button" id="vault-generate">Сгенерировать</button></div></label>' +
      '<label class="vault-full">Заметка<textarea id="vault-note" maxlength="8000" rows="3" placeholder="Дополнительная информация"></textarea></label>' +
      '</div><div class="vault-form-footer"><span>Все поля записи шифруются целиком.</span><button id="vault-cancel-edit">Очистить форму</button><button class="vault-primary" id="vault-save" ' + (vaultState.loading ? "disabled" : "") + '>Сохранить запись</button></div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Текущий уровень защиты</strong><p>AES-256-GCM + DPAPI, Windows Hello с отдельным подтверждением, recovery-код, зашифрованный backup с проверкой перед восстановлением. Windows может принять PIN вместо биометрии. Мастер-пароль с Argon2id и браузерное расширение пока не реализованы. Это ранний модуль без независимого аудита безопасности; не используй его как единственное хранилище критически важных секретов.</p></div></section>';
  }

  let vaultIdleTimer = null;
  function scheduleVaultAutoLock() {
    clearTimeout(vaultIdleTimer);
    if (activeWorkspace !== "AUREON Vault" || !vaultState.status?.unlocked || vaultState.recoveryCode) return;
    vaultIdleTimer = setTimeout(() => {
      if (activeWorkspace === "AUREON Vault" && vaultState.status?.unlocked) {
        vaultState.entries = []; vaultState.revealId = null; requestVault("lock");
      }
    }, 300000);
  }
  ["pointerdown", "keydown", "touchstart"].forEach(name => document.addEventListener(name, () => scheduleVaultAutoLock(), { passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && activeWorkspace === "AUREON Vault" && vaultState.status?.unlocked) {
      clearTimeout(vaultIdleTimer); clearVaultClipboardIfOwned();
      vaultState.entries = []; vaultState.revealId = null; requestVault("lock");
    }
  });
  function refreshVaultStatus() { requestVault("status"); }
  let vaultClipboardTimer = null;
  let vaultCopiedValue = null;
  async function copyVaultSecret(value) {
    if (!navigator.clipboard?.writeText) throw new Error("clipboard_unavailable");
    await navigator.clipboard.writeText(value);
    vaultCopiedValue = value;
    clearTimeout(vaultClipboardTimer);
    vaultClipboardTimer = setTimeout(async () => {
      try {
        if (vaultCopiedValue && navigator.clipboard?.readText && await navigator.clipboard.readText() === vaultCopiedValue)
          await navigator.clipboard.writeText("");
      } catch {}
      vaultCopiedValue = null;
      vaultClipboardTimer = null;
    }, 30000);
  }
  async function clearVaultClipboardIfOwned() {
    const copiedValue = vaultCopiedValue;
    clearTimeout(vaultClipboardTimer);
    vaultClipboardTimer = null;
    vaultCopiedValue = null;
    if (!copiedValue || !navigator.clipboard?.readText || !navigator.clipboard?.writeText) return;
    try {
      if (await navigator.clipboard.readText() === copiedValue) await navigator.clipboard.writeText("");
    } catch {}
  }

  function generateVaultPassword() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+";
    const limit = Math.floor(256 / alphabet.length) * alphabet.length;
    let result = "";
    while (result.length < 24) {
      const bytes = new Uint8Array(48);
      crypto.getRandomValues(bytes);
      for (const byte of bytes) {
        if (byte < limit) result += alphabet[byte % alphabet.length];
        if (result.length === 24) break;
      }
    }
    const field = document.getElementById("vault-password");
    if (field) { field.value = result; field.type = "text"; field.focus(); }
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
    if (activeWorkspace === "AUREON Vault" && name !== "AUREON Vault" && vaultState.status?.unlocked && window.chrome?.webview) {
      clearTimeout(vaultIdleTimer);
      vaultState.entries = [];
      vaultState.revealId = null;
      vaultState.recoveryCode = null;
      vaultState.pendingEntryAction = null;
      vaultState.editingId = null;
      vaultState.editPayload = null;
      const lockRequestId = (window.crypto?.randomUUID) ? crypto.randomUUID() : "vault-lock-" + Date.now();
      vaultState.requestId = lockRequestId;
      window.chrome.webview.postMessage({ type: "vault-lock", requestId: lockRequestId });
      vaultState.status.unlocked = false;
    }
    activeWorkspace = name;
    pageTitle.textContent = name;
    breadcrumb.textContent = name === "Главная" ? "ОБЗОР" : name.toLocaleUpperCase("ru");
    buildNavigation(search.value);
    stopProcessPolling();
    stopAppControlPolling();
    if (name === "Контроль приложений") renderAppControl();
    else if (name === "Файловый менеджер") renderFileManager();
    else if (name === "Главная") renderDashboard();
    else if (name === "Погода") renderWeather();
    else if (name === "Производительность") renderPerformance();
    else if (name === "Автозагрузка") renderStartupManager();
    else if (name === "Службы Windows") renderServiceManager();
    else if (name === "Расширения и настройки") renderSettings();
    else if (name === "Горячие клавиши") renderHotkeysManager();
    else if (name === "Персонализация") { renderPersonalization(); requestWallpaper(); }
    else if (name === "Питание") { renderPowerManager(); requestPowerPlans(); requestBatteryStatus(); }
    else if (name === "AUREON Vault") { renderVault(); refreshVaultStatus(); }
    else renderWorkspace(name);
    document.title = "AUREON — " + name;
    document.getElementById("sidebar").classList.remove("mobile-open");
    window.scrollTo({top: 0, behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth"});
  }

  content.addEventListener("change", event => {
    const field = event.target.closest("[data-setting-key]");
    if (field) saveSetting(field.dataset.settingKey, field.value);
    if (event.target.id === "hotkey-category") filterHotkeyCatalog();
  });
  content.addEventListener("input", event => {
    if (event.target.id === "hotkey-filter") filterHotkeyCatalog();
    if (event.target.id === "vault-recovery-confirm") {
      const button = document.getElementById("vault-recovery-saved");
      if (button) button.disabled = event.target.value !== vaultState.recoveryCode;
    }
  });
  document.addEventListener("click", event => {
    if (event.target.closest("#vault-refresh")) { refreshVaultStatus(); return; }
    if (event.target.closest("#vault-initialize")) {
      if (window.confirm("Создать локальное хранилище? Ключ будет защищён учётной записью Windows.")) requestVault("initialize");
      return;
    }
    if (event.target.closest("#vault-recovery-create")) {
      if (window.confirm("Создать recovery-код? Он будет показан один раз. Сохрани его офлайн отдельно от компьютера.")) requestVault("recovery-create");
      return;
    }
    if (event.target.closest("#vault-recovery-unlock")) {
      const field = document.getElementById("vault-recovery-input");
      const recoveryCode = field?.value.trim() || "";
      if (!/^[0-9a-fA-F]{64}$/.test(recoveryCode)) { toast("Нужен recovery-код из 64 символов A–F и 0–9."); return; }
      requestVault("recovery-unlock", { recoveryCode });
      if (field) field.value = "";
      return;
    }
    if (event.target.closest("#vault-recovery-copy")) {
      if (vaultState.recoveryCode) {
        copyVaultSecret(vaultState.recoveryCode)
          .then(() => toast("Recovery-код скопирован. Буфер будет очищен через 30 секунд, если его содержимое не изменится."))
          .catch(() => toast("Не удалось скопировать код."));
      }
      return;
    }
    if (event.target.closest("#vault-recovery-saved")) {
      const confirmation = document.getElementById("vault-recovery-confirm")?.value || "";
      if (!vaultState.recoveryCode || confirmation !== vaultState.recoveryCode) { toast("Код не совпадает. Введи его полностью."); return; }
      vaultState.recoveryCode = null; renderVault(); scheduleVaultAutoLock(); toast("Recovery-код подтверждён и скрыт.");
      return;
    }
    if (event.target.closest("#vault-backup-export")) {
      const field = document.getElementById("vault-backup-code");
      const code = field?.value.trim() || "";
      if (!/^[0-9a-fA-F]{64}$/.test(code)) { toast("Введи корректный recovery-код из 64 символов."); return; }
      if (!window.confirm("Создать зашифрованную резервную копию Vault в выбранном файле?")) return;
      requestVault("backup-export", { recoveryCode: code, confirmed: true });
      if (field) field.value = "";
      return;
    }
    if (event.target.closest("#vault-backup-verify")) {
      const field = document.getElementById("vault-backup-code");
      const code = field?.value.trim() || "";
      if (!/^[0-9a-fA-F]{64}$/.test(code)) { toast("Введи корректный recovery-код из 64 символов."); return; }
      requestVault("backup-verify", { recoveryCode: code, confirmed: true });
      if (field) field.value = "";
      return;
    }
    if (event.target.closest("#vault-backup-restore")) {
      const field = document.getElementById("vault-backup-code");
      const code = field?.value.trim() || "";
      if (!/^[0-9a-fA-F]{64}$/.test(code)) { toast("Введи корректный recovery-код из 64 символов."); return; }
      if (!window.confirm("Восстановление заменит текущую базу Vault. Продолжить только если у тебя есть backup текущего состояния?")) return;
      requestVault("backup-restore", { recoveryCode: code, confirmed: true });
      if (field) field.value = "";
      return;
    }
    if (event.target.closest("#vault-recovery-rotate")) {
      if (!window.confirm("Сменить recovery-код? Старые backup-файлы останутся зашифрованы прежним кодом. Новый код будет показан один раз.")) return;
      requestVault("recovery-rotate", { confirmed: true });
      return;
    }
    if (event.target.closest("#vault-unlock")) { vaultState.helloVerified = false; requestVault("hello"); return; }
    if (event.target.closest("#vault-confirm-unlock")) { requestVault("confirm-unlock"); return; }
    if (event.target.closest("#vault-lock")) {
      if (window.confirm("Заблокировать Vault и очистить расшифрованные данные из интерфейса?")) requestVault("lock");
      return;
    }
    if (event.target.closest("#vault-generate")) { generateVaultPassword(); return; }
    if (event.target.closest("#vault-cancel-edit")) {
      vaultState.editingId = null; vaultState.editPayload = null;
      ["vault-title","vault-username","vault-password","vault-url","vault-note"].forEach(id => { const field = document.getElementById(id); if (field) field.value = ""; });
      renderVault(); return;
    }
    if (event.target.closest("#vault-save")) {
      const title = document.getElementById("vault-title")?.value.trim() || "";
      const username = document.getElementById("vault-username")?.value || "";
      const password = document.getElementById("vault-password")?.value || "";
      const url = document.getElementById("vault-url")?.value.trim() || "";
      const note = document.getElementById("vault-note")?.value || "";
      const type = document.getElementById("vault-entry-type")?.value || "login";
      if (!title || (type === "login" && !password) || (type === "secure_note" && !note.trim())) { toast(type === "login" ? "Укажи название и пароль." : "Укажи название и текст заметки."); return; }
      requestVault("save", { id: vaultState.editingId || "", payload: JSON.stringify({ type, title, username, password, url, note }) });
      return;
    }
    const edit = event.target.closest("[data-vault-edit]");
    if (edit) { const id = edit.dataset.vaultEdit; vaultState.pendingEntryAction = { type: "edit", id }; requestVault("get", { id }); return; }
    const reveal = event.target.closest("[data-vault-reveal]");
    if (reveal) {
      const id = reveal.dataset.vaultReveal;
      if (vaultState.revealId === id) { vaultState.revealId = null; renderVault(); return; }
      const entry = vaultState.entries.find(item => item.id === id);
      vaultState.entries.forEach(item => { if (item.id !== id) item.payload = null; });
      if (entry?.payload) { vaultState.revealId = id; renderVault(); }
      else { vaultState.pendingEntryAction = { type: "reveal", id }; requestVault("get", { id }); }
      return;
    }
    const copy = event.target.closest("[data-vault-copy]");
    if (copy) {
      const entry = vaultState.entries.find(item => item.id === copy.dataset.vaultCopy);
      if (!entry?.payload) { vaultState.pendingEntryAction = { type: "copy", id: copy.dataset.vaultCopy }; requestVault("get", { id: copy.dataset.vaultCopy }); return; }
      const password = entry?.payload?.password;
      if (!password) { toast("В записи нет пароля."); return; }
      copyVaultSecret(password)
        .then(() => { entry.payload = null; vaultState.revealId = null; renderVault(); toast("Пароль скопирован. AUREON попробует очистить буфер через 30 секунд, если он не изменится."); })
        .catch(() => toast("Не удалось скопировать пароль. Проверь разрешения буфера обмена."));
      return;
    }
    const removeVault = event.target.closest("[data-vault-delete]");
    if (removeVault) {
      if (window.confirm("Удалить запись без возможности восстановления?")) requestVault("delete", { id: removeVault.dataset.vaultDelete, confirmed: true });
      return;
    }
    if (event.target.closest("#wallpaper-refresh")) { requestWallpaper(); return; }
    if (event.target.closest("#wallpaper-pick")) { requestWallpaperPicker(); return; }
    if (event.target.closest("#wallpaper-apply")) { applySelectedWallpaper(); return; }
    if (event.target.closest("#wallpaper-clear")) { bridgeState.wallpaperSelectedPath = ""; bridgeState.wallpaperError = null; renderPersonalization(); return; }
    if (event.target.closest("#power-refresh")) { requestPowerPlans(); requestBatteryStatus(); return; }
    if (event.target.closest("#power-battery-refresh")) { requestBatteryStatus(); return; }
    const powerAction = event.target.closest("[data-power-action]");
    if (powerAction) { requestPowerAction(powerAction.dataset.powerAction); return; }
    const powerPlan = event.target.closest("[data-power-plan]");
    if (powerPlan) { applyPowerPlan(powerPlan.dataset.powerPlan); return; }
    if (event.target.closest("#hotkey-add")) {
      const capture = document.getElementById("hotkey-capture");
      const combo = capture?.dataset.combo || "";
      const action = document.getElementById("hotkey-action")?.value || "";
      const scope = document.getElementById("hotkey-scope")?.value || "in-app";
      const custom = getCustomHotkeys();
      if (!combo) { toast("Сначала нажми сочетание клавиш."); return; }
      const reserved = new Set(["Ctrl+K","Alt+F4","Ctrl+Shift+Esc","Ctrl+Alt+Delete","Ctrl+W","Ctrl+R","Ctrl+T","Ctrl+L","Ctrl+F","Ctrl+S","Ctrl+P","Ctrl+O","Ctrl+N","Ctrl+Shift+N","Ctrl+Shift+T","Ctrl+Tab","Ctrl+Shift+Tab","Ctrl+C","Ctrl+V","Ctrl+X","Ctrl+Z","Ctrl+Y","Ctrl+A","Ctrl+D","Ctrl+H","Ctrl+J","Ctrl+Shift+S","Ctrl+Shift+Delete"]);
      if (reserved.has(combo) || custom.some(item => item.combo === combo)) {
        toast("Это сочетание уже используется или зарезервировано.");
        return;
      }
      if (!customHotkeyActions.some(item => item[0] === action) || !["in-app", "global"].includes(scope)) return;
      if (scope === "global" && custom.filter(item => item.scope === "global").length >= 32) {
        toast("Можно зарегистрировать не более 32 глобальных сочетаний.");
        return;
      }
      if (scope === "global" && !window.confirm("Это сочетание будет перехватываться Windows, пока AUREON запущен, даже в других приложениях. При срабатывании AUREON выйдет на передний план. Продолжить?")) return;
      const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
      saveCustomHotkeys([...custom, { id, combo, action, scope }]);
      return;
    }
    if (event.target.closest("#hotkey-disable-global")) {
      const globalItems = getCustomHotkeys();
      if (!globalItems.some(item => item.scope === "global")) return;
      if (!window.confirm("Отключить все глобальные сочетания? Они останутся в списке, но будут работать только внутри AUREON.")) return;
      saveCustomHotkeys(globalItems.map(item => ({ ...item, scope: "in-app" })));
      return;
    }
    const scopeToggle = event.target.closest("[data-hotkey-scope-toggle]");
    if (scopeToggle) {
      const id = scopeToggle.dataset.hotkeyScopeToggle;
      const nextScope = scopeToggle.dataset.nextScope;
      const current = getCustomHotkeys();
      if (nextScope === "global" && current.filter(item => item.scope === "global").length >= 32) {
        toast("Достигнут лимит в 32 глобальных сочетания.");
        return;
      }
      if (nextScope === "global" && !window.confirm("Глобальное сочетание будет перехватываться Windows, пока AUREON запущен, даже в другом приложении. Продолжить?")) return;
      saveCustomHotkeys(current.map(item => item.id === id ? { ...item, scope: nextScope } : item));
      return;
    }
    const remove = event.target.closest("[data-hotkey-remove]");
    if (remove) {
      const id = remove.dataset.hotkeyRemove;
      saveCustomHotkeys(getCustomHotkeys().filter(item => item.id !== id));
    }
  });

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
    if (captureHotkey(event)) return;
    if (runCustomHotkey(event)) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
      search.select();
    }
    if (event.key === "Escape") document.getElementById("sidebar").classList.remove("mobile-open");
  });

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener("message", event => {
      const message = event.data || {};
      if (message.type === "vault-hello-result" && message.requestId === vaultState.requestId) {
        vaultState.requestId = null; vaultState.loading = false;
        vaultState.helloVerified = message.verified === true;
        const helloMessages = {
          hello_device_missing: "На устройстве не найдено подходящее средство Windows Hello.",
          hello_not_configured: "Windows Hello не настроен для этой учётной записи Windows.",
          hello_disabled_by_policy: "Проверка Windows Hello отключена системной политикой.",
          hello_device_busy: "Устройство проверки занято. Повтори попытку позже.",
          retries_exhausted: "Windows заблокировала повторные попытки проверки. Попробуй позже.",
          cancelled: "Проверка отменена.", verification_busy: "Проверка уже выполняется.",
          hello_api_error: "Windows не смогла запустить проверку пользователя.",
          could_not_start_verification: "Не удалось запустить проверку Windows Hello."
        };
        vaultState.error = message.verified ? null : (helloMessages[message.status] || "Проверка Windows Hello не пройдена.");
        if (message.verified) toast("Windows Hello подтверждён. Теперь нажми отдельную кнопку подтверждения.");
        else toast(vaultState.error);
        renderVault(); return;
      }
      if (message.type === "vault-result" && message.requestId === vaultState.requestId) {
        vaultState.requestId = null;
        vaultState.loading = false;
        const action = String(message.action || "").replace("vault-", "");
        const data = message.data || {};
        if (action === "status") {
          vaultState.status = data;
          vaultState.error = data.ok ? null : vaultErrorText(data.error);
          if (data.ok && data.unlocked) { scheduleVaultAutoLock(); requestVault("list"); }
          else { clearTimeout(vaultIdleTimer); vaultState.entries = []; vaultState.revealId = null; renderVault(); }
        } else if (action === "initialize") {
          if (data.ok) {
            vaultState.status = { ok: true, initialized: true, unlocked: false, protection: "windows-account" };
            vaultState.helloVerified = false; vaultState.error = null;
            toast("Хранилище создано. Для входа пройди Windows Hello."); renderVault();
          } else { vaultState.error = vaultErrorText(data.error); refreshVaultStatus(); }
        } else if (action === "unlock" || action === "confirm-unlock" || action === "recovery-unlock") {
          if (data.ok) {
            vaultState.status = { ok: true, initialized: true, unlocked: true, recovery_configured: true, protection: "windows-account" };
            vaultState.helloVerified = false; vaultState.error = null;
            toast(action === "recovery-unlock" ? "Доступ восстановлен. Ключ повторно защищён текущей учётной записью Windows." : "Vault разблокирован после двухэтапного подтверждения.");
            requestVault("list");
          } else { vaultState.helloVerified = false; vaultState.error = vaultErrorText(data.error); refreshVaultStatus(); }
        } else if (action === "backup-export") {
          if (data.ok) toast("Зашифрованная резервная копия создана.");
          else { vaultState.error = vaultErrorText(data.error); toast(vaultState.error); }
          renderVault();
        } else if (action === "backup-verify") {
          if (data.ok && data.verified) toast("Резервная копия проверена: данные можно восстановить.");
          else { vaultState.error = vaultErrorText(data.error || "backup_verify_failed"); toast(vaultState.error); }
          renderVault();
        } else if (action === "backup-restore") {
          if (data.ok) {
            vaultState.status = { ok: true, initialized: true, unlocked: true, recovery_configured: true, protection: "windows-account" };
            vaultState.entries = []; vaultState.revealId = null; vaultState.error = null;
            toast("Резервная копия проверена и восстановлена.");
            requestVault("list");
          } else { vaultState.status.unlocked = false; vaultState.entries = []; vaultState.revealId = null; vaultState.error = vaultErrorText(data.error); toast(vaultState.error); refreshVaultStatus(); }
        } else if (action === "recovery-rotate") {
          if (data.ok && typeof data.recovery_code === "string") {
            vaultState.recoveryCode = data.recovery_code;
            vaultState.status.recovery_configured = true;
            vaultState.error = null;
            toast("Новый recovery-код создан. Сохрани его отдельно.");
          } else { vaultState.error = vaultErrorText(data.error); }
          renderVault();
        } else if (action === "recovery-create") {
          if (data.ok && typeof data.recovery_code === "string") {
            vaultState.recoveryCode = data.recovery_code;
            vaultState.status.recovery_configured = true;
            vaultState.error = null; toast("Recovery-код создан. Сохрани его сейчас — повторно показать его нельзя.");
          } else { vaultState.error = vaultErrorText(data.error); }
          renderVault();
        } else if (action === "list") {
          if (data.ok && Array.isArray(data.entries)) {
            vaultState.entries = data.entries.filter(item => item && typeof item.id === "string").map(item => ({ id: item.id, payload: null }));
            vaultState.error = null;
          } else {
            vaultState.entries = [];
            vaultState.error = vaultErrorText(data.error);
          }
          renderVault();
        } else if (action === "get") {
          if (data.ok && typeof data.id === "string") {
            const entry = vaultState.entries.find(item => item.id === data.id);
            if (entry) {
              vaultState.entries.forEach(item => { if (item.id !== data.id) item.payload = null; });
              try { entry.payload = JSON.parse(data.payload || "{}"); }
              catch { entry.payload = { title: "Запись не удалось прочитать" }; }
            }
            const pending = vaultState.pendingEntryAction;
            vaultState.pendingEntryAction = null;
            if (pending && pending.id === data.id && pending.type === "reveal") vaultState.revealId = data.id;
            if (pending && pending.id === data.id && pending.type === "edit" && entry?.payload) {
              vaultState.editingId = data.id; vaultState.revealId = null; vaultState.editPayload = entry.payload;
            }
            if (pending && pending.id === data.id && pending.type === "copy") {
              const password = entry?.payload?.password || "";
              if (password)
                copyVaultSecret(password).then(() => {
                  if (entry) entry.payload = null;
                  vaultState.revealId = null;
                  renderVault();
                  toast("Пароль скопирован. AUREON попробует очистить буфер через 30 секунд, если он не изменится.");
                }).catch(() => toast("Не удалось скопировать пароль."));
              else toast(password ? "Буфер обмена недоступен." : "В записи нет пароля.");
            }
          } else {
            vaultState.error = vaultErrorText(data.error);
            vaultState.pendingEntryAction = null;
          }
          renderVault();
          if (vaultState.editPayload) {
            const payload = vaultState.editPayload; vaultState.editPayload = null;
            const setField = (id, value) => { const field = document.getElementById(id); if (field) field.value = value || ""; };
            setField("vault-entry-type", payload.type === "secure_note" ? "secure_note" : "login");
            setField("vault-title", payload.title); setField("vault-username", payload.username);
            setField("vault-password", payload.password); setField("vault-url", payload.url); setField("vault-note", payload.note);
            const titleField = document.getElementById("vault-title"); if (titleField) titleField.focus();
          }
        } else if (action === "save" || action === "delete") {
          if (data.ok) {
            vaultState.revealId = null;
            if (action === "save") { vaultState.editingId = null; ["vault-title","vault-username","vault-password","vault-url","vault-note"].forEach(id => { const field = document.getElementById(id); if (field) field.value = ""; }); }
            toast(action === "save" ? "Запись зашифрована и сохранена." : "Запись удалена.");
            requestVault("list");
          } else {
            vaultState.error = vaultErrorText(data.error);
            toast(vaultState.error);
            renderVault();
          }
        } else if (action === "lock") {
          if (data.ok) {
            vaultState.status = { ok: true, initialized: true, unlocked: false, protection: "windows-account" };
            vaultState.helloVerified = false;
            clearTimeout(vaultIdleTimer);
            clearVaultClipboardIfOwned();
            vaultState.recoveryCode = null;
            vaultState.entries = [];
            vaultState.revealId = null;
            vaultState.pendingEntryAction = null;
            vaultState.editingId = null;
            vaultState.editPayload = null;
            ["vault-title","vault-username","vault-password","vault-url","vault-note","vault-backup-code","vault-recovery-input","vault-recovery-confirm"].forEach(id => { const field = document.getElementById(id); if (field) field.value = ""; });
            toast("Vault заблокирован.");
          } else vaultState.error = vaultErrorText(data.error);
          if (activeWorkspace === "AUREON Vault") renderVault();
        }
        return;
      }
      if (message.type === "global-hotkey-action") {
        if (customHotkeyActions.some(item => item[0] === message.action)) dispatchHotkeyAction(message.action);
      } else if (message.type === "power-action-result" && message.requestId === bridgeState.powerCommandRequestId) {
        bridgeState.powerCommandRequestId = null;
        if (message.ok) {
          toast("Windows приняла команду.");
        } else {
          const errors = {
            confirmation_required: "Windows не получила подтверждение действия.",
            shutdown_privilege_unavailable: "Недостаточно прав для выключения или перезагрузки.",
            suspend_rejected: "Windows или настройки питания отклонили переход в сон/гибернацию.",
            lock_rejected: "Windows не смогла заблокировать текущий сеанс.",
            system_rejected: "Windows отклонила команду. Проверь открытые приложения и системные политики.",
            unsupported_action: "Это действие не поддерживается."
          };
          toast(errors[message.error] || "Не удалось выполнить действие питания.");
        }
      } else if (message.type === "battery-status-result" && message.requestId === bridgeState.batteryRequestId) {
        bridgeState.batteryRequestId = null;
        bridgeState.batteryLoading = false;
        if (message.ok && message.data && message.data.available) {
          bridgeState.batteryStatus = message.data;
          bridgeState.batteryError = null;
        } else {
          bridgeState.batteryStatus = message.data || null;
          bridgeState.batteryError = message.data?.error || message.error || "battery_status_unavailable";
        }
        if (activeWorkspace === "Питание") renderPowerManager();
      } else if (message.type === "power-plans-result" && message.requestId === bridgeState.powerRequestId) {
        bridgeState.powerRequestId = null;
        bridgeState.powerLoading = false;
        if (message.ok && message.data && message.data.complete && Array.isArray(message.data.plans)) {
          bridgeState.powerPlans = message.data.plans;
          bridgeState.powerError = null;
        } else {
          bridgeState.powerPlans = [];
          bridgeState.powerError = message.data?.error || "enumeration_failed";
        }
        if (activeWorkspace === "Питание") renderPowerManager();
      } else if (message.type === "power-plan-result" && message.requestId === bridgeState.powerActionRequestId) {
        bridgeState.powerActionRequestId = null;
        const status = message.data?.status || message.error || "operation_failed";
        if (status === "changed" || status === "already_active") {
          bridgeState.powerError = null;
          toast(status === "changed" ? "План питания Windows изменён." : "Этот план уже активен.");
          requestPowerPlans();
        } else {
          bridgeState.powerError = status;
          if (activeWorkspace === "Питание") renderPowerManager();
        }
      } else if (message.type === "wallpaper-result" && message.requestId === bridgeState.wallpaperGetRequestId) {
        bridgeState.wallpaperGetRequestId = null;
        if (message.ok && typeof message.path === "string") {
          bridgeState.wallpaperPath = message.path;
          bridgeState.wallpaperError = null;
        } else {
          bridgeState.wallpaperError = message.error || "read_failed";
        }
        if (activeWorkspace === "Персонализация") renderPersonalization();
      } else if (message.type === "wallpaper-picker-result" && message.requestId === bridgeState.wallpaperPickerRequestId) {
        bridgeState.wallpaperPickerRequestId = null;
        if (message.ok && typeof message.path === "string") {
          bridgeState.wallpaperSelectedPath = message.path;
          bridgeState.wallpaperError = null;
        } else if (message.error !== "cancelled") {
          bridgeState.wallpaperError = message.error || "picker_failed";
        }
        if (activeWorkspace === "Персонализация") renderPersonalization();
      } else if (message.type === "wallpaper-set-result" && message.requestId === bridgeState.wallpaperSetRequestId) {
        bridgeState.wallpaperSetRequestId = null;
        if (message.ok && typeof message.path === "string") {
          bridgeState.wallpaperPath = message.path;
          bridgeState.wallpaperSelectedPath = "";
          bridgeState.wallpaperError = null;
          toast("Обои рабочего стола изменены.");
        } else {
          bridgeState.wallpaperError = message.error || "apply_failed";
        }
        if (activeWorkspace === "Персонализация") renderPersonalization();
      } else if (message.type === "bridge-status") {
        updateBridgeStatus(Boolean(message.connected), Boolean(message.databaseReady));
        requestSystemInfo();
        requestRecentEvents();
        requestSettings();
        if (activeWorkspace === "Производительность") startProcessPolling();
        if (activeWorkspace === "Автозагрузка") requestStartupItems();
        if (activeWorkspace === "Службы Windows") requestServices();
        if (activeWorkspace === "Контроль приложений") requestHungWindows();
        if (activeWorkspace === "Файловый менеджер") requestFileBrowser(bridgeState.filePath);
        if (activeWorkspace === "Персонализация") requestWallpaper();
        if (activeWorkspace === "Питание") { requestPowerPlans(); requestBatteryStatus(); }
        if (activeWorkspace === "AUREON Vault") refreshVaultStatus();
      } else if (message.type === "settings-result" && message.requestId === bridgeState.settingsRequestId) {
        if (message.ok && message.data && typeof message.data === "object") {
          const firstLoad = !bridgeState.settingsLoaded;
          bridgeState.settings = message.data;
          bridgeState.settingsLoaded = true;
          bridgeState.settingsError = null;
          applySettings();
          if (activeWorkspace === "Расширения и настройки") renderSettings();
          if (activeWorkspace === "Горячие клавиши") renderHotkeysManager();
          if (firstLoad && activeWorkspace === "Главная" && message.data["general.startPage"] && message.data["general.startPage"] !== "Главная")
            selectWorkspace(message.data["general.startPage"]);
        } else {
          bridgeState.settingsError = "Не удалось загрузить локальные настройки.";
          if (activeWorkspace === "Расширения и настройки") renderSettings();
          if (activeWorkspace === "Горячие клавиши") renderHotkeysManager();
        }
      } else if (message.type === "setting-result" && message.requestId === bridgeState.settingSaveRequestId) {
        bridgeState.settingSaveRequestId = null;
        bridgeState.settingsSavingKey = null;
        if (message.ok && bridgeState.settings && typeof message.key === "string" && typeof message.value === "string") {
          bridgeState.settings[message.key] = message.value;
          bridgeState.settingsError = null;
          applySettings();
          if (activeWorkspace === "Расширения и настройки") renderSettings();
          if (activeWorkspace === "Горячие клавиши") renderHotkeysManager();
          toast("Настройка сохранена.");
        } else {
          bridgeState.settingsError = message.error === "global_hotkey_conflict"
            ? "Windows или другое приложение уже использует это сочетание. Предыдущие настройки сохранены."
            : (message.error === "global_hotkey_rollback_failed"
              ? "Windows не приняла новое сочетание, а прежнюю регистрацию не удалось восстановить. Перезапусти AUREON и проверь настройки."
              : (message.error === "invalid_hotkey_definition"
              ? "Сочетание или действие не прошло нативную проверку безопасности."
              : "Не удалось сохранить настройку. Проверьте подключение к базе."));
          if (activeWorkspace === "Расширения и настройки") renderSettings();
          else if (activeWorkspace === "Горячие клавиши") renderHotkeysManager();
          else toast(bridgeState.settingsError);
        }
      } else if (message.type === "recent-events-result" && message.requestId === bridgeState.eventsRequestId) {
        if (message.ok && Array.isArray(message.data)) {
          bridgeState.recentEvents = message.data;
          renderRecentEvents();
        }
      } else if (message.type === "service-list-result" && message.requestId === bridgeState.serviceRequestId) {
        bridgeState.serviceLoading = false;
        if (message.ok && message.data && message.data.complete && Array.isArray(message.data.services)) {
          bridgeState.services = message.data.services;
          bridgeState.serviceBackups = Array.isArray(message.data.backups) ? message.data.backups : [];
          bridgeState.serviceError = null;
        } else {
          bridgeState.serviceError = message.data?.error === "scm_unavailable"
            ? "Не удалось открыть диспетчер служб Windows. Проверьте права пользователя."
            : "Не удалось получить полный список служб Windows.";
        }
        renderServiceRows();
      } else if (message.type === "service-action-result" && message.requestId === bridgeState.serviceActionRequestId) {
        bridgeState.serviceActionRequestId = null;
        const status = message.data?.status;
        const outcomes = {
          started: "Служба запущена.",
          stopped: "Служба остановлена.",
          restarted: "Служба перезапущена.",
          already_running: "Служба уже работает.",
          already_stopped: "Служба уже остановлена.",
          start_type_unchanged: "Тип запуска уже установлен.",
          startup_changed: "Тип запуска изменён. Исходная настройка сохранена.",
          startup_restored: "Исходный тип запуска восстановлен.",
          protected_service: "Эта служба защищена AUREON от опасных изменений.",
          unsupported_start_type: "Типы запуска «Загрузка системы» и «Запуск ядра» нельзя изменять из AUREON.",
          service_disabled: "Служба отключена в настройках запуска. Сначала измените тип запуска.",
          active_dependents: "Операция отменена: работают зависимые службы — " + (message.data?.detail || "список не получен"),
          access_denied: "Windows отказала в доступе. Возможно, нужны права администратора.",
          service_busy: "Служба сейчас выполняет переходное действие. Повторите позже.",
          service_not_found: "Служба больше не найдена.",
          backup_failed: "Не удалось сохранить резервную копию. Настройка не изменена.",
          backup_exists: "Для службы уже есть резервная настройка. Сначала восстановите её или проверьте список резервных копий.",
          backup_not_found: "Резервная настройка не найдена.",
          startup_config_changed: "Настройка изменилась после создания копии. Восстановление отменено.",
          startup_change_unconfirmed: "Windows не подтвердила изменение. Резервная копия сохранена.",
          startup_restore_unconfirmed: "Windows не подтвердила восстановление. Проверьте состояние службы.",
          startup_restore_failed: "Не удалось восстановить тип запуска.",
          stopped_but_disabled: "Служба остановлена, но её тип запуска — «Отключена». Автоматический перезапуск невозможен.",
          start_unconfirmed: "Windows не подтвердила запуск службы.",
          stop_unconfirmed: "Windows не подтвердила остановку службы.",
          restart_unconfirmed: "Windows не подтвердила перезапуск службы.",
          restart_start_failed: "Служба остановлена, но повторный запуск не удался.",
          start_failed: "Не удалось запустить службу.",
          stop_failed: "Не удалось остановить службу.",
          scm_access_denied: "Нет доступа к диспетчеру служб Windows.",
          service_open_failed: "Не удалось открыть службу с нужными правами."
        };
        const messageText = outcomes[status] || (message.ok ? "Операция завершена с результатом: " + (status || "неизвестно") : "Не удалось выполнить операцию.");
        toast(messageText);
        renderServiceRows();
        requestServices();
      } else if (message.type === "startup-list-result" && message.requestId === bridgeState.startupRequestId) {
        bridgeState.startupLoading = false;
        if (message.ok && message.data && Array.isArray(message.data.items) && message.data.complete) {
          bridgeState.startupItems = message.data.items;
          bridgeState.startupBackups = Array.isArray(message.data.backups) ? message.data.backups : [];
          const scheduled = message.data.scheduledTasks || {};
          bridgeState.scheduledTasks = Array.isArray(scheduled.items) ? scheduled.items : [];
          bridgeState.scheduledTaskBackups = Array.isArray(scheduled.backups) ? scheduled.backups : [];
          bridgeState.scheduledTasksComplete = scheduled.complete === true;
          bridgeState.startupError = null;
        } else {
          bridgeState.startupError = message.error || message.data?.error || "Не удалось получить список автозагрузки.";
        }
        renderStartupRows();
      } else if (message.type === "startup-action-result" && message.requestId === bridgeState.startupActionRequestId) {
        bridgeState.startupActionRequestId = null;
        const status = message.data?.status;
        const outcomes = {
          disabled: "Элемент отключён. Резервная копия сохранена.",
          task_already_disabled: "Задача уже отключена.",
          protected_task: "Это системная задача Windows. AUREON не разрешает отключать её из этого раздела.",
          backup_exists: "Для этой задачи уже существует резервная запись. Обновите список и восстановите её при необходимости.",
          task_scheduler_unavailable: "Планировщик заданий Windows недоступен.",
          task_com_unavailable: "Не удалось инициализировать COM для Планировщика заданий.",
          task_disable_failed: "Windows не смогла отключить задачу.",
          task_state_unconfirmed: "Состояние задачи не подтверждено. Резервная копия сохранена.",
          task_missing: "Задача больше не существует.",
          task_definition_changed: "Определение задачи изменилось. Восстановление отменено.",
          task_state_unavailable: "Не удалось проверить состояние задачи.",
          task_restore_failed: "Windows не смогла восстановить задачу.",
          task_restore_unconfirmed: "Windows не подтвердила включение задачи. Резервная копия сохранена.",
          already_enabled: "Задача уже включена. Устаревшая резервная запись очищена.",
          restored: "Элемент восстановлен.",
          already_disabled: "Эта запись уже отключена.",
          item_changed_or_missing: "Запись изменилась или уже отсутствует. Повторите сканирование.",
          access_denied: "Windows запретила изменение. Для записей HKLM может потребоваться запуск AUREON с правами администратора.",
          backup_failed: "Не удалось создать резервную копию. Исходная запись не должна быть изменена.",
          backup_directory_failed: "Не удалось создать папку резервных копий.",
          file_move_failed: "Не удалось переместить файл из папки автозагрузки.",
          restore_conflict: "Исходное имя уже занято. Ничего не перезаписано.",
          backup_file_missing: "Резервный файл не найден.",
          backup_file_changed: "Резервная копия изменилась. Восстановление отменено.",
          backup_not_found: "Резервная копия не найдена.",
          backup_corrupt: "Данные резервной копии повреждены или неполны.",
          backup_identity_mismatch: "Проверка источника резервной копии не пройдена.",
          registry_open_failed: "Не удалось открыть раздел реестра.",
          disable_failed: "Windows не смогла отключить запись.",
          restore_failed: "Не удалось восстановить исходную запись.",
          restore_flush_failed: "Запись восстановлена, но Windows не подтвердила запись на диск. Резервная копия сохранена.",
          invalid_item_id: "Некорректный идентификатор элемента.",
          operation_failed: "Не удалось выполнить операцию."
        };
        if (!message.ok) toast("Не удалось выполнить действие: " + (message.error || "ошибка запроса"));
        else toast(outcomes[status] || "Операция завершилась: " + (status || "неизвестный статус"));
        if (activeWorkspace === "Автозагрузка") requestStartupItems();
      } else if (message.type === "hung-windows-result" && message.requestId === bridgeState.hungRequestId) {
        bridgeState.hungLoading = false;
        if (message.ok && message.data && message.data.complete && Array.isArray(message.data.windows)) {
          bridgeState.hungWindows = message.data.windows;
          bridgeState.hungError = null;
        } else {
          bridgeState.hungError = message.data?.error === "scan_failed"
            ? "Не удалось проверить окна Windows."
            : "Windows не смогла завершить проверку неотвечающих окон.";
        }
        const count = document.getElementById("hung-window-count");
        if (count) count.textContent = String(bridgeState.hungWindows.length);
        const updated = document.getElementById("hung-window-updated");
        if (updated) updated.textContent = new Date().toLocaleTimeString("ru-RU");
        renderHungWindowRows();
      } else if (message.type === "file-browser-result" && message.requestId === bridgeState.fileBrowserRequestId) {
        bridgeState.fileLoading = false;
        if (message.ok && message.data && message.data.complete && Array.isArray(message.data.entries) && Array.isArray(message.data.drives)) {
          bridgeState.filePath = message.data.path || "";
          bridgeState.fileRequestedPath = bridgeState.filePath;
          bridgeState.fileParent = message.data.parent || "";
          bridgeState.fileEntries = message.data.entries;
          bridgeState.fileDrives = message.data.drives;
          bridgeState.fileTruncated = Boolean(message.data.truncated);
          bridgeState.fileError = null;
          if (bridgeState.fileSelected && !bridgeState.fileEntries.some(item => item.path === bridgeState.fileSelected.path)) bridgeState.fileSelected = null;
        } else {
          const errors = { invalid_path: "Путь имеет недопустимый формат или длину.", directory_unavailable: "Папка не найдена или путь указывает не на каталог.", directory_access_denied: "Нет доступа к этой папке.", reparse_directory_not_supported: "Переход в junction или символическую ссылку отключён.", collection_failed: "Не удалось прочитать содержимое папки." };
          bridgeState.fileTruncated = false;
          bridgeState.fileError = errors[message.data?.error] || message.error || "Не удалось открыть папку.";
        }
        renderFileManagerBody();
      } else if (message.type === "file-delete-result" && message.requestId === bridgeState.fileActionRequestId) {
        bridgeState.fileActionRequestId = null;
        const status = message.data?.status;
        if (status === "deleted_to_recycle_bin") {
          toast("Файл перемещён в Корзину Windows.");
          bridgeState.fileSelected = null;
          bridgeState.fileBlockers = [];
          bridgeState.fileBlockerMessage = null;
          requestFileBrowser(bridgeState.filePath);
        } else {
          const outcomes = {
            file_not_found: "Файл уже отсутствует или был перемещён.",
            directory_not_supported: "Удалять папки этим действием нельзя.",
            protected_file: "Системный файл защищён.",
            protected_location: "Удаление из системных каталогов заблокировано.",
            reparse_point_not_supported: "Удаление символических ссылок и других reparse points отключено.",
            path_verification_failed: "Не удалось безопасно проверить расположение файла. Удаление отменено.",
            path_changed_during_validation: "Расположение файла изменилось во время проверки. Операция отменена.",
            long_path_not_supported: "Путь длиннее лимита Windows Shell для перемещения в Корзину.",
            invalid_path: "Путь к файлу недопустим."
          };
          bridgeState.fileBlockerMessage = outcomes[status] || "Windows отказала в удалении. AUREON автоматически проверил зарегистрированных пользователей файла. Если список пуст, причина может быть в правах доступа или в блокировке, которую Restart Manager не обнаруживает.";
          bridgeState.resourcePath = bridgeState.fileSelected?.path || "";
          bridgeState.fileBlockers = Array.isArray(message.data?.diagnostics?.users) ? message.data.diagnostics.users : [];
          if (status === "delete_failed_diagnosed" && !bridgeState.fileBlockers.length) bridgeState.fileBlockerMessage += " Активных пользователей через Restart Manager не найдено.";
          toast(outcomes[status] || "Удаление не выполнено. Диагностика готова.");
          renderFileManagerBody();
        }
      } else if (message.type === "resource-users-result" && message.requestId === bridgeState.resourceRequestId) {
        bridgeState.resourceLoading = false;
        if (message.ok && message.data && Array.isArray(message.data.users) && message.data.complete) {
          bridgeState.resourceUsers = message.data.users;
          bridgeState.resourceError = null;
          if (message.data.error === "directory_not_supported")
            bridgeState.resourceError = "На этом этапе Restart Manager принимает отдельный файл, а не папку. Выбери конкретный файл внутри каталога.";
        } else {
          const errors = {
            invalid_path: "Путь пустой или имеет недопустимую длину.",
            absolute_path_required: "Укажи абсолютный путь, например C:\\Users\\User\\file.txt.",
            path_not_found: "Файл не найден. Проверь путь и доступ к нему.",
            directory_not_supported: "Выбери конкретный файл, а не папку.",
            restart_manager_unavailable: "Windows Restart Manager недоступен.",
            resource_registration_failed: "Windows не смогла зарегистрировать этот файл для диагностики.",
            restart_manager_list_failed: "Windows не смогла получить список использующих файл приложений.",
            scan_failed: "Во время диагностики произошла ошибка."
          };
          bridgeState.resourceError = errors[message.data?.error] || message.error || "Не удалось выполнить диагностику файла.";
        }
        renderResourceUsers();
        if (activeWorkspace === "Файловый менеджер" && bridgeState.resourcePath === bridgeState.fileSelected?.path) {
          bridgeState.fileBlockers = bridgeState.resourceUsers;
          bridgeState.fileBlockerMessage = bridgeState.fileBlockers.length ? "Повторная проверка блокировок завершена." : "Restart Manager больше не сообщает о зарегистрированных пользователях файла. Это не гарантирует, что все блокировки сняты.";
          renderFileBlockers();
        }
      } else if (message.type === "process-list-result" && message.requestId === bridgeState.processRequestId) {
        bridgeState.processRequestInFlight = false;
        if (message.ok && message.data && Array.isArray(message.data.processes) && !message.data.error) {
          bridgeState.processes = message.data.processes;
          bridgeState.processError = null;
          bridgeState.processUpdatedAt = new Date();
        } else {
          bridgeState.processError = message.data?.error === "snapshot_failed"
            ? "Windows не смогла создать снимок списка процессов. Проверьте права доступа и повторите запрос."
            : (message.error || "Не удалось получить список процессов Windows.");
        }
        renderProcessRows();
      } else if (message.type === "process-action-result" && message.requestId === bridgeState.processActionRequestId) {
        bridgeState.processActionRequestId = null;
        const status = message.data?.status;
        const outcomes = {
          graceful_closed: "Приложение корректно закрылось.",
          close_requested: "Запрос на закрытие отправлен. Приложение ещё может сохранять данные или показывать диалог.",
          no_window_to_close: "У процесса нет доступных окон для обычного закрытия.",
          identity_unavailable_or_protected: "Не удалось подтвердить процесс либо он защищён Windows/AUREON.",
          force_terminated: "Процесс принудительно завершён.",
          protected_process: "Этот системный или критический процесс защищён.",
          access_denied_or_exited: "Windows запретила доступ или процесс уже завершился.",
          process_identity_unavailable: "Не удалось безопасно проверить идентификатор процесса.",
          process_identity_changed: "PID уже принадлежит другому процессу. Действие отменено.",
          already_exited: "Процесс уже завершился.",
          graceful_timeout: "Приложение не закрылось. Повторите действие, если готовы к принудительному завершению.",
          terminate_failed: "Windows не смогла завершить процесс.",
          termination_unconfirmed: "Windows не подтвердила завершение процесса.",
          operation_failed: "Не удалось выполнить операцию."
        };
        toast(message.ok ? (outcomes[status] || "Операция завершена с неизвестным результатом.") : "Не удалось выполнить действие: " + (message.error || "ошибка"));
        renderProcessRows();
        if (activeWorkspace === "Контроль приложений") {
          renderHungWindowRows();
          renderResourceUsers();
          requestHungWindows();
          if (bridgeState.resourcePath) requestResourceUsers();
        } else if (activeWorkspace === "Файловый менеджер") {
          renderFileBlockers();
          if (bridgeState.resourcePath) requestResourceUsers();
        } else requestProcesses();
      } else if (message.type === "system-info-result" && message.requestId === bridgeState.requestId) {
        if (message.ok && message.data) applySystemInfo(message.data);
        else toast("Не удалось получить сведения Windows: " + (message.error || "неизвестная ошибка"));
      }
    });
    window.chrome.webview.postMessage({type: "ui-ready", version: "0.18.0"});
  }
  buildNavigation();
  selectWorkspace("Главная");
})();