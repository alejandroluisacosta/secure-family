// The practice games, in the order they are offered. Each game has its own file in games/.
// Plain text only: where part of a sentence stands out, the sentence is stored in parts
// and the view adds the markup.
//
// Game fields:
//   id          unique key for saved progress: never change it
//   slug        the address of the game: #/games/<slug>
//   name, teaser, preview   what the games page shows; in preview.text the second part stands out
//   tag         the label that says this is practice
//   clockLabel  what the scammer's clock says it is counting down to
//   first       the step a game starts with; its screen is also the message shown in the lesson
//   timeout     the step shown when the clock runs out: always a safe ending
//   steps       the story. Each step has:
//     screen    what the drawn phone shows (see src/views/phone.js)
//     title, text
//     choices   [{ label, target }], in order; target is another step
//     clock     true when the scammer is rushing the person
//     ending    'safe' or 'unsafe' instead of choices, with a tag that sums it up
//   phone       the text on the drawn phone. sign: 1 to 4 links a part to that warning sign,
//               and target makes the part tappable when it leads to one of the step's choices
//   brand, brandNote   an invented name that needs explaining, and the note that explains it
//   todo, signs, messages, moral   the lesson; signs[].main marks the most important sign
//
// In Spanish amounts, \u00a0 is a space that keeps the € on the same line as the number.
// In messages (the practice), context says what the person was doing when the message arrived.

import { fakeCharge } from './games/fake-charge.js';
import { accountClosing } from './games/account-closing.js';

export const games = [fakeCharge, accountClosing];

/** Games still to be made, listed on the games page. */
export const comingSoon = [
  { en: 'Your parcel is being held', es: 'Tu paquete está retenido' },
  { en: '“Hi Mum, this is my new number”', es: '«Hola mamá, este es mi número nuevo»' },
  { en: 'Free Wi-Fi at the airport', es: 'Wifi gratis en el aeropuerto' },
];
