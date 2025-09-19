(async function(){
  console.log("DEBUG");
  

  
  const INJECTED_EMULATIONS_SCRIPT_PATH = "injectedIntoPageScript.js";
  
  // Селекторы данные ниже, созданны способом Array.join при этом 
  //    элементы массивов под одним общим индексом это селекторы для одной общей версии верски ТГ   

  // В данном селекторе необходимо указывать тот элемент который бы содержал в себе все карточки чатов,
  //    включая те которые находяться в других папках
  const S__CHATS_CARDS_CONTAINER = [
    "#LeftColumn, #column-left",
    ".chatlist",
  ].join(", ");
  const S__CHAT_CARD = [
    ".ListItem, .Chat, .chat-item-clickable",
    "chatlist-chat, a[href]"
  ].join(", ");
  const S__CHAT_CONTEXT_MENU_OPTIONS_PARENT_NODE = [
    ".menu-container:has(> .MenuItem), .menu-container *:has(> .MenuItem)",
    "#page-chats .contextmenu"
  ].join(", ");
  const S__MESSAGES_LAYOUT_UPDATE_KEY = [
    ".messages-layout .MiddleHeader .ChatInfo .Avatar:has(~ .info .status:not(&.DotAnimation))",
    ".chat-info .user-title"
  ].join(", ");
  const S__MESSAGES_MOST_RELATIVE_SCROLLABLE_CONTAINER = [
    ".messages-layout .MessageList.custom-scroll",
    "#column-center .chat.active .scrollable"
  ].join(", ");
  // В данной карте должны указываться непосредсвенно сами сообщения
  //    то есть не должно быть такого,
  //    что у сообщения кружочка будет селектор на его cover, а у гс на его duration 
  const SPECIAL_MESSAGES_SELECTORS = {
    "round": '.message-content:has(.message-media-duration)',
    "audio": '.message-content:has(.voice-duration)',
  };

  const CL__INJECTED_BTN = "__tgchba__start_screan_cast_btn";
  
  
  
  (function injectScript(path) {
    const scriptEle = document.createElement("script");
    scriptEle.src = chrome.runtime.getURL(INJECTED_EMULATIONS_SCRIPT_PATH);
    scriptEle.onload = ()=>{scriptEle.remove()};

    (document.head || document.documentElement).appendChild(scriptEle);
  })();

  // Данный метод не будет работать без инжектирования скрипта INJECTED_EMULATIONS_SCRIPT_PATH
  //    сделаного выше в функции injectScript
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
  //    постоянного обновлениясвоего кода для соответсвия актуальному поведению и Api    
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

  // Данный метод "транскрептированое" чатом решением из:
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
      // Кнопка выглядит так:
      /*
          <div role="menuitem" tabindex="0" :class="`MenuItem compact ${CL__INJECTED_BTN}`">
              <i class="icon icon-archive" aria-hidden="true"></i>
              <span class="list-item-ellipsis">Archive</span>
          </div>
      */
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
      //    1) Известно наверника, что текст начинается с заглавной буквы
      //    2) Известно, что может быть, а может и не быть наличие отступа 
      const [icon, text] = btn.innerText.split(/[\n]{0,}[A-ZА-Я]/);
      btn.innerHTML = btn.innerHTML.replace(icon, " ");
      btn.innerHTML = btn.innerHTML.replace(new RegExp(`[A-Z-А-Я]${text}`), "Сделать запись экрана");
    }

    btn.classList.add(CL__INJECTED_BTN);
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      await startScreencastFlow(cardEle);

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
  // Данный слушатель, просто fallback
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
    START: US "Запись чат"
  -------------------*/
  async function startScreencastFlow(cardEl) {
    // найдём селектор ссылки в карточке (пример)
    const anchor = cardEl.querySelector("a") || cardEl;
    const anchorSelector = getUniqueSelector(anchor);
    const prevUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 1000).then((ele)=>ele?.parentNode.innerHTML).catch(()=>"");

    // В данном случае происходит два клика просто с целью проверки гипотезы о том,
    //    что вызов runEventAsUser с type == "nativeNavigateByAnchor"
    //    можно заменить на вызов с type == "nativeClick"
    // TODO: Добавить логирование, частоты вызовав каждого из методов
    let res = await runEventAsUser({type: "nativeClick", selector: anchorSelector});
    if (!res?.ok) {
      res = await runEventAsUser({type: "nativeNavigateByAnchor", selector: anchorSelector});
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

    const currentUpdateKey = await waitElement(S__MESSAGES_LAYOUT_UPDATE_KEY, 8000).then((ele)=>ele?.parentNode.innerHTML).catch(()=>null);
    if (!currentUpdateKey && currentUpdateKey !== prevUpdateKey) {
      console.warn("S__MESSAGES_LAYOUT_UPDATE_KEY 410|304", S__MESSAGES_LAYOUT_UPDATE_KEY);
      return;
    }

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

        pageRecording = { mediaRecorder, stream, recordedBlobs };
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

    let stopRequestedRef = {current: false};

    // Данная функция возвращает длительность паузы в ms (пример)
    const onMediaEncountered = async (ele)=>{
      // Здесь можно прочитать длительность из elem.innerText или вычислить
      // Пример: парсим mm:ss -> seconds
      try {
        const txt = ele.innerText || "";
        const m = txt.trim().match(/(?:(\d+):)?(\d{1,2})$/);
        if (m) {
          const minutes = parseInt(m[1] || "0", 10);
          const seconds = parseInt(m[2] || "0", 10);
          const totalMs = (minutes * 60 + seconds) * 1000;
          return totalMs + 500; // добавим 0.5s запас
        }
      } catch(e){}
      // fallback pause
      return 1500;
    }
    // Данная функция вызывается при достижении конца для скроллинга
    //    Её булевый ответ означает continue?
    const atScrollEndHook = ()=>{
      // пример: спросим API или локальную логику — тут просто возвращаем false (прекратить)
      // Вы можете заменить на любую логику: показать UI, запросить сервер и т.п.
      return false;
    }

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
        for (const sel of Object.values(SPECIAL_MESSAGES_SELECTORS)) {
          const elems = Array.from(scrollableMsgContainer.querySelectorAll(sel));
          for (const ele of elems) {
            const rect = ele.getBoundingClientRect();
            // Проверим находится ли элемент в зоне видимости контейнера
            const containerRect = scrollableMsgContainer.getBoundingClientRect();
            const isVisible = (rect.bottom > containerRect.top) && (rect.top < containerRect.bottom);
            
            if (isVisible) {
              const delay = await onMediaEncountered(ele);
              await new Promise(res=>setTimeout(res, delay));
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
    if (pageRecording) {
      pageRecording.mediaRecorder.stop();
      // подождём последний ondataavailable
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
      // если был запущен background/offscreen-режим (вариант B), отправим команду остановить запись
      await new Promise(resolve =>
        chrome.runtime.sendMessage({ cmd: 'stopCapture' }, res => resolve(res))
      );
    }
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
