export const levelBands = [
  { start:1,end:20,title:"Fonaments ortogràfics",focus:"Accents habituals, vocals, consonants i errors freqüents" },
  { start:21,end:40,title:"Norma i puntuació",focus:"Accents diacrítics, apostrofació, contraccions i puntuació" },
  { start:41,end:60,title:"Grafies complexes",focus:"B/V, G/J, X/IX, S/SS/C/Ç i la H" },
  { start:61,end:80,title:"Morfologia pronominal",focus:"Pronoms febles, combinacions i formes verbals" },
  { start:81,end:100,title:"Sintaxi i text",focus:"Morfologia, sintaxi, concordança i connectors" },
  { start:101,end:120,title:"Oracions complexes",focus:"Subordinades, puntuació avançada i sistematització gramatical" },
  { start:121,end:140,title:"Lèxic i precisió",focus:"Interferències del castellà, barbarismes i lèxic precís" },
  { start:141,end:160,title:"Registre acadèmic",focus:"Textos formals, cohesió i coherència" },
  { start:161,end:180,title:"Text argumentatiu",focus:"Raonament, vocabulari avançat i construccions complexes" },
  { start:181,end:200,title:"Domini avançat",focus:"Revisió integral i textos exigents orientats a les PAU" }
];

export const curriculum = Array.from({length:200},(_,i)=>{
  const level=i+1;
  const band=levelBands.find(b=>level>=b.start&&level<=b.end);
  const within=level-band.start+1;
  return {level,title:band.title,objective:within%5===0?`Integrar i revisar ${band.focus.toLocaleLowerCase("ca")} en un text elaborat.`:`Practicar ${band.focus.toLocaleLowerCase("ca")} amb exemples contextualitzats.`,difficulty:Math.min(5,1+Math.floor((level-1)/40)),xp:40+Math.floor(level*1.5),required:level===1?0:70+Math.min(20,Math.floor(level/10))};
});

export const dictations=[
 {id:"d1",level:3,title:"El matí al mercat",speed:.9,text:"Ahir al matí vaig anar al mercat. Les parades estaven ben assortides i vaig comprar cireres, pomes i pa de pagès.",explanation:"Repassa els articles, les contraccions i l’apòstrof davant vocal."},
 {id:"d2",level:12,title:"Una bicicleta compartida",speed:.82,text:"Cada dia, en Pau duu la bicicleta a classe. Si plou, deixa els llibres al banc i l’agafa quan acaba.",explanation:"Atenció a les formes del verb dur, a l’apòstrof i a les combinacions pronominals."},
 {id:"d3",level:27,title:"La decisió",speed:.78,text:"No sé si m’agrada més la novel·la històrica o el relat contemporani. De totes maneres, avui en parlaré amb la professora.",explanation:"Accents diacrítics, apòstrofs i vocabulari formal."},
 {id:"d4",level:48,title:"Camins d’hivern",speed:.72,text:"El jutge va comunicar una resolució inesperada després de revisar els expedients.",explanation:"Dificultats gràfiques amb G/J i paraules derivades."},
 {id:"d5",level:75,title:"Tot plegat",speed:.68,text:"Si volen que els ajudem, els hi podem explicar com ho hem fet. No ens és difícil donar-los suport.",explanation:"Col·locació i combinació dels pronoms febles."},
 {id:"d6",level:105,title:"Memòria i ciutat",speed:.64,text:"Tot i que la modernització pot millorar la vida urbana, no convé oblidar que els espais públics també han de conservar la memòria col·lectiva.",explanation:"Subordinades, coordinació i precisió lèxica."},
 {id:"d7",level:145,title:"La cultura científica",speed:.58,text:"Una societat informada ha de promoure l’accés crític al coneixement i evitar que les dades parcials es presentin com a conclusions absolutes.",explanation:"Concordança i registre formal."},
 {id:"d8",level:181,title:"Argumentació contemporània",speed:.52,text:"Si bé l’automatització pot reduir tasques repetitives, cal garantir que l’eficiència no prevalgui sobre la responsabilitat social ni sobre la qualitat educativa.",explanation:"Subordinació, concordança i cohesió en un text acadèmic."}
];

