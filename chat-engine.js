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


/* ---------- GŁOSY POSTACI (v8.3) ----------
   Wzorzec stylu: Nadia w rozmowach z Piotrkiem — krótkie serie, małe
   litery, emocje wprost, humor, charakterystyczne zwroty ("ej", "no",
   "serio", "nie znikaj mi"). Każda postać ma WŁASNE linie w tym rytmie,
   bez kopiowania zdań między postaciami. */
const VOICE={
nadia:{
 work:["dzieciaki dziś dały radę, aż mi się łezka zakręciła","po zajęciach padam, ale to moje ulubione zmęczenie","artia dziś żyła. neon, muzyka i ja w środku tego wszystkiego"],
 dance:["ten krok w końcu wszedł i ja to poczułam w kościach","jak beat siada, to ciało samo wie co robić","choreo mam w głowie od rana, nie daje mi spokoju"],
 food:["jestem głodna, ratuj, bo będę niemiła","kawa numer trzy. nie oceniamy, dobra?","zjadłabym coś ciepłego i dobrego, najlepiej teraz"],
 weather:["warszawa dziś ładna, aż chce się chodzić bez celu","jak świeci słońce, to ja od razu jestem innym człowiekiem","deszcz znowu. włosy tego nie przeżyją, ja może"],
 plans:["musimy się spotkać, serio, nie odkładajmy tego znowu","wybierz dzień, ja się dopasuję, tylko nie znikaj","kawa, spacer i gadanie o niczym. mój ulubiony plan"],
 joke:["hahaha przestań, śmieję się w miejscu publicznym","jesteś niemożliwy i dobrze ci z tym","to było tak złe, że aż dobre"],
 support:["hej. oddychaj. ogarniesz to, a ja tu jestem","nie musisz być silna cały czas, wiesz o tym?","jak coś, to dzwoń, nie pisz. serio"],
 tired:["padam na twarz, ale szczęśliwa, klasyk","sen. to mój plan i nie żartuję","energia zero, kawa ratuje sytuację"],
 rel:["tęsknię, tak po prostu, bez wielkich słów","lubię nasze rozmowy, nawet te o niczym","nie znikaj mi bez wieści, proszę"],
 gossip:["czekaj, mam plotkę, tylko nikomu. serio nikomu","wiesz co słyszałam? aż mi się oczy świecą","nie powinnam mówić, ale tobie powiem"],
 quarrel:["ej, to mnie zabolało, wiesz?","nie mów tak do mnie, serio","jestem zła i nie będę udawać, że nie"],
 apology:["przepraszam. serio, nie chciałam tak wyjść","dobra, moja wina. wybaczysz mi?","nie lubię jak się kłócimy, przepraszam"],
 spontaneous:["ej, właśnie pomyślałam o tobie bez powodu","słuchaj, mam pomysł i jest trochę szalony","o. przypomniało mi się coś i musiałam napisać"]},
piotrek:{
 work:["dyżur spokojny, monitory i ja. warszawa śpi, ja czuwam","po dyżurze człowiek myśli inaczej, ciszej jakoś","garnitur, krawat i recepcja. moja codzienność"],
 dance:["widziałem jak tańczysz. nie będę udawał, że nie robi wrażenia","twoje dzieciaki mają szczęście, wiesz o tym?","na pokazie będę w pierwszym rzędzie. umowa"],
 food:["jadłaś coś dziś? bo kawa to nie obiad, nadia","stawiam kawę. taką jak lubisz, pamiętam","jak jesteś głodna to jesteś groźna, znam cię"],
 weather:["nad wisłą dziś ładnie. pomyślałem o tobie","deszcz. uważaj na siebie w drodze, dobra?","zimno dziś. kurtka, nadia. kurtka"],
 plans:["dawaj, kiedy masz czas. ja się dopasuję","kawa i spacer. bez wielkich planów, po prostu","nie odkładajmy tego znowu, dobra?"],
 joke:["no i git, rozśmieszyłaś ochronę budynku","jesteś niemożliwa. i dobrze ci z tym","hahaha dobra, punkt dla ciebie"],
 support:["hej. jestem. gadaj ile trzeba","nie musisz ogarniać wszystkiego sama","jak coś to przyjadę. tylko powiedz słowo"],
 tired:["po dyżurze padam. ale dla ciebie zawsze mam czas","śpij dziś normalnie, proszę cię","zmęczona? to kawa i cisza, ogarniam"],
 rel:["jak znikasz bez wieści, to się martwię. wiesz o tym","lubię jak piszesz. nawet o niczym","nie znikaj mi tak, dobra?"],
 gossip:["słyszałem coś w pracy, ale to między nami","nie jestem od plotek, ale to cię rozbawi","czekaj, bo mam historię z dyżuru"],
 quarrel:["ej. to nie tak miało zabrzmieć","nie chcę się kłócić, nadia. serio","dobra, pogadajmy normalnie, proszę"],
 apology:["przepraszam. źle to powiedziałem","moja wina. wybaczysz?","nie chciałem cię zdenerwować, serio"],
 spontaneous:["ej, żyjesz? tak tylko pytam","właśnie o tobie pomyślałem na dyżurze","o, jesteś. dobrze"]},
julia:{
 work:["Grafik na tydzień gotowy. Artia nie śpi, ja czasem też","Twoja grupa bez zmian, sala zarezerwowana ✔","Próba przed pokazem wpisana. Pamiętaj o wodzie"],
 dance:["Choreografia dopracowana, dzieciaki gotowe","Widziałam próbę. Nadia, to będzie mocny pokaz","Krok, który ćwiczyłyście tydzień, w końcu wszedł"],
 food:["Jadłaś śniadanie? Kawa się nie liczy, Nadia","Po zajęciach zjedz coś ciepłego. To nie prośba","Mam kanapkę w recepcji, jak coś"],
 weather:["Deszcz dziś, weź parasol do Artii","Słońce i pełne studio. Dobry dzień","Zimno, a ty znowu w topie. Nadia"],
 plans:["Wpisuję w grafik. Która godzina ci pasuje?","Spotkanie po zajęciach, potwierdzisz mi?","Dobra, ustalone. Nie spóźnij się ✔"],
 joke:["Nadia, ja się tu próbuję nie śmiać w pracy","Dobrze, to było dobre. Punkt","Śmieję się, a grafik sam się nie zrobi"],
 support:["Oddychaj. Grafik ogarnięty, resztę ogarniesz ty","Jestem w recepcji, jak coś to wpadaj","Nie musisz wszystkiego dźwigać sama"],
 tired:["Wyglądasz na zmęczoną. Dziś wcześniej do domu","Sen też jest w grafiku, Nadia","Po próbie odpoczynek. Bez dyskusji"],
 rel:["Dobrze, że jesteś. Artia bez ciebie to nie to samo","Martwię się czasem o ciebie, wiesz?","Jesteś niezastąpiona, ale nie mów nikomu, że to powiedziałam"],
 gossip:["Słyszałam coś o nowej grupie, ale cicho","Między nami: dzieciaki cię uwielbiają","Nie plotkuję, tylko informuję. Jest różnica"],
 quarrel:["Nadia, to nie było fair i wiesz o tym","Nie podnośmy głosu, pogadajmy jak dorośli","Jestem zła, ale grafik i tak ogarnę"],
 apology:["Przepraszam, przesadziłam z tym grafikiem","Moja wina. Następnym razem pytam najpierw","Wybacz, Nadia. Serio"],
 spontaneous:["Nadia, szybkie pytanie organizacyjne","Właśnie o tobie pomyślałam przy grafiku","Hej, jesteś? Mam sprawę"]},
basia:{
 work:["commercial dziś o 18, wpadaj, będzie ogień 🔥","moja grupa dziś szalała, kocham je","po zajęciach padam, ale najpierw kawa z tobą"],
 dance:["twoja choreo to hit, dzieciaki cię uwielbiają","jak tańczysz, to ludzie przestają gadać. serio","pokaz będzie twój, czuję to w kościach"],
 food:["KAWA. jutro. nie ma wymówek, nadiaaa","jestem głodna jak wilk po zajęciach","zjadłabym wszystko. dosłownie wszystko"],
 weather:["warszawa dziś piękna, chodźmy gdzieś","deszcz i moje włosy to wojna, którą przegrywam","słońce! od razu mam ochotę tańczyć na ulicy"],
 plans:["TAK. kawa i opowiadasz mi wszystko","kiedy się widzimy, bo już się cieszę","nie znikaj mi, umawiamy się konkretnie"],
 joke:["HAHAHA nadia, nie mogę, ludzie patrzą","jesteś niemożliwa i kocham cię za to","to było tak złe, że aż genialne"],
 support:["kochana, oddychaj. jestem tu, zawsze","jak coś, to przyjeżdżam z kawą i kocem","nie jesteś sama, koniec kropka ❤️"],
 tired:["padam, ale najpierw mi opowiedz co u ciebie","sen to luksus, którego nie znam","zmęczona, ale szczęśliwa. znasz to?"],
 rel:["tęsknię za tobą, nadiaaa","lubię cię bardziej niż kawę, a to dużo","nie znikaj mi bez wieści, bo przyjadę cię szukać"],
 gossip:["NADIA. mam plotkę. siadaj","wiesz co słyszałam w szatni??","tylko nikomu, ale tobie muszę powiedzieć"],
 quarrel:["ej, to mnie zabolało, serio","nie mów tak do mnie, kochana","jestem zła i nie będę miła na siłę"],
 apology:["przepraszam, przesadziłam, kocham cię","moja wina. kawa na zgodę?","nie lubię się z tobą kłócić, wybacz"],
 spontaneous:["nadiaaa, właśnie o tobie pomyślałam","ej, mam pomysł i jest genialny","oho, kto tu pisze do mnie"]},
oliwia:{
 work:["ćwiczyłam krok z wczoraj, dzieciaki padną. w dobrym sensie","trening zaliczony, kok trzyma się lepiej niż ja 💪","po zajęciach zawsze mam milion pomysłów"],
 dance:["robimy kiedyś wspólne zajęcia? commercial + hip-hop?","ten układ ma moc, czuję to w nogach","jak beat siada, to nie ma mocnych"],
 food:["białko, woda i kawa. moja święta trójca","po treningu zjadłabym konia. serio","jadłaś coś? bo ja już dwa razy"],
 weather:["pogoda na trening w parku, dawaj","deszcz to wymówka, a my nie znamy wymówek","słońce i bulwary. idealny dzień na ruch"],
 plans:["robimy to, po treningu?","jasne, tylko nie przed zajęciami","dawaj dzień, ja przynoszę energię"],
 joke:["hahaha nie mogę, aż mnie brzuch boli","jesteś niemożliwa, nadia","dobra, to było mocne jak mój trening"],
 support:["hej, głowa do góry. ogarniesz to","jak coś, to trening i rozmowa, w tej kolejności","jestem, gadaj. albo ćwiczymy w ciszy"],
 tired:["nogi mówią dość, serce mówi jeszcze raz","sen to najlepszy suplement, serio","zmęczona, ale to dobre zmęczenie"],
 rel:["lubię z tobą gadać, nawet między seriami","nie znikaj mi, bo przyjdę cię wyciągnąć na trening","jesteś moją ulubioną instruktorką, cicho"],
 gossip:["słyszałam coś na siłowni, siadaj","plotka sportowa, tylko między nami","wiesz co? aż mi się oczy świecą"],
 quarrel:["ej, to było nie fair","nie mów tak, serio mnie to ruszyło","dobra, jestem zła, ale pogadajmy"],
 apology:["przepraszam, przesadziłam z treningiem i słowami","moja wina, serio. wybaczysz mi?","nie chciałam tak wyjść, serio"],
 spontaneous:["ej, właśnie robiłam twój krok i pomyślałam o tobie","mam pomysł na wspólne zajęcia, słuchaj","o, jesteś. dawaj na trening"]},
maja:{
 work:["nowa choreo gotowa. twoja grupa ją pokocha","w studiu dziś cisza przed burzą. lubię to","praca nad układem to moja medytacja"],
 dance:["twoja choreografia ma coś w sobie, nadia. serio","widziałam twoją choreo i nie mogę przestać myśleć","krok, który wymyśliłaś, jest genialny w prostocie"],
 food:["kawa i cisza. mój rytuał przed próbą","zjadłabym coś dobrego po próbie, idziesz?","śniadanie to mit, kawa to prawda. znasz to"],
 weather:["zachód nad wisłą dziś jak z filmu","deszcz ma swój klimat, jak choreografia","słońce w studiu to najlepsza scenografia"],
 plans:["chętnie. po próbie w czwartek?","dobra, ale chcę ci pokazać nowy krok","spotkajmy się bez pośpiechu, co ty na to"],
 joke:["hahaha nadia, przestań, bo się śmieję w studiu","to było dobre. bardzo dobre","jesteś niemożliwa w najlepszym sensie"],
 support:["hej. oddychaj. twoja choreo mówi wszystko","jestem tu, jak chcesz pogadać albo pomilczeć","stres przed pokazem to znak, że ci zależy"],
 tired:["po próbie padam, ale głowa pełna układów","sen mi się marzy jak dobra muzyka","zmęczona, ale szczęśliwa. klasyk tancerki"],
 rel:["lubię nasze rozmowy o tańcu i nie tylko","nie znikaj mi, twoja grupa cię potrzebuje. i ja też","jesteś ważna, nadia. pamiętaj o tym"],
 gossip:["słyszałam coś o pokazie, ale cicho","między nami: dzieciaki mówią o tobie jak o gwieździe","nie plotkuję zwykle, ale to musisz wiedzieć"],
 quarrel:["nadia, to mnie zabolało","nie chcę się kłócić, ale to nie było fair","dobra, pogadajmy spokojnie, proszę"],
 apology:["przepraszam. nie tak miało zabrzmieć","moja wina, wybaczysz mi?","nie lubię napięcia między nami, przepraszam"],
 spontaneous:["nadia, właśnie wymyśliłam krok i pomyślałam o tobie","słuchaj, mam pomysł na twój pokaz","o, jesteś. dobrze, bo mam sprawę"]},
};
/* kontekstowe dopiski: pogoda / pora / miejsce / pokaz (v8.3) */
const CONTEXT_LINES={
 weather:{rain:["i weź parasol, bo leje","deszcz znowu, uważaj na siebie","w taką pogodę tylko kawa i koc"],
   sun:["słońce dziś robi robotę, aż chce się wyjść","jak świeci, to warszawa jest inna, lepsza"],
   snow:["śnieg ładny tylko przez okno, z kawą w ręku","zimno jak w lodówce, ubierz się ciepło"],
   storm:["burza idzie, siedź w domu jak możesz","grzmi, a ja myślę o tobie, uważaj na siebie"],
   cloudy:["pochmurno, ale my robimy własną pogodę"]},
 time:{morning:["rano to nie moja pora, ale kawa pomaga","dzień dobry, kawa już była?"],
   night:["nocą warszawa jest cichsza i ładniejsza","nie śpię jeszcze, głowa pełna choreografii","wieczorem zawsze mi się lepiej gada"],
   evening:["wieczór to najlepsza pora na rozmowy"]},
 place:{artia:["w artii czas leci inaczej, godzina jak pięć minut","neon artii i my, codzienny widok"],
   cafe:["kawiarnia to nasze biuro, wiadomo","zapach kawy i od razu lepiej"],
   bulwary:["bulwary o zachodzie to moje miejsce","nad wisłą zawsze mi się lepiej myśli"],
   park:["w parku głowa odpoczywa jak nigdzie"],
   home:["w domu najlepiej, koc i cisza"]},
 show:["pokaz już blisko, stres i radość naraz","dzieciaki pytają o pokaz częściej niż ja o kawę",
   "za kilka dni wielki pokaz. damy radę, nie ma innej opcji"],
 relHigh:["z tobą nawet cisza jest spoko","jesteś moją ulubioną osobą do gadania o wszystkim"],
 relLow:["dawno nie gadałyśmy tak naprawdę, co?"],
};
function contextLine(ctx,rng){
  if(!ctx)return null;
  const pool=[];
  if(ctx.weather&&CONTEXT_LINES.weather[ctx.weather])pool.push(...CONTEXT_LINES.weather[ctx.weather]);
  const h=ctx.minutes!=null?Math.floor(ctx.minutes/60)%24:null;
  if(h!=null){const t=h<11?"morning":h>=21||h<5?"night":h>=17?"evening":null;
    if(t)pool.push(...CONTEXT_LINES.time[t]);}
  if(ctx.loc&&CONTEXT_LINES.place[ctx.loc])pool.push(...CONTEXT_LINES.place[ctx.loc]);
  if(ctx.day!=null&&ctx.day>=4&&ctx.day<=7&&ctx.mode!=="freeplay")pool.push(...CONTEXT_LINES.show);
  if(ctx.rel!=null&&ctx.rel>=75)pool.push(...CONTEXT_LINES.relHigh);
  if(ctx.rel!=null&&ctx.rel<35)pool.push(...CONTEXT_LINES.relLow);
  return pool.length?pick(pool,rng):null;
}

