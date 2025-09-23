// Данный файл это инжектируемый скрипт, созданый для
//    получения доступа к, заблокированым для расширения, методам
//    что даёт возможность обойти защиту от эмуляции пользовательских событий
(() => { 
  window.__g__tgchba_injected = {
    nativeClick: (selector/*: Parameters<typeof document.querySelector>[0]*/)/*: {ok: boolean, reason: string} */ => {
      const ele = document.querySelector(selector);

      if (!ele) {return {ok: false, reason: "no-element"}; }

      // Вызов нескольких событий необходим
      //    для максимально достоверной эмуляции пользовательских действий 
      ele.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window }));
      ele.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window }));
      ele.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));

      return {ok: true};
    },
    nativeNavigateByAnchor: (anchorSelector/*: Parameters<typeof document.querySelector>[0]*/)/*: {ok: boolean, reason: string} */ => {
      const aEle = document.querySelector(anchorSelector);

      if (!aEle) {return {ok: false, reason: "no-anchor"};}

      // // В отличии от метода nativeClick в этом методе происходит простой клик
      // //    так как, по неизвестным причинам в тг у ссылок нет настолько скрупулёзной проверки событий клика
      // //    *Собсвенно метод click у тэга "а" также не заблокирован
      // aEle.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window}));
      
      // Успешный вызов history.pushState возможен только после эмуляции клика 
      try {
        const href = aEle.getAttribute("href");
        href && history.pushState({}, "", href);
      } catch (err) {
        return {ok: false, reason: err.message};
      }

      return {ok: true};
    }
  };

  // слушаем команды через postMessage
  window.addEventListener("message", (event) => {
    if (!event.data || event.data.__is__tgchba_cmd === undefined) {return}
    
    const cmd/*: {type: keyof typeof window.__g__tgchba_injected, selector: string}*/ = event.data;
    
    const __tgchba_result = window.__g__tgchba_injected[cmd.type](cmd.selector);
    window.postMessage(
      {__tgchba_result, id: cmd.id},
      "*"
    );
  });
})();