export const completions=[
 {id:"c1",level:2,title:"Les vacances",text:"Aquest estiu vaig viure unes vacances tranquil·les. Cada dia sortia a _____ abans que toqués el despertador.",blanks:["correr"],category:"Verbs",explanation:"‘Correr’ és el verb adequat per a una activitat física habitual."},
 {id:"c2",level:8,title:"La biblioteca",text:"Ahir vaig anar a _____. Hi havia _____ persones i no vaig trobar el llibre que volia.",blanks:["la biblioteca","moltes"],category:"Accentuació",explanation:"Cal l’article definit davant d’un nom conegut i ‘moltes’ ha de concordar amb ‘persones’."},
 {id:"c3",level:24,title:"Accents i apòstrofs",text:"Em _____ que _____ el llibre abans de sortir.",blanks:["va semblar","se’l"],category:"Apostrofació",explanation:"‘Va semblar’ forma un passat perifràstic i ‘se’l’ combina el pronom reflexiu amb l’article definit."},
 {id:"c4",level:51,title:"L’agència",text:"La _____ va preparar un pla amb una agenda _____ i precisa.",blanks:["agència","clara"],category:"G i J",explanation:"‘Agència’ s’escriu amb g davantència i ‘clara’ concorda amb ‘agenda’."},
 {id:"c5",level:65,title:"Pronoms febles",text:"La Maria porta els documents. _____ porta els documents.",blanks:["Ell","Ell"],category:"Pronoms febles",explanation:"El subjecte pot reprendre el nom amb el pronom personal fort ‘Ell’."},
 {id:"c6",level:86,title:"Un enllaç de sentit",text:"La proposta sembla interessant, _____ cal que n’analitzem les conseqüències abans de decidir.",blanks:["però"],category:"Connectors",explanation:"‘Però’ introdueix una oposició o matís."},
 {id:"c7",level:112,title:"Una conclusió raonada",text:"Aquestes dades no permeten afirmar una conclusió definitiva; _____ suggereixen una tendència clara.",blanks:["tot i això"],category:"Puntuació",explanation:"Cal un connector concessiu que relacioni els dos apartats."},
 {id:"c8",level:168,title:"Text argumentatiu",text:"La regulació és necessària, _____ no pot impedir la recerca responsable.",blanks:["però"],category:"Connectors",explanation:"La conjunció adversativa ‘però’ marca la reserva respecte a la primera idea."}
];

export const corrections=[
 {id:"r1",level:1,title:"Una setmana divertida",erroneous:"Avui em tingut un dia molt dificil. No sabia que fer, aixi que he decidit anar a casa.",correct:"Avui he tingut un dia molt difícil. No sabia què fer, així que he decidit anar a casa.",errors:["em","dificil","que","aixi"],explanations:["Cal el verb auxiliar ‘he’ davant del participi ‘tingut’.","L’adjectiu ‘difícil’ porta accent.","Davant d’un verb, ‘què’ porta accent.","La paraula ‘així’ porta accent."],category:"Accentuació"},
 {id:"r2",level:19,title:"La carta",erroneous:"A la festa hi havia molta gent, pero casi ningú va baila.",correct:"A la festa hi havia molta gent, però quasi ningú va ballar.",errors:["pero","casi","baila"],explanations:["‘Però’ porta accent.","És preferible ‘quasi’ i no ‘casi’.","Després de l’auxiliar ‘va’ cal un infinitiu."],category:"Verbs"},
 {id:"r3",level:33,title:"Dos plans diferents",erroneous:"El meu pare es més alt que jo, mes jo tinc mes paciència.",correct:"El meu pare és més alt que jo, però jo tinc més paciència.",errors:["es","mes","mes"],explanations:["El verb ‘és’ porta accent.","Cal ‘però’ per introduir l’oposició.","En comparació o quantitat, ‘més’ porta accent."],category:"Accents diacrítics"},
 {id:"r4",level:58,title:"Una excursió",erroneous:"Hem fet una excursió peró hem de tornat abans.",correct:"Hem fet una excursió, però hem tornat abans.",errors:["peró","de tornat"],explanations:["‘Però’ porta accent.","Després d’un auxiliar no cal la preposició ‘de’."],category:"Verbs"},
 {id:"r5",level:92,title:"La recerca",erroneous:"Els resultats, que van sorprendre a la comunitat científica, indiquen que cal aprofundir.",correct:"Els resultats, que van sorprendre la comunitat científica, indiquen que cal aprofundir.",errors:["sorprendre a"],explanations:["El verb ‘sorprendre’ és transitiu i no necessita la preposició ‘a’."],category:"Interferències"},
 {id:"r6",level:133,title:"Una decisió responsable",erroneous:"D’acord amb el informe, la empresa ha realitzat una serie de mesures efectives.",correct:"D’acord amb l’informe, la empresa ha aplicat una sèrie de mesures efectives.",errors:["el informe","realitzat","serie"],explanations:["Davant de consonant, ‘informe’ és masculí i l’article és ‘l’.","‘Aplicar’ és més precís que ‘realitzar’ en aquest context.","‘Sèrie’ s’escriu amb accent."],category:"Lèxic"},
 {id:"r7",level:177,title:"Ciutadania i tecnologia",erroneous:"Encara que les noves tecnologies poden resultar utiles, no son neutrals i requereixen una regulació cuidadosa.",correct:"Encara que les noves tecnologies poden resultar útils, no són neutrals i requereixen una regulació acurada.",errors:["utiles","son","cuidadosa"],explanations:["‘Útils’ porta accent i concorda en plural.","El verb ‘són’ porta accent diacrític.","‘Acurada’ és més natural que ‘cuidadosa’ en aquest registre."],category:"Interferències"}
];

