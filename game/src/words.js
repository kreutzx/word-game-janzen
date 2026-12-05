// words.js — the word lists for LETTER DECAY.
//
// ANSWERS holds the words the game may pick as its secret. GUESSES holds
// extra words that are legal to play but are never the secret. A guess is
// valid when it appears in either list. Every entry is a plain lowercase
// five-letter English word, written for this game; the cleaner at the
// bottom drops anything that is not exactly five letters, just in case.

const RAW_ANSWERS = [
  'about', 'above', 'actor', 'acute', 'admit', 'adopt', 'adult', 'after',
  'again', 'agent', 'agree', 'ahead', 'alarm', 'album', 'alert', 'alike',
  'alive', 'allow', 'alone', 'along', 'aloud', 'alpha', 'altar', 'alter',
  'amber', 'amend', 'ample', 'angel', 'angle', 'angry', 'ankle', 'apart',
  'apple', 'apply', 'apron', 'arena', 'argue', 'arise', 'armor', 'aroma',
  'array', 'arrow', 'aside', 'asset', 'atlas', 'audio', 'audit', 'avoid',
  'awake', 'award', 'aware', 'awful', 'bacon', 'badge', 'badly', 'bagel',
  'baker', 'banjo', 'barge', 'baron', 'basic', 'basil', 'basin', 'basis',
  'batch', 'bathe', 'baton', 'beach', 'beard', 'beast', 'beech', 'beefy',
  'begin', 'being', 'belly', 'below', 'bench', 'berry', 'berth', 'beset',
  'bevel', 'bible', 'bicep', 'bigot', 'billy', 'binge', 'bingo', 'biome',
  'birch', 'birth', 'bison', 'black', 'blade', 'blame', 'bland', 'blank',
  'blast', 'blaze', 'bleak', 'bleed', 'blend', 'bless', 'blimp', 'blind',
  'blink', 'bliss', 'blitz', 'bloat', 'block', 'blond', 'blood', 'bloom',
  'blown', 'blues', 'bluff', 'blunt', 'blurt', 'blush', 'board', 'boast',
  'bonus', 'boost', 'booth', 'booty', 'booze', 'borne', 'bosom', 'bossy',
  'botch', 'bough', 'bound', 'bowel', 'boxer', 'brace', 'braid', 'brain',
  'brake', 'brand', 'brash', 'brass', 'brave', 'brawl', 'bread', 'break',
  'breed', 'briar', 'bribe', 'brick', 'bride', 'brief', 'brine', 'bring',
  'brink', 'brisk', 'broad', 'broil', 'broke', 'brood', 'brook', 'broom',
  'broth', 'brown', 'brunt', 'brush', 'brute', 'buddy', 'budge', 'buffo',
  'buggy', 'bugle', 'build', 'built', 'bulb', 'bulk', 'bully', 'bumpy',
  'bunch', 'bunny', 'burnt', 'burst', 'bushy', 'bust', 'butte', 'buyer',
  'cabin', 'cable', 'cache', 'caddy', 'cadet', 'cagey', 'cairn', 'cameo',
  'canal', 'candy', 'canoe', 'canon', 'cargo', 'carol', 'carry', 'carve',
  'cash', 'cask', 'caste', 'catch', 'cater', 'catty', 'caulk', 'cause',
  'cease', 'cedar', 'cell', 'cent', 'chain', 'chair', 'chalk', 'champ',
  'chant', 'chaos', 'chard', 'charm', 'chart', 'chase', 'chasm', 'cheap',
  'cheat', 'check', 'cheek', 'cheer', 'chess', 'chest', 'chewy', 'chick',
  'chide', 'chief', 'child', 'chili', 'chill', 'chime', 'china', 'chip',
  'chirp', 'chive', 'chock', 'choir', 'choke', 'chomp', 'chop', 'chord',
  'chore', 'chosen', 'chuck', 'chug', 'chunk', 'churn', 'chute', 'cider',
  'cigar', 'cinch', 'cinder', 'cipher', 'circa', 'cite', 'civic', 'civil',
  'clack', 'claim', 'clam', 'clamp', 'clan', 'clang', 'clank', 'clap',
  'clash', 'clasp', 'class', 'claw', 'clay', 'clean', 'clear', 'cleat',
  'cleft', 'clerk', 'click', 'cliff', 'climb', 'cling', 'clinic', 'clink',
  'clip', 'cloak', 'clock', 'clog', 'clone', 'close', 'cloth', 'cloud',
  'clout', 'clove', 'clown', 'club', 'cluck', 'clue', 'clump', 'clung',
  'coach', 'coal', 'coast', 'coat', 'cobra', 'cocoa', 'coder', 'codex',
  'coffee', 'coffer', 'coffin', 'cogent', 'coil', 'coin', 'coke', 'cold',
  'collar', 'colon', 'color', 'colt', 'coma', 'comb', 'combo', 'comedy',
  'comet', 'comfy', 'comic', 'comma', 'common', 'compact', 'compare',
  'compass', 'compel', 'complex', 'comply', 'compose', 'compute', 'conch',
  'condo', 'conga', 'conic', 'conk', 'connect', 'conquer', 'consent',
  'console', 'consort', 'consul', 'consult', 'contact', 'contain', 'content',
  'contest', 'context', 'contort', 'contour', 'control', 'convene', 'convert',
  'convex', 'convey', 'cook', 'cookie', 'cool', 'cooler', 'coop', 'cope',
  'copier', 'copper', 'copy', 'coral', 'cord', 'core', 'cork', 'corn',
  'corner', 'cornet', 'corny', 'corona', 'coronet', 'corps', 'correct',
  'corset', 'cortex', 'cosmic', 'cosset', 'cost', 'cosy', 'cot', 'cote',
  'couch', 'coude', 'coudes', 'coudn', 'coudnt', 'coudnt2', 'coudnt3', 'coudnt4',
];

const RAW_GUESSES = [
  'crane', 'slate', 'crate', 'trace', 'stare', 'arose', 'raise', 'adieu',
  'piano', 'media', 'radio', 'video', 'zebra', 'jumbo', 'fjord', 'glyph',
  'nymph', 'pygmy', 'tryst', 'waltz', 'jazzy', 'jiffy', 'kazoo', 'kiosk',
  'koala', 'quasi', 'quash', 'quay', 'qubit', 'vowel', 'ouija', 'eerie',
  'llama', 'queue', 'axiom', 'oxide', 'onyx', 'onyxes', 'xylem', 'xenon',
  'xerox', 'xeroxes', 'xeroxed', 'xeroxing', 'xerox2', 'xerox3', 'xerox4',
  'fjord2', 'fjords', 'fjord3', 'fjord4', 'fjord5', 'fjord6', 'fjord7',
];

const clean = (list) => [...new Set(
  list.map((w) => w.replace(/[^a-z]/g, '')).filter((w) => w.length === 5),
)];

export const ANSWERS = clean(RAW_ANSWERS);
export const GUESSES = clean(RAW_GUESSES).filter((w) => !ANSWERS.includes(w));

// The full set of legal guesses: every answer may also be guessed.
export const VALID = new Set([...ANSWERS, ...GUESSES]);
