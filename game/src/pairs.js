// pairs.js — the BACKWORDS deck: words whose mirror image is another word.
//
// Every entry names the word printed on the card (shown), the word it becomes
// read backwards (flip), and a clue that describes the FLIPPED word, so a card
// can be solved two ways: by reversing the letters in your head, or by solving
// the clue and checking that it mirrors back. The pairs were picked so both
// words are common: the fun is in the flip, not in knowing rare words.
//
// PALINDROMES are the deck's trap cards: they read the same backwards, so the
// flip is the word itself. They are worth double and announced on the card.

// shown -> flip, with a clue for the flip.
export const REVERSALS = [
  { shown: 'STRESSED', clue: 'Sweet treats you eat after dinner' },
  { shown: 'DRAWER', clue: 'What you earn for winning a contest' },
  { shown: 'DIAPER', clue: 'Paid back in full, every cent' },
  { shown: 'EVIL', clue: 'Happening right now, not recorded' },
  { shown: 'LOOP', clue: 'You swim laps in it' },
  { shown: 'DEER', clue: 'A tall grass that grows by ponds' },
  { shown: 'PARTS', clue: 'It holds a bag on your shoulder' },
  { shown: 'TRAP', clue: 'One piece of the whole thing' },
  { shown: 'STAR', clue: 'Rodents that scurry down alleys' },
  { shown: 'WARTS', clue: 'You sip a milkshake through it' },
  { shown: 'LEVER', clue: 'To party loudly and celebrate' },
  { shown: 'LAGER', clue: 'Fit for a king, royal' },
  { shown: 'SLEEP', clue: 'Orange skins you throw away' },
  { shown: 'KEEP', clue: 'One quick secret look' },
  { shown: 'MEET', clue: 'To be packed full, swarming' },
  { shown: 'MOOD', clue: 'The end of the world, in films' },
  { shown: 'FLOW', clue: 'A wild dog that howls at the moon' },
  { shown: 'TIME', clue: 'To give off light or sound' },
  { shown: 'GUNS', clue: 'Warm and cosy, tucked in bed' },
  { shown: 'STAB', clue: 'They hang upside down in caves' },
  { shown: 'BUNS', clue: 'To rudely ignore someone' },
  { shown: 'DIAL', clue: 'What a hen did with the egg' },
  { shown: 'EDIT', clue: 'The sea going in and out' },
  { shown: 'LAMP', clue: 'The flat inside of your hand' },
  { shown: 'GUMS', clue: 'Proud of yourself in an annoying way' },
  { shown: 'NAPS', clue: 'The distance from one end to the other' },
  { shown: 'PANS', clue: 'The crack of a twig breaking' },
  { shown: 'WARD', clue: 'To sketch a picture with a pencil' },
  { shown: 'BARD', clue: 'Dull, plain and colourless' },
  { shown: 'WAR', clue: 'Not cooked at all' },
  { shown: 'TOP', clue: 'You cook soup in it' },
  { shown: 'TON', clue: "The word in 'I can___ do it'" },
  { shown: 'TEN', clue: 'It catches fish in the sea' },
  { shown: 'TAP', clue: 'A gentle touch on the back' },
  { shown: 'TIP', clue: 'The hard stone inside a cherry' },
  { shown: 'NOW', clue: 'Took first place in the race' },
  { shown: 'WAS', clue: 'Looked at with your eyes' },
  { shown: 'EAT', clue: 'A hot drink, often with milk' },
  { shown: 'DOG', clue: 'The one many people pray to' },
  { shown: 'DAM', clue: 'Angry, cross, seeing red' },
  { shown: 'BUS', clue: 'A long sandwich, or a stand-in player' },
  { shown: 'BUT', clue: 'You fill it with water and soak in it' },
  { shown: 'GUT', clue: 'To pull something hard' },
  { shown: 'MAY', clue: 'A sweet orange vegetable, mashed' },
  { shown: 'GAS', clue: 'To droop or sink in the middle' },
  { shown: 'MUG', clue: 'You chew it; it comes in mint' },
  { shown: 'MAR', clue: 'A male sheep with curly horns' },
];

// Palindrome cards: the flip is the word itself. clue describes the word.
export const PALINDROMES = [
  { shown: 'LEVEL', clue: 'Flat and even; also a floor of a building' },
  { shown: 'RADAR', clue: 'It tracks planes crossing the sky' },
  { shown: 'CIVIC', clue: 'To do with a city and its people' },
  { shown: 'KAYAK', clue: 'A slim boat you paddle on both sides' },
  { shown: 'ROTOR', clue: 'The spinning blades on a helicopter' },
  { shown: 'DEED', clue: 'A good act; also the paper that proves a house is yours' },
  { shown: 'PEEP', clue: 'A tiny chirp from a baby chick' },
  { shown: 'TOOT', clue: 'The sound a car horn makes' },
  { shown: 'NOON', clue: "Twelve o'clock in the middle of the day" },
  { shown: 'MADAM', clue: 'A polite title for a woman' },
  { shown: 'SEES', clue: 'Looks at things, with the eyes' },
  { shown: 'TENET', clue: 'A belief that guides how a group acts' },
  { shown: 'WOW', clue: 'What you say when something amazes you' },
  { shown: 'EYE', clue: 'You see with it' },
  { shown: 'POP', clue: 'The bang of a balloon bursting' },
  { shown: 'MOM', clue: 'She raised you and packs your lunch' },
];