export const reviewTopics=[
 {id:"accentuation",title:"Accentuació",icon:"Á",level:1,norm:"S’accentuen les paraules segons les regles generals d’accentuació i les excepcions de dièresi, diftongs i alguns homògrafs.",correct:["difícil","música","paraigua"],incorrect:["dificil","musica","paraigua"],errors:"Confondre la síl·laba tònica o ometre l’accent obert/clos.",exercise:"Quina forma és correcta: “cafè” o “cafe”?"},
 {id:"diacritics",title:"Accents diacrítics",icon:"é",level:21,norm:"Alguns mots homòfons es diferencien gràficament per l’accent diacrític.",correct:["més / mes","bé / be","sí / si"],incorrect:["mes / més quan significa quantitat","be / bé","si / sí"],errors:"Aplicar l’accent per criteris fonètics i no per categoria gramatical.",exercise:"Completeu: «Vull ____ temps per pensar.»"},
 {id:"apostrophe",title:"Apostrofació",icon:"’",level:21,norm:"S’apostrofa l’article o el pronom davant de vocal o h, segons les regles del mot següent i el registre oral.",correct:["l’àvia","l’hora","la història"],incorrect:["la’àvia","l’història"],errors:"Apostrofar davant una h muda o conservar articles quan cal l’el·lisió.",exercise:"Trieu: «l’illa» o «la illa»."},
 {id:"b-v",title:"B i V",icon:"B",level:41,norm:"Les grafies b i v segueixen regles morfològiques i lèxiques; s’han de contrastar les famílies i conjugacions.",correct:["beure","tenir","vam"],incorrect:["veure per beure","tindre"],errors:"Aplicar les grafies del castellà sense contrastar la forma catalana.",exercise:"Escriu la forma verbal correcta: «hem ____ un llibre» (beure)."},
 {id:"pronouns",title:"Pronoms febles",icon:"ho",level:61,norm:"Els pronoms febles substitueixen complements i adopten diferents formes segons la posició i el complement.",correct:["La nena el mira.","N’hi porta.","Els ho explica."],incorrect:["Li vaig veure","Els hi dona"],errors:"Confondre complement directe i indirecte o col·locar malament el pronom.",exercise:"Substitueix «els llibres»: «La Marta ___ porta.»"},
 {id:"verbs",title:"Verbs",icon:"VER",level:61,norm:"Les conjugacions catalanes inclouen variacions temàtiques i formes compostes que cal aplicar segons el verb.",correct:["corregir","havent corregit","vaig corregir"],incorrect:["corregir-se confusions","vaig corregir (present)"],errors:"Barrejar conjugacions, usar l’infinitiu després d’auxiliars incorrectes o confondre passat perifràstic i perfet.",exercise:"Completa: «Aquest matí he _____ la redacció.»"},
 {id:"punctuation",title:"Puntuació",icon:".",level:81,norm:"Els signes separen unitats i indiquen relacions; cal evitar puntuació excessiva i respectar els incisos i les subordinades.",correct:["Per això, hem canviat el pla.","La proposta —segons els experts— és viable."],incorrect:["Per això hem, canviat el pla.","La proposta, segons els experts és viable."],errors:"Usar la coma entre subjecte i verb o repetir punts i comes sense necessitat.",exercise:"Puntua: «Tot i això les dades no són concloents»."},
 {id:"interference",title:"Interferències",icon:"≠",level:121,norm:"Cal preferir les formes catalanes i expressions adequades al context, sense traduir expressions fixes literalment.",correct:["realitzar una activitat","tenir en compte","d’acord amb"],incorrect:["hacer una actividad","tener en cuenta","de acuerdo con"],errors:"Usar préstecs, calcs semàntics o falsos amics del castellà.",exercise:"Substitueix «realitzar una compra» per una expressió més natural si cal."}
];
