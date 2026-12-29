"use strict";
/* Nadia: Rytm Miasta v6.3 — realistyczny silnik rozmów DM.
   Mega rozbudowany zasób słownictwa: banki fraz per temat, generowanie
   kombinatoryczne (szablony + sloty), rozpoznawanie intencji i tematu
   wiadomości gracza, pamięć rozmowy (tematy, ustalenia, plany), style
   postaci. Wszystkie linie oryginalne, w stylu rozmów z Instagrama,
   bez prywatnych cytatów. Działa w przeglądarce (window.ChatEngine)
   i w Node (module.exports) do testów. */
(function(root){
const pick=(a,rng)=>a[Math.floor((rng||Math.random)()*a.length)];
const norm=s=>String(s||"").toLowerCase()
  .replace(/[ąćęłńóśźż]/g,c=>({"ą":"a","ć":"c","ę":"e","ł":"l","ń":"n","ó":"o","ś":"s","ź":"z","ż":"z"}[c]));

/* ---------- BANKI SŁOWNICTWA (setki fraz, sloty {miejsce} {czas} itd.) ---------- */
const BANK={
greeting:["ej","hej","no cześć","hejka","ej, żyjesz?","o, jesteś","no wreszcie","hej hej","siema","dzień dobry wieczór, zależy jak patrzeć","ej no","oho, kto pisze","hej, co tam u ciebie","no proszę, kto się odezwał"],
howAreYou:["żyję, ledwo ale żyję","u mnie jak zawsze: artia, dzieciaki, kawa","dobrze, tylko trochę zmęczona","spoko, ogarniam dzień po dniu","nie narzekam, a ty?","raz lepiej raz gorzej, dziś raczej lepiej","żyję i nawet się wyspałam, szok","u mnie chaos, ale taki mój ulubiony","dobrze. a u ciebie co słychać, serio pytam","jak zawsze w biegu, ale to lubię"],
work:["w artii dziś był ogień, dzieciaki dały radę","grupa dziś szalała, w dobrym sensie","po zajęciach padam, ale warto","julia znowu ogarnęła grafik lepiej niż ja życie","dzieciaki dziś ogarnęły krok, który ćwiczyłyśmy tydzień","praca jak praca, tylko moje dzieciaki są najlepsze","w studiu dziś pełno ludzi, ledwo się mieszczę z choreo","po zajęciach zawsze jestem głodna jak wilk","instruktorka mode on, prywatnie ledwo żyję","dziś jedna dziewczynka powiedziała że chce być jak ja. prawie płakałam","neon artii i ja, codzienny widok i nadal go lubię","po próbie zawsze mam milion pomysłów na układ","dzieciaki pytają o pokaz częściej niż ja o kawę","w artii czas leci inaczej, godzina jak pięć minut","jak grupa się zgra to aż ciarki mam","dziś poprawiałam ten sam krok dwadzieścia razy i w końcu wszedł","praca z dzieciakami uczy cierpliwości lepiej niż cokolwiek","po zajęciach cisza w studiu jest dziwnie głośna"],
dance:["choreo mam już w głowie, ciało dogoni","ten krok w końcu wszedł, czuję to w kościach","hip-hop to nie taniec, to sposób oddychania","próba jutro i już się stresuję i cieszę naraz","muzyka dziś siadła idealnie pod układ","jak tańczę to nie myślę o niczym innym i to jest piękne","dzieciaki łapią rytm szybciej niż dorośli, serio","nowy układ będzie mocny, czuję to","stopy bolą, serce szczęśliwe, klasyk","na pokazie damy radę, nie ma innej opcji"],
makeup:["kreska dziś wyszła idealna, nie dotykam twarzy do wieczora","czerwona szminka to moja zbroja","makijaż przed zajęciami to rytuał, nie próżność","jak kreska wyjdzie krzywo to dzień jest stracony, takie zasady","złote koła i czerwone usta, więcej mi nie trzeba","testowałam nowy podkład, trzyma się nawet po próbie","rzęsy dziś robią robotę","bez makijażu też jestem sobą, tylko ciszej"],
food:["jestem głodna, ratuj","kawa numer trzy i nie oceniamy","zjadłabym coś dobrego, najlepiej teraz","po zajęciach zawsze mam ochotę na wszystko naraz","śniadanie to mit, kawa to prawda","jak nie zjem to będę niemiła, ostrzegam","marzę o czymś ciepłym i dobrym","jedzenie po treningu smakuje jak nagroda","ktoś tu mówił o jedzeniu? bo ja słucham","głód to mój drugi trener"],
weather:["warszawa dziś ładna, aż chce się chodzić","deszcz znowu, włosy tego nie przeżyją","jak świeci słońce to od razu mam lepszy humor","zimno jak w lodówce, a ja w topie, klasyka","zachód nad wisłą dziś był jak z filmu","pogoda zmienia się szybciej niż moje plany","jak jest ciepło to bulwary wołają","śnieg ładny tylko przez okno, z kawą w ręku"],
warsaw:["bulwary o zachodzie to moje miejsce","metro dziś jechało jak chciało, czyli wolno","centrum wieczorem ma klimat, nie zaprzeczysz","stare miasto zawsze ratuje humor","warszawa jest brzydka i piękna naraz i za to ją lubię","tramwaj, kawa i ludzie, kocham to miasto","nad wisłą zawsze mi się lepiej myśli","łazienki jak trzeba uciec od wszystkiego"],
plans:["musimy się w końcu spotkać, serio","jak masz czas w tym tygodniu to dawaj","plan jest prosty: kawa, spacer, gadanie","nie odkładajmy tego znowu na wieczne nigdy","wybierz dzień, ja się dopasuję","spotkanie po zajęciach brzmi jak plan idealny","jak nie dziś to jutro, ale nie za tydzień","zróbmy coś normalnego, bez wielkich planów"],
joke:["hahaha no nie mogę","przestań, bo się śmieję w miejscu publicznym","jesteś niemożliwy i dobrze ci z tym","to było tak złe że aż dobre","śmieję się i ludzie patrzą, dzięki","no dobra, punkt dla ciebie","nie rozśmieszaj mnie przed zajęciami, muszę być groźna instruktorka","hahaha dokładnie tak"],
support:["hej, oddychaj. ogarniesz to","jestem tu, gadaj ile trzeba","nie musisz być silna cały czas, wiesz?","jak coś to dzwoń, nie pisz. serio","to minie, a ja zostanę, taka umowa","nie jesteś z tym sama, koniec kropka","wiem że ciężko. ale znam cię, dasz radę","pozwól sobie na gorszy dzień, to nie słabość"],
tired:["padam na twarz, ale szczęśliwa","sen to mój plan na wieczór i nie żartuję","zmęczona jak po maratonie, a to tylko dzieciaki","jak zasnę w metrze to obudź mnie na mojej stacji","energia zero, kawa ratuje sytuację","dziś tylko prysznic, łóżko i cisza"],
weekend:["weekend to świętość, nie oddam go pracy","sobota bez planów to najlepszy plan","w weekend śpię do południa i nie przepraszam","niedziela to reset, kawa i długi spacer","weekend z tobą brzmi lepiej niż weekend bez ciebie"],
shopping:["widziałam top, który jest dokładnie mój i teraz o nim myślę","zakupy to terapia, tylko droższa","jak kupię jeszcze jedną rzecz do tańca to oficjalnie mam problem","galeria mnie wzywa, portfel płacze","nowe buty do tańca to inwestycja, nie wydatek"],
health:["gardło mnie boli od krzyczenia do dzieciaków","jak nie piję wody to julia mnie zabija wzrokiem","rozciąganie ratuje mi życie, dosłownie","plecy po próbach mówią dość","dbaj o siebie, bo ja nie zawsze pamiętam o sobie"],
rel:["tęsknię, tak po prostu","jak znikasz bez wieści to się martwię, wiesz o tym","lubię nasze rozmowy, nawet te o niczym","jesteś moją ulubioną osobą do gadania o wszystkim","nie znikaj mi tak, proszę","z tobą nawet cisza jest spoko"],
thanks:["dziękuję, serio","jesteś najlepszy, wiesz?","no i jak tu cię nie lubić","dzięki, uratowałeś mi dzień","doceniam, bardzo"],
bye:["dobra, lecę, odezwę się później","muszę znikać, zajęcia wołają","pisz później, nie znikaj","dobranoc, śpij dobrze","to do później, trzymaj się"],
compliment:["no przestań, rumienię się","dziękuję, miło mi się zrobiło","ty też nie jesteś najgorszy, wiesz?","jak tak mówisz to dzień od razu lepszy","zapamiętam to na gorszy dzień"],
sad:["hej, co się dzieje, gadaj","nie lubię jak jesteś smutna, opowiadaj","jestem, słucham, nie spiesz się","jak chcesz to przyjadę, tylko powiedz","smutek minie, a ja tu jestem"],
money:["oszczędzam na paryż i każda kawa to zdrada planu","czynsz znowu, życie dorosłe jest drogie","jak zarobię na pokazie to odkładam, obiecuję sobie","pieniądze znikają szybciej niż moje siły po próbie"],
questionBack:["a ty co u siebie?","a jak tam u ciebie, serio?","opowiadaj, co nowego","a ty jak się trzymasz?","no dobra, a ty? gadaj","co u ciebie, tylko szczerze"],
filler:["no","właśnie","dokładnie","serio","nie no","wiesz o co chodzi","takie życie","klasyka","no właśnie o to chodzi"],
emoji:["💚","✨","🫶","🔥","💃","☕","🌙","❤️"],
morning:["dzień dobry, kawa już była?","rano to nie moja pora, ale dzieciaki nie pytają","wstałam i już jestem zmęczona, talent","jak rano świeci słońce to jakoś idzie","śniadanie, kawa i można żyć","budzik to mój wróg numer jeden","rano wyglądam jakbym nie spała, bo nie spałam","pierwsza kawa smakuje jak nadzieja"],
night:["nocą warszawa jest inna, cichsza i ładniejsza","po dyżurze/nocy człowiek myśli inaczej","wieczorem zawsze mi się lepiej gada","nie śpię jeszcze, głowa pełna choreografii","nocne rozmowy są najlepsze, wiadomo","jak jest ciemno to neon artii wygląda jak magia"],
music:["ta piosenka chodzi za mną cały dzień","muzyka pod choreo musi mieć to coś","jak beat siada to ciało samo idzie","słucham tego na zapętleniu i nie przepraszam","dobry numer poznasz po tym, że nogi same chodzą","playlista na próbę gotowa, będzie ogień"],
kids:["dzieciaki dziś były jak wulkan energii","jedna dziewczynka tańczy lepiej niż ja w jej wieku","jak dzieciaki się śmieją na zajęciach to wszystko ma sens","małe stopy, wielkie serca, taka moja grupa","uczyć dzieci hip-hopu to najlepsza praca świata, serio","dziś grupa ogarnęła układ i prawie płakałam ze szczęścia"],
city:["tramwaj spóźniony, klasyka warszawy","w metrze dziś tłum jak na koncercie","korek w centrum, jak zawsze o tej porze","warszawa nocą świeci jak scenografia","jak idę przez centrum wieczorem to czuję się jak w filmie","miasto nigdy nie śpi i ja chyba też nie"],
feelings:["dziś mam dobry dzień i nie wiem czemu, ale biorę to","czasem jestem dumna z siebie i to jest miłe uczucie","stres przed pokazem to już mój znak firmowy","jak jestem szczęśliwa to tańczę nawet w kuchni","emocje dziś jak rollercoaster, trzymaj mnie","spokój to luksus, którego uczę się codziennie"],
};
const PLACES=["kawiarnia","bulwary","artia","park","stare miasto","metro","galeria","kino","ławka nad wisłą","u mnie","u ciebie","centrum"];
const FOODS=["kawa","pizza","sushi","burger","sałatka","pierogi","makaron","lody","croissant","herbata"];

/* ---------- STYLE POSTACI ---------- */
const PERSONA={
  nadia:{lower:true,burst:[2,4],emoji:0.35,openers:["ej","no","słuchaj","czekaj","o","dobra"],
    sign:[""," 💚"," ✨"," 🫶"],typo:0.08,
    voice:{greeting:["ej","no cześć","żyjesz?"],meet:["dobra, kiedy i gdzie","jestem za, tylko powiedz kiedy","kawa czy spacer, wybieraj"]}},
  piotrek:{lower:true,burst:[1,2],emoji:0.12,openers:["no","hej","dobra","słuchaj"],
    sign:[""," 🙂"],typo:0.03,
    voice:{greeting:["no cześć","hej, żyjesz?","ej"],meet:["jasne, dawaj. kiedy?","jestem za. wybierz miejsce, ja stawiam kawę","dobra, to umawiamy się konkretnie"]}},
  julia:{lower:false,burst:[1,2],emoji:0.08,openers:["Nadia,","Słuchaj,","Dobra,"],
    sign:[" ✔",""],typo:0.01,
    voice:{greeting:["Cześć Nadia","Hej, jesteś?"],meet:["Dobrze, wpisuję w grafik. Która godzina?","Jasne, tylko potwierdź mi godzinę"]}},
  basia:{lower:true,burst:[2,3],emoji:0.3,openers:["nadiaaa","ej","no","kochana"],
    sign:[" 🔥"," ❤️",""],typo:0.05,
    voice:{greeting:["nadiaaa","ej, żyjesz?"],meet:["TAK. kawa i opowiadasz wszystko","dobra, kiedy, bo już się cieszę"]}},
  oliwia:{lower:true,burst:[1,3],emoji:0.25,openers:["ej","no","słuchaj"],
    sign:[" 💪"," ✨",""],typo:0.04,
    voice:{greeting:["ej","hejka"],meet:["robimy to, po treningu?","jasne, tylko nie przed zajęciami"]}},
  maja:{lower:true,burst:[1,2],emoji:0.15,openers:["nadia","słuchaj","wiesz co"],
    sign:[" ✨",""],typo:0.02,
    voice:{greeting:["hej nadia","ej"],meet:["chętnie. po próbie w czwartek?","dobra, ale chcę ci pokazać nowy krok"]}},
};

/* ---------- ROZPOZNAWANIE INTENCJI I TEMATU ---------- */
const TOPICS=[
  ["meet",/(spotkaj|spotkac|spotkanie|widzimy|zobaczymy|wpadasz|wpadnij|przyjdz|przyjedz|umowmy|umowic)/],
  ["coffee",/(kaw|spacer|herbat|chodzenie|przejsc)/],
  ["sad",/(smutn|placz|zle mi|fatalnie|do dol|depres|samotn|teskni|nie daje rady|wszystko zle)/],
  ["tired",/(zmeczon|padam|sen|spac|wyspac|brak sil|wyczerpan)/],
  ["compliment",/(ladn|piekna|super wygladasz|kocham twoj|najlepsza|uwielbiam cie|jestes super|swietnie)/],
  ["joke",/(haha|hehe|zart|smieszn|lol|xd)/],
  ["work",/(artia|zajecia|dzieciaki|grupa|grafik|prac|instruktork|studio|julia)/],
  ["dance",/(taniec|tancz|choreo|hip-hop|hip hop|krok|proba|pokaz|uklad|rytm)/],
  ["makeup",/(makijaz|kreska|szminka|usta|rzesy|podklad|look)/],
  ["food",/(glodn|jedzenie|jesc|pizza|sushi|burger|obiad|sniadanie|kolacja|pierogi|makaron|lody)/],
  ["weather",/(pogoda|deszcz|slonce|zimno|cieplo|snieg|zachod|wiatr)/],
  ["warsaw",/(warszawa|wisla|bulwary|metro|tramwaj|centrum|stare miasto|lazienki|park)/],
  ["weekend",/(weekend|sobota|niedziela|wolne)/],
  ["shopping",/(zakupy|kupic|galeria|buty|top|ubrania|sklep)/],
  ["health",/(boli|gardlo|plecy|zdrowie|woda|rozciaganie|lekarz|chor)/],
  ["money",/(pieniadze|czynsz|paryz|oszczedzam|drogo|zarobic|wyplata)/],
  ["rel",/(tesknie|kocham cie|lubie cie|znikasz|martwie|przyjaciel|razem)/],
  ["thanks",/(dziekuje|dzieki|wdzieczn)/],
  ["bye",/(dobranoc|lece|muszę|musze isc|do pozniej|pa pa|nara)/],
  ["greeting",/(czesc|hej|siema|ej|dzien dobry|witaj)/],
  ["howAreYou",/(jak tam|co slychac|jak sie masz|co u ciebie|jak leci|jak zycie)/],
];
function analyze(text){
  const t=norm(text);
  const topics=[];
  for(const [name,re] of TOPICS)if(re.test(t))topics.push(name);
  const isQuestion=/\?/.test(text)||/^(czy|jak|co|kiedy|gdzie|dlaczego|ile|kto|ktora|o ktorej)\b/.test(t);
  const timeMatch=t.match(/(?:o\s*)?(\d{1,2})[:.](\d{2})/)||t.match(/o\s+(\d{1,2})\b/);
  const time=timeMatch?(timeMatch[2]?timeMatch[1]+":"+timeMatch[2]:timeMatch[1]+":00"):null;
  const PLACE_STEMS=[["bulwar","bulwary"],["kawiarni","kawiarnia"],["artii","artia"],
    ["parku","park"],["galerii","galeria"],["kinie","kino"],["metrze","metro"],
    ["starym miescie","stare miasto"],["centrum","centrum"],["wisla","bulwary"],
    ["u mnie","u mnie"],["u ciebie","u ciebie"]];
  const place=(PLACE_STEMS.find(([stem])=>t.includes(stem))||[])[1]
    ||PLACES.find(p=>t.includes(norm(p)))||null;
  const food=FOODS.find(f=>t.includes(norm(f)))||null;
  const yes=/^(tak|jasne|dobra|ok|okej|pewnie|zgoda|jestem za)\b/.test(t);
  const no=/^(nie|nie moge|nie dam|odpada)\b/.test(t);
  const nameMention=["nadia","piotrek","julia","basia","oliwia","maja"].find(n=>t.includes(n))||null;
  return {topics,isQuestion,time,place,food,yes,no,nameMention,
    intent:topics[0]||(isQuestion?"question":"chat")};
}

/* ---------- GENEROWANIE ODPOWIEDZI ---------- */
function fill(tpl,ctx,rng){
  return tpl.replace("{miejsce}",ctx.place||pick(PLACES,rng))
    .replace("{czas}",ctx.time||pick(["16:00","17:30","18:00","jutro po zajęciach","wieczorem"],rng))
    .replace("{jedzenie}",ctx.food||pick(FOODS,rng));
}
function freshPick(arr,memory,rng){
  const used=memory.used||(memory.used={});
  const fresh=arr.filter(v=>!used[v]);
  const v=fresh.length?pick(fresh,rng):pick(arr,rng);
  used[v]=1;return v;
}
function reply(who,text,memory,ctx,rng){
  rng=rng||Math.random;ctx=ctx||{};
  memory=memory||{};
  memory.topics=memory.topics||[];memory.plans=memory.plans||[];
  memory.count=(memory.count||0)+1;
  const P=PERSONA[who]||PERSONA.nadia;
  const a=analyze(text);
  const prevTopic=memory.topics[memory.topics.length-1];
  for(const t of a.topics)if(!memory.topics.includes(t))memory.topics.push(t);
  if(a.place)memory.lastPlace=a.place;
  if(a.time)memory.lastTime=a.time;
  const msgs=[];const effects={rel:1,mood:1,plan:null};
  const say=(tpl)=>msgs.push(fill(tpl,{place:a.place||memory.lastPlace,
    time:a.time||memory.lastTime,food:a.food},rng));
  const bankFor=t=>BANK[t]||BANK.filler;
  const main=a.intent;

  if(main==="greeting"||main==="howAreYou"){
    say(freshPick(P.voice.greeting,memory,rng));
    say(freshPick(BANK.howAreYou,memory,rng));
    if(prevTopic&&prevTopic!=="greeting"&&rng()<0.6)
      say("a wracając do tamtego: "+freshPick(bankFor(prevTopic),memory,rng));
    else if(rng()<0.7)say(freshPick(BANK.questionBack,memory,rng));
  }else if(main==="meet"||main==="coffee"){
    say(freshPick(P.voice.meet,memory,rng));
    const where=a.place||memory.lastPlace||pick(PLACES,rng);
    const when=a.time||memory.lastTime||pick(["jutro 17:30","dziś wieczorem","po zajęciach","w sobotę"],rng);
    say((who==="julia"?"Wpisuję: ":"to umówione: ")+where+", "+when+
      (who==="piotrek"?". kawa moja":"")+(who==="nadia"?". nie znikaj mi tylko":""));
    effects.plan={what:main==="coffee"?"kawa / spacer":"spotkanie",where,when,who};
    memory.plans.push(effects.plan);
    effects.rel=3;effects.mood=4;
    if(rng()<0.5)say(freshPick(BANK.plans,memory,rng));
  }else if(main==="sad"||main==="tired"){
    say(freshPick(BANK.support,memory,rng));
    say(freshPick(main==="sad"?BANK.sad:BANK.tired,memory,rng));
    if(who==="piotrek")say(pick(["jak chcesz to przyjadę. tylko powiedz",
      "kawa i spacer, bez gadania o problemach, chyba że chcesz","jestem. zawsze, wiesz o tym"],rng));
    effects.rel=4;effects.mood=6;
  }else if(main==="compliment"){
    say(freshPick(BANK.compliment,memory,rng));
    if(rng()<0.6)say(freshPick(BANK.thanks,memory,rng));
    effects.rel=3;effects.mood=5;
  }else if(main==="joke"){
    say(freshPick(BANK.joke,memory,rng));
    if(rng()<0.55)say(freshPick(BANK.filler,memory,rng)+" "+freshPick(BANK.joke,memory,rng));
    effects.mood=3;
  }else if(main==="thanks"){
    say(freshPick(["zawsze","nie ma za co, serio","od tego jestem","jak coś to pisz, nie dziękuj"],memory,rng));
    effects.rel=2;
  }else if(main==="bye"){
    say(freshPick(BANK.bye,memory,rng));
    if(who==="nadia"||who==="piotrek")say("i nie znikaj bez wieści, dobra?");
  }else if(a.yes&&memory.pending){
    say("super, to ustalone");
    effects.plan=memory.pending;memory.plans.push(memory.pending);memory.pending=null;
    effects.rel=3;effects.mood=4;
  }else if(a.no){
    say(freshPick(["dobra, rozumiem","spoko, innym razem","nie ma sprawy, serio"],memory,rng));
    say(freshPick(BANK.questionBack,memory,rng));
  }else if(BANK[main]){
    /* temat znany: reakcja + rozwinięcie + czasem dopytanie/pamięć */
    if(rng()<0.5)say(freshPick(P.openers,memory,rng));
    say(freshPick(bankFor(main),memory,rng));
    if(a.isQuestion)say(freshPick(bankFor(main),memory,rng));
    else if(rng()<0.65)say(freshPick(BANK.questionBack,memory,rng));
    if(prevTopic&&prevTopic!==main&&rng()<0.35)
      say("a tak w ogóle, "+freshPick(bankFor(prevTopic),memory,rng));
    if(main==="food"&&a.food)say(a.food+" brzmi jak plan. kiedy?");
    if(main==="warsaw"&&a.place)say(a.place+" to dobry wybór, lubię tam być");
    effects.rel=2;effects.mood=2;
  }else{
    /* nieznany temat: dopytaj i nawiąż do pamięci zamiast losowej frazy */
    say(freshPick(["czekaj, opowiedz dokładniej","no dobra, mów dalej","serio? i co potem",
      "hmm, a jak ty to widzisz","dobra, słucham, rozwijaj"],memory,rng));
    if(prevTopic)say("bo wcześniej mówiłaś o tym: "+freshPick(bankFor(prevTopic),memory,rng));
    else say(freshPick(BANK.questionBack,memory,rng));
  }
  /* czasem propozycja spotkania z inicjatywy postaci */
  if(!effects.plan&&rng()<0.14&&memory.count>2){
    const where=pick(PLACES,rng),when=pick(["jutro 17:30","dziś wieczorem","po zajęciach"],rng);
    say("a może "+where+" "+when+"? dawno się nie widziałyśmy");
    memory.pending={what:"spotkanie",where,when,who};
  }
  /* styl: małe litery, serie, emoji oszczędnie, czasem literówka z poprawką */
  let out=msgs.filter(Boolean).slice(0,4);
  if(P.lower)out=out.map(m=>m.charAt(0).toLowerCase()+m.slice(1));
  if(rng()<P.emoji&&out.length)out[out.length-1]+=pick(BANK.emoji,rng)==="💚"&&who!=="nadia"?" ✨":" "+pick(BANK.emoji,rng);
  if(rng()<P.typo&&out.length){
    const i=out.length-1,words=out[i].split(" ");
    if(words.length>2){const w=words[1];words[1]=w.split("").reverse().join("");
      out[i]=words.join(" ");out.push("*"+w);}
  }
  memory.lastIntent=main;
  return {messages:out,effects,analysis:a,memory};
}
/* wiadomość z inicjatywy postaci (powiadomienia) */
function initiative(who,ctx,rng){
  rng=rng||Math.random;
  const topics=["work","dance","food","weather","plans","rel","weekend","makeup"];
  const t=pick(topics,rng);
  let m=pick(BANK[t],rng);
  if((PERSONA[who]||{}).lower)m=m.charAt(0).toLowerCase()+m.slice(1);
  return m;
}
const api={reply,analyze,initiative,BANK,PERSONA,PLACES,FOODS,
  vocabSize:Object.values(BANK).reduce((s,a)=>s+a.length,0)};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ChatEngine=api;
})(typeof window!=="undefined"?window:globalThis);
