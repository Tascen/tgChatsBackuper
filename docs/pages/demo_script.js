const style = document.createElement("style");
style.innerHTML = `
nav#folders-tabs > *:not(:nth-child(2)) .text-super {filter: blur(8px)}

.chatlist .chatlist-chat .avatar > *,
.chatlist a[href] .avatar > *,
.avatar > * {
  display: none
}

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .row-title,
.chatlist a[href]:not(a[href*='3079521444']) .row-title,

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .row-subtitle,
.chatlist a[href]:not(a[href*='3079521444']) .row-subtitle,

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .message-time,
.chatlist a[href]:not(a[href*='3079521444']) .message-time {
  filter: blur(8px);
  position: relative;
}

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .row-title::after,
.chatlist a[href]:not(a[href*='3079521444']) .row-title::after,

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .row-subtitle::after,
.chatlist a[href]:not(a[href*='3079521444']) .row-subtitle::after,

.chatlist .chatlist-chat:not(a[href*='3079521444']):not(:has(a[href*='3079521444'])) .message-time::after,
.chatlist a[href]:not(a[href*='3079521444']) .message-time::after {
  content: '5^db$5^db$5^$5b$' !important;
  all: inherit;
  color: var(--primary-text-color, white) !important;
  position: absolute;
  top: 0;
  left: 0;
}


.chatlist .chatlist-chat[href='#-3079521444'] .row-title .peer-title,
.chatlist a[href='#-3079521444'] .row-title .peer-title,
.chat-info .user-title,
.name .peer-title,
.media-viewer-name .peer-title,
.pinned-audio-title .peer-title {
  color: transparent;
}

.chatlist .chatlist-chat[href='#-3079521444'] .dialog-subtitle-span:has(.peer-title),
.chatlist a[href='#-3079521444'] .dialog-subtitle-span:has(.peer-title)

.chatlist .chatlist-chat[href='#-3079521444'] .dialog-subtitle-span:has(.peer-title) ~ *:not(:nth-last-child(1)),
.chatlist a[href='#-3079521444'] .dialog-subtitle-span:has(.peer-title) ~ *:not(:nth-last-child(1)) {
  display: none
}
.chatlist .chatlist-chat[href='#-3079521444'] .row-title .peer-title::after,
.chatlist a[href='#-3079521444'] .row-title .peer-title::after,
.chat-info .user-title::after,
.media-viewer-name .peer-title::after,
.pinned-audio-title .peer-title::after {
  content: '5^db$@b 04_3##52d' !important;
  all: inherit;
  color: var(--primary-text-color, white) !important;
  margin-top: -1.5em;
}
.chat-info .user-title,
.media-viewer-name .peer-title,
.pinned-audio-title .peer-title {
  position: relative;
}
.media-viewer-name .peer-title::after,
.pinned-audio-title .peer-title::after,
.chat-info .user-title::after {
  margin-top: 0px !important;
  left: 0;
  position: absolute;
}
.name .peer-title::after {
  content: '5^db$@b 04_3##52d' !important;
  all: inherit;
  color: rgb(var(--peer-color-rgb, var(--primary-color-rgb))) !important;
  margin-top: -1.5em;
}
`
document.head.appendChild(style);