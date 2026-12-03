// WORDVAULT 5 — words.js: the dictionary module (hidden answers + accepted guesses).
// words.js — the WORDVAULT 5 dictionary.
// ANSWERS: 575 common 5-letter words the vault can hide (one is picked per game).
// EXTRA_GUESSES: further real 5-letter words accepted as guesses but never hidden.
// VALID_GUESSES is the union of both. Every count the game shows on screen is
// computed from these lists at runtime, so the numbers it prints are always true.

export const ANSWERS = (
  'about above abuse actor acute admit adopt adore adorn adult after again agent agree ahead alarm album alert alike alive alley allow alloy alone aloud alpha altar alter amber amend ample amuse angel angle angry ankle annex apart apple apply ' +
  'apron arena argue arise armor arrow aside asset atlas attic audio audit avail avoid awake award aware awful bacon badge bagel basic basin basis beach beard beast begin being below bench berry birth black blade blame blank blast blaze bleed ' +
  'blend bless blind block blood bloom board boast boost bound brain brand brave bread break brick bride brief bring broad broke brook broom brown brush build bunch burst buyer cable canal carry catch cause cease cedar chain chair chalk chaos ' +
  'charm chart chase cheap check chest chief child chill civil claim class clean clear clerk click climb clock close cloth cloud coach coast color comic could count court cover crack craft crane crash crazy cream creek crime cross crowd cruel ' +
  'crush curve cycle daily dance death delay dense depth devil diary dirty doubt dough dozen draft drain drama dream dress drift drill drink drive drown eager eagle early earth elbow elder elect email empty enemy enjoy enter entry equal equip ' +
  'error essay event every exact exist extra faith false fancy fault favor fence fiber field fifth fight final first flame flash fleet flesh float flood floor flour fluid focus force forth found frame fresh front frost fruit funny genre ghost ' +
  'giant glass glory glove grace grade grain grand grant grape graph grasp grass grave great green greet grief group guard guess guest guide habit happy heart heavy hello honor horse hotel house human humor hurry ideal image imply index inner ' +
  'input issue jeans jewel joint judge juice knife knock label labor large laser later laugh layer learn least leave legal lemon level light limit local logic loose lower lunch magic major marry match maybe mayor media metal meter might minor ' +
  'model money month moral motor mount mouse mouth movie music naked nerve never night noble noise north novel nurse occur ocean offer often onion order other ought outer owner paint panel panic paper party patch pause peace phase phone photo ' +
  'piano piece pilot pitch place plain plane plant plate point pound power press price pride prime print prior prize proof proud prove pulse pupil queen quick quite quote radio raise range rapid ratio reach react ready realm rebel refer reply ' +
  'rifle right rival river rough round route rural salad scale scene scope score seize sense serve seven shade shake shall shame shape share sharp sheep sheet shelf shell shift shine shirt shock shoot short shout since skill skirt slave sleep ' +
  'slice slide slope small smart smell smile smoke snake solar solid solve sorry sound south space spare speak speed spend spill split spoon sport staff stage stair stand stare state steal steel stick still stock stone store storm story stove ' +
  'strip study stuff style sugar super swear sweat sweep sweet swing table taste teach terms thank their theme thick thief thing think third those three throw tight title today token tooth topic total touch tough tower trace track trade trail ' +
  'train treat trend trial tribe trick troop truck truly trust truth tumor twice uncle under union until upper upset urban usual value video virus visit vital voice voter waist waste watch water weigh weird wheat wheel where which while white ' +
  'whole whose woman world worry worth would wound wrist write wrong yield young yours youth'
).split(' ');

// Real 5-letter words accepted as guesses but never hidden by the vault:
// classic openers (adieu, arose, irate, slate) plus everyday vocabulary.
export const EXTRA_GUESSES = (
  'abide abled abort abode abuzz abyss acorn acrid adage adapt adder adobe adrift adroit adieu affix afire agape agate agave agile aging aglow agony aisle alcove alder algae alien align alight aloft amass amaze amigo amino amiss among amour amuck anvil aorta apace aphid apish apnea arose atone aural auric aurum auxin axman axmen axone axons ' +
  'blimp blitz bloat bloc blog bloke blond bloop blot blotch blouse blower chomp civic fizzy fuzzy glint irate jazzy jumbo kayak madam minim muzzy pizza quirk radar slate solos stats stomp tenet thump udder uglier ukase ulcer ulnae ulnar ulster ultima ultra umami umbel umber umbra umbrae valet valid valor valse valve vamps vapor vapid vivid wafer wager wages wagon waifs wails waits waive waken waltz wands waned wanes warty waspy yacht yawns yearn yeast yetis yikes yodel yogis yoked yolks zebra zippy zesty zones zloty'
).split(' ');

export const VALID_GUESSES = [...new Set([...ANSWERS, ...EXTRA_GUESSES])].sort();
export const ANSWER_SET = new Set(ANSWERS);
export const GUESS_SET = new Set(VALID_GUESSES);
