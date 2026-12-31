(() => {
  "use strict";

  const groups = [
    { title: "ОСНОВНОЕ", items: [
      ["Главная", "⌂", "overview"],
      ["Погода", "☼", "weather"],
      ["Контроль активности", "◷", "activity"],
      ["Управление Windows", "◈", "system"],
      ["Производительность", "⌁", "performance"],
      ["Монитор оборудования", "▥", "hardware"],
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
      ["Поиск дубликатов", "⧉", "duplicates"],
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
      ["Доп. функции", "✦", "extras"],
      ["Обновления AUREON", "↻", "updates"]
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
    "Конвертер": ["Локальный конвертер величин", "Переводите единицы измерения длины, массы, температуры, скорости, времени, давления, энергии и данных без подключения к интернету.", ["12 категорий измерений","Точный пересчёт температуры","Десятичные и двоичные единицы","Копирование результата"]],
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
    "Обновления AUREON": ["Центр обновлений приложения", "Проверяйте актуальную версию AUREON через официальный GitHub Releases, изучайте заметки и скачивайте опубликованные сборки.", ["Проверка версии","Заметки релиза","Загрузка официальной сборки","Проверка доступности обновлений"]],
    "Уведомления и события": ["Единая история событий", "Собирайте важные уведомления модулей, ошибки и результаты операций в одном журнале.", ["Центр уведомлений","События системы","Ошибки модулей","Фильтры и поиск"]],
    "Инструменты разработчика": ["Диагностика и техническая информация", "Инструменты для просмотра логов, проверки модулей и анализа работы самого AUREON.", ["Журнал приложения","Состояние модулей","Диагностический экспорт","Информация о сборке"]],
    "Расширения и настройки": ["Настройка AUREON", "Персонализируйте интерфейс, выберите стартовый раздел и управляйте уведомлениями. Настройки хранятся локально.", ["Цветовая схема и плотность","Анимации интерфейса","Стартовый раздел","Всплывающие уведомления"]],
    "Доп. функции": ["Дополнительные инструменты", "Вспомогательные возможности, которые расширяют управление Windows и обслуживание компьютера.", ["Контроль приложений","Горячие клавиши","Конвертер","Новые инструменты"]]
  };

  const statusByWorkspace = {
    "Главная": "Интерфейс",
    "Погода": "Бета · API",
    "Контроль активности": "Локально · по желанию",
    "Управление Windows": "Планируется",
    "Производительность": "Частично реализован",
    "Диагностика": "Планируется",
    "Контроль приложений": "Подключено · Windows",
    "Горячие клавиши": "Каталог · AUREON",
    "Персонализация": "Подключено · Windows",
    "Питание": "Подключено · Windows",
    "Питание": "Подключено · Windows",
    "AUREON Vault": "Спецификация",
    "Конвертер": "Готов · локально",
    "Уведомления и события": "Подключено · SQLite",
    "Органайзер и профили": "Локально · профили",
    "Инструменты разработчика": "Подключено · диагностика",
    "Обновления AUREON": "GitHub Releases",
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
  let toastTimer;
  const maintenanceState = { networkRequestId: null, networkLoading: false, networkData: null, networkError: null, networkProbeRequestId: null, networkProbeLoading: false, networkProbeHost: "example.com", networkProbeData: null, networkProbeError: null, hardwareRequestId: null, hardwareLoading: false, hardwareData: null, hardwareError: null, duplicateRequestId: null, duplicatePath: "", duplicateLoading: false, duplicateData: null, duplicateError: null, analysisRequestId: null, analysisPath: "", analysis: null, analysisLoading: false, analysisError: null, cleanupPreviewRequestId: null, cleanupRequestId: null, cleanupPreview: null, cleanupLoading: false, cleanupError: null, appsRequestId: null, appsLoading: false, appsData: [], appsComplete: false, appsError: null, appsFilter: "" };

  const bridgeState = { activityOverview: null, activityRequestId: null, activityActionRequestId: null, activityLoading: false, activityError: null, activityTimer: null, connected: false, databaseReady: false, info: null, requestId: null, eventsRequestId: null, processRequestId: null, recentEvents: [], processes: [], processTimer: null, processUpdatedAt: null, processSort: "cpu", processRequestInFlight: false, processActionRequestId: null, processError: null, startupItems: [], startupBackups: [], scheduledTasks: [], scheduledTaskBackups: [], scheduledTasksComplete: false, startupRequestId: null, startupLoading: false, startupError: null, startupActionRequestId: null, services: [], serviceBackups: [], serviceRequestId: null, serviceLoading: false, serviceError: null, serviceActionRequestId: null, hungWindows: [], hungRequestId: null, hungLoading: false, hungError: null, hungTimer: null, resourcePath: "", resourceUsers: [], resourceRequestId: null, resourceLoading: false, resourceError: null, filePath: "", fileParent: "", fileEntries: [], fileDrives: [], fileTruncated: false, fileSelected: null, fileBrowserRequestId: null, fileRequestedPath: "", fileLoading: false, fileError: null, fileFilter: "", fileActionRequestId: null, fileSearchRequestId: null, fileSearchLoading: false, fileSearchQuery: "", fileSearchData: null, fileSearchError: null, fileBlockers: [], fileBlockerMessage: null, wallpaperPath: "", wallpaperSelectedPath: "", wallpaperGetRequestId: null, wallpaperPickerRequestId: null, wallpaperSetRequestId: null, wallpaperError: null, powerPlans: [], powerRequestId: null, powerActionRequestId: null, powerCommandRequestId: null, powerLoading: false, powerError: null, batteryStatus: null, batteryRequestId: null, batteryLoading: false, batteryError: null, settingsRequestId: null, settingSaveRequestId: null, settings: null, settingsLoaded: false, settingsSavingKey: null, settingsError: null };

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

  function requestFileSearch(query) {
    if (!bridgeState.connected || !window.chrome?.webview || bridgeState.fileSearchLoading) return;
    if (!bridgeState.filePath) { toast("Сначала открой папку, в которой нужно искать."); return; }
    const value = String(query || "").trim();
    if (!value || value.length > 128) { toast("Введи часть имени файла (до 128 символов)."); return; }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "file-search-" + Date.now();
    bridgeState.fileSearchQuery = value;
    bridgeState.fileSearchRequestId = requestId;
    bridgeState.fileSearchLoading = true;
    bridgeState.fileSearchData = null;
    bridgeState.fileSearchError = null;
    renderFileSearchResults();
    window.chrome.webview.postMessage({ type: "search-files", requestId, path: bridgeState.filePath, query: value });
  }

  function renderFileSearchResults() {
    const host = document.getElementById("file-search-results");
    if (!host) return;
    if (bridgeState.fileSearchLoading) { host.innerHTML = '<div class="file-empty">Ищем файлы во вложенных папках…</div>'; return; }
    if (bridgeState.fileSearchError) { host.innerHTML = '<div class="file-empty file-error">' + esc(bridgeState.fileSearchError) + '</div>'; return; }
    const data = bridgeState.fileSearchData;
    if (!data) return;
    const rows = (data.results || []).map(item => '<button type="button" class="file-search-result" data-file-search-path="' + esc(item.path) + '"><span><strong>' + esc(item.name) + '</strong><small>' + esc(item.path) + '</small></span><span>' + esc(formatFileSize(item.sizeBytes)) + '</span></button>').join("");
    host.innerHTML = '<p class="file-footnote">Проверено объектов: ' + esc(String(data.visited)) + ' · Совпадений: ' + esc(String(data.matched)) + '</p>' + (rows || '<div class="file-empty">Совпадений не найдено.</div>') + (data.truncated ? '<p class="file-footnote">Достигнут лимит обхода или вывода. Результат частичный.</p>' : '');
  }

  function requestCreateFolder() {
    if (!bridgeState.connected || !window.chrome?.webview || !bridgeState.filePath || bridgeState.fileActionRequestId) return;
    const name = window.prompt("Имя новой папки:");
    if (name === null) return;
    const folderName = name.trim();
    if (!folderName) { toast("Имя папки не может быть пустым."); return; }
    if (!window.confirm("Создать папку «" + folderName + "» в текущем каталоге?")) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "folder-create-" + Date.now();
    bridgeState.fileActionRequestId = requestId;
    bridgeState.fileBlockerMessage = null;
    renderFileManagerBody();
    window.chrome.webview.postMessage({ type: "create-folder", requestId, path: bridgeState.filePath, name: folderName, confirmed: true });
  }

  function requestFileOperation(operation) {
    const item = bridgeState.fileSelected;
    if (!item || !item.canDelete || item.isDirectory || !window.chrome?.webview ||
        !bridgeState.connected || bridgeState.fileActionRequestId) return;
    let destination = "";
    if (operation === "rename-file") {
      destination = window.prompt("Новое имя файла:", item.name);
      if (destination === null) return;
      destination = destination.trim();
      if (!destination || destination === item.name) return;
      if (!window.confirm("Переименовать файл «" + item.name + "» в «" + destination + "»?")) return;
    } else {
      destination = window.prompt(operation === "copy-file"
        ? "Полный путь к существующей папке, куда копировать файл:"
        : "Полный путь к существующей папке, куда переместить файл:", bridgeState.filePath);
      if (destination === null) return;
      destination = destination.trim();
      if (!destination) return;
      if (!window.confirm((operation === "copy-file" ? "Создать копию" : "Переместить") +
          " файла «" + item.name + "» в папку:\n" + destination +
          "\n\nСуществующие файлы не будут перезаписаны. Продолжить?")) return;
    }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "file-operation-" + Date.now();
    bridgeState.fileActionRequestId = requestId;
    bridgeState.fileBlockerMessage = null;
    renderFileManagerBody();
    try {
      window.chrome.webview.postMessage({ type: operation, requestId, path: item.path, destination, confirmed: true });
    } catch (_) {
      bridgeState.fileActionRequestId = null;
      toast("Не удалось отправить запрос на операцию с файлом.");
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
          (item.isDirectory ? (item.canOpen ? '<button type="button" id="file-open-selected" class="file-action-button">Открыть папку</button>' : '<span class="file-protected">Переход по системным ссылкам отключён</span>') : (item.canDelete ? '<div class="file-selected-actions"><button type="button" id="file-rename-selected" class="file-action-button">Переименовать</button><button type="button" id="file-copy-selected" class="file-action-button">Копировать</button><button type="button" id="file-move-selected" class="file-action-button">Переместить</button><button type="button" id="file-delete-selected" class="file-action-button danger" ' + (bridgeState.fileActionRequestId || bridgeState.processActionRequestId ? "disabled" : "") + '>' + (bridgeState.fileBlockerMessage ? "Повторить удаление" : "Переместить в Корзину") + '</button></div>' : '<span class="file-protected">Изменение этого файла из AUREON отключено</span>'))
        : '<div class="file-empty">Выбери файл или папку, чтобы увидеть свойства и доступные действия.</div>';
    }
    renderFileBlockers();
    const count = document.getElementById("file-entry-count");
    if (count) count.textContent = bridgeState.filePath ? bridgeState.fileEntries.length + " элементов" : bridgeState.fileDrives.length + " дисков";
  }

  function requestInstalledApps() {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.appsLoading) {
      if (!bridgeState.connected) { maintenanceState.appsError = "Системный мост AUREON пока не подключён."; renderInstalledAppsBody(); }
      return;
    }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "apps-" + Date.now();
    maintenanceState.appsRequestId = requestId;
    maintenanceState.appsLoading = true;
    maintenanceState.appsError = null;
    renderInstalledAppsBody();
    window.chrome.webview.postMessage({ type: "get-installed-apps", requestId });
  }

  function renderInstalledApps() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">▦</div><div class="workspace-copy"><div class="eyebrow">AUREON / APPLICATION INVENTORY</div><h2>Установленные приложения</h2><p>Локальный каталог программ, зарегистрированных в Windows. Показывает версию, издателя, дату установки и оценочный размер, если Windows хранит эти сведения.</p></div><span class="workspace-status">READ ONLY</span></section>' +
      '<section class="file-toolbar-panel"><div class="file-toolbar"><input id="installed-apps-filter" type="search" placeholder="Поиск по названию или издателю" value="' + esc(maintenanceState.appsFilter) + '"><button type="button" id="installed-apps-refresh" class="file-toolbar-button">↻ Обновить список</button></div><div class="file-toolbar-bottom"><span id="installed-apps-count">Ожидаем данные Windows…</span></div></section>' +
      '<section class="section-block"><div id="installed-apps-list" class="file-list"><div class="file-empty">Читаем список установленных программ…</div></div></section>' +
      '<p class="file-footnote">Это инвентаризация записей реестра Windows, а не полный forensic-скан. Portable-программы и приложения без записи деинсталлятора могут отсутствовать. Удаление программ из этого экрана пока не поддерживается.</p>';
    content.querySelector("#installed-apps-filter")?.addEventListener("input", event => { maintenanceState.appsFilter = event.currentTarget.value; renderInstalledAppsBody(); });
    content.querySelector("#installed-apps-refresh")?.addEventListener("click", requestInstalledApps);
    renderInstalledAppsBody();
  }

  function renderInstalledAppsBody() {
    const host = document.getElementById("installed-apps-list");
    const count = document.getElementById("installed-apps-count");
    if (!host) return;
    if (maintenanceState.appsLoading) { host.innerHTML = '<div class="file-empty">Получаем список из реестра Windows…</div>'; if (count) count.textContent = "Сканирование…"; return; }
    if (maintenanceState.appsError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.appsError) + '</div>'; if (count) count.textContent = "Ошибка"; return; }
    const apps = maintenanceState.appsData || [];
    const query = maintenanceState.appsFilter.trim().toLocaleLowerCase("ru");
    const filtered = apps.filter(app => (app.name + " " + app.publisher + " " + app.version).toLocaleLowerCase("ru").includes(query));
    if (count) count.textContent = filtered.length + " из " + apps.length + " приложений";
    if (!filtered.length) { host.innerHTML = '<div class="file-empty">' + (apps.length ? "По запросу ничего не найдено." : "Windows не вернула зарегистрированные приложения.") + '</div>'; return; }
    host.innerHTML = '<div class="file-table-wrap"><table class="file-table"><thead><tr><th>Приложение</th><th>Версия</th><th>Издатель</th><th>Размер</th></tr></thead><tbody>' + filtered.map(app =>
      '<tr><td><strong>' + esc(app.name) + '</strong>' + (app.installDate ? '<small class="file-blocker-path">Установка: ' + esc(app.installDate) + '</small>' : '') + '</td><td>' + esc(app.version || "—") + '</td><td>' + esc(app.publisher || "Не указан") + '</td><td>' + (app.estimatedSizeBytes ? esc(formatFileSize(app.estimatedSizeBytes)) : "—") + '</td></tr>'
    ).join("") + '</tbody></table></div>' + (!maintenanceState.appsComplete ? '<p class="file-footnote">Список может быть неполным: Windows сообщила об ошибках чтения или достигнут лимит записей.</p>' : '');
  }

  function requestDiskAnalysis(path) {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.analysisLoading) {
      if (!bridgeState.connected) toast("Системный мост AUREON пока не подключён.");
      return;
    }
    const requestedPath = String(path || "").trim();
    if (!requestedPath || requestedPath.length > 32760) { maintenanceState.analysisError = "Укажи полный путь к папке."; renderDiskAnalysisBody(); return; }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "disk-" + Date.now();
    maintenanceState.analysisRequestId = requestId;
    maintenanceState.analysisPath = requestedPath;
    maintenanceState.analysisLoading = true;
    maintenanceState.analysisError = null;
    maintenanceState.analysis = null;
    renderDiskAnalysisBody();
    window.chrome.webview.postMessage({ type: "get-disk-analysis", requestId, path: requestedPath });
  }

  function renderDiskAnalyzer() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">▤</div><div class="workspace-copy"><div class="eyebrow">AUREON / STORAGE ANALYZER</div><h2>Анализатор дисков</h2><p>Проводи локальное сканирование выбранной папки, находи самые объёмные файлы и смотри, какие типы данных занимают место. Анализ ничего не изменяет.</p></div><span class="workspace-status">READ ONLY</span></section>' +
      '<section class="file-toolbar-panel"><div class="file-toolbar"><input id="disk-analysis-path" type="text" spellcheck="false" placeholder="Например: C:\\Users\\Имя\\Downloads" value="' + esc(maintenanceState.analysisPath) + '"><button type="button" id="disk-scan" class="file-toolbar-button primary">Сканировать папку</button></div><p class="section-description">Сканирование ограничено 50 000 элементами за один проход. Символические ссылки и junction-папки пропускаются.</p></section>' +
      '<section id="disk-analysis-results" class="section-block"><div class="file-empty">Укажи папку и запусти анализ.</div></section>';
    content.querySelector("#disk-scan")?.addEventListener("click", () => requestDiskAnalysis(document.getElementById("disk-analysis-path")?.value || ""));
    content.querySelector("#disk-analysis-path")?.addEventListener("keydown", event => { if (event.key === "Enter") requestDiskAnalysis(event.currentTarget.value); });
    renderDiskAnalysisBody();
  }

  function renderDiskAnalysisBody() {
    const host = document.getElementById("disk-analysis-results");
    if (!host) return;
    if (maintenanceState.analysisLoading) { host.innerHTML = '<div class="file-empty">Сканируем папку и подсчитываем размеры…</div>'; return; }
    if (maintenanceState.analysisError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.analysisError) + '</div>'; return; }
    const data = maintenanceState.analysis;
    if (!data) return;
    if (!data.complete) { host.innerHTML = '<div class="file-empty file-error">Не удалось просканировать папку: ' + esc(data.error || "ошибка доступа") + '</div>'; return; }
    const largest = (data.largest || []).map((item, index) => '<tr><td>' + (index + 1) + '</td><td><strong>' + esc(item.name) + '</strong><small class="file-blocker-path">' + esc(item.path) + '</small></td><td>' + esc(formatFileSize(item.sizeBytes)) + '</td></tr>').join("");
    const extensions = (data.extensions || []).map(item => '<div class="foundation-item"><div><strong>' + esc(item.name) + '</strong><small>' + esc(formatFileSize(item.sizeBytes)) + '</small></div><span class="foundation-state">' + (data.totalBytes ? Math.round(item.sizeBytes / data.totalBytes * 100) : 0) + '%</span></div>').join("");
    const storageSegments = (data.extensions || []).map(item => {
      const percent = data.totalBytes ? Math.max(0, Number(item.sizeBytes) / Number(data.totalBytes) * 100) : 0;
      return '<div class="storage-map-segment" style="width:' + percent.toFixed(3) + '%" title="' + esc(item.name + ' · ' + formatFileSize(item.sizeBytes)) + '"></div>';
    }).join("");
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Занято в выбранной папке</div><div class="system-value">' + esc(formatFileSize(data.totalBytes)) + '</div></article><article class="system-card"><div class="system-name">Файлов</div><div class="system-value">' + esc(String(data.files)) + '</div></article><article class="system-card"><div class="system-name">Подпапок</div><div class="system-value">' + esc(String(data.directories)) + '</div></article><article class="system-card"><div class="system-name">Проверено объектов</div><div class="system-value">' + esc(String(data.visited)) + '</div></article></div>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">LARGEST FILES</div><h2>Самые крупные файлы</h2></div><span class="section-hint">До 30 файлов</span></div><div class="file-table-wrap"><table class="file-table"><thead><tr><th>#</th><th>Файл</th><th>Размер</th></tr></thead><tbody>' + (largest || '<tr><td colspan="3">Файлы не найдены.</td></tr>') + '</tbody></table></div></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">STORAGE MAP</div><h2>Карта занятого места</h2></div><span class="section-hint">По расширениям</span></div><div class="storage-map-bar" role="img" aria-label="Распределение занятого места по типам файлов">' + (storageSegments || '<div class="storage-map-empty"></div>') + '</div><div class="foundation-grid">' + (extensions || '<p>Нет данных.</p>') + '</div></section>' +
      (data.truncated ? '<p class="file-footnote">Достигнут лимит сканирования. Результат частичный — выбери более узкую папку для полного анализа.</p>' : '') +
      '<p class="file-footnote">Сканирование пропускает junction, символические ссылки и недоступные объекты. Размеры не включают содержимое пропущенных каталогов.</p>';
  }

  function requestCleanupPreview() {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.cleanupLoading) {
      if (!bridgeState.connected) maintenanceState.cleanupError = "Системный мост AUREON пока не подключён.";
      renderCleanupManagerBody();
      return;
    }
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "cleanup-preview-" + Date.now();
    maintenanceState.cleanupPreviewRequestId = requestId;
    maintenanceState.cleanupLoading = true;
    maintenanceState.cleanupError = null;
    renderCleanupManagerBody();
    window.chrome.webview.postMessage({ type: "get-cleanup-preview", requestId });
  }

  function runSafeCleanup() {
    const preview = maintenanceState.cleanupPreview;
    if (!preview || !preview.complete || !preview.eligibleFiles || maintenanceState.cleanupRequestId) return;
    const prompt = "Переместить в Корзину Windows " + preview.eligibleFiles + " старых временных файлов (примерно " + formatFileSize(preview.eligibleBytes) + ")?\n\nБудут затронуты только временные папки и кэш текущего пользователя. Продолжить?";
    if (!window.confirm(prompt)) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "cleanup-" + Date.now();
    maintenanceState.cleanupRequestId = requestId;
    maintenanceState.cleanupError = null;
    renderCleanupManagerBody();
    window.chrome.webview.postMessage({ type: "run-safe-cleanup", requestId, confirmed: true });
  }

  function renderCleanupManager() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⌫</div><div class="workspace-copy"><div class="eyebrow">AUREON / SAFE CLEANUP</div><h2>Очистка ПК</h2><p>Находит старые временные файлы и выбранные системные кэши текущего пользователя. Перед удалением показывает объём, а файлы отправляет в Корзину Windows.</p></div><span class="workspace-status">SAFE MODE</span></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">CLEANUP PREVIEW</div><h2>Что можно освободить</h2></div><button type="button" id="cleanup-refresh" class="file-toolbar-button">↻ Пересчитать</button></div><div id="cleanup-preview-body"><div class="file-empty">Собираем список временных файлов…</div></div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Что именно очищается</strong><p>Только файлы старше 3 дней в TEMP текущего пользователя, кэше DirectX (D3DSCache) и Internet Cache. Загрузки, документы, корзина, пароли браузеров и системные каталоги не затрагиваются. Занятые или недоступные файлы будут пропущены.</p></div></section>';
    content.querySelector("#cleanup-refresh")?.addEventListener("click", requestCleanupPreview);
    renderCleanupManagerBody();
  }

  function renderCleanupManagerBody() {
    const host = document.getElementById("cleanup-preview-body");
    if (!host) return;
    if (maintenanceState.cleanupRequestId) { host.innerHTML = '<div class="file-empty">Перемещаем подходящие файлы в Корзину Windows…</div>'; return; }
    if (maintenanceState.cleanupLoading) { host.innerHTML = '<div class="file-empty">Анализируем временные папки…</div>'; return; }
    if (maintenanceState.cleanupError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.cleanupError) + '</div>'; return; }
    const data = maintenanceState.cleanupPreview;
    if (!data) { host.innerHTML = '<div class="file-empty">Нажми «Пересчитать», чтобы выполнить анализ.</div>'; return; }
    if (!data.complete) { host.innerHTML = '<div class="file-empty file-error">Не удалось выполнить анализ: ' + esc(data.error || "ошибка") + '</div>'; return; }
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Потенциально освободится</div><div class="system-value">' + esc(formatFileSize(data.eligibleBytes)) + '</div><div class="system-foot">Предварительная оценка</div></article><article class="system-card"><div class="system-name">Подходящих файлов</div><div class="system-value">' + esc(String(data.eligibleFiles)) + '</div><div class="system-foot">Старше ' + esc(String(data.minimumAgeDays)) + ' дней</div></article></div>' +
      (data.eligibleFiles ? '<button type="button" id="cleanup-run" class="file-toolbar-button primary">Очистить выбранные временные области</button>' : '<div class="file-empty">Подходящих старых временных файлов не найдено. Очищать пока нечего.</div>') +
      (data.truncated ? '<p class="file-footnote">Сканирование достигло лимита ' + esc(String(data.scanLimit)) + ' объектов. Оценка частичная.</p>' : '') + '<p class="file-footnote">Все операции отправляют файлы в Корзину Windows, где их можно восстановить. Фактически освобождённый объём может отличаться от предварительной оценки.</p>';
    host.querySelector("#cleanup-run")?.addEventListener("click", runSafeCleanup);
  }

  function renderFileManager() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">▧</div><div class="workspace-copy"><div class="eyebrow">AUREON / FILE MANAGER</div><h2>Файловый менеджер</h2><p>Просматривай диски и папки Windows. Удаление выполняется через Корзину, а при отказе Windows AUREON автоматически ищет приложения, использующие файл.</p></div><span class="workspace-status">WINDOWS / NATIVE</span></section>' +
      '<section class="file-toolbar-panel"><div class="file-toolbar"><button type="button" id="file-parent" class="file-toolbar-button">← Назад</button><input id="file-current-path" type="text" spellcheck="false" placeholder="Выбери диск или введи полный путь к папке"><button type="button" id="file-go" class="file-toolbar-button primary">Перейти</button><button type="button" id="file-refresh" class="file-toolbar-button">↻</button></div><div class="file-toolbar-bottom"><input id="file-filter" type="search" placeholder="Фильтр в текущей папке" value="' + esc(bridgeState.fileFilter) + '"><span id="file-entry-count">—</span><button type="button" id="file-new-folder" class="file-toolbar-button">＋ Новая папка</button></div><div class="file-toolbar-bottom"><input id="file-search-query" type="search" placeholder="Имя файла во вложенных папках" value="' + esc(bridgeState.fileSearchQuery) + '"><button type="button" id="file-search-run" class="file-toolbar-button primary">Искать рекурсивно</button></div></section>' +
      '<section class="section-block file-browser-panel"><div class="section-heading"><div><div class="eyebrow">LOCAL STORAGE</div><h2>Содержимое</h2><p class="section-description">Выбери папку, создай новую или найди файлы во вложенных каталогах. Удаление отдельных файлов выполняется через Корзину Windows.</p></div></div><div id="file-list" class="file-list"><div class="file-empty">Подключаем файловую систему Windows…</div></div><div id="file-selected" class="file-selected"><div class="file-empty">Выбери файл или папку.</div></div></section>' +
      '<section class="section-block file-browser-panel"><div class="section-heading"><div><div class="eyebrow">RECURSIVE SEARCH</div><h2>Результаты поиска</h2></div><span class="section-hint">До 20 000 объектов · 200 результатов</span></div><div id="file-search-results"><div class="file-empty">Поиск пока не запускался.</div></div></section>' +
      '<section class="section-block file-browser-panel file-diagnostics-panel"><div class="section-heading"><div><div class="eyebrow">AUTOMATIC LOCK DIAGNOSTICS</div><h2>Кто мешает удалить файл</h2><p class="section-description">Если Windows откажет в перемещении файла в Корзину, AUREON автоматически запросит Windows Restart Manager и покажет зарегистрированные процессы и службы.</p></div></div><div id="file-blocker-list" class="file-list"><div class="file-empty">Диагностика появится здесь после неудачной попытки удаления.</div></div><p class="file-disclaimer">Отсутствие процессов в списке не доказывает, что файл свободен. Restart Manager видит только зарегистрированных пользователей ресурса. Системные каталоги, Program Files и ProgramData защищены от удаления из этого раздела.</p></section>';
    content.querySelector("#file-parent")?.addEventListener("click", () => requestFileBrowser(bridgeState.fileParent));
    content.querySelector("#file-go")?.addEventListener("click", () => requestFileBrowser(document.getElementById("file-current-path")?.value || ""));
    content.querySelector("#file-current-path")?.addEventListener("keydown", event => {
      if (event.key === "Enter") requestFileBrowser(event.currentTarget.value);
    });
    content.querySelector("#file-refresh")?.addEventListener("click", () => requestFileBrowser(bridgeState.filePath));
    content.querySelector("#file-search-run")?.addEventListener("click", () => requestFileSearch(document.getElementById("file-search-query")?.value || ""));
    content.querySelector("#file-search-query")?.addEventListener("keydown", event => { if (event.key === "Enter") requestFileSearch(event.currentTarget.value); });
    content.querySelector("#file-new-folder")?.addEventListener("click", requestCreateFolder);
    content.querySelector("#file-filter")?.addEventListener("input", event => {
      bridgeState.fileFilter = event.currentTarget.value;
      renderFileManagerBody();
    });
        content.onclick = event => {
      if (bridgeState.fileActionRequestId) return;
      if (event.target.closest("#file-delete-selected")) { requestFileDelete(); return; }
      if (event.target.closest("#file-rename-selected")) { requestFileOperation("rename-file"); return; }
      if (event.target.closest("#file-copy-selected")) { requestFileOperation("copy-file"); return; }
      if (event.target.closest("#file-move-selected")) { requestFileOperation("move-file"); return; }
      const searchResult = event.target.closest("[data-file-search-path]");
      if (searchResult) {
        const parts = searchResult.dataset.fileSearchPath.split(/[\\\\/]/); parts.pop();
        requestFileBrowser(parts.join("\\") || bridgeState.filePath); return;
      }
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


  function renderEventsCenter() {
    const events=Array.isArray(bridgeState.recentEvents)?bridgeState.recentEvents:[];
    content.innerHTML='<section class="workspace-intro"><div class="workspace-icon">◌</div><div class="workspace-copy"><div class="eyebrow">AUREON / LOCAL EVENT JOURNAL</div><h2>Уведомления и события</h2><p>История действий AUREON: системные операции, изменения настроек, предупреждения и ошибки из локального журнала SQLite.</p></div><span class="workspace-status">LOCAL LOG</span></section>' +
      '<section class="events-summary"><article><span>ЗАПИСЕЙ В ЖУРНАЛЕ</span><strong>'+events.length+'</strong></article><article><span>ПРЕДУПРЕЖДЕНИЙ</span><strong>'+events.filter(x=>x.severity==="warning").length+'</strong></article><article><span>ОШИБОК</span><strong>'+events.filter(x=>x.severity==="error").length+'</strong></article></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">ПОСЛЕДНИЕ ОПЕРАЦИИ</div><h2>Локальная история</h2></div><span class="section-hint">Последние 50 записей</span></div><div class="events-filter-bar"><input id="events-search" type="search" placeholder="Поиск по событию или разделу…"><select id="events-severity"><option value="all">Все уровни</option><option value="info">Информация</option><option value="warning">Предупреждения</option><option value="error">Ошибки</option></select><select id="events-category"><option value="all">Все разделы</option><option value="maintenance">Обслуживание</option><option value="files">Файлы</option><option value="duplicates">Дубликаты</option><option value="network">Сеть</option></select><button type="button" id="events-refresh">Обновить</button></div><div id="events-center-list" class="events-center-list"></div></section>' +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Границы журнала</strong><p>Экран показывает последние 50 событий, которые модули AUREON действительно записали в локальную базу. Это не полный аудит всех действий Windows.</p></div></section>';
    const host=document.getElementById("events-center-list");
    const paint=()=>{
      const query=(document.getElementById("events-search").value||"").trim().toLocaleLowerCase("ru");
      const severity=document.getElementById("events-severity").value;
      const category=document.getElementById("events-category").value;
      const filtered=events.filter(x=>(severity==="all"||x.severity===severity)&&(category==="all"||x.category===category)&&[x.message,x.category,x.eventKey].some(v=>String(v||"").toLocaleLowerCase("ru").includes(query)));
      host.innerHTML=filtered.length?filtered.map(x=>{
        const date=x.occurredAt?new Date(x.occurredAt):null;
        const time=date&&!Number.isNaN(date.getTime())?date.toLocaleString("ru-RU",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"}):"Время неизвестно";
        const level=x.severity==="error"?"error":x.severity==="warning"?"warning":"info";
        const label=level==="error"?"ОШИБКА":level==="warning"?"ВНИМАНИЕ":"ИНФО";
        return '<article class="events-center-row"><span class="event-dot '+level+'"></span><div class="events-center-copy"><strong>'+esc(x.message||x.eventKey||"Событие")+'</strong><small>'+esc(x.category||"Система")+' · '+esc(time)+'</small><code>'+esc(x.eventKey||"event")+'</code></div><span class="events-severity '+level+'">'+label+'</span></article>';
      }).join(""):'<div class="event-empty">Подходящих событий нет. Измени фильтры или обнови журнал.</div>';
    };
    document.getElementById("events-search").addEventListener("input",paint);
    document.getElementById("events-severity").addEventListener("change",paint);
    document.getElementById("events-category").addEventListener("change",paint);
    document.getElementById("events-refresh").addEventListener("click",()=>{requestRecentEvents();toast("Запрашиваем свежие записи журнала…");});
    paint();
  }


  const AUREON_VERSION = "0.19.0";
  const UPDATE_ENDPOINT = "https://api.github.com/repos/NnDIz/AUREON/releases/latest";
  let updateState = { loading:false, checkedAt:null, release:null, error:null };
  function compareVersions(a,b) {
    const parse=value=>String(value||"").replace(/^v/i,"").split(/[+-]/,1)[0].split(".").map(x=>Number.parseInt(x,10)||0);
    const left=parse(a), right=parse(b);
    for(let i=0;i<Math.max(left.length,right.length);i++){const delta=(left[i]||0)-(right[i]||0);if(delta!==0)return delta>0?1:-1;}
    return 0;
  }
  async function checkForUpdates() {
    if(updateState.loading)return;
    updateState.loading=true;updateState.error=null;
    if(activeWorkspace==="Обновления AUREON")renderUpdates();
    try{
      const response=await fetch(UPDATE_ENDPOINT,{headers:{Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},cache:"no-store"});
      if(response.status===404)throw new Error("На GitHub пока нет опубликованного стабильного релиза. Проверка доступна, как только появится Release.");
      if(!response.ok)throw new Error("GitHub вернул HTTP "+response.status+". Проверь подключение и повтори попытку.");
      const release=await response.json();
      if(!release||!release.tag_name||!Array.isArray(release.assets))throw new Error("GitHub вернул неполные сведения о релизе.");
      updateState.release=release;updateState.checkedAt=new Date();updateState.error=null;
    }catch(error){updateState.error=error&&error.message?error.message:"Не удалось проверить обновления.";}
    finally{updateState.loading=false;if(activeWorkspace==="Обновления AUREON")renderUpdates();}
  }
  function renderUpdates() {
    const release=updateState.release, comparison=release?compareVersions(release.tag_name,AUREON_VERSION):0;
    const zip=release?.assets?.find(a=>/windows.*x64.*\.zip$|aureon.*\.zip$/i.test(a.name))||release?.assets?.find(a=>/\.zip$/i.test(a.name));
    const checksum=release?.assets?.find(a=>/\.sha256$|checksums?\.txt$/i.test(a.name));
    const checked=updateState.checkedAt?updateState.checkedAt.toLocaleString("ru-RU"):"Ещё не проверяли";
    const status=updateState.loading?"Проверяем GitHub Releases…":updateState.error?"Не удалось проверить":!release?"Проверка ещё не запускалась":comparison>0?"Доступна новая версия":comparison===0?"Установлена последняя версия":"Установлена версия новее опубликованной";
    content.innerHTML='<section class="workspace-intro"><div class="workspace-icon">↻</div><div class="workspace-copy"><div class="eyebrow">AUREON / RELEASE CHANNEL</div><h2>Центр обновлений</h2><p>Проверка официальных релизов AUREON на GitHub. Установка выполняется отдельным помощником только после проверки пакета и явного подтверждения.</p></div><span class="workspace-status">OFFICIAL SOURCE</span></section>'+
      '<section class="update-version-grid"><article class="update-version-card"><span>УСТАНОВЛЕННАЯ ВЕРСИЯ</span><strong>v'+AUREON_VERSION+'</strong><small>Текущая сборка</small></article><article class="update-version-card"><span>СОСТОЯНИЕ ОБНОВЛЕНИЯ</span><strong>'+esc(status)+'</strong><small>Последняя проверка: '+esc(checked)+'</small></article></section>'+
      (updateState.error?'<div class="update-error">'+esc(updateState.error)+'</div>':'')+
      (release?'<section class="update-release-card"><div class="update-release-heading"><div><div class="eyebrow">ПОСЛЕДНИЙ РЕЛИЗ</div><h2>'+esc(release.name||release.tag_name)+'</h2></div><span class="update-tag">'+esc(release.tag_name)+'</span></div><p class="update-release-meta">Опубликован: '+esc(release.published_at?new Date(release.published_at).toLocaleString("ru-RU"):"дата не указана")+' · '+(release.prerelease?"Предварительный релиз":"Стабильный релиз")+'</p><pre class="update-release-notes">'+esc((release.body||"Автор не добавил описание релиза.").slice(0,12000))+'</pre><div class="update-downloads">'+(zip?'<a class="update-download-link" href="'+esc(zip.browser_download_url)+'" target="_blank" rel="noopener noreferrer">Скачать '+esc(zip.name)+' · '+esc((zip.size/1048576).toFixed(1))+' МБ</a>':'<span class="update-no-asset">В релизе нет ZIP-сборки AUREON.</span>')+(checksum?'<a class="update-checksum-link" href="'+esc(checksum.browser_download_url)+'" target="_blank" rel="noopener noreferrer">Файл контрольной суммы</a>':'')+'<a class="update-release-link" href="'+esc(release.html_url)+'" target="_blank" rel="noopener noreferrer">Открыть страницу релиза</a></div></section>':'<section class="update-empty">Нажми «Проверить обновления», чтобы получить сведения из официального репозитория AUREON.</section>')+
      (release?'<section class="update-verification-panel"><div class="eyebrow">ЛОКАЛЬНАЯ ПРОВЕРКА ПАКЕТА</div><h3>Проверить SHA-256 перед установкой</h3><p>Скачай ZIP и .sha256 с официального GitHub Release и выбери оба файла здесь. После успешной проверки распакуй ZIP во временную папку, открой PowerShell в ней и запусти .\\AUREON-Updater.ps1. Помощник повторно проверит SHA-256, запросит папку установки и подтверждение закрытия AUREON, затем создаст резервную копию перед заменой файлов.</p><label>ZIP-пакет<input type="file" id="update-zip-file" accept=".zip,application/zip"></label><label>Контрольная сумма<input type="file" id="update-hash-file" accept=".sha256,.txt,text/plain"></label><button type="button" id="update-verify-button">Проверить целостность</button><p id="update-verify-result" role="status" aria-live="polite">Ожидаем выбранные файлы.</p></section>':'')+
       '<div class="update-actions"><button type="button" id="update-check-button" '+(updateState.loading?"disabled":"")+'>'+(updateState.loading?"Проверяем…":"Проверить обновления")+'</button><button type="button" id="update-launch-helper">Запустить помощник установки</button>'+(release?'<a href="'+esc(release.html_url)+'" target="_blank" rel="noopener noreferrer">Открыть GitHub Releases</a>':'')+'</div>'+
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Безопасность установки</strong><p>Обновление пока не устанавливается одной кнопкой внутри приложения. В ZIP-пакет включён отдельный PowerShell-помощник: он повторно проверяет SHA-256, проверяет структуру архива, сохраняет резервную копию aureon.exe, папки ui и локальной базы SQLite, закрывает приложение только после подтверждения и пытается восстановить прежнюю версию, если новая сборка сразу завершается. Контрольная сумма подтверждает целостность относительно выбранного файла, но не цифровую подпись издателя. Помощник ещё требует полноценного теста на реальном Windows-ПК.</p></div></section>';
    const button=document.getElementById("update-check-button");if(button)button.addEventListener("click",checkForUpdates);
    const launchHelper=document.getElementById("update-launch-helper");
    if(launchHelper)launchHelper.addEventListener("click",()=>{
      if(!window.chrome?.webview){toast("Нативный мост недоступен. Запусти AUREON-Updater.ps1 вручную из папки приложения.");return;}
      if(!window.confirm("AUREON откроет отдельный помощник обновления. Он попросит выбрать ZIP и SHA-256, проверит пакет, затем запросит папку установки и подтверждение закрытия приложения. Продолжить?"))return;
      launchHelper.disabled=true;launchHelper.textContent="Запускаем помощник…";
      const requestId="updater-"+Date.now()+"-"+Math.random().toString(36).slice(2,8);
      window.chrome.webview.postMessage({type:"launch-updater",requestId,confirmed:true});
    });
    const verifyButton=document.getElementById("update-verify-button");
    if(verifyButton)verifyButton.addEventListener("click",async()=>{
      const zipInput=document.getElementById("update-zip-file"),hashInput=document.getElementById("update-hash-file"),result=document.getElementById("update-verify-result");
      const zip=zipInput?.files?.[0],hashFile=hashInput?.files?.[0];
      if(!zip||!hashFile){if(result)result.textContent="Выбери ZIP-пакет и соответствующий файл .sha256.";return;}
      if(zip.size>536870912){result.textContent="Пакет больше 512 МБ. Проверка в интерфейсе ограничена для защиты памяти.";return;}
      if(!window.crypto?.subtle){result.textContent="В этой среде недоступен Web Crypto. Проверка не выполнена.";return;}
      verifyButton.disabled=true;verifyButton.textContent="Вычисляем SHA-256…";result.textContent="Читаем локальные файлы и вычисляем контрольную сумму ZIP.";
      try{
        const checksumText=await hashFile.text();
        const match=checksumText.trim().match(/^([a-fA-F0-9]{64})(?:\s+\*?(.+))?$/);
        if(!match)throw new Error("Файл контрольной суммы имеет неизвестный формат.");
        if(match[2]&&match[2].trim()!==zip.name)throw new Error("Имя ZIP не совпадает с именем в файле контрольной суммы.");
        const digest=await window.crypto.subtle.digest("SHA-256",await zip.arrayBuffer());
        const actual=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
        if(actual!==match[1].toLowerCase())throw new Error("SHA-256 не совпадает. Не устанавливай этот пакет: файл повреждён или подменён.");
        result.textContent="Проверка пройдена: SHA-256 совпадает. Теперь распакуй ZIP и запусти AUREON-Updater.ps1 из PowerShell. Помощник повторит проверку перед применением. Совпадение хеша не подтверждает цифровую подпись издателя.";
      }catch(error){result.textContent=error?.message||"Не удалось проверить пакет.";}
      finally{verifyButton.disabled=false;verifyButton.textContent="Проверить целостность";}
    });
  }
  function loadProfiles(){
    try{const value=JSON.parse(localStorage.getItem("aureon.profiles.v1")||"[]");return Array.isArray(value)?value.filter(x=>x&&typeof x.name==="string"&&typeof x.startPage==="string"&&allItems.some(item=>item[0]===x.startPage)):[];}catch(_){return [];}
  }
  function saveProfiles(profiles){try{localStorage.setItem("aureon.profiles.v1",JSON.stringify(profiles));return true;}catch(_){toast("Не удалось сохранить профили в локальном хранилище.");return false;}}
  function renderProfiles(){
    const profiles=loadProfiles();
    const cards=profiles.length?profiles.map((p,i)=>'<article class="profile-card"><div class="profile-card-top"><span class="profile-index">PROFILE '+String(i+1).padStart(2,"0")+'</span><span class="profile-current">'+(p.startPage===activeWorkspace?"Текущий раздел":"Сохранён")+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description||"Персональный профиль AUREON")+'</p><div class="profile-start">Стартовый раздел: <strong>'+esc(p.startPage)+'</strong></div><div class="profile-actions"><button type="button" data-profile-open="'+esc(p.id)+'">Активировать</button><button type="button" class="profile-delete" data-profile-delete="'+esc(p.id)+'">Удалить</button></div></article>').join(""):'<div class="profile-empty">Пока нет профилей. Создай первый набор быстрого доступа.</div>';
    content.innerHTML='<section class="workspace-intro"><div class="workspace-icon">▣</div><div class="workspace-copy"><div class="eyebrow">AUREON / PERSONAL WORKSPACES</div><h2>Органайзер и профили</h2><p>Сохраняй наборы рабочих сценариев AUREON с разными стартовыми разделами. Профили хранятся локально в WebView2.</p></div><span class="workspace-status">LOCAL STORAGE</span></section>'+
      '<section class="profile-create-panel"><div><div class="eyebrow">НОВЫЙ ПРОФИЛЬ</div><h2>Сохранить текущий сценарий</h2><p>Профиль запомнит выбранный стартовый раздел AUREON.</p></div><label>Название<input id="profile-name" maxlength="40" placeholder="Например, Учёба или Работа"></label><label>Стартовый раздел<select id="profile-start-page">'+allItems.map(item=>'<option value="'+esc(item[0])+'" '+(item[0]==="Главная"?"selected":"")+'>'+esc(item[0])+'</option>').join("")+'</select></label><label>Описание<input id="profile-description" maxlength="100" placeholder="Необязательно"></label><button type="button" id="profile-create">Сохранить профиль</button></section>'+
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">МОИ НАБОРЫ</div><h2>Сохранённые профили</h2></div><span class="section-hint">'+profiles.length+' профилей</span></div><div class="profile-grid">'+cards+'</div></section>'+
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Что сохраняется</strong><p>На этом этапе профиль хранит название, описание и стартовый раздел приложения. Он не меняет параметры Windows, автозагрузку или системные службы. Экспорт и импорт профилей добавим отдельно.</p></div></section>';
    document.getElementById("profile-create").addEventListener("click",()=>{
      const name=document.getElementById("profile-name").value.trim(),description=document.getElementById("profile-description").value.trim();
      if(!name){toast("Укажи название профиля.");return;}
      if(name.length>40||description.length>100){toast("Слишком длинное название или описание.");return;}
      const next=loadProfiles();
      if(next.some(p=>p.name.toLocaleLowerCase("ru")===name.toLocaleLowerCase("ru"))){toast("Профиль с таким названием уже существует.");return;}
      next.push({id:"profile-"+Date.now(),name,description,startPage:document.getElementById("profile-start-page").value,createdAt:new Date().toISOString()});
      if(saveProfiles(next)){toast("Профиль сохранён.");renderProfiles();}
    });
    content.querySelectorAll("[data-profile-open]").forEach(button=>button.addEventListener("click",()=>{const p=loadProfiles().find(x=>x.id===button.dataset.profileOpen);if(p)selectWorkspace(p.startPage);}));
    content.querySelectorAll("[data-profile-delete]").forEach(button=>button.addEventListener("click",()=>{if(!window.confirm("Удалить этот профиль?"))return;const next=loadProfiles().filter(p=>p.id!==button.dataset.profileDelete);if(saveProfiles(next)){toast("Профиль удалён.");renderProfiles();}}));
  }
  function renderDeveloperTools(){
    const diagnostic={application:{name:"AUREON",version:AUREON_VERSION,platform:"Windows 10/11 x64",ui:"WebView2"},bridge:{connected:bridgeState.connected,databaseReady:bridgeState.databaseReady},system:bridgeState.info||null,eventJournal:{loaded:Array.isArray(bridgeState.recentEvents),entries:Array.isArray(bridgeState.recentEvents)?bridgeState.recentEvents.length:0,recent:bridgeState.recentEvents||[]},generatedAt:new Date().toISOString()};
    const json=JSON.stringify(diagnostic,null,2);
    content.innerHTML='<section class="workspace-intro"><div class="workspace-icon">&lt;/&gt;</div><div class="workspace-copy"><div class="eyebrow">AUREON / DIAGNOSTICS</div><h2>Инструменты разработчика</h2><p>Техническая информация о приложении, состоянии нативного моста и доступном журнале событий. Экспорт не содержит паролей или содержимого пользовательских файлов.</p></div><span class="workspace-status">READ ONLY</span></section>'+
      '<section class="developer-status-grid"><article><span>ВЕРСИЯ</span><strong>'+AUREON_VERSION+'</strong></article><article><span>НАТИВНЫЙ МОСТ</span><strong>'+(bridgeState.connected?"Подключён":"Не подключён")+'</strong></article><article><span>БАЗА SQLITE</span><strong>'+(bridgeState.databaseReady?"Готова":"Недоступна")+'</strong></article><article><span>СОБЫТИЯ</span><strong>'+diagnostic.eventJournal.entries+'</strong></article></section>'+
      '<section class="developer-toolbar"><button type="button" id="developer-refresh">Обновить сведения</button><button type="button" id="developer-copy">Копировать JSON</button><button type="button" id="developer-export">Экспортировать отчёт</button></section>'+
      '<section class="developer-json-panel"><div class="section-heading"><div><div class="eyebrow">DIAGNOSTIC SNAPSHOT</div><h2>Снимок состояния</h2></div><span class="section-hint">Только чтение</span></div><pre>'+esc(json)+'</pre></section>'+
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Ограничения отчёта</strong><p>Отчёт включает только сведения, которые уже доступны интерфейсу. Он не собирает полный список процессов, файлы пользователя, пароли, историю браузера или содержимое других приложений.</p></div></section>';
    document.getElementById("developer-refresh").addEventListener("click",()=>{requestSystemInfo();requestRecentEvents();toast("Запрашиваем свежую диагностику…");});
    document.getElementById("developer-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(json);toast("Диагностика скопирована.");}catch(_){toast("Буфер обмена недоступен. Используй экспорт отчёта.");}});
    document.getElementById("developer-export").addEventListener("click",()=>{const blob=new Blob([json],{type:"application/json;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="aureon-diagnostics-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast("Подготовлен диагностический JSON-отчёт.");});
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


  function requestNetworkDiagnostics() {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.networkLoading) return;
    const requestId = "net-" + Date.now();
    maintenanceState.networkRequestId = requestId; maintenanceState.networkLoading = true; maintenanceState.networkError = null;
    renderNetworkDiagnosticsBody();
    window.chrome.webview.postMessage({ type: "get-network-diagnostics", requestId });
  }

  function requestNetworkProbe() {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.networkProbeLoading) return;
    const field = document.getElementById("network-probe-host");
    const host = (field?.value || maintenanceState.networkProbeHost).trim();
    if (!host) { toast("Укажи домен или IPv4-адрес."); return; }
    maintenanceState.networkProbeHost = host;
    maintenanceState.networkProbeRequestId = "netprobe-" + Date.now();
    maintenanceState.networkProbeLoading = true;
    maintenanceState.networkProbeError = null;
    maintenanceState.networkProbeData = null;
    renderNetworkProbeBody();
    window.chrome.webview.postMessage({ type: "test-network-host", requestId: maintenanceState.networkProbeRequestId, host });
  }

  function renderNetworkProbeBody() {
    const host = document.getElementById("network-probe-body"); if (!host) return;
    if (maintenanceState.networkProbeLoading) { host.innerHTML = '<div class="file-empty">Разрешаем адрес и отправляем 4 ICMP-запроса…</div>'; return; }
    if (maintenanceState.networkProbeError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.networkProbeError) + '</div>'; return; }
    const data = maintenanceState.networkProbeData;
    if (!data) { host.innerHTML = '<div class="file-empty">Введи домен или IPv4-адрес и запусти проверку.</div>'; return; }
    const state = data.reachable ? "Ответ получен" : "ICMP-ответа нет";
    const rtt = data.received ? String(data.averageRttMs) + " мс" : "—";
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Результат</div><div class="system-value">' + esc(state) + '</div></article><article class="system-card"><div class="system-name">IP-адрес</div><div class="system-value">' + esc(data.address || "—") + '</div></article><article class="system-card"><div class="system-name">Средняя задержка</div><div class="system-value">' + esc(rtt) + '</div></article><article class="system-card"><div class="system-name">Потери пакетов</div><div class="system-value">' + esc(String(data.lossPercent || 0)) + '%</div></article></div><p class="file-footnote">Получено ' + esc(String(data.received)) + ' из ' + esc(String(data.sent)) + ' ответов. DNS-разрешение успешно. Отсутствие ICMP-ответа не доказывает отсутствие интернета: узел или сеть могут блокировать ping.</p>';
  }

  function renderNetworkDiagnostics() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⌘</div><div class="workspace-copy"><div class="eyebrow">AUREON / NETWORK DIAGNOSTICS</div><h2>Диагностика сети</h2><p>Локальные сведения Windows о сетевых адаптерах, IPv4-адресах, шлюзах и DNS. Ничего не меняет в настройках подключения.</p></div><span class="workspace-status">READ ONLY</span></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">CONNECTIVITY TEST</div><h2>Проверка соединения</h2></div></div><div class="file-toolbar-bottom"><input id="network-probe-host" type="text" maxlength="253" value="' + esc(maintenanceState.networkProbeHost) + '" placeholder="example.com или 1.1.1.1"><button id="network-probe-run" class="file-toolbar-button">Проверить</button></div><div id="network-probe-body"></div><p class="file-footnote">Проверка выполняет DNS-разрешение и четыре ICMP-запроса. Она не меняет настройки сети.</p></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">NETWORK INTERFACES</div><h2>Сетевые адаптеры</h2></div><button id="network-refresh" class="file-toolbar-button">↻ Обновить</button></div><div id="network-diagnostics-body"><div class="file-empty">Получаем данные Windows…</div></div></section>'
      '<p class="file-footnote">Состояние «подключён» означает, что адаптер поднят на уровне Windows. Это само по себе не гарантирует доступ к интернету.</p>';
    content.querySelector("#network-refresh")?.addEventListener("click", requestNetworkDiagnostics);
    content.querySelector("#network-probe-run")?.addEventListener("click", requestNetworkProbe);
    content.querySelector("#network-probe-host")?.addEventListener("keydown", event => { if (event.key === "Enter") requestNetworkProbe(); });
    renderNetworkDiagnosticsBody();
    renderNetworkProbeBody();
  }

  function renderNetworkDiagnosticsBody() {
    const host = document.getElementById("network-diagnostics-body"); if (!host) return;
    if (maintenanceState.networkLoading) { host.innerHTML = '<div class="file-empty">Читаем конфигурацию сетевых интерфейсов…</div>'; return; }
    if (maintenanceState.networkError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.networkError) + '</div>'; return; }
    const data = maintenanceState.networkData; if (!data) return;
    const adapters = (data.adapters || []).map(adapter => {
      const status = adapter.status === "up" ? "Активен" : (adapter.status === "down" ? "Отключён" : "Состояние неизвестно");
      const addresses = (adapter.ipv4 || []).map(x => '<span class="foundation-state">' + esc(x) + '</span>').join("") || '<span class="file-footnote">IPv4 не назначен</span>';
      const gateways = (adapter.gateways || []).map(x => '<span class="foundation-state">' + esc(x) + '</span>').join("") || '<span class="file-footnote">Шлюз не указан</span>';
      const dns = (adapter.dns || []).map(x => '<span class="foundation-state">' + esc(x) + '</span>').join("") || '<span class="file-footnote">DNS не указан</span>';
      return '<article class="system-card"><div class="section-heading"><div><div class="eyebrow">' + esc(status.toUpperCase()) + '</div><h3>' + esc(adapter.name || adapter.description || "Сетевой адаптер") + '</h3></div><span class="workspace-status">' + esc(status) + '</span></div><p class="section-description">' + esc(adapter.description || "") + '</p><div class="foundation-item"><strong>IPv4</strong><div>' + addresses + '</div></div><div class="foundation-item"><strong>Шлюз</strong><div>' + gateways + '</div></div><div class="foundation-item"><strong>DNS</strong><div>' + dns + '</div></div></article>';
    }).join("");
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Найдено адаптеров</div><div class="system-value">' + esc(String(data.adapterCount || 0)) + '</div></article><article class="system-card"><div class="system-name">Активных интерфейсов</div><div class="system-value">' + esc(String((data.adapters || []).filter(x => x.status === "up").length)) + '</div></article></div><div class="feature-grid">' + (adapters || '<div class="file-empty">Сетевые адаптеры не найдены.</div>') + '</div>';
  }

  function requestHardwareSnapshot() {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.hardwareLoading) return;
    const requestId = "hw-" + Date.now();
    maintenanceState.hardwareRequestId = requestId; maintenanceState.hardwareLoading = true; maintenanceState.hardwareError = null;
    renderHardwareMonitorBody();
    window.chrome.webview.postMessage({ type: "get-hardware-snapshot", requestId });
  }

  function renderHardwareMonitor() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">▥</div><div class="workspace-copy"><div class="eyebrow">AUREON / HARDWARE MONITOR</div><h2>Монитор оборудования</h2><p>Снимок загрузки процессора, использования оперативной памяти и состояния локальных дисков. Сбор выполняется средствами Windows.</p></div><span class="workspace-status">LIVE SNAPSHOT</span></section>' +
      '<section class="section-block"><div class="section-heading"><div><div class="eyebrow">SYSTEM RESOURCES</div><h2>Ресурсы компьютера</h2></div><button id="hardware-refresh" class="file-toolbar-button">↻ Обновить</button></div><div id="hardware-monitor-body"><div class="file-empty">Считываем показатели…</div></div></section>' +
      '<p class="file-footnote">Температура CPU/GPU не подменяется расчётной цифрой: универсальный доступный датчик Windows не обнаружен. Для температурного мониторинга потребуется поддерживаемый аппаратный источник.</p>';
    content.querySelector("#hardware-refresh")?.addEventListener("click", requestHardwareSnapshot);
    renderHardwareMonitorBody();
  }

  function renderHardwareMonitorBody() {
    const host = document.getElementById("hardware-monitor-body"); if (!host) return;
    if (maintenanceState.hardwareLoading) { host.innerHTML = '<div class="file-empty">Собираем снимок ресурсов…</div>'; return; }
    if (maintenanceState.hardwareError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.hardwareError) + '</div>'; return; }
    const data = maintenanceState.hardwareData; if (!data) return;
    const volumes = (data.volumes || []).map(volume => '<article class="system-card"><div class="system-name">Диск ' + esc(volume.drive) + '</div><div class="system-value">' + esc(volume.usedPercent + "%") + '</div><div class="section-description">' + esc(formatFileSize(volume.freeBytes)) + ' свободно из ' + esc(formatFileSize(volume.totalBytes)) + '</div></article>').join("");
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Загрузка CPU</div><div class="system-value">' + esc(String(data.cpuPercent)) + '%</div><div class="section-description">Измерение за интервал 300 мс</div></article><article class="system-card"><div class="system-name">Использование RAM</div><div class="system-value">' + esc(String(data.memoryUsedPercent)) + '%</div><div class="section-description">' + esc(formatFileSize(data.memoryAvailableBytes)) + ' доступно из ' + esc(formatFileSize(data.memoryTotalBytes)) + '</div></article></div><div class="feature-grid">' + (volumes || '<div class="file-empty">Фиксированные диски не обнаружены.</div>') + '</div>';
  }

  function requestDuplicateScan(path) {
    if (!window.chrome?.webview || !bridgeState.connected || maintenanceState.duplicateLoading) return;
    const requestedPath = String(path || "").trim();
    if (!requestedPath || requestedPath.length > 32760) { maintenanceState.duplicateError = "Укажи полный путь к папке."; renderDuplicateFinderBody(); return; }
    const requestId = "dupes-" + Date.now();
    maintenanceState.duplicateRequestId = requestId; maintenanceState.duplicatePath = requestedPath;
    maintenanceState.duplicateLoading = true; maintenanceState.duplicateError = null; maintenanceState.duplicateData = null;
    renderDuplicateFinderBody();
    window.chrome.webview.postMessage({ type: "find-duplicate-files", requestId, path: requestedPath });
  }

  function renderDuplicateFinder() {
    content.innerHTML = '<section class="workspace-intro"><div class="workspace-icon">⧉</div><div class="workspace-copy"><div class="eyebrow">AUREON / DUPLICATE FINDER</div><h2>Поиск дубликатов</h2><p>Находит полностью совпадающие файлы по SHA-256. Никакие файлы не удаляются и не перемещаются.</p></div><span class="workspace-status">READ ONLY</span></section>' +
      '<section class="file-toolbar-panel"><div class="file-toolbar"><input id="duplicate-path" type="text" spellcheck="false" placeholder="Например: C:\\Users\\Имя\\Downloads" value="' + esc(maintenanceState.duplicatePath) + '"><button id="duplicate-scan" class="file-toolbar-button primary">Найти дубликаты</button></div><p class="section-description">Лимит 30 000 объектов, 1 ГБ на файл и 4 ГБ суммарного чтения хешируемых файлов. Сканирование может занять время.</p></section>' +
      '<section id="duplicate-results" class="section-block"><div class="file-empty">Укажи папку для поиска.</div></section>';
    content.querySelector("#duplicate-scan")?.addEventListener("click", () => requestDuplicateScan(document.getElementById("duplicate-path")?.value || ""));
    content.querySelector("#duplicate-path")?.addEventListener("keydown", event => { if (event.key === "Enter") requestDuplicateScan(event.currentTarget.value); });
    renderDuplicateFinderBody();
  }

  function renderDuplicateFinderBody() {
    const host = document.getElementById("duplicate-results"); if (!host) return;
    if (maintenanceState.duplicateLoading) { host.innerHTML = '<div class="file-empty">Сканируем папку и вычисляем SHA-256 совпадающих файлов…</div>'; return; }
    if (maintenanceState.duplicateError) { host.innerHTML = '<div class="file-empty file-error">' + esc(maintenanceState.duplicateError) + '</div>'; return; }
    const data = maintenanceState.duplicateData; if (!data) return;
    const groups = (data.groups || []).map((group, index) => '<article class="system-card"><div class="section-heading"><div><div class="eyebrow">ГРУППА ' + (index + 1) + '</div><h3>' + esc(String(group.copies) + " одинаковых копии") + '</h3></div><span class="workspace-status">' + esc(formatFileSize(group.sizeBytes)) + '</span></div><p class="file-footnote">SHA-256: ' + esc(group.sha256) + '</p>' + (group.files || []).map(path => '<div class="foundation-item"><span>' + esc(path) + '</span></div>').join("") + '</article>').join("");
    host.innerHTML = '<div class="system-grid"><article class="system-card"><div class="system-name">Проверено файлов</div><div class="system-value">' + esc(String(data.files)) + '</div></article><article class="system-card"><div class="system-name">Групп дубликатов</div><div class="system-value">' + esc(String(data.groupCount)) + '</div></article><article class="system-card"><div class="system-name">Потенциально повторный объём</div><div class="system-value">' + esc(formatFileSize(data.reclaimableBytes)) + '</div></article><article class="system-card"><div class="system-name">Хешировано файлов</div><div class="system-value">' + esc(String(data.hashedFiles)) + '</div></article></div>' + (data.truncated ? '<p class="file-footnote">Достигнут лимит обхода. Результат частичный.</p>' : '') + (data.hashBudgetReached ? '<p class="file-footnote">Достигнут лимит чтения 4 ГБ для вычисления хешей. Результат частичный.</p>' : '') + (groups || '<div class="file-empty">Совпадающих файлов не найдено.</div>');
  }

  function updateActivityCollectionIndicator() {
    const label = document.getElementById("activity-collection-indicator");
    if (!label) return;
    const enabled = Boolean(bridgeState.activityOverview?.enabled);
    label.textContent = enabled ? "СБОР АКТИВНОСТИ ВКЛЮЧЁН" : "ЛОКАЛЬНЫЙ РЕЖИМ";
    label.classList.toggle("activity-collection-active", enabled);
  }

  function formatActivityDuration(milliseconds) {
    const totalMinutes = Math.max(0, Math.floor(Number(milliseconds || 0) / 60000));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours > 0) return hours + " ч " + minutes + " мин";
    return minutes + " мин";
  }

  function stopActivityPolling() {
    if (bridgeState.activityTimer) clearInterval(bridgeState.activityTimer);
    bridgeState.activityTimer = null;
  }

  function startActivityPolling() {
    stopActivityPolling();
    requestActivityOverview();
    bridgeState.activityTimer = setInterval(() => {
      if (activeWorkspace === "Контроль активности") requestActivityOverview();
    }, 15000);
  }

  function requestActivityOverview() {
    if (!bridgeState.connected || !window.chrome?.webview || bridgeState.activityRequestId) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "activity-" + Date.now();
    bridgeState.activityRequestId = requestId;
    bridgeState.activityLoading = true;
    bridgeState.activityError = null;
    if (activeWorkspace === "Контроль активности") renderActivityControl();
    window.chrome.webview.postMessage({ type: "get-activity-overview", requestId });
  }

  function requestActivityToggle(enabled) {
    if (!bridgeState.connected || !window.chrome?.webview || bridgeState.activityActionRequestId) return;
    if (enabled && !window.confirm("Включить локальный учёт времени в приложениях? Сбор будет работать только пока запущен AUREON. Заголовки окон, нажатия клавиш, скриншоты и содержимое файлов не записываются.")) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "activity-action-" + Date.now();
    bridgeState.activityActionRequestId = requestId;
    window.chrome.webview.postMessage({
      type: enabled ? "enable-activity-tracking" : "disable-activity-tracking",
      requestId
    });
  }

  function clearActivityHistory() {
    if (!bridgeState.connected || !window.chrome?.webview || bridgeState.activityActionRequestId) return;
    if (!window.confirm("Удалить всю локальную историю активности? Это действие нельзя отменить.")) return;
    const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "activity-clear-" + Date.now();
    bridgeState.activityActionRequestId = requestId;
    window.chrome.webview.postMessage({ type: "clear-activity-history", requestId, confirmed: true });
  }

  function renderActivityControl() {
    const data = bridgeState.activityOverview;
    const enabled = Boolean(data?.enabled);
    const apps = Array.isArray(data?.apps) ? data.apps : [];
    const timeline = Array.isArray(data?.timeline) ? data.timeline : [];
    const appRows = apps.length ? apps.map(app =>
      '<div class="activity-app-row"><div class="activity-app-identity"><strong>' + esc(app.name || "Неизвестное приложение") +
      '</strong><small>' + esc(app.path || "") + '</small></div><span>' + esc(formatActivityDuration(app.durationMs)) + '</span></div>'
    ).join("") : '<div class="file-empty">За сегодня пока нет записей об активных приложениях.</div>';
    const timelineRows = timeline.length ? timeline.map(item => {
      const start = item.startedAt ? new Date(item.startedAt).toLocaleTimeString("ru-RU", {hour:"2-digit",minute:"2-digit"}) : "—";
      const end = item.endedAt ? new Date(item.endedAt).toLocaleTimeString("ru-RU", {hour:"2-digit",minute:"2-digit"}) : "—";
      const idle = item.state === "idle";
      return '<div class="activity-timeline-row"><span class="activity-timeline-dot ' + (idle ? "idle" : "active") + '"></span><div><strong>' +
        esc(idle ? "Период без активности" : (item.app || "Приложение")) + '</strong><small>' + esc(start + " — " + end) +
        '</small></div><span>' + esc(formatActivityDuration(item.durationMs)) + '</span></div>';
    }).join("") : '<div class="file-empty">История появится после включения сбора и нескольких интервалов наблюдения.</div>';
    content.innerHTML =
      '<section class="workspace-intro"><div class="workspace-icon">◷</div><div class="workspace-copy"><div class="eyebrow">AUREON / LOCAL ACTIVITY</div><h2>Контроль активности</h2><p>Учитывай время в приложениях и смотри, как распределяется использование компьютера. Сбор данных добровольный и работает только во время работы AUREON.</p></div><span class="workspace-status ' + (enabled ? "activity-status-on" : "") + '">' + (enabled ? "СБОР ВКЛЮЧЁН" : "СБОР ВЫКЛЮЧЕН") + '</span></section>' +
      '<section class="activity-control-panel"><div><div class="eyebrow">УПРАВЛЕНИЕ СБОРОМ</div><h2>' + (enabled ? "Учёт времени активен" : "История пока не собирается") + '</h2><p>' +
      (enabled ? "AUREON учитывает активное приложение и периоды без ввода пользователя." : "Включи сбор, когда захочешь начать локальную статистику.") +
      '</p></div><div class="activity-control-actions"><button type="button" class="activity-primary-button" id="activity-toggle">' + (enabled ? "Приостановить сбор" : "Включить сбор") + '</button><button type="button" class="activity-secondary-button" id="activity-refresh">Обновить</button></div></section>' +
      (bridgeState.activityError ? '<div class="inline-error">' + esc(bridgeState.activityError) + '</div>' : '') +
      (bridgeState.activityLoading && !data ? '<div class="loading-state">Загружаем локальную статистику…</div>' :
      '<section class="activity-metrics-grid"><article class="system-card"><div class="system-name">Активное время сегодня</div><div class="system-value">' + esc(formatActivityDuration(data?.activeMs)) + '</div></article>' +
      '<article class="system-card"><div class="system-name">Время без активности</div><div class="system-value">' + esc(formatActivityDuration(data?.idleMs)) + '</div></article>' +
      '<article class="system-card"><div class="system-name">Приложений сегодня</div><div class="system-value">' + esc(String(data?.appCount ?? 0)) + '</div></article></section>' +
      '<section class="section-block activity-content-grid"><article class="activity-list-panel"><div class="section-heading"><div><div class="eyebrow">СЕГОДНЯ</div><h2>Часто используемые приложения</h2></div><span class="section-hint">До 20 приложений</span></div>' + appRows + '</article>' +
      '<article class="activity-list-panel"><div class="section-heading"><div><div class="eyebrow">ПОСЛЕДНИЕ ЗАПИСИ</div><h2>Хронология</h2></div><span class="section-hint">До 100 интервалов</span></div>' + timelineRows + '</article></section>') +
      '<section class="module-note"><div class="note-symbol">i</div><div><strong>Приватность и ограничения</strong><p>Сохраняются только имя приложения, путь к исполняемому файлу, PID и длительность. Не записываются заголовки окон, сайты, нажатия клавиш, мышь, скриншоты, буфер обмена или содержимое файлов. Данные хранятся локально до 30 дней и ограничены 20 000 записями. Учёт работает только пока запущен AUREON; интервалы сна и длительные паузы между измерениями не засчитываются. Периоды блокировки Windows отдельно пока не распознаются. Чтобы не засчитывать первые пять минут без ввода как активность, последние интервалы временно буферизуются; статистика может обновляться с задержкой до пяти минут.</p></div></section>' +
      '<section class="activity-danger-zone"><div><strong>Локальная история</strong><p>Удалить все сохранённые интервалы активности на этом компьютере.</p></div><button type="button" class="activity-danger-button" id="activity-clear">Очистить историю</button></section>';
  }

  function selectWorkspace(name) {
    if (!allItems.some(item => item[0] === name)) return;
    activeWorkspace = name;
    pageTitle.textContent = name;
    breadcrumb.textContent = name === "Главная" ? "ОБЗОР" : name.toLocaleUpperCase("ru");
    buildNavigation(search.value);
    stopProcessPolling();
    stopAppControlPolling();
    stopActivityPolling();
    if (name === "Контроль приложений") renderAppControl();
    else if (name === "Файловый менеджер") renderFileManager();
    else if (name === "Анализ дисков") renderDiskAnalyzer();
    else if (name === "Приложения") { renderInstalledApps(); requestInstalledApps(); }
    else if (name === "Очистка ПК") { renderCleanupManager(); requestCleanupPreview(); }
    else if (name === "Главная") renderDashboard();
    else if (name === "Погода") renderWeather();
    else if (name === "Контроль активности") { renderActivityControl(); startActivityPolling(); }
    else if (name === "Конвертер" && window.AureonConverter) window.AureonConverter.render(content, esc, toast);
    else if (name === "Уведомления и события") renderEventsCenter();
    else if (name === "Органайзер и профили") renderProfiles();
    else if (name === "Инструменты разработчика") renderDeveloperTools();
    else if (name === "Обновления AUREON") { renderUpdates(); if(!updateState.release&&!updateState.loading&&!updateState.error) checkForUpdates(); }
    else if (name === "Производительность") renderPerformance();
    else if (name === "Монитор оборудования") { renderHardwareMonitor(); requestHardwareSnapshot(); }
    else if (name === "Сеть") { renderNetworkDiagnostics(); requestNetworkDiagnostics(); }
    else if (name === "Поиск дубликатов") renderDuplicateFinder();
    else if (name === "Автозагрузка") renderStartupManager();
    else if (name === "Службы Windows") renderServiceManager();
    else if (name === "Расширения и настройки") renderSettings();
    else if (name === "Горячие клавиши") renderHotkeysManager();
    else if (name === "Персонализация") { renderPersonalization(); requestWallpaper(); }
    else if (name === "Питание") { renderPowerManager(); requestPowerPlans(); requestBatteryStatus(); }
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
  });
  document.addEventListener("click", event => {
    if (event.target.closest("#activity-toggle")) { requestActivityToggle(!bridgeState.activityOverview?.enabled); return; }
    if (event.target.closest("#activity-refresh")) { requestActivityOverview(); return; }
    if (event.target.closest("#activity-clear")) { clearActivityHistory(); return; }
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
      } else if (message.type === "activity-overview-result" && message.requestId === bridgeState.activityRequestId) {
        bridgeState.activityRequestId = null;
        bridgeState.activityLoading = false;
        if (message.ok && message.data?.complete) {
          bridgeState.activityOverview = message.data;
          bridgeState.activityError = null;
          updateActivityCollectionIndicator();
        } else {
          bridgeState.activityError = message.data?.error || message.error || "Не удалось получить статистику активности.";
        }
        if (activeWorkspace === "Контроль активности") renderActivityControl();
      } else if (message.type === "activity-control-result" && message.requestId === bridgeState.activityActionRequestId) {
        bridgeState.activityActionRequestId = null;
        if (message.ok && message.data?.success) {
          if (message.data.action === "clear") toast("История активности очищена.");
          else toast(message.data.enabled ? "Сбор активности включён." : "Сбор активности приостановлен.");
          requestActivityOverview();
        } else {
          toast("Не удалось выполнить действие с историей активности.");
          requestActivityOverview();
        }
      } else if (message.type === "bridge-status") {
        updateBridgeStatus(Boolean(message.connected), Boolean(message.databaseReady));
        requestSystemInfo();
        requestRecentEvents();
        requestSettings();
        requestActivityOverview();
        if (activeWorkspace === "Производительность") startProcessPolling();
        if (activeWorkspace === "Автозагрузка") requestStartupItems();
        if (activeWorkspace === "Службы Windows") requestServices();
        if (activeWorkspace === "Контроль приложений") requestHungWindows();
        if (activeWorkspace === "Файловый менеджер") requestFileBrowser(bridgeState.filePath);
        if (activeWorkspace === "Персонализация") requestWallpaper();
        if (activeWorkspace === "Питание") { requestPowerPlans(); requestBatteryStatus(); }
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
          if (activeWorkspace === "Уведомления и события") renderEventsCenter();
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
      } else if (message.type === "network-diagnostics-result" && message.requestId === maintenanceState.networkRequestId) {
        maintenanceState.networkRequestId = null;
        maintenanceState.networkLoading = false;
        maintenanceState.networkData = message.ok && message.data?.complete ? message.data : null;
        maintenanceState.networkError = maintenanceState.networkData ? null : (message.data?.error || message.error || "Не удалось получить сведения о сети.");
        renderNetworkDiagnosticsBody();
      } else if (message.type === "network-probe-result" && message.requestId === maintenanceState.networkProbeRequestId) {
        maintenanceState.networkProbeRequestId = null;
        maintenanceState.networkProbeLoading = false;
        maintenanceState.networkProbeData = message.ok && message.data?.complete ? message.data : null;
        maintenanceState.networkProbeError = maintenanceState.networkProbeData ? null : (message.data?.error || message.error || "Не удалось проверить узел сети.");
        renderNetworkProbeBody();
      } else if (message.type === "hardware-snapshot-result" && message.requestId === maintenanceState.hardwareRequestId) {
        maintenanceState.hardwareRequestId = null;
        maintenanceState.hardwareLoading = false;
        maintenanceState.hardwareData = message.ok && message.data?.complete ? message.data : null;
        maintenanceState.hardwareError = maintenanceState.hardwareData ? null : (message.data?.error || message.error || "Не удалось получить сведения об оборудовании.");
        renderHardwareMonitorBody();
      } else if (message.type === "duplicate-files-result" && message.requestId === maintenanceState.duplicateRequestId) {
        maintenanceState.duplicateRequestId = null;
        maintenanceState.duplicateLoading = false;
        maintenanceState.duplicateData = message.ok && message.data?.complete ? message.data : null;
        maintenanceState.duplicateError = maintenanceState.duplicateData ? null : (message.data?.error || message.error || "Не удалось проверить папку на дубликаты.");
        renderDuplicateFinderBody();
      } else if (message.type === "installed-apps-result" && message.requestId === maintenanceState.appsRequestId) {
        maintenanceState.appsRequestId = null;
        maintenanceState.appsLoading = false;
        if (message.ok && Array.isArray(message.data?.apps)) {
          maintenanceState.appsData = message.data.apps;
          maintenanceState.appsComplete = Boolean(message.data.complete);
          maintenanceState.appsError = null;
        } else maintenanceState.appsError = message.data?.error || message.error || "Не удалось получить список программ.";
        renderInstalledAppsBody();
      } else if (message.type === "disk-analysis-result" && message.requestId === maintenanceState.analysisRequestId) {
        maintenanceState.analysisRequestId = null;
        maintenanceState.analysisLoading = false;
        maintenanceState.analysis = message.ok ? message.data : null;
        maintenanceState.analysisError = message.ok ? null : (message.error || "Не удалось выполнить анализ папки.");
        renderDiskAnalysisBody();
      } else if (message.type === "cleanup-preview-result" && message.requestId === maintenanceState.cleanupPreviewRequestId) {
        maintenanceState.cleanupPreviewRequestId = null;
        maintenanceState.cleanupLoading = false;
        if (message.ok && message.data?.complete) {
          maintenanceState.cleanupPreview = message.data;
          maintenanceState.cleanupError = null;
        } else maintenanceState.cleanupError = message.data?.error || message.error || "Не удалось просканировать временные файлы.";
        renderCleanupManagerBody();
      } else if (message.type === "cleanup-result" && message.requestId === maintenanceState.cleanupRequestId) {
        maintenanceState.cleanupRequestId = null;
        if (message.ok && message.data?.complete) {
          maintenanceState.cleanupPreview = null;
          maintenanceState.cleanupError = null;
          toast("В Корзину перемещено " + (message.data.removedFiles || 0) + " из " + (message.data.eligibleFiles || 0) + " файлов.");
          requestCleanupPreview();
        } else {
          maintenanceState.cleanupError = message.data?.error || message.error || "Очистка завершилась с ошибкой.";
          renderCleanupManagerBody();
        }
      } else if (message.type === "file-search-result" && message.requestId === bridgeState.fileSearchRequestId) {
        bridgeState.fileSearchRequestId = null;
        bridgeState.fileSearchLoading = false;
        bridgeState.fileSearchData = message.ok && message.data?.complete ? message.data : null;
        bridgeState.fileSearchError = bridgeState.fileSearchData ? null : (message.data?.error || message.error || "Поиск не выполнен.");
        renderFileSearchResults();
      } else if (message.type === "file-folder-create-result" && message.requestId === bridgeState.fileActionRequestId) {
        bridgeState.fileActionRequestId = null;
        if (message.data?.status === "created_folder") {
          toast("Папка создана.");
          bridgeState.fileSelected = null;
          requestFileBrowser(bridgeState.filePath);
        } else {
          const reasons = { already_exists: "Файл или папка с таким именем уже существует.", invalid_name: "Имя папки содержит недопустимые символы.", protected_location: "Создание папок в защищённых системных каталогах запрещено.", parent_unavailable: "Родительская папка недоступна.", path_too_long: "Слишком длинный путь.", create_failed: "Windows не смогла создать папку." };
          bridgeState.fileBlockerMessage = reasons[message.data?.status] || "Не удалось создать папку.";
          toast(bridgeState.fileBlockerMessage);
          renderFileManagerBody();
        }
      } else if (message.type === "file-operation-result" && message.requestId === bridgeState.fileActionRequestId) {
        bridgeState.fileActionRequestId = null;
        const status = message.data?.status;
        const messages = {
          copied: "Файл скопирован.",
          moved: "Файл перемещён.",
          renamed: "Файл переименован.",
          destination_exists: "В папке назначения уже есть файл с таким именем. Ничего не перезаписано.",
          destination_unavailable: "Папка назначения не найдена или недоступна.",
          destination_protected: "Операция в системной папке запрещена.",
          source_protected: "Источник находится в защищённом месте или является ссылкой.",
          source_not_found: "Исходный файл не найден.",
          source_parent_unavailable: "Не удалось проверить исходную папку.",
          source_or_destination_changed: "Пути изменились во время проверки. Операция отменена.",
          directories_not_supported: "На этом этапе доступны операции только с отдельными файлами, не с папками.",
          invalid_name: "Новое имя содержит недопустимые символы.",
          invalid_destination_path: "Укажи корректный абсолютный путь к существующей папке.",
          path_too_long: "Путь превышает поддерживаемый лимит.",
          file_in_use: "Файл используется другим приложением.",
          destination_check_failed: "Не удалось проверить, свободно ли имя назначения.",
          operation_failed: "Windows не смогла выполнить операцию."
        };
        if (messages[status] && ["copied", "moved", "renamed"].includes(status)) {
          toast(messages[status]);
          bridgeState.fileSelected = null;
          requestFileBrowser(bridgeState.filePath);
        } else {
          bridgeState.fileBlockerMessage = messages[status] || "Операция с файлом не выполнена.";
          toast(bridgeState.fileBlockerMessage);
          renderFileManagerBody();
        }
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
      } else if (message.type === "updater-launch-result") {
        const launchButton=document.getElementById("update-launch-helper");
        if(launchButton){launchButton.disabled=false;launchButton.textContent="Запустить помощник установки";}
        if(message.ok) toast("Помощник обновления запущен. Следуй его инструкциям в отдельном окне.");
        else {
          const errors={updater_helper_missing:"Рядом с aureon.exe не найден AUREON-Updater.ps1. Скачай полный ZIP-релиз и сохрани помощник рядом с приложением.",application_path_unavailable:"Не удалось определить папку AUREON.",powershell_launch_failed:"Windows не смогла запустить PowerShell."};
          toast(errors[message.error]||"Не удалось запустить помощник обновления.");
        }
      } else if (message.type === "system-info-result" && message.requestId === bridgeState.requestId) {
        if (message.ok && message.data) applySystemInfo(message.data);
        else toast("Не удалось получить сведения Windows: " + (message.error || "неизвестная ошибка"));
      }
    });
    window.chrome.webview.postMessage({type: "ui-ready", version: "0.19.0"});
  }
  buildNavigation();
  selectWorkspace("Главная");
})();