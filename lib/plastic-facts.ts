// Globurile din braduti: povesti adevarate si surprinzatoare din medicina si din chirurgia plastica,
// alese sa fie lucruri care de obicei nu se predau la facultate.

export type PlasticFact = {
  id: string
  title: string
  when: string
  text: string
  extra: string
  color: string // culoarea globului
  tag: "Medicină" | "Chirurgie plastică"
}

export const plasticFacts: PlasticFact[] = [
  {
    id: "rogozov",
    title: "Și-a scos singur apendicele",
    when: "Antarctica, 1961",
    text: "Leonid Rogozov, un medic sovietic de 27 de ani, era singurul doctor al unei stații din Antarctica când a făcut apendicită. Nu putea fi evacuat, așa că s-a operat singur, cu anestezie locală, ajutat de doi colegi care îi țineau oglinda și instrumentele.",
    extra: "Operația a durat aproape două ore, cu pauze când simțea că leșină. După două săptămâni era din nou la treabă.",
    color: "#c8102e",
    tag: "Medicină",
  },
  {
    id: "tagliacozzi",
    title: "Nasul crescut din braț",
    when: "Bologna, 1597",
    text: "Gaspare Tagliacozzi refăcea nasuri cu piele de pe brațul pacientului. Lamboul rămânea legat de braț până se prindea pe față, așa că pacientul stătea săptămâni întregi cu brațul bandajat lângă cap.",
    extra: "Statuia lui Tagliacozzi din teatrul anatomic din Bologna îl arată ținând în mână un nas.",
    color: "#2e7d5b",
    tag: "Chirurgie plastică",
  },
  {
    id: "forssmann",
    title: "Cateter în propria inimă",
    when: "Germania, 1929",
    text: "Werner Forssmann, medic rezident de 25 de ani, și-a introdus singur un cateter printr-o venă din braț până în inimă. Apoi a mers pe jos până la radiologie, ca să facă o radiografie care să dovedească asta.",
    extra: "A fost luat în râs și aproape dat afară. În 1956 a primit Premiul Nobel pentru Medicină: cateterismul cardiac salvează azi milioane de vieți.",
    color: "#d4af37",
    tag: "Medicină",
  },
  {
    id: "lipitori",
    title: "Lipitorile din chirurgia modernă",
    when: "SUA, 2004",
    text: "Când un deget sau o ureche reatașată nu își poate scurge sângele, chirurgii plasticieni pun pe ea lipitori. Ele sug sângele în exces, iar în saliva lor se află hirudina, un anticoagulant natural.",
    extra: "În 2004, autoritatea americană a medicamentului a aprobat oficial lipitorile ca dispozitiv medical.",
    color: "#7b2d8e",
    tag: "Chirurgie plastică",
  },
  {
    id: "marshall",
    title: "A băut bacterii ca să aibă dreptate",
    when: "Australia, 1984",
    text: "Nimeni nu credea că ulcerul poate fi cauzat de o bacterie. Ca să demonstreze, medicul Barry Marshall a băut o cultură de Helicobacter pylori și s-a îmbolnăvit de gastrită în câteva zile.",
    extra: "În 2005, Marshall și colegul lui, Robin Warren, au primit Premiul Nobel pentru descoperirea bacteriei.",
    color: "#06d6a0",
    tag: "Medicină",
  },
  {
    id: "deget",
    title: "Degetul de la picior care devine deget mare la mână",
    when: "Anglia, 1968",
    text: "Degetul mare de la mână asigură o parte uriașă din funcțiile mâinii. Când e pierdut, chirurgii îl pot înlocui cu degetul mare de la picior, transferat cu vase și nervi, la microscop.",
    extra: "Primul transfer microchirurgical de acest fel a fost făcut în 1968, în Anglia. Pacienții ajung să scrie, să apuce și să simtă cu noul „deget mare”.",
    color: "#e27396",
    tag: "Chirurgie plastică",
  },
  {
    id: "larsson",
    title: "Omul cu 26 de stimulatoare",
    when: "Stockholm, 1958",
    text: "Arne Larsson a primit, în 1958, primul stimulator cardiac implantat din lume. Primul aparat a funcționat doar câteva ore.",
    extra: "Larsson a trăit până la 86 de ani, a purtat în total 26 de stimulatoare și i-a supraviețuit atât chirurgului, cât și inginerului care inventaseră aparatul.",
    color: "#4cc9f0",
    tag: "Medicină",
  },
  {
    id: "botox",
    title: "Botoxul, descoperit la oftalmologie",
    when: "Vancouver, anii '80 · 1992",
    text: "Toxina botulinică se folosea pentru spasmele pleoapelor. Oftalmoloaga Jean Carruthers a observat că pacienții ei aveau, ca efect secundar, mai puține riduri între sprâncene.",
    extra: "Împreună cu soțul ei, dermatolog, a publicat primul studiu despre folosirea estetică a toxinei, în 1992. Azi e una dintre cele mai frecvente proceduri estetice din lume.",
    color: "#ff8fab",
    tag: "Chirurgie plastică",
  },
  {
    id: "placebo",
    title: "Placebo care funcționează chiar dacă știi",
    when: "Harvard, 2010",
    text: "Într-un studiu, pacienților cu colon iritabil li s-a spus direct că primesc pastile de zahăr, fără nicio substanță activă. Le-au luat și s-au simțit semnificativ mai bine decât cei care n-au primit nimic.",
    extra: "Fenomenul se numește „placebo deschis” și e studiat intens, pentru că sugerează că însuși ritualul tratamentului are efect.",
    color: "#ffd166",
    tag: "Medicină",
  },
  {
    id: "soarece",
    title: "Șoarecele cu o ureche pe spate",
    when: "SUA, 1997",
    text: "Cercetătorii au crescut cartilaj în forma unei urechi umane pe spatele unui șoarece, folosind un schelet biodegradabil și celule de cartilaj. Șoarecele nu era modificat genetic.",
    extra: "Fotografia a făcut înconjurul lumii. Tehnica a deschis drumul ingineriei tisulare, pe care chirurgia plastică o folosește azi în reconstrucții.",
    color: "#b8b8c8",
    tag: "Chirurgie plastică",
  },
  {
    id: "wells",
    title: "Anestezia, descoperită la un spectacol",
    when: "Hartford, 1844",
    text: "Dentistul Horace Wells a fost la un spectacol cu gaz ilariant și a văzut un spectator lovindu-se grav la picior fără să simtă durerea. A doua zi și-a scos o măsea sub efectul gazului.",
    extra: "Nu a simțit nimic. A fost unul dintre primii pași spre anestezia din medicina modernă.",
    color: "#3a6ea5",
    tag: "Medicină",
  },
  {
    id: "gillies",
    title: "Harold Gillies și fețele soldaților",
    when: "Primul Război Mondial",
    text: "Considerat părintele chirurgiei plastice moderne, Gillies a reconstruit fețele a mii de soldați răniți în tranșee, la un spital special de lângă Londra.",
    extra: "A inventat lamboul tubular: un tub de piele care rămânea legat de corp și se muta treptat, ca să ajungă viu acolo unde era nevoie de el.",
    color: "#c8102e",
    tag: "Chirurgie plastică",
  },
  {
    id: "caduceu",
    title: "Toiagul cu doi șerpi",
    when: "Grecia antică · SUA, 1902",
    text: "Simbolul clasic al medicinei este toiagul lui Asclepios, zeul vindecării: un toiag cu un singur șarpe. Caduceul, cu doi șerpi și aripi, era de fapt toiagul lui Hermes, zeul comerțului și al călătorilor.",
    extra: "Caduceul a ajuns simbol medical mai ales după ce serviciul medical al armatei americane l-a adoptat, în 1902. De atunci, cele două simboluri se confundă des.",
    color: "#d4af37",
    tag: "Medicină",
  },
  {
    id: "fata",
    title: "Primul transplant de față",
    when: "Amiens, 2005 · Spania, 2010",
    text: "În 2005, în Franța, s-a făcut primul transplant parțial de față din lume: nasul, buzele și bărbia unei paciente au fost înlocuite cu țesut de la un donator.",
    extra: "Primul transplant complet de față a fost realizat în 2010, în Spania, la Barcelona.",
    color: "#06d6a0",
    tag: "Chirurgie plastică",
  },
]
