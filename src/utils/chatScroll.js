export function isNearChatBottom(element, threshold = 80) {
  return !element || element.scrollHeight - element.scrollTop - element.clientHeight <= threshold;
}

export function scrollChatToBottom(element) {
  // Deliberately scroll only the message list, never an ancestor or the window.
  if (element) element.scrollTop = element.scrollHeight;
}