/* ---------- ROZPOZNAWANIE INTENCJI I TEMATU ---------- */
const TOPICS=[
  ["apology",/(przepraszam|wybacz|wybaczysz|sorry|moja wina|nie chcialam|nie chcialem|zal mi)/],
  ["quarrel",/(klotnia|klocimy|wkurzasz|jestem zla|jestem zly|obrazona|obrazony|nie odzywaj|zostaw mnie|denerwujesz|to nie fair|zabolalo)/],
  ["gossip",/(plotk|slyszalas|slyszales|wiesz co sie stalo|nie uwierzysz|sekret|nikomu nie mow)/],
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
  const voice=(VOICE[who]||VOICE.nadia);
  const bankFor=t=>(voice[t]&&voice[t].length?voice[t]:(BANK[t]||BANK.filler));
  memory.events=memory.events||[];
  const main=a.intent;

  if(main==="apology"){
    say(freshPick(["dobra, wybaczam. nie lubię się na ciebie gniewać",
      "spoko, już mi przeszło. tylko nie znikaj mi znowu",
      "przyjmuję przeprosiny. kawa na zgodę?"],memory,rng));
    say(freshPick(voice.rel||BANK.rel,memory,rng));
    memory.events.push({kind:"apology",day:ctx.day||null});
    memory.quarrel=false;
    effects.rel=4;effects.mood=5;
  }else if(main==="quarrel"){
    say(freshPick(voice.quarrel||BANK.support,memory,rng));
    say(freshPick(["dobra, pogadajmy spokojnie, proszę","nie chcę się kłócić, ale to mnie ruszyło",
      "potrzebuję chwili, odezwę się później"],memory,rng));
    memory.events.push({kind:"quarrel",day:ctx.day||null});
    memory.quarrel=true;
    effects.rel=-2;effects.mood=-3;
  }else if(main==="gossip"){
    say(freshPick(voice.gossip||BANK.filler,memory,rng));
    say(freshPick(["tylko nikomu, dobra? to między nami",
      "i co ty na to, bo ja nie wiem co myśleć",
      "opowiem ci wszystko przy kawie, tu za dużo uszu"],memory,rng));
    if(rng()<0.6)say(freshPick(BANK.questionBack,memory,rng));
    effects.rel=3;effects.mood=3;
  }else if(main==="greeting"||main==="howAreYou"){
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
    memory.events.push({kind:"plan",day:ctx.day||null,where,when});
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
  /* pamięć: odwołanie do ostatniego wydarzenia (kłótnia/plan/spotkanie) */
  const lastEvent=memory.events[memory.events.length-1];
  if(lastEvent&&main!=="quarrel"&&main!=="apology"&&rng()<0.3){
    if(lastEvent.kind==="quarrel"&&memory.quarrel)
      say("i tak w ogóle, po tamtej kłótni nadal mi trochę głupio");
    else if(lastEvent.kind==="meet")
      say("a tak w ogóle, miło było ostatnio, powtórzmy to");
    else if(lastEvent.kind==="plan")
      say("pamiętasz nasz plan? ja pamiętam i nie odpuszczam");
  }
  /* kontekst: pogoda / pora / miejsce / pokaz / relacja */
  const cl=contextLine(ctx,rng);
  if(cl&&rng()<0.45&&main!=="bye")say(cl);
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
  rng=rng||Math.random;ctx=ctx||{};
  const voice=VOICE[who]||VOICE.nadia;
  const roll=rng();
  let m;
  if(roll<0.22)m=pick(voice.spontaneous||BANK.filler,rng);
  else if(roll<0.34)m=pick(voice.gossip||BANK.filler,rng);
  else{
    const topics=["work","dance","food","weather","plans","rel","joke","tired"];
    const t=pick(topics,rng);
    if(t==="weather"&&ctx.weather&&CONTEXT_LINES.weather[ctx.weather])
      m=pick(CONTEXT_LINES.weather[ctx.weather],rng);
    else m=pick((voice[t]&&voice[t].length)?voice[t]:BANK[t],rng);
  }
  const cl=contextLine(ctx,rng);
  if(cl&&rng()<0.35)m=m+" — "+cl;
  if((PERSONA[who]||{}).lower)m=m.charAt(0).toLowerCase()+m.slice(1);
  return m;
}
const api={reply,analyze,initiative,BANK,PERSONA,PLACES,FOODS,VOICE,CONTEXT_LINES,contextLine,
  vocabSize:Object.values(BANK).reduce((s,a)=>s+a.length,0)
    +Object.values(VOICE).reduce((s,v)=>s+Object.values(v).reduce((x,a)=>x+a.length,0),0)
    +Object.values(CONTEXT_LINES).reduce((s,v)=>s+(Array.isArray(v)?v.length:
      Object.values(v).reduce((x,a)=>x+a.length,0)),0)};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.ChatEngine=api;
})(typeof window!=="undefined"?window:globalThis);
