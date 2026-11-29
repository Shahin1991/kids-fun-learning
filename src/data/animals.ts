export interface TapItem {
  id: string;
  label: string;
  emoji: string;
  /** Spoken after the name */
  phrase: string;
  /** Pentatonic step 0-9 so each item has its own pitch */
  color?: string;
  /** Illustration path under /public; emoji is the fallback */
  art?: string;
  /** Recording of the animal's call under /public */
  sound?: string;
}

export const ANIMALS: TapItem[] = [
  { id: "dog", art: "/art/animals/dog.svg", label: "Dog", emoji: "🐶", phrase: "Woof woof!" },
  { id: "cat", art: "/art/animals/cat.svg", sound: "/sounds/animals/cat.m4a", label: "Cat", emoji: "🐱", phrase: "Meow meow!" },
  { id: "cow", art: "/art/animals/cow.svg", sound: "/sounds/animals/cow.m4a", label: "Cow", emoji: "🐮", phrase: "Moo moo!" },
  { id: "duck", art: "/art/animals/duck.svg", sound: "/sounds/animals/duck.m4a", label: "Duck", emoji: "🦆", phrase: "Quack quack!" },
  { id: "pig", art: "/art/animals/pig.svg", sound: "/sounds/animals/pig.m4a", label: "Pig", emoji: "🐷", phrase: "Oink oink!" },
  { id: "sheep", art: "/art/animals/sheep.svg", sound: "/sounds/animals/sheep.m4a", label: "Sheep", emoji: "🐑", phrase: "Baa baa!" },
  { id: "lion", art: "/art/animals/lion.svg", sound: "/sounds/animals/lion.m4a", label: "Lion", emoji: "🦁", phrase: "Roar!" },
  { id: "frog", art: "/art/animals/frog.svg", sound: "/sounds/animals/frog.m4a", label: "Frog", emoji: "🐸", phrase: "Ribbit ribbit!" },
  { id: "horse", art: "/art/animals/horse.svg", sound: "/sounds/animals/horse.m4a", label: "Horse", emoji: "🐴", phrase: "Neigh!" },
  { id: "chick", art: "/art/animals/chick.svg", sound: "/sounds/animals/chick.m4a", label: "Chick", emoji: "🐥", phrase: "Cheep cheep!" },
];
