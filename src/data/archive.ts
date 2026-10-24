// Archival photographs of input devices from open collections (Wikimedia Commons).
// They show the history around the tests, never this site's own product. Every one is credited
// where it appears (ArchivePhoto renders the credit). Source records: src/assets/archive/credits.json.
import type { ImageMetadata } from 'astro';
import newton from '../assets/archive/newton-messagepad.jpg';
import plato from '../assets/archive/plato-terminal.jpg';
import shure from '../assets/archive/shure-55s-microphone.jpg';
import horn from '../assets/archive/horn-loudspeaker.jpg';
import modelM from '../assets/archive/ibm-model-m-keyboard.jpg';
import engelbart from '../assets/archive/engelbart-mouse.jpg';
import atari from '../assets/archive/atari-joystick.jpg';
import palm from '../assets/archive/palmpilot-wooden-model.jpg';

export interface ArchivePhoto {
  src: ImageMetadata;
  alt: string;
  /** Short caption shown under the picture. */
  caption: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** CSS object-position for the circle crop. */
  focus?: string;
}

export const archive = {
  newton: {
    src: newton,
    alt: 'An Apple Newton MessagePad 100 with its stylus, a sketch of a circle and triangle on its greenish screen',
    caption: 'Apple Newton MessagePad, 1993, an early pen touchscreen.',
    title: 'Apple Newton MessagePad 100 with stylus',
    author: 'Felix Winkelnkemper',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=77973049',
    focus: '55% 40%',
  },
  plato: {
    src: plato,
    alt: 'A PLATO III terminal keyboard set in a wooden case, with a handwritten museum tag',
    caption: 'PLATO III terminal keyboard, Computer History Museum.',
    title: 'PLATO 1, secret hardware archive, Computer History Museum, Mountain View, California, USA',
    author: 'Cory Doctorow',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=97321966',
    focus: '50% 60%',
  },
  shure: {
    src: shure,
    alt: 'A chrome Shure 55S dynamic microphone with a slotted grille',
    caption: 'Shure 55S dynamic microphone, from the 1950s.',
    title: 'Shure mikrofon 55S',
    author: 'Holger Ellgaard',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=5706078',
    focus: '50% 35%',
  },
  horn: {
    src: horn,
    alt: 'A pole of horn loudspeakers pointing in different directions against a blue sky',
    caption: 'Horn loudspeakers, each one a single channel.',
    title: 'Hornloudspeaker',
    author: 'Superbass',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=1258095',
    focus: '50% 45%',
  },
  modelM: {
    src: modelM,
    alt: 'An IBM Model M space saver keyboard on a wooden desk',
    caption: 'IBM Model M keyboard, buckling-spring keys.',
    title: 'Blake Patterson IBM Model M Keyboard space saver 1',
    author: 'Blake Patterson',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=30433758',
    focus: '45% 60%',
  },
  engelbart: {
    src: engelbart,
    alt: 'A replica of the first computer mouse: a wooden block with one red button and a braided cable',
    caption: 'Replica of the first mouse, Engelbart and English, 1964.',
    title: 'Replica of prototype Engelbart mouse, circa 1964, Computer History Museum',
    author: 'The wub',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=158377030',
    focus: '28% 55%',
  },
  atari: {
    src: atari,
    alt: 'A grey Atari XE joystick with a black stick and one red fire button',
    caption: 'Atari XE joystick, 1987.',
    title: 'Atari XE joystick (colour restored)',
    author: 'Bilby',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=39150116',
    focus: '50% 55%',
  },
  palm: {
    src: palm,
    alt: "Jeff Hawkins' wooden PalmPilot model with a printed calendar screen and a chopstick stylus, in a museum case",
    caption: 'The wooden PalmPilot model Jeff Hawkins carried in 1995 to test touch tasks.',
    title: "Jeff Hawkins' Wooden PalmPilot Model",
    author: 'Atomic Taco',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/w/index.php?curid=76083342',
    focus: '50% 32%',
  },
} satisfies Record<string, ArchivePhoto>;

export type ArchiveKey = keyof typeof archive;
