export interface ArabicLetter {
  letter: string
  name: string
  translit: string
  group: string
}

export interface ArabicWord {
  arabic: string
  translit: string
  slovak: string
  context: string
}

export const ARABIC_LETTERS: ArabicLetter[] = [
  { letter: 'ا', name: 'alif',       translit: 'a',  group: 'základné' },
  { letter: 'ب', name: 'baa',        translit: 'b',  group: 'základné' },
  { letter: 'ت', name: 'taa',        translit: 't',  group: 'základné' },
  { letter: 'ث', name: 'thaa',       translit: 'th', group: 'základné' },
  { letter: 'ج', name: 'jiim',       translit: 'j',  group: 'základné' },
  { letter: 'ح', name: 'haa',        translit: 'ħ',  group: 'základné' },
  { letter: 'خ', name: 'khaa',       translit: 'kh', group: 'základné' },
  { letter: 'د', name: 'daal',       translit: 'd',  group: 'základné' },
  { letter: 'ذ', name: 'dhaal',      translit: 'dh', group: 'základné' },
  { letter: 'ر', name: 'raa',        translit: 'r',  group: 'základné' },
  { letter: 'ز', name: 'zayn',       translit: 'z',  group: 'základné' },
  { letter: 'س', name: 'siin',       translit: 's',  group: 'základné' },
  { letter: 'ش', name: 'shiin',      translit: 'sh', group: 'základné' },
  { letter: 'ص', name: 'saad',       translit: 'ṣ',  group: 'emfatické' },
  { letter: 'ض', name: 'daad',       translit: 'ḍ',  group: 'emfatické' },
  { letter: 'ط', name: 'taa',        translit: 'ṭ',  group: 'emfatické' },
  { letter: 'ظ', name: 'zhaa',       translit: 'ẓ',  group: 'emfatické' },
  { letter: 'ع', name: 'ayn',        translit: "ʿ",  group: 'hrdlové' },
  { letter: 'غ', name: 'ghayn',      translit: 'gh', group: 'hrdlové' },
  { letter: 'ف', name: 'faa',        translit: 'f',  group: 'základné' },
  { letter: 'ق', name: 'qaaf',       translit: 'q',  group: 'hrdlové' },
  { letter: 'ك', name: 'kaaf',       translit: 'k',  group: 'základné' },
  { letter: 'ل', name: 'laam',       translit: 'l',  group: 'základné' },
  { letter: 'م', name: 'miim',       translit: 'm',  group: 'základné' },
  { letter: 'ن', name: 'nuun',       translit: 'n',  group: 'základné' },
  { letter: 'ه', name: 'haa',        translit: 'h',  group: 'základné' },
  { letter: 'و', name: 'waaw',       translit: 'w',  group: 'základné' },
  { letter: 'ي', name: 'yaa',        translit: 'y',  group: 'základné' },
  { letter: 'أ', name: 'alif hamza', translit: 'a',  group: 'špeciálne' },
  { letter: 'ة', name: 'taa marb.',  translit: 'a/t',group: 'špeciálne' },
]

export const LETTER_GROUPS = [...new Set(ARABIC_LETTERS.map(l => l.group))]

export const BUILTIN_WORDS: ArabicWord[] = [
  { arabic:'مرحبا',  translit:'marhaban',  slovak:'Ahoj / Vitaj',          context:'pozdrav'    },
  { arabic:'شكراً',  translit:'shukran',   slovak:'Ďakujem',                context:'zdvorilosť' },
  { arabic:'نعم',    translit:"na'am",     slovak:'Áno',                    context:'základné'   },
  { arabic:'لا',     translit:'laa',       slovak:'Nie',                    context:'základné'   },
  { arabic:'ماء',    translit:"maa'",      slovak:'Voda',                   context:'nápoje'     },
  { arabic:'خبز',    translit:'khubz',     slovak:'Chlieb',                 context:'jedlo'      },
  { arabic:'بيت',    translit:'bayt',      slovak:'Dom',                    context:'miesto'     },
  { arabic:'كتاب',   translit:'kitaab',    slovak:'Kniha',                  context:'predmety'   },
  { arabic:'يوم',    translit:'yawm',      slovak:'Deň',                    context:'čas'        },
  { arabic:'ليل',    translit:'layl',      slovak:'Noc',                    context:'čas'        },
  { arabic:'أم',     translit:'umm',       slovak:'Mama',                   context:'rodina'     },
  { arabic:'أب',     translit:'ab',        slovak:'Otec',                   context:'rodina'     },
  { arabic:'حب',     translit:'hubb',      slovak:'Láska',                  context:'emócie'     },
  { arabic:'سلام',   translit:'salaam',    slovak:'Mier / Pokoj',           context:'pozdrav'    },
  { arabic:'قمر',    translit:'qamar',     slovak:'Mesiac',                 context:'príroda'    },
  { arabic:'شمس',    translit:'shams',     slovak:'Slnko',                  context:'príroda'    },
  { arabic:'بحر',    translit:'bahr',      slovak:'More',                   context:'príroda'    },
  { arabic:'وقت',    translit:'waqt',      slovak:'Čas',                    context:'abstraktné' },
  { arabic:'صديق',   translit:'sadeeq',    slovak:'Priateľ',                context:'vzťahy'     },
  { arabic:'مدرسة',  translit:'madrasa',   slovak:'Škola',                  context:'vzdelanie'  },
]
