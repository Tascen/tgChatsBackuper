(async function(){
  // TODO: Добавить баг-фикс для кейса, 
  //      когда несколько не продемонстрированных *(запущенных проигрываться и.т.д...)
  //      медиа файлов видны во вьюпорте одновременно,
  //    который так, что первыми демонстрируются самые верхние элементы, хотя должно быть наоборот
  // TODO: Добавить выравнивание скролл области по верхнему краю медиа *(getBounderyRect().top)
  //    когда в чате начинается/завершается проигрывание,
  //    то есть когда область просмотра списка сообщений, скрываться появлением сверху тулбара-проигрывателя медиа 
  // TODO: Разблокировать левый сайдбар с чатами,
  //    для возможности пользователю прекращать запись *(или останавливать) текущего чата,
  //    путем перехода на другой чат
  //    *При этом отображать пользователю конфирм оверлей с соответствующей информацией

  console.log("DEBUG");
  

  
  const INJECTED_EMULATIONS_SCRIPT_PATH = "injectedIntoPageScript.js";
  
  // Селекторы данные ниже, созданные способом Array.join при этом 
  //    элементы массивов под одним общим индексом это селекторы для одной общей версии верски ТГ   

  // В данном селекторе необходимо указывать тот элемент который бы содержал в себе все карточки чатов,
  //    включая те которые находятся в других папках
  const S__CHATS_CARDS_CONTAINER = [
    "#LeftColumn, #column-left",
    ".chatlist",
  ].join(", ");
  const S__CHAT_CARD = [
    ".ListItem, .Chat, .chat-item-clickable",
    "chatlist-chat, a[href]"
  ].join(", ");
  const S__CHAT_CARD_TITLE = [
    // ".ListItem, .Chat, .chat-item-clickable",
    "chatlist-chat, a[href] .peer-title"
  ].join(", ");
  const S__CHAT_CONTEXT_MENU_OPTIONS_PARENT_NODE = [
    ".menu-container:has(> .MenuItem), .menu-container *:has(> .MenuItem)",
    "#page-chats .contextmenu"
  ].join(", ");
  const S__MESSAGES_LAYOUT_CHAT_TITLE = [
    // ".messages-layout .MiddleHeader .ChatInfo .Avatar:has(~ .info .status:not(&.DotAnimation))",
    "#column-center .chat.active .chat-info .peer-title"
  ].join(", ");
  const S__CHAT_CONTAINER_HAS_TWO_CAHT_TABS_CHECKER = [
    // "",
    "#column-center .chats-container > *:nth-child(2)"
  ].join(", ");
  const S__CLOSE_CURRENT_CHAT_BTN = [
    // "",
    "#column-center .chat.active .chat-info-container *[class*='close-button']"
  ].join(", ");
  const S__MESSAGES_LAYOUT_UPDATE_KEY = [
    ".messages-layout .MiddleHeader .ChatInfo .Avatar:has(~ .info .status:not(&.DotAnimation))",
    "#column-center .chat.active .chat-info .peer-title, .chat.active .chat-info .user-title"
  ].join(", ");
  const S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER = [
    ".messages-layout .MessageList.custom-scroll",
    "#column-center .chat.active .scrollable"
  ].join(", ");
  const S__CHAT_HEADER = [
    "#column-center .chat.active .sidebar-header"
  ].join(", ");
  const S__CHAT_HEADER_MOST_LEFTED_CHILD = [
    "#column-center .chat.active .sidebar-header .chat-utils > *:nth-last-child(1)"
  ].join(", ");
  // Данный массив селекторов должен указывать на последний завернутый элемент-ребёнка списка всех сообщений,
  //    то есть селектор должен указывать на элемент по типу "children[n][....]"
  // *При этом поиск по селектору будет начинаться с "querySelector(S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER)"
  const S__CHAT_ANY_MESSAGE = [
    "",
    "[data-peer-id][data-mid].bubble",
  ];
  const PLAYBACK_RATE_ICONS_MAP = {
    "": "0.5",
    "": "1",
    "": "1.5",
    "": "2",
  }
  // В данной карте должны указываться непосредственно сами сообщения
  //    то есть не должно быть такого,
  //    что у сообщения кружочка будет селектор на его cover, а у гс на его duration
  const SPECIAL_MESSAGES_SELECTORS = {
    "image": {
      curr: [
        `${S__CHAT_ANY_MESSAGE[1]}:has(.media-container:not(.reply-media):not(.webpage-preview) img, .media-container:not(.reply-media):not(.webpage-preview) canvas):not(:has(.media-round))`,
      ].join(", "),
      anyTypeClickableMediaContainer: [
        ".media-container"
      ].join(", "),
      notReadyForPresentTypeChecker: [
        "canvas"
      ],
      readyForPresentTypeChecker: [
        "img"
      ],
      claimCloseViewerBtn: [
        ".media-viewer-buttons > *:nth-last-child(1)"
      ].join(", "),
    },
    "audio": {
      curr: [
        `${S__CHAT_ANY_MESSAGE[1]}:has(.audio):has(.audio-toggle):not(:has(.media-container))`
      ].join(", "),
      notReadyForPresentTypeChecker: [
        ".audio-download"
      ],
      readyForPresentTypeChecker: [
        `${S__CHAT_ANY_MESSAGE[1]}:not(:has(.audio-download))`
      ],
      claimPlayBtn: [
        ".audio-toggle"
      ].join(", "),
      globalPlaybackRateBtn: [
        ".pinned-audio-wrapper .btn-menu-toggle:has(> .playback-rate-menu) > *:not(.btn-menu)"
      ].join(", "),
      claimStopGlobalCurrentAudio: [
        ".pinned-audio-wrapper .pinned-audio-ico"
      ].join(", "),
      dur: [
        "*[class*='-time']"
      ].join(", "),
    },
    "round": {
      curr: [
        `${S__CHAT_ANY_MESSAGE[1]}:has(.media-container):has(.media-round)`
      ].join(", "),
      notReadyForPresentTypeChecker: [
        "video:not(*[src])"
      ],
      readyForPresentTypeChecker: [
        "video[src]"
      ],
      claimPlayBtn: [
        "canvas"
      ].join(", "),
      globalPlaybackRateBtn: [
        ".pinned-audio-wrapper .btn-menu-toggle:has(> .playback-rate-menu) > *:not(.btn-menu)"
      ].join(", "),
      claimStopGlobalCurrentAudio: [
        ".pinned-audio-wrapper .pinned-audio-ico"
      ].join(", "),
      dur: [
        "*[class*='-time']"
      ].join(", "),
    },
  };

  const CL__INJECTED_BTN = "__tgchba__start_screan_cast_btn";
  const CL__INJECTED_CONTROL = "__tgchba__screan_cast_control";
  const CL__INJECTED_LOADER_SPINNER = "__tgchba__screan_cast_res_loader_spinner";
  const CL__INJECTED_SAFE_SCREEN = "__tgchba__safe_screan";
  const CN__IS_SHOW = "is-show";
  const CN__IS_ACTIVE = "is-active";
  const CN__is_MARKED_MEDIA = "is-markered_media";

  
  
  (function injectScript(path) {
    const scriptEle = document.createElement("script");
    scriptEle.src = chrome.runtime.getURL(INJECTED_EMULATIONS_SCRIPT_PATH);
    scriptEle.onload = ()=>{scriptEle.remove()};

    (document.head || document.documentElement).appendChild(scriptEle);
  })();

  // Данный метод не будет работать без инжектирования скрипта INJECTED_EMULATIONS_SCRIPT_PATH
  //    сделанного выше в функции injectScript
  const runEventAsUser = (cmd/*: {type: ("nativeClick" | "nativeNavigateByAnchor"), selector: string}*/)/*: Promise<{ok: boolean, reason: string}>*/ => {
    return new Promise((resolve) => {
      const id = Math.random().toString(36).slice(2);

      function handleMessage(event) {
        if (!event.data || event.data.id !== id) {return;}

        window.removeEventListener("message", handleMessage);
        resolve(event.data.__tgchba_result);
      }
      
      window.addEventListener("message", handleMessage);
      window.postMessage({__is__tgchba_cmd: true, ...cmd, id }, "*");
      
      // таймаут на случай, если page script отсутствует
      setTimeout(() => {
        window.removeEventListener("message", handleMessage);
        // Ответ, по структуре, такой же какой был бы от модуля ./injectedIntoPageScript.js
        resolve({ok: false, reason: "timeout"});
      }, 2000);
    });
  }

  // Данный метод ожидания загрузки содержимого тг реализован костыльно, но более устойчивый,
  //    так как использовать наблюдатель за скрытием скелетонов
  //    или прицеплять слушатель запросов требовало бы
  //    постоянного обновлениясвоего кода для соответсвия актуальному поведению и API
  const waitElement = (selector/*: string*/, timeout/*: NonNulable<Parameters<typeof setTimeout>[1]>*/ = 20000)/*: {ok: boolean, reason: string} */ => {
    return new Promise((resolve, reject)=>{
      const targetEle = document.querySelector(selector);

      if (targetEle) {
        resolve(targetEle);
      } else {
        const observer = new MutationObserver(() => {
          const targetEle = document.querySelector(selector);
          if (targetEle) {
            observer.disconnect();
            resolve(targetEle);
          }
        });
        observer.observe(document.documentElement, {childList: true, subtree: true});
        
        setTimeout(()=>{
          observer.disconnect();
          reject(new Error("timeout"));
        }, timeout);
      }
    });
  }

  // Данный метод "транскрибированное" чатом решением из:
  //    https://stackoverflow.com/questions/2068272/getting-a-jquery-selector-for-an-element/32218234#32218234
  const getUniqueSelector = (el/*: HTMLElement*/)/*: string*/ => {
    if (!el) return '';
    if (el.id) return `#${el.id}`;
    // составляем путь
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body) {
      let name = node.localName;
      if (!name) break;
      name = name.toLowerCase();
      let siblingIndex = 1;
      let sib = node;
      while ((sib = sib.previousElementSibling)) {
        if (sib.localName && sib.localName.toLowerCase() === name) siblingIndex++;
      }
      if (siblingIndex > 1) name += `:nth-of-type(${siblingIndex})`;
      parts.unshift(name);
      node = node.parentElement;
    }
    return parts.length ? parts.join(' > ') : el.localName;
  }



  // Код ниже хотя и разделён на блоки, но модульным не является,
  //    то есть он слишком связный

  /* ------------------
    START: Функции для предоставления пользователю UI
      *Отображаемого в момент записи экрана
  -------------------*/
  const formatMilliseconds = (milliseconds)=>{
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const remainingSecondsAfterHours = totalSeconds % 3600;
    const minutes = Math.floor(remainingSecondsAfterHours / 60);
    const seconds = remainingSecondsAfterHours % 60;

    return [hours, minutes, seconds];
  }
  const createLoader = ()=>{
    let spinner = document.body.querySelector(`.${CL__INJECTED_LOADER_SPINNER}`);

    if (!spinner) {
      const chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      const chatHeaderMostLeftedChildRect = document.querySelector(S__CHAT_HEADER_MOST_LEFTED_CHILD)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};

      const style = document.createElement("style");
      style.innerHTML = `
        .${CL__INJECTED_LOADER_SPINNER} {
          position: fixed;
          top: calc(${chatHeaderRect.top + chatHeaderRect.height}px + 1rem);
          left: calc(${chatHeaderMostLeftedChildRect.left + chatHeaderMostLeftedChildRect.width}px);
          transform: translateX(-100%);

          width: var(--chat-input-size, 3.375rem);
          height: var(--chat-input-size, 3.375rem);
          border-radius: 100px;

          z-index: 20;
          background-color: var(--message-highlighting-color); /* #0000004d; */
        }
        .${CL__INJECTED_LOADER_SPINNER} span {
          display: block;
          width: 100%;
          height: 100%;

          border: 3px solid transparent;
          border-radius: 50%;
          border-right-color: var(--message-icon-text-color, #fff);

          animation: rotate 1s linear infinite;
        }

        .${CL__INJECTED_LOADER_SPINNER} {
          will-change: margin-top, opacity;
        }
        .${CL__INJECTED_LOADER_SPINNER}:not(.${CN__IS_SHOW}) {
          margin-top: 40px;
          opacity: 0;
          visibility: hidden;

          transition: 0.5s opacity ease, 0.5s margin-top ease, visibility 0s 0.5s ease;
        }
        .${CL__INJECTED_LOADER_SPINNER}.${CN__IS_SHOW} {
          margin-top: 0px;
          opacity: 1;
          visibility: visible;
          
          transition: 0.5s opacity ease, 0.5s margin-top ease, visibility 0s 0s ease;
        }
      `

      spinner = document.createElement("div");
      spinner.setAttribute("class", `you-spin-me-round ${CL__INJECTED_LOADER_SPINNER}`);
      spinner.innerHTML = "<span></span>"
      // spinner.innerHTML = `
      //   <svg xmlns="http://www.w3.org/2000/svg" class="preloader-circular" viewBox="27 27 54 54">
      //     <circle class="preloader-path-new" cx="54" cy="54" r="24" fill="none" stroke-miterlimit="10"></circle>
      //   </svg>
      // `;

      document.head.appendChild(style);
      document.body.appendChild(spinner);
    }

    return {
      switchVis: (isVis)=>spinner.classList[isVis ? "add" : "remove"](CN__IS_SHOW),
      recalcPos: ()=>{
        const chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
        const chatHeaderMostLeftedChildRect = document.querySelector(S__CHAT_HEADER_MOST_LEFTED_CHILD)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
        spinner.style.top = `calc(${chatHeaderRect.top + chatHeaderRect.height}px + 1rem)`;
        spinner.style.left = `calc(${chatHeaderMostLeftedChildRect.left + chatHeaderMostLeftedChildRect.width}px - 1.5rem)`;
      }
    };
  }
  const showControl = (stopRequestedRef, pageRecording)=>{
    let control = document.body.querySelector(`.${CL__INJECTED_CONTROL}`);

    if (!control) {
      const chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      const chatHeaderMostLeftedChildRect = document.querySelector(S__CHAT_HEADER_MOST_LEFTED_CHILD)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};

      const style = document.createElement("style");
      style.innerHTML = `
        .${CL__INJECTED_CONTROL} {
          position: fixed;
          top: calc(${chatHeaderRect.top + chatHeaderRect.height}px + 1rem);
          left: calc(${chatHeaderMostLeftedChildRect.left + chatHeaderMostLeftedChildRect.width}px);
          transform: translateX(-100%);

          z-index: 20;

          display: flex;
          flex-direction: row-reverse;
        }
        .${CL__INJECTED_CONTROL} > span {
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;

          -webkit-user-select: none;
          -moz-user-select: none;
          user-select: none;

          width: calc(var(--chat-input-size, 3.375rem) * 2);
          height: var(--chat-input-size, 3.375rem);
          border-radius: 100px;

          color: var(--message-icon-text-color, #fff);
          background-color: var(--message-highlighting-color);
        }
        .${CL__INJECTED_CONTROL} > button {
          width: var(--chat-input-size, 3.375rem);
          height: var(--chat-input-size, 3.375rem);
          border-radius: 100px;

          color: var(--message-icon-text-color, #fff);
          background-color: var(--message-highlighting-color);
        }
        .${CL__INJECTED_CONTROL} > span {
          margin-right: 0.5rem;
        }
        .${CL__INJECTED_CONTROL} * {
          white-space: nowrap;
          color: var(--message-icon-text-color, #fff) !important;
        }


        .${CL__INJECTED_CONTROL} > button {
          will-change: transform, background-color;
          /* transition: transform 0.5s ease, background-color 0.5s ease; */

          transition: transform .15s ease-in-out, background-color .15s ease-in-out;
        }
        .${CL__INJECTED_CONTROL} > button:hover {
          background-color:rgba(170, 170, 170, 0.54) !important; /* var(--light-secondary-text-color, #aaaaaa14); */
        }
        .${CL__INJECTED_CONTROL} > button:active {
          transform: scale(0.9);
          background-color:rgba(170, 170, 170, 0.64) !important; /* var(--light-secondary-text-color, #aaaaaa14); */
        }

        .${CL__INJECTED_CONTROL} {
          will-change: margin-top, opacity;
        }
        .${CL__INJECTED_CONTROL}:not(.${CN__IS_SHOW}) {
          margin-top: 40px;
          opacity: 0;
          visibility: hidden;

          transition: 0.5s opacity ease, 0.5s margin-top ease, visibility 0s 0.5s ease;
        }
        .${CL__INJECTED_CONTROL}.${CN__IS_SHOW} {
          margin-top: 0px;
          opacity: 1;
          visibility: visible;

          transition: 0.5s opacity ease, 0.5s margin-top ease, visibility 0s 0s ease;
        }
      `

      const btn = document.createElement("button");
      btn.setAttribute("class", "btn-icon pinned-container-close pinned-message-close");
      btn.innerHTML = `<span class="tgico button-icon"></span>`;

      const span = document.createElement("span");
      
      control = document.createElement("div");
      control.classList.add(CL__INJECTED_CONTROL);      

      control.appendChild(btn);
      control.appendChild(span);

      document.head.appendChild(style);
      document.body.appendChild(control);
    }

    const timeContentBox = control.querySelector("& > span");
    control.querySelector("button").onclick = ()=>{
      stopRequestedRef.current = true;
      control.classList.remove(CN__IS_SHOW);
    }
    try {
      (function updateTime(){
        if (stopRequestedRef.current) {return}

        timeContentBox.innerHTML = formatMilliseconds(performance.now() - pageRecording.startTimePoint).join(":");
        requestAnimationFrame(updateTime)
      })();
    } catch (err) {}

    setTimeout(()=>{
      control.classList.add(CN__IS_SHOW);
    }, 50);

    return ()=>{
      const chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      const chatHeaderMostLeftedChildRect = document.querySelector(S__CHAT_HEADER_MOST_LEFTED_CHILD)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      control.style.top = `calc(${chatHeaderRect.top + chatHeaderRect.height}px + 1rem)`;
      control.style.left = `calc(${chatHeaderMostLeftedChildRect.left + chatHeaderMostLeftedChildRect.width}px - 1.5rem)`;
    }
  }
  const setSafeInvisScreen = ()=>{
    let safeScreen = document.body.querySelector(`.${CL__INJECTED_SAFE_SCREEN}`);

    if (!safeScreen) {
      // Закомментированный код *(js + css) ниже предназначен для "открытия" левого сайдбара с чатами
      // const chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      // const chatHeaderMostLeftedChildRect = document.querySelector(S__CHAT_HEADER_MOST_LEFTED_CHILD)?.getBoundingClientRect() || {top: 0, height: 0, left: 0, width: 0};
      // top: ${chatHeaderRect.top + chatHeaderRect.height}px;
      // height: calc(100vh - ${chatHeaderRect.top + chatHeaderRect.height}px);
      // left: ${chatHeaderRect.left}px;
      // width: ${chatHeaderRect.width}px;

      const style = document.createElement("style");
      style.innerHTML = `
        .${CL__INJECTED_SAFE_SCREEN} {
          position: fixed;
          top: 0px;
          width: 100vw;
          height: 100vh;

          z-index: 15;
        }
        .${CL__INJECTED_SAFE_SCREEN}::after {
          content: "Область недоступна";
          display: block;
          position: relative;
          margin: calc(50vh - 0.65rem);
          font-size: 1.3rem;
          line-height: 1.5rem;
          text-align: center;
          color: white;
          text-shadow: -3px 8px 11px black;
        }
        .${CL__INJECTED_SAFE_SCREEN}::before {
          content: "";
          display: block;
          position: absolute;
          width: inherit;
          height: inherit;
          background: repeating-linear-gradient(315deg, #af0000ed, #af0000ed 15px, transparent 15px, transparent 35px);
          /* background-color: #ff00002b; */
        }

        .${CL__INJECTED_SAFE_SCREEN}:not(.${CN__IS_SHOW}) {
          display: none;
        }
        .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW} {
          display: block;
        }

        .${CL__INJECTED_SAFE_SCREEN}::before {
          transition: 0.5s opacity ease;
          animation: __tgchba__blink-stripes 0.7s cubic-bezier(0.16, -0.84, 0.84, 1.58) infinite;
          animation-duration: 3s;
        }
        .${CL__INJECTED_SAFE_SCREEN}::after {
          transition: 0.25s opacity ease;
        }
        .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}::before, .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}::after {
          opacity: 0;
        }
        .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}:active::before, .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}.${CN__IS_ACTIVE}::before {
          opacity: 0.5;
        }
        .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}:active::after, .${CL__INJECTED_SAFE_SCREEN}.${CN__IS_SHOW}.${CN__IS_ACTIVE}::after {
          opacity: 1;
        }
        @keyframes __tgchba__blink-stripes {
          0%, 100% {
            background: repeating-linear-gradient(
              315deg,
              #af0000ed,
              #af0000ed 15px,
              transparent 15px,
              transparent 35px
            );
          }
          50% {
            filter: brightness(0.5);
            background: repeating-linear-gradient(
              315deg,
            #ff0000,
            #ff0000 15px,
              transparent 15px,
              transparent 35px
            );
          }
        }
      `

      safeScreen = document.createElement("div");
      safeScreen.classList.add(CL__INJECTED_SAFE_SCREEN);

      let tiemoutId;
      safeScreen.onclick = ({currentTarget})=>{
        currentTarget.classList.add(CN__IS_ACTIVE);
        clearTimeout(tiemoutId);
        tiemoutId = setTimeout(()=>currentTarget.classList.remove(CN__IS_ACTIVE), 1500)
      }

      document.head.appendChild(style);
      document.body.appendChild(safeScreen);
    }

    safeScreen.classList.add(CN__IS_SHOW);
    return ()=>{
      safeScreen.classList.remove(CN__IS_SHOW);
    };
  }
  /* ------------------
    END: Функции для предоставления пользователю UI
      *Отображаемого в момент записи экрана
  -------------------*/



  /* ------------------
    START: Предоставление пользователю кнопки "Записать чат"
      *Которая запускает соответствующую US
  -------------------*/
  let chatsCardsContainer/*: HTMLelement*/;
  try {
    chatsCardsContainer = await waitElement(S__CHATS_CARDS_CONTAINER, 30000);
    console.log("chatsCardsContainer 200", chatsCardsContainer);
  } catch(err) {
    console.warn("chatsCardsContainer 410", err);
    return;
  }

  const injectScreencastButton = (menuEle/*: HTMLElement*/, cardEle/*: HTMLElement*/)=>{
    if (menuEle.querySelector(`.${CL__INJECTED_BTN}`)) {return}

    let btn;
    if (menuEle.querySelector("& > *[role='menuitem']")) {
      // TODO: Удалить иконку кнопки и посмотреть не съедет ли верска
      // Кнопка выглядит так:
      /*
          <div role="menuitem" tabindex="0" :class="`MenuItem compact ${CL__INJECTED_BTN}`">
              <i class="icon icon-archive" aria-hidden="true"></i>
              <span class="list-item-ellipsis">Archive</span>
          </div>
      */
      // Создана она по подобию остальных кнопок в меню
      //    *При этом не создаётся копированием,
      //        так как на момент написания комментария доступа к необходимой верске нет

      btn = document.createElement("div");
      btn.setAttribute("role", "menuitem")
      btn.setAttribute("tabindex", "0")
      btn.setAttribute("class", "MenuItem compact")
      btn.innerHTML = `<i class="icon icon-archive" aria-hidden="true"></i><span class="list-item-ellipsis">${"Сделать запись экрана"}</span>`;
    } else {
      /*
        <div class="btn-menu-item rp-overflow">
          <span class="tgico btn-menu-item-icon"></span>
          <span class="i18n btn-menu-item-text">Mark as unread</span>
        </div>
      */
      btn = menuEle.children[0].cloneNode(true);
      // Разделение по подобному регулярному вырожению делается, так как: 
      //    1) Известно наверняка, что текст начинается с заглавной буквы
      //    2) Известно, что может быть, а может и не быть наличие отступа 
      const [icon, text] = btn.innerText.split(/[\n]{0,}[A-ZА-Я]/);
      btn.innerHTML = btn.innerHTML.replace(icon, " ");
      btn.innerHTML = btn.innerHTML.replace(new RegExp(`[A-Z-А-Я]${text}`), "Сделать запись экрана");
    }

    btn.classList.add(CL__INJECTED_BTN);
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      startScreencastFlow(cardEle);

      // Закрытие необходимо, так как периодически меню не закрывается после клике по кнопке 
      try { menuEle.remove(); } catch(err){}
    });

    let  = 0;
    (function forceAppend(counter = 0) {
      menuEle.appendChild(btn);
      setTimeout(()=>{
        if (!menuEle.isEqualNode(btn.parentNode)) {
          if ( counter < 4) {
            forceAppend(counter + 1)
          } else {
            console.error("Can`t add context menu`s button");
          }
        }
      }, 100)
    })()
  }

  document.addEventListener("contextmenu", (event) => {
    const chatCard = event.target.closest(S__CHAT_CARD);
    
    if (!chatCard) {return;}
    
    const observer = new MutationObserver((...[, obs])=>{
      const menu = document.querySelector(S__CHAT_CONTEXT_MENU_OPTIONS_PARENT_NODE);
      if (menu) {
        obs.disconnect();
        injectScreencastButton(menu, chatCard);
      }
    });
    observer.observe(document.body, {childList: true, subtree: true});
    setTimeout(() => observer.disconnect(), 1500);
  });
  // Данный слушатель, просто фэлбек к событию обработчику события contextmenu
  document.addEventListener("mousedown", (event) => {
    const chatCard = event.target.closest(S__CHAT_CARD);
    
    if (!chatCard && event.button !== 2) {return;}
    
    const observer = new MutationObserver((...[, obs])=>{
      const menu = document.querySelector(S__CHAT_CONTEXT_MENU_OPTIONS_PARENT_NODE);
      if (menu) {
        obs.disconnect();
        injectScreencastButton(menu, chatCard);
      }
    });
    observer.observe(document.body, {childList: true, subtree: true});
    setTimeout(() => observer.disconnect(), 1500);
  });
  /* ------------------
    END: Предоставление пользователю кнопки "Записать чат"
      *Которая запускает соответствующую US
  -------------------*/



  /* ------------------
    START: Предоставление пользователю кнопки "Записать чат"
      *Которая запускает соответствующую US
  -------------------*/
  // Данная функция возвращает длительность паузы в ms
  let g__playbackRate /*: number*/;
  const onMediaEncountered = (ele, playbackRateBtn)=>{
    try {
      const txt = ele.innerText || "";
      const playbackRateTxt = playbackRateBtn?.innerText || "";
      // Регулярное выражение /(?:(\d+):)?(\d{1,2})$/ было заменено на /(?:(\d+):)?(\d{1,2})/
      //    так как в некоторых верстках ТГ содержимое txt может иметь символ иконку
      const m = txt.trim().match(/(?:(\d+):)?(\d{1,2})/);
      const rate = playbackRateTxt.length
        ? (playbackRateTxt.length == 1 || isNaN(Number(playbackRateTxt.slice(0, -1))) ? PLAYBACK_RATE_ICONS_MAP[playbackRateTxt] : playbackRateTxt.slice(0, -1))
        : 1;
      if (m) {
        const minutes = parseInt(m[1] || "0", 10);
        const seconds = parseInt(m[2] || "0", 10);
        const totalMs = (minutes * 60 + seconds) * 1000;
        return [(totalMs + 500) / rate, rate];
      }
    } catch(e){}

    return [1500, 1];
  }
  const presentMedia = async (type, group, ele, recalcUiFunc)=>{
    // TODO: Добавить обработку кейса когда прежде чем продемонстрировать медиа (в основном видео или фото), 
    //    по нему необходимо кликнуть для загрузки *(такое происходит когда в настройках отключена авто-загрузка) 
    if (type === "image") {
      const containers = [].slice.call(ele.querySelectorAll(group.anyTypeClickableMediaContainer));
      const timeDelta = [];
      for (const imgPlace of containers) {
        if (!!imgPlace.querySelector(group.notReadyForPresentTypeChecker) || !!imgPlace.closest(group.notReadyForPresentTypeChecker)?.isEqualNode(imgPlace)) {
          const readyForPresentSelector = ele.querySelector(group.readyForPresentTypeChecker);
          await waitElement(readyForPresentSelector, 16000).catch(() => null);
        }
        if ( !(0 in timeDelta) ) {
          timeDelta[0] = performance.now();
        }
        await runEventAsUser({type: "nativeClick", selector: getUniqueSelector(imgPlace.children[0])});

        await waitElement(group.claimCloseViewerBtn, 8000).catch(() => null);
        if ( !(1 in timeDelta) ) {
          timeDelta[1] = performance.now();
        }
        await runEventAsUser({type: "nativeClick", selector: group.claimCloseViewerBtn});

        await new Promise((res) => setTimeout(res, timeDelta[1] - timeDelta[0] + 2000));
      }

      // Данный вызов происходит, так как вызов "nativeClick" в цикле выше,
      //    хоть и закрывает viewport, с последним viewport этого не происходит,
      //    особенно в случае с альбомами 
      await runEventAsUser({type: "nativeClick", selector: group.claimCloseViewerBtn});


    } else if (type === "audio") {
      if (!!ele.querySelector(group.notReadyForPresentTypeChecker) || !!ele.closest(group.notReadyForPresentTypeChecker)?.isEqualNode(ele)) {
        const readyForPresentSelector = ele.querySelector(group.readyForPresentTypeChecker);
        await waitElement(readyForPresentSelector, 16000).catch(() => null);
      }
      const toogleAudioBtnSelector = getUniqueSelector(ele.querySelector(group.claimPlayBtn));
      
      let audioDur;
      if (g__playbackRate !== undefined) {
        const [_audioDur] = onMediaEncountered(ele.querySelector(group.dur), null);
        audioDur = _audioDur / g__playbackRate
        await runEventAsUser({type: "nativeClick", selector: toogleAudioBtnSelector});
      } else {
        const startTimePoint = performance.now();
        await runEventAsUser({type: "nativeClick", selector: toogleAudioBtnSelector});
        const playbackBtn = await waitElement(group.globalPlaybackRateBtn, 8000).catch(() => null);
        const [_audioDur, playbackRate] = onMediaEncountered(ele.querySelector(group.dur), playbackBtn);
        audioDur = _audioDur - (performance.now() - startTimePoint);        
        g__playbackRate = playbackRate;
      }

      // Вызов обернут recalcUiFunc setTimeout,
      //    так как необходимо подождать пока анимация тулбара закончится,
      //    * Время анимации лежит в var(--transition-standard-out) и равно значению 0.25s
      setTimeout(recalcUiFunc, 250 + 50);

      // В данном случае ко времени ожидания добавляется настолько маленький отступ
      //    *(в сравнении с другими, как например с картинкой),
      //    так как, желательно, чтобы во время записи медиа не проигрывались по несколько раз
      // *Но замечу, что добавочное время не должно быть меньше полусекунды,
      //    так как основное время берется из UI в котором, время округляется в меньшую сторону
      await new Promise(res=>setTimeout(res, audioDur + 500));

      // Данный клик необходим для остановки проигрывания следующего по дате, медиа,
      //    что позволяет не проигрывать медиа по несколько раз
      await runEventAsUser({type: "nativeClick", selector: group.claimStopGlobalCurrentAudio});


    } else if (type === "round") {
      if (!!ele.querySelector(group.notReadyForPresentTypeChecker) || !!ele.closest(group.notReadyForPresentTypeChecker)?.isEqualNode(ele)) {
        const readyForPresentSelector = ele.querySelector(group.readyForPresentTypeChecker);
        await waitElement(readyForPresentSelector, 16000).catch(() => null);
      }
      const toogleBtnSelector = getUniqueSelector(ele.querySelector(group.claimPlayBtn));
      
      let roundDur;
      if (g__playbackRate !== undefined) {
        const [_roundDur] = onMediaEncountered(ele.querySelector(group.dur), null);
        roundDur = _roundDur / g__playbackRate
        await runEventAsUser({type: "nativeClick", selector: toogleBtnSelector});
      } else {
        const startTimePoint = performance.now();
        await runEventAsUser({type: "nativeClick", selector: toogleBtnSelector});
        const playbackBtn = await waitElement(group.globalPlaybackRateBtn, 8000).catch(() => null);
        const [_roundDur, playbackRate] = onMediaEncountered(ele.querySelector(group.dur), playbackBtn);
        roundDur = _roundDur - (performance.now() - startTimePoint);        
        g__playbackRate = playbackRate;
      }

      // Вызов обернут recalcUiFunc setTimeout,
      //    так как необходимо подождать пока анимация тулбара закончится,
      //    * Время анимации лежит в var(--transition-standard-out) и равно значению 0.25s
      setTimeout(recalcUiFunc, 250 + 50);

      // В данном случае ко времени ожидания добавляется настолько маленький отступ
      //    *(в сравнении с другими, как например с картинкой),
      //    так как, желательно, чтобы во время записи медиа не проигрывались по несколько раз
      // *Но замечу, что добавочное время не должно быть меньше полусекунды,
      //    так как основное время берется из UI в котором, время округляется в меньшую сторону
      await new Promise(res=>setTimeout(res, roundDur + 500));

      // Данный клик необходим для остановки проигрывания следующего по дате, медиа,
      //    что позволяет не проигрывать медиа по несколько раз
      await runEventAsUser({type: "nativeClick", selector: group.claimStopGlobalCurrentAudio});


    }
  }
  /* ------------------
    END: Предоставление пользователю кнопки "Записать чат"
      *Которая запускает соответствующую US
  -------------------*/



  /* ------------------
    START: US "Запись чат"
  -------------------*/
  async function startScreencastFlow(cardEl) {
    const anchor = cardEl.querySelector("a") || cardEl;
    const anchorChatTitle = cardEl.querySelector(S__CHAT_CARD_TITLE)?.innerText;
    const anchorSelector = getUniqueSelector(anchor);
    const maxAttempts = 6;

    
    const tryOpenChat = async (attempt = 1)=>{
      let prevUpdateKey = "";
      let currentUpdateKey = ""; 
      let activeChatInLayoutTitle = "";
      let isReady = true;
      
      prevUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 1000).then((ele)=>ele?.parentNode.innerHTML).catch(()=>"");

      // В данном случае происходит два клика просто с целью проверки гипотезы о том,
      //    что вызов runEventAsUser с type == "nativeNavigateByAnchor"
      //    можно заменить на вызов с type == "nativeClick"
      // TODO: Добавить логирование, частоты вызовав каждого из методов
      let res = await runEventAsUser({type: "nativeClick", selector: anchorSelector});
      if (!res?.ok) {
        // TODO: Данный способ перехода на страницу чата завернут в проверку на количество попыток,
        //    так как при вызове nativeNavigateByAnchor, стало фокусироваться поисковое поле вода,
        //    при этом если не вовсе вызывать nativeNavigateByAnchor то для верски ТГ расположенной на https://web.telegram.org/k/
        //    никаких проблем с редиректом не будет
        //    то есть планируется использовать данный ниже вызов только в экстренных случаях 
        if (attempt > 3) {
          res = await runEventAsUser({type: "nativeNavigateByAnchor", selector: anchorSelector});
        }
      }

      // Этот фэлбек, в отличии от гипотезы выше, обязательный
      //    Используя ExtensionApi *(chrome.tabs.update) можно, в обход ограничений, сменить hash d URL
      if (!res?.ok) {
        try {
          const href = anchor.getAttribute && anchor.getAttribute("href");
          if (href) {
            chrome.runtime.sendMessage({cmd: "navigateTo", href});
          }
        } catch(e){}
      }

      currentUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 8000)
        .then(ele => ele?.parentNode.innerHTML)
        .catch(() => null);

      activeChatInLayoutTitle = document.querySelector(S__MESSAGES_LAYOUT_CHAT_TITLE)?.innerText;
      isReady = currentUpdateKey !== prevUpdateKey;

      if (!isReady && anchorChatTitle !== activeChatInLayoutTitle) {
        // В данном случае делается отступ
        //    так как необходимо подождать пока анимация перехода между чатов закончится,
        //    * Время анимации лежит в var(--transition-standard-out) и равно значению 0.25s
        await new Promise(res => setTimeout(res, 250 + 50));

        if (!activeChatInLayoutTitle || !document.querySelector(S__CHAT_CONTAINER_HAS_TWO_CAHT_TABS_CHECKER)) {
          activeChatInLayoutTitle = await waitElement(S__MESSAGES_LAYOUT_CHAT_TITLE, 8000).then((ele)=>ele.innerText).catch(() => "");
        } else {
          const closeBtn = await waitElement(S__CLOSE_CURRENT_CHAT_BTN, 8000).catch(() => null);
          prevUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 1000)
            .then(ele => ele?.parentNode.innerHTML)
            .catch(() => "");

          if (closeBtn) {
            await runEventAsUser({type: "nativeClick", selector: S__CLOSE_CURRENT_CHAT_BTN});
          }
        }
      }

      currentUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 8000)
        .then(ele => ele?.parentNode.innerHTML)
        .catch(() => null);

      activeChatInLayoutTitle = document.querySelector(S__MESSAGES_LAYOUT_CHAT_TITLE)?.innerText;
      isReady = currentUpdateKey !== prevUpdateKey || anchorChatTitle === activeChatInLayoutTitle;

      if (!isReady && attempt < maxAttempts) {
        return tryOpenChat(attempt + 1);
      }

      return isReady;
    };

    await tryOpenChat();


    /* ------------------
      START: Попытка начать запись экрана
    -------------------*/
    let pageRecording = null;
    // попытка через background (см. вариант B), но если она вернула неудачу — fallback на getDisplayMedia
    const startResp = await new Promise(resolve =>
      chrome.runtime.sendMessage({ cmd: 'startCapture' }, res => resolve(res))
    );
    if (!startResp || !startResp.ok) {
      // FALLBACK: показать диалог "share screen/tab/window"
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        const recordedBlobs = [];
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp8,opus' });

        mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recordedBlobs.push(e.data); };
        mediaRecorder.start(1000);

        pageRecording = { mediaRecorder, stream, recordedBlobs, startTimePoint: performance.now() };
      } catch (err) {
        console.error('getDisplayMedia failed or was cancelled by user', err);
      }
    }

    if (!pageRecording) {alert("FAILED"); return}
    /* ------------------
      START: Попытка начать запись экрана
    -------------------*/

    // Поиск контейнера происходит именно здесь а не перед "Попытка начать запись экрана",
    //    так как благодаря блоку "Попытка начать запись экрана" происходит незаметная задержка пользователя *(ввиде запроса прав)
    //    которая даёт возможность сайту отрендерить актуальный листинг чата
    // Контейнер сделал переменной, так как периодами он может быть утерян,
    //    что требует перезаписи значения переменной
    let scrollableMsgContainer = document.querySelector(S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER);
    if (!scrollableMsgContainer) {
      console.warn("scrollableMsgContainer 410", S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER);
      return;
    }
    const tryRecoveScrollableMsgContainer = ()=> {    
      if (!scrollableMsgContainer.parentNode) {
        let scrollableMsgContainer = document.querySelector(S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER);
        if (!scrollableMsgContainer) {
          console.warn("scrollableMsgContainer 410", S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER);
          return false;
        }
      }
      return true;
    }

    // Обозначения:
    // clientHeight = scrollableMsgContainer.clientHeight
    // скорость: скролл расстояния clientHeight за time = clientHeight / 24 -> значит скорость = 24 px/sec
    const speedPxPerSec = 24;
    let headerOffset = (document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect() || {bottom: document.body.clientHeight * 0.1}).bottom

    let stopRequestedRef = {current: false};
    const loader = createLoader();
    const recalcControlPos = showControl(stopRequestedRef, pageRecording);
    const hideInvisScreen = setSafeInvisScreen();
    const recalcPosFunc = ()=>{
      chatHeaderRect = document.querySelector(S__CHAT_HEADER)?.getBoundingClientRect();
      headerOffset = chatHeaderRect.top + chatHeaderRect.height;
      recalcControlPos(); loader.recalcPos()
    };

    // Данная функция вызывается при достижении конца для скроллинга
    //    Её булевый ответ означает continue?
    const atScrollEndHook = ()=>{return false;}

    const doScroll = async ()=>{
      // Cкроллинг идёт снизу вверх,
      //    так как в стилях css у контейнера стоит "flex-direction: column; align-items: end"

      if (!tryRecoveScrollableMsgContainer()) {
        return
      }
      scrollableMsgContainer.scrollTop = scrollableMsgContainer.scrollHeight - scrollableMsgContainer.clientHeight;

      let lastTime = performance.now();

      while (!stopRequestedRef.current) {
        const now = performance.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        const delta = speedPxPerSec * dt;
        if (!tryRecoveScrollableMsgContainer()) {
          break
        }
        scrollableMsgContainer.scrollTop = Math.max(0, scrollableMsgContainer.scrollTop - delta);

        // Попытка зафектироваться на специальных элемента попадающих в область видимости 
        //    *К таким относяться аудио/видео сообщения кружочки, а так же загружающиеся фото
        for (const [type, selsGroup] of Object.entries(SPECIAL_MESSAGES_SELECTORS)) {
          const elems = Array.from(scrollableMsgContainer.querySelectorAll(selsGroup.curr)).filter((ele)=>!ele.classList.contains(CN__is_MARKED_MEDIA));
          for (const ele of elems) {
            const rect = ele.getBoundingClientRect();
            // Проверим находится ли элемент в зоне видимости контейнера
            const containerRect = scrollableMsgContainer.getBoundingClientRect();
            const isVisible = (true &&
              (rect.bottom > containerRect.top) &&
              (rect.top < containerRect.bottom) &&
              rect.top >= headerOffset
            );
            
            if (isVisible) {
              ele.classList.add(CN__is_MARKED_MEDIA);
              console.log(ele);
              await presentMedia(type, selsGroup, ele, recalcPosFunc);
              // Данный вызов recalcPosFunc обернутый в setTimeout, необходим для того,
              //    чтобы UI был выравнен всегда  
              setTimeout(recalcPosFunc);
              lastTime = performance.now();
            }
          }
        }

        // Здесь идёт проверка на то есть ли ещё сообщения в чате
        //    *Применяется такой способ так как элемент имеет виртуальный скрол
        if (scrollableMsgContainer.scrollTop <= 0) {
          const cont = await atScrollEndHook();
          if (!cont) {
            stopRequestedRef.current = true;
            break;
          } else {
            // если нужно продолжать — можно перепрыгнуть в начало и продолжить
            break;
          }
        }
        // Это просто frame-тротлинг 
        await new Promise(r => requestAnimationFrame(r));
      }
    };
    
    await doScroll();

    /* ------------------
      START: Завершение записи экрана
    -------------------*/
    loader.switchVis(true);
    if (pageRecording) {
      pageRecording.mediaRecorder.stop();
      // Подождём последний ondataavailable
      await new Promise(r => setTimeout(r, 700));
      const blob = new Blob(pageRecording.recordedBlobs, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `screencast_${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      pageRecording.stream.getTracks().forEach(t => t.stop());
    } else {
      // Если был запущен background/offscreen-режим (вариант B), отправим команду остановить запись
      await new Promise(resolve =>
        chrome.runtime.sendMessage({ cmd: 'stopCapture' }, res => resolve(res))
      );
    }
    loader.switchVis(false);
    hideInvisScreen();
    /* ------------------
      START: Завершение записи экрана
    -------------------*/
  }

  // Обработчик сообщения от background для навигации
  chrome.runtime.onMessage.addListener((m, s, sendResp) => {
    if (m.cmd === "navigateTo") {
      try {
        history.pushState({}, "", m.href);
        sendResp({ ok: true });
      } catch(e){ sendResp({ ok: false }); }
    }
  });
  /* ------------------
    END: US "Запись чат"
  -------------------*/
})();
