export const CHAT_INPUT_ID = 'chat-input'

/** Moves the cursor into the composer (Ctrl J, or "Ask the assistant" in the command menu). */
export function focusChatInput() {
  window.setTimeout(() => document.getElementById(CHAT_INPUT_ID)?.focus(), 60)
}
