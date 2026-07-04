import rawLetter from "../carta.txt?raw";

export const welcomeMessage = "Tienes un mensaje especial esperándote...";

export const festiveMessage = "¡Lo lograste! 💕";

const placeholderLetter = `Mi amor,

Todavía no he escrito esta carta, pero cuando lo haga, aquí vas a encontrar todo lo que quiero decirte.

Con todo mi cariño.`;

export const letterText =
  rawLetter.trim().length > 0 ? rawLetter : placeholderLetter;

export const unlockAt = new Date(2026, 6, 4, 18, 0, 0).getTime()
