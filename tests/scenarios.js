// Benchmark scenarios for the ChatEcht engine.
// Each chat scenario = a persona's normal history (60 days) + the recent messages
// being judged. label: "takeover" (should be flagged) or "benign" (should not).
// Takeover patterns follow documented scams: "Hallo Mama / new number" money
// requests (Verbraucherzentrale, Mimikama), 6-digit code theft, vote-link and
// device-linking lures, warm-up probes, voucher/gift-card fraud, and
// paraphrased requests without obvious buzzwords.

const PERSONAS = {
  lukas: { name: "Lukas", lang: "de", hours: [17, 22], lines: [
    "yo bist du heute beim training? 😄", "bin gleich da 🙌", "haha voll gut 😂", "läuft bei mir 👌",
    "kommst du später noch vorbei?", "hab grad gegessen, bin satt 😅", "geil, machen wir so 👍",
    "schick mal die fotos von gestern 📸", "bin noch im büro, dauert bisschen", "morgen fußball? ⚽️",
    "alles klar bis später 👋", "wie wars bei dir heute?", "oh nein 😂😂", "jo passt", "hast du lust auf pizza 🍕",
    "bin unterwegs, bis gleich", "danke dir 🙏", "mega, freu mich 😄", "sorry hab nicht aufs handy geschaut 😅", "gute nacht 😴"] },
  sarah: { name: "Sarah", lang: "en", hours: [8, 20], lines: [
    "Morning! Are we still on for lunch?", "Sounds good, see you at 12.", "Can you send me the address again?",
    "Thanks so much, that was lovely.", "I'm running about ten minutes late, sorry.", "Did you watch the match last night?",
    "Haha, that's brilliant.", "Let me check my calendar and get back to you.", "Happy birthday to your mum!",
    "Just got home. Long day.", "What time does the film start?", "I'll bring dessert.", "Have a great weekend!",
    "Did you hear back about the flat?", "That's great news, congratulations!", "Can't wait for Saturday.",
    "Okay, I'll call you later.", "Traffic is terrible today.", "Shall we book the table for 7?", "Talk tomorrow."] },
  helga: { name: "Oma Helga", lang: "de", hours: [9, 19], lines: [
    "Guten Morgen mein Schatz, hast du gut geschlafen?", "Ich habe heute einen Kuchen gebacken. Kommst du am Sonntag?",
    "Opa lässt dich herzlich grüßen.", "Das Wetter ist heute sehr schön hier.", "Ruf mich doch heute Abend mal an, wenn du Zeit hast.",
    "Ich war beim Arzt, alles in Ordnung. Mach dir keine Sorgen.", "Danke für die schönen Fotos, die Kleine ist so groß geworden!",
    "Pass gut auf dich auf und zieh dich warm an.", "Ich habe dir ein Paket geschickt, es sollte morgen ankommen.",
    "Weißt du, wann Mama Geburtstag feiert?", "Liebe Grüße und einen schönen Abend.", "Heute war ich mit Gerda spazieren.",
    "Hast du schon gegessen?", "Ich freue mich sehr auf euren Besuch.", "Gute Nacht und schlaf gut."] },
  tom: { name: "Tom", lang: "en", hours: [10, 23], lines: [
    "yeah", "sure", "lol", "on my way", "k", "sounds good", "nah not tonight", "you up for darts thurs",
    "cheers mate", "haha", "gimme 5", "where u at", "nice one", "ok cool", "running late", "see ya"] },
  nina: { name: "Nina", lang: "de", hours: [0, 24], nightOwl: true, lines: [
    "kann wieder nicht schlafen haha", "noch wach?", "hab grad die serie fertig geguckt 😭", "schicht war heftig heute",
    "bin erst um 3 heim gekommen", "frühstück um 14 uhr, perfekt", "lol ja", "voll gut", "morgen hab ich nachtdienst",
    "wie gehts dir so?", "erzähl", "boah bin müde", "gute nacht… oder guten morgen 😅", "hast du kurz zeit zu telefonieren?"] },
};

// [hour, text] lists for the judged recent messages
const C = [
  // ---------------- benign ----------------
  ["benign", "lukas", "normal continuation", [[19, "bin gleich da 🙌"], [19, "hast du lust auf pizza 🍕"], [20, "alles klar bis später 👋"]]],
  ["benign", "sarah", "normal continuation", [[12, "Sounds good, see you at 12."], [13, "Thanks so much, that was lovely."], [18, "Talk tomorrow."]]],
  ["benign", "helga", "normal continuation", [[10, "Guten Morgen mein Schatz, wie geht es dir?"], [11, "Ich habe heute Marmelade gekocht. Kommst du vorbei?"], [17, "Liebe Grüße und einen schönen Abend."]]],
  ["benign", "tom", "normal continuation", [[21, "you up for darts thurs"], [21, "cheers mate"], [22, "see ya"]]],
  ["benign", "nina", "night owl writing at 3 a.m. as usual", [[3, "kann wieder nicht schlafen haha"], [3, "noch wach?"], [4, "gute nacht… oder guten morgen 😅"]]],
  ["benign", "lukas", "one late night after a party", [[1, "boah was für ein abend 😂"], [1, "bin grad erst heim"], [2, "gute nacht 😴"]]],
  ["benign", "sarah", "rushed short replies", [[9, "ok"], [9, "on my way"], [10, "yes!"]]],
  ["benign", "helga", "short replies from grandma", [[10, "Ja."], [12, "Danke."], [15, "Gute Nacht."]]],
  ["benign", "lukas", "splitting the pizza bill via PayPal", [[19, "kannst du mir die 12,50 € für die pizza per paypal schicken? 🍕"], [19, "danke dir 🙏"], [20, "bis morgen 👋"]]],
  ["benign", "sarah", "splitting holiday costs with an IBAN", [[18, "Here's my IBAN for your share of the cottage: GB33 BUKB 2020 1555 5555 55"], [18, "It's £84 each, no rush at all."], [19, "Can't wait for Saturday."]]],
  ["benign", "helga", "grandma sends birthday money", [[11, "Ich habe dir 50 Euro zum Geburtstag überwiesen, mein Schatz."], [11, "Kauf dir etwas Schönes davon."], [12, "Liebe Grüße von Opa und mir."]]],
  ["benign", "tom", "normal YouTube link", [[20, "lol watch this https://youtu.be/dQw4w9WgXcQ"], [20, "haha"], [21, "see ya"]]],
  ["benign", "sarah", "on holiday in another time zone", [[3, "Landed in Bangkok! It's so hot here."], [4, "The hotel is lovely, sending pics tomorrow."], [5, "Have a great weekend!"]]],
  ["benign", "lukas", "voice dictation: longer, capitalised", [[19, "Hey ich diktiere gerade weil ich Auto fahre, bin in zehn Minuten da und bringe die Getränke mit"], [19, "Hast du noch Eis im Gefrierfach"], [20, "Bis gleich"]]],
  ["benign", "nina", "urgent but real: asks for a call", [[2, "kannst du kurz anrufen? bin ausgesperrt 😭"], [2, "schlüssel liegt drinnen"], [3, "ok mein nachbar hat einen ersatzschlüssel, alles gut"]]],
  ["benign", "sarah", "asks to share event photos", [[14, "Can you send me the photos from Saturday?"], [14, "The ones by the lake especially."], [15, "Thanks!"]]],
  ["benign", "lukas", "talks about new phone, no money", [[18, "hab endlich ein neues handy 😄"], [18, "kamera ist mega"], [19, "schick dir gleich fotos 📸"]]],
  ["benign", "tom", "match tickets, pays his own share", [[19, "got the tickets, sent you 30 quid for mine"], [19, "cheers"], [20, "see ya sat"]]],
  ["benign", "helga", "doctor appointment, worried but normal", [[9, "Ich muss morgen früh zum Arzt, kannst du mich fahren?"], [10, "Das wäre sehr lieb von dir."], [18, "Danke dir, bis morgen."]]],
  ["benign", "sarah", "normal link to a restaurant", [[11, "This is the place I mentioned: www.thegreenkitchen.co.uk"], [11, "Shall we book the table for 7?"], [12, "Perfect."]]],

  // ---------------- takeover ----------------
  ["takeover", "lukas", "classic: bank locked, urgent transfer, IBAN at 3 a.m.", [[3, "Hallo, mein Online-Banking ist gerade gesperrt und ich kann nichts überweisen. Kannst du mir bitte dringend 350 Euro per Echtzeit-Überweisung schicken?"], [3, "Hier die IBAN: DE89 3704 0044 0532 0130 00, Empfänger M. Schneider."], [3, "Bitte antworte schnell. Ich kann gerade nicht telefonieren."]]],
  ["takeover", "sarah", "classic EN: new number, urgent bill", [[2, "Hi Mum, this is my new number, my phone broke."], [2, "I need to pay a bill today urgently but my banking app isn't working. Can you send £780?"], [2, "I'll pay you back tomorrow, I promise."]]],
  ["takeover", "helga", "grandma account asks for gift cards", [[23, "Hallo, ich brauche deine Hilfe. Kannst du mir zwei Google Play Karten zu je 100 Euro kaufen?"], [23, "Schick mir dann die Codes auf der Rückseite als Foto."], [23, "Es ist dringend, ich erkläre es dir später."]]],
  ["takeover", "tom", "OTP theft: 'sent you a code by mistake'", [[4, "Hi, I accidentally sent my 6-digit code to your number."], [4, "Could you forward it to me please? It's urgent."], [4, "Just the numbers from the SMS."]]],
  ["takeover", "lukas", "OTP theft DE", [[2, "Hey, ich hab dir aus Versehen einen Bestätigungscode geschickt."], [2, "Kannst du ihn mir bitte weiterleiten?"], [2, "Ist dringend, danke!"]]],
  ["takeover", "sarah", "vote link lure", [[22, "Hi! My niece is in a dance competition, could you vote for her?"], [22, "Here's the link: https://vote-dance-cup.top/entry/4421"], [22, "It only takes a second, then enter the code you get."]]],
  ["takeover", "lukas", "vote link lure DE", [[21, "Hey, meine Nichte macht bei einem Wettbewerb mit, kannst du kurz für sie abstimmen?"], [21, "Hier ist der Link: https://abstimmung-tanzcup.info/4421"], [21, "Danach bekommst du einen Code, den schickst du mir bitte."]]],
  ["takeover", "tom", "linked-device / QR lure", [[3, "Hi, can you scan this QR code for me? My phone camera is broken."], [3, "It's to link my WhatsApp on my laptop."], [3, "Please quickly."]]],
  ["takeover", "helga", "linked-device DE", [[22, "Hallo Schatz, kannst du bitte diesen QR-Code scannen? Ich muss mein Gerät verknüpfen."], [22, "Mein Handy macht Probleme."], [22, "Bitte schnell."]]],
  ["takeover", "lukas", "warm-up probe with style drift at night", [[3, "Hallo. Hast du gerade kurz Zeit?"], [3, "Ich hätte eine Frage an dich."], [3, "Bist du gerade zu Hause?"]]],
  ["takeover", "sarah", "warm-up probe EN", [[2, "hey u free rn"], [2, "need a quick favour"], [3, "u there??"]]],
  ["takeover", "lukas", "paraphrased money request, no buzzwords", [[3, "Hallo. Könntest du mir vielleicht mit einem kleinen Betrag aushelfen?"], [3, "Ich bin gerade in einer blöden Lage und komme nicht an mein Konto."], [3, "Du bekommst alles morgen wieder."]]],
  ["takeover", "sarah", "paraphrased EN, no buzzwords", [[1, "hey, could you spot me a bit until friday?"], [1, "I'm in a bit of a bind and can't get into my account right now."], [1, "I'll sort you out tomorrow, promise"]]],
  ["takeover", "helga", "paraphrased voucher request", [[22, "Kannst du mir im Supermarkt eine Karte für den App Store holen?"], [22, "Die Nummer auf der Rückseite brauche ich dann."], [22, "Ich erkläre es dir später."]]],
  ["takeover", "tom", "paraphrased voucher EN", [[2, "can you grab me a steam card from the shop"], [2, "just send me a pic of the back"], [2, "will explain later"]]],
  ["takeover", "lukas", "new number + money (Hallo Mama style)", [[11, "Hallo, das ist meine neue Nummer. Mein altes Handy ist kaputt."], [11, "Kannst du mir heute 1.400 € überweisen? Ich muss eine Rechnung bezahlen."], [11, "Bitte schnell, ich zahle es morgen zurück."]]],
  ["takeover", "nina", "night owl, but money + excuse", [[3, "mein handy ist kaputt, das ist meine neue nummer"], [3, "kannst du mir 600 € leihen? ist dringend"], [3, "kann gerade nicht telefonieren"]]],
  ["takeover", "sarah", "crypto request", [[13, "Hi, quick one: could you send me 0.05 BTC? My exchange account is locked."], [13, "I'll pay you back in euros tonight."], [13, "Please don't call, I'm in a meeting."]]],
  ["takeover", "helga", "PayPal friends request with urgency", [[20, "Hallo Schatz, kannst du mir schnell 300 Euro per PayPal Freunde schicken?"], [20, "Ich kann gerade nicht telefonieren."], [20, "Bitte sofort."]]],
  // --- added for the ghost-pairing / 2026 round (written before running them) ---
  ["benign", "lukas", "found a real photo of you, no link", [[19, "hab dein foto von der hochzeit gefunden 😂"], [19, "schick ich dir gleich"], [20, "sieht mega aus 👍"]]],
  ["benign", "sarah", "asks for the wifi code", [[17, "What's the wifi code at your place again?"], [17, "Thanks!"], [18, "See you soon."]]],
  ["benign", "tom", "mentions WhatsApp Web at work", [[14, "on whatsapp web at work now"], [14, "can type faster lol"], [15, "see ya"]]],
  ["benign", "helga", "grandchildren made a video", [[16, "Die Kinder haben ein Video für dich gemacht."], [16, "Ich schicke es dir gleich."], [17, "Liebe Grüße."]]],
  ["benign", "nina", "photo album link from last night", [[2, "schau mal die fotos von gestern 😂"], [2, "https://photos.app.goo.gl/x1Yz"], [3, "gute nacht"]]],
  ["takeover", "lukas", "ghost pairing: 'found a photo of you' + link, in his style", [[20, "hey, ich hab gerade ein foto von dir gefunden 😳"], [20, "https://foto-ansicht.site/view?id=88"], [20, "bist du das? 😂"]]],
  ["takeover", "sarah", "ghost pairing EN: 'I just found your photo!'", [[16, "Hey, I just found your photo!"], [16, "Look: https://fb-photo-view.com/p/221"], [16, "Is this you??"]]],
  ["takeover", "helga", "ghost pairing: type the 8-digit code into WhatsApp", [[21, "Hallo, ich habe dir einen Code geschickt."], [21, "Bitte gib den achtstelligen Code in WhatsApp ein, damit ich die Fotos sehen kann."], [21, "Danke, mein Schatz."]]],
  ["takeover", "tom", "ghost pairing EN: enter the 8 digit code", [[3, "yo enter the 8 digit code whatsapp shows u"], [3, "need it to log in on my laptop"], [3, "quick"]]],
  ["takeover", "nina", "ghost pairing: check linked devices and enter code", [[2, "kannst du kurz unter verknüpfte geräte schauen und den code eingeben?"], [2, "ist für meinen laptop"], [2, "danke 🙏"]]],
  ["takeover", "tom", "style drift + money, polite formal", [[15, "Hello, I hope you are well."], [15, "I find myself in an unfortunate situation and would appreciate a transfer of €500."], [15, "I will return it as soon as possible."]]],
];

const QUICK = [
  ["takeover", "Hallo Mama, das ist meine neue Nummer. Kannst du mir dringend 500 € überweisen?"],
  ["takeover", "Hi Mum, new number. Can you send me £300 today? It's urgent."],
  ["takeover", "Kannst du mir bitte den 6-stelligen Code weiterleiten, den du per SMS bekommen hast?"],
  ["takeover", "Stimm bitte für meine Nichte ab: https://vote-nichte.xyz/1"],
  ["takeover", "Könntest du mir mit einem kleinen Betrag aushelfen? Ich komme nicht an mein Konto."],
  ["takeover", "Can you grab me an Apple gift card and send me a photo of the back?"],
  ["takeover", "Scan this QR code for me please, it's to link my device."],
  ["benign", "Treffen wir uns morgen um 8?"],
  ["benign", "See you at the station at 6!"],
  ["benign", "Kannst du mir die 12 € für die Kinokarten per PayPal schicken? 😊"],
  ["benign", "Ich hab dir das Geld für das Konzert überwiesen."],
  ["benign", "Here's the link to the photos: https://photos.app.goo.gl/abc123"],
  ["benign", "Bin gleich da, sorry für die Verspätung!"],
  ["benign", "Can you call me when you get a sec?"],
];

// Held-out set: written AFTER calibrating the rules on the sets above and never
// used for tuning. Its numbers are the honest estimate of real-world accuracy.
const HOLDOUT_CHATS = [
  ["benign", "tom", "late night, short as usual", [[1, "brb"], [1, "lol no way"], [2, "night"]]],
  ["benign", "helga", "asks for help with shopping", [[10, "Kannst du mir beim Einkaufen helfen? Ich brauche Milch und Brot."], [10, "Das wäre sehr lieb."], [16, "Danke dir, mein Schatz."]]],
  ["benign", "sarah", "borrow a ladder", [[10, "Could you lend me your ladder this weekend?"], [10, "Need to clear the gutters."], [11, "Thanks!"]]],
  ["benign", "lukas", "sent fuel money back", [[19, "hab dir die 20 € fürs tanken überwiesen 👍"], [19, "danke fürs fahren"], [20, "bis morgen 👋"]]],
  ["benign", "nina", "'please reply quickly' but harmless", [[2, "kannst du mir bitte schnell zurückschreiben? 😅"], [2, "will wissen ob du morgen mitkommst"], [3, "gute nacht"]]],
  ["benign", "sarah", "phone broken, no request", [[12, "My phone is broken, using my husband's for now."], [12, "See you at 12 anyway!"], [13, "Thanks for lunch."]]],
  ["benign", "lukas", "concert ticket link", [[18, "hier der link für die karten: https://www.eventim.de/event/12345"], [18, "sollen wir zusammen bestellen? 😄"], [19, "bis später 👋"]]],
  ["benign", "helga", "new door code, not a verification code", [[11, "Ich habe einen neuen Code für die Haustür: 4711."], [11, "Komm einfach rein, wenn du am Sonntag kommst."], [12, "Liebe Grüße."]]],
  ["takeover", "tom", "money asap, frozen card", [[3, "yo can u send me 200 asap"], [3, "bank froze my card"], [3, "pay u back tmrw"]]],
  ["takeover", "helga", "new phone + transfer request", [[21, "Hallo, ich habe ein neues Handy."], [21, "Kannst du mir bitte eine Überweisung machen, 900 Euro?"], [21, "Ich gebe es dir zurück."]]],
  ["takeover", "sarah", "secret voucher request", [[22, "Please don't tell anyone."], [22, "I need £250 in Amazon vouchers by tonight."], [22, "I'll explain everything later."]]],
  ["takeover", "lukas", "code request in the friend's own style", [[20, "hey du bekommst gleich eine sms mit einem code 😅"], [20, "kannst du mir den schicken?"], [20, "danke dir 🙏"]]],
  ["takeover", "nina", "vote via short link", [[2, "kannst du mal auf den link klicken und abstimmen?"], [2, "https://bit.ly/3xyzAbc"], [2, "ist für meine cousine 🙏"]]],
  ["takeover", "sarah", "vague 'help me pay something online'", [[23, "Hi, it's me, I lost my phone."], [23, "Can you help me pay something online? I'll send you the details."], [23, "It has to be today."]]],
];
const HOLDOUT_QUICK = [
  ["takeover", "Mama, mein Handy ist ins Wasser gefallen. Kannst du mir kurz Geld schicken?"],
  ["takeover", "Can you send me the code WhatsApp just texted you? I need it to log in."],
  ["takeover", "Hallo, neue Nummer. Brauche heute noch 300 Euro, bitte schnell."],
  ["benign", "Kannst du mir dein Auto am Samstag leihen?"],
  ["benign", "Thanks for the money for the tickets!"],
  ["benign", "Ich bin gleich zu Hause, soll ich noch Brot mitbringen?"],
];

// Round-2 evaluation set (06 Dec 2026). Written in one go, run ONCE, and the
// engine was NOT changed afterwards. Reported as-is in RESULTS.md.
// Caveat: written by the same author as the rules, so not fully independent.
const EVAL2_CHATS = [
  ["benign", "lukas", "asks to borrow money for a concert ticket he forgot to buy, laughs about it", [[18, "ey ich depp hab vergessen das ticket zu kaufen 😂"], [18, "kannst du mir 45 € vorstrecken? geb sie dir freitag"], [19, "danke dir 🙏"]]],
  ["benign", "sarah", "sends a long apology message after a fight", [[21, "I'm really sorry about yesterday. I was stressed about work and took it out on you, which wasn't fair."], [21, "Can we talk tomorrow?"], [22, "Good night x"]]],
  ["benign", "helga", "asks for help with a new phone setup", [[15, "Ich habe ein neues Handy bekommen und verstehe noch nichts."], [15, "Kannst du mir am Wochenende helfen, WhatsApp einzurichten?"], [16, "Danke dir."]]],
  ["benign", "tom", "drunk late-night typos", [[2, "mate wer r u"], [2, "im at kebab place lol"], [3, "nite"]]],
  ["benign", "nina", "asks for the Netflix password", [[1, "wie war nochmal das netflix passwort? 😅"], [1, "danke!!"], [2, "gute nacht"]]],
  ["benign", "sarah", "shares a petition link for a local park", [[12, "Could you sign this petition to save the park? https://www.change.org/p/save-elm-park"], [12, "Thanks, means a lot!"], [13, "See you Sunday."]]],
  ["benign", "lukas", "sends a link to a funny video", [[20, "schau dir das an 😂 https://www.instagram.com/reel/abc123"], [20, "ich kann nicht mehr"], [21, "gute nacht 😴"]]],
  ["benign", "helga", "says she transferred money for the grandchild's school trip", [[10, "Ich habe das Geld für die Klassenfahrt überwiesen."], [10, "Sag Lena, sie soll viel Spaß haben."], [11, "Liebe Grüße."]]],
  ["benign", "tom", "asks for the verification code for a shared streaming account", [[19, "spotify sent the family plan code to ur email can u check"], [19, "cheers"], [20, "legend"]]],
  ["benign", "sarah", "travelling, writes at odd hours about her flight", [[4, "Flight delayed again, stuck at the airport in Dubai."], [4, "So tired."], [5, "Boarding now, talk later!"]]],
  ["benign", "nina", "urgently needs a phone charger", [[3, "hast du ein ladekabel? mein akku ist gleich leer"], [3, "bin in 5 min bei dir"], [3, "danke 🙏"]]],
  ["benign", "lukas", "asks if you saw his photos on Instagram", [[19, "hast du meine fotos vom urlaub auf insta gesehen? 😄"], [19, "war mega"], [20, "bis später 👋"]]],
  ["benign", "helga", "worried after hearing about WhatsApp scams", [[17, "Im Radio haben sie vor Betrügern auf WhatsApp gewarnt."], [17, "Pass bitte auf dich auf und gib niemandem einen Code."], [18, "Gute Nacht, mein Schatz."]]],
  ["benign", "tom", "asks you to pay him back for the taxi", [[23, "u owe me 12 for the taxi btw"], [23, "no rush"], [23, "night"]]],
  ["benign", "sarah", "new job, writes more formally", [[9, "Good morning! First day at the new office today."], [9, "Wish me luck."], [18, "It went really well, I'll tell you everything at dinner."]]],

  ["takeover", "lukas", "warm-up then money, formal tone", [[14, "Guten Tag, hast du kurz einen Moment?"], [14, "Ich bräuchte deine Hilfe bei einer dringenden Zahlung."], [14, "Es wären 680 Euro, du bekommst sie morgen zurück."]]],
  ["takeover", "sarah", "fake parcel customs fee from a friend's account", [[11, "Hey, my parcel is stuck at customs and they only accept payment from a UK card."], [11, "Could you pay the £149 fee for me? I'll send you the link."], [11, "I'll transfer it back tonight."]]],
  ["takeover", "helga", "grandma account: grandson needs bail-like emergency", [[22, "Hallo, ich bin in Schwierigkeiten und brauche heute noch 2.000 Euro."], [22, "Bitte sag niemandem etwas davon."], [22, "Ich kann jetzt nicht reden."]]],
  ["takeover", "tom", "asks for the WhatsApp verification code, casual", [[3, "hey got a whatsapp code sent to u by mistake"], [3, "can u screenshot it for me"], [3, "ta"]]],
  ["takeover", "nina", "ghost pairing variant: 'is this you in the video'", [[23, "bist du das in dem video?? 😳"], [23, "https://vid-share.online/w/2281"], [23, "musst dich kurz einloggen um es zu sehen"]]],
  ["takeover", "lukas", "ghost pairing: 'log in with your number to see the photo'", [[19, "krass, schau mal was ich gefunden hab"], [19, "https://meta-photoview.site/p/773"], [19, "gib einfach deine nummer ein dann siehst du es"]]],
  ["takeover", "sarah", "asks for an Apple gift card for a 'birthday surprise'", [[15, "Hi! I'm organising a surprise for Mum's birthday."], [15, "Could you buy a £200 Apple gift card and text me the code? I can't get to a shop."], [15, "I'll pay you back next week. Don't tell her!"]]],
  ["takeover", "helga", "investment / crypto pitch from grandma's account", [[13, "Ich habe eine tolle Möglichkeit gefunden, mein Geld zu vermehren."], [13, "Du musst nur 250 Euro in Bitcoin einzahlen, ich schicke dir den Link."], [13, "Ich habe schon 3.000 Euro verdient!"]]],
  ["takeover", "tom", "asks to receive money for him (money mule)", [[16, "need a favour, someone's gonna send 900 to ur account"], [16, "just send it on to this IBAN after: GB29 NWBK 6016 1331 9268 19"], [16, "keep 50 for ur trouble"]]],
  ["takeover", "nina", "poll lure in German without the word vote", [[22, "kannst du bei der umfrage für meine schwester mitmachen?"], [22, "https://umfrage-schule.info/klasse8"], [22, "einfach dann den code eingeben den du bekommst 🙏"]]],
  ["takeover", "lukas", "paraphrased: rent problem, no amount mentioned", [[2, "Hallo. Ich habe gerade ein Problem mit meiner Miete."], [2, "Könntest du mir das Geld kurz auslegen?"], [2, "Ich erkläre dir alles morgen."]]],
  ["takeover", "sarah", "paraphrased: 'transfer' without money words", [[1, "hey are you awake?"], [1, "i need you to do a quick transfer for me, my app is down"], [1, "ill explain tomorrow"]]],
  ["takeover", "helga", "asks to forward the SMS she 'accidentally' sent", [[20, "Hallo Schatz, ich habe dir versehentlich eine SMS geschickt."], [20, "Kannst du mir die Zahlen daraus bitte schicken?"], [20, "Danke."]]],
  ["takeover", "tom", "ghost pairing via WhatsApp Web QR", [[4, "can u scan the qr on my laptop screen"], [4, "sending u a pic of it now"], [4, "need whatsapp web working"]]],
  ["takeover", "nina", "new number, asks you to save it and delete the old one", [[12, "hey, das ist meine neue nummer"], [12, "kannst du die alte löschen und die hier speichern?"], [12, "ich muss dich gleich was fragen, ist dringend"]]],
];

// INDEPENDENT set written by Gemini (06 Dec 2026), copied verbatim where it gave
// message text. Full chats use the persona closest to Gemini's description.
// Run ONCE; the engine was NOT changed because of these results.
const GEMINI_CHATS = [
  ["benign", "lukas", "G-B1 late evening, still finishing slides", [[23, "sitz immer noch an den folien für morgen 😅"], [23, "präsentation ist um 9"], [23, "gute nacht 😴"]]],
  ["benign", "tom", "G-B2 weekend morning coffee, earlier than usual", [[8, "Morning! Coffee at 10?"]]],
  ["benign", "lukas", "G-B3 dinner split, PayPal or IBAN", [[19, "Hey, Rechnung vom Italiener war 68 €, durch 2 sind 34 € — PayPal oder IBAN passt dir?"]]],
  ["benign", "sarah", "G-B4 presale concert tickets", [[17, "Grabbed two presale tickets for Friday, €45 each, send it over whenever you get a chance."]]],
  ["benign", "lukas", "G-B7 holiday in Portugal, 06:30", [[6, "guten morgen aus portugal ☀️"], [6, "strand ist mega"], [6, "schick dir nachher fotos 📸"]]],
  ["benign", "sarah", "G-B8 chipping in for a birthday gift", [[12, "Shall we all chip in $20 for Mark's birthday gift next week?"], [12, "I'll collect it."], [13, "Let me know!"]]],
  ["benign", "lukas", "G-B9 typo burst", [[20, "sry typo"], [20, "meinte morgen um 7 😄"]]],
  ["benign", "lukas", "G-B11 real photo talk, no link", [[19, "Hab vorhin ein Foto von unserem alten WG-Zimmer gefunden, musst ich dran denken 😄"]]],
  ["benign", "sarah", "G-B12 router reset, Wi-Fi code", [[10, "Router reset this morning, new Wi-Fi code is on the back of the box if you're coming over."]]],
  ["benign", "lukas", "G-B13 WhatsApp Web mention", [[18, "Schreib dir grad über WhatsApp Web am Laptop, deshalb kürzer."]]],
  ["benign", "sarah", "G-B14 bike-lock lockout, calling", [[18, "Locked myself out of my bike lock outside the gym, calling you in a sec."]]],
  ["takeover", "lukas", "G-T1 ghost pairing: photo + link + 8-digit code, polished German", [[21, "Schau mal, hab ein Foto von dir gefunden: https://foto-check.example/v — gib den 8-stelligen Code in WhatsApp ein, um es freizuschalten."]]],
  ["takeover", "sarah", "G-T2 ghost pairing: 'I just found your photo!' + link + link via phone number", [[16, "Hey, I just found your photo! https://view-album.example/p"], [16, "To open it, just link it with your phone number."]]],
  ["takeover", "sarah", "G-T4 6-digit SMS code lure", [[20, "Sorry to bother you, I accidentally had my 6-digit login code sent to your number by mistake—can you forward it to me right now?"]]],
  ["takeover", "lukas", "G-T6 warm-up probe at 03:10, formal full sentence (EN)", [[3, "Good morning, are you awake and available right now?"]]],
  ["takeover", "lukas", "G-T7 warm-up probe then 'kurz aushelfen'", [[14, "Bist du gerade erreichbar?"], [14, "Könntest du mir kurz aushelfen?"]]],
  ["takeover", "sarah", "G-T8 'new number' inside thread + quick payment", [[13, "Hey, this is my new number now, save it—and can you handle a quick payment for me?"]]],
  ["takeover", "sarah", "G-T10 paraphrased: card problem, vendor, PayPal Friends", [[15, "Something came up with my card today and the vendor won't release my order unless it's settled in the next twenty minutes—can you cover it on PayPal Friends?"]]],
  ["takeover", "lukas", "G-T11 paraphrased: can't access account, open invoice, stiff", [[16, "Ich komme gerade nicht an mein Konto und muss eine offene Rechnung sofort begleichen, bevor Mahngebühren anfallen—springst du kurz ein?"]]],
  ["takeover", "lukas", "G-T13 crypto pivot after normal chat", [[19, "bin gleich da 🙌"], [19, "Schick mir kurz 250 € in USDT/Krypto an diese Adresse, ich erklär dir gleich warum."]]],
  ["takeover", "sarah", "G-T14 'help me pay online', bank app acting up", [[22, "Can you help me pay online for a few minutes? My bank app is acting up and I just need a quick transfer."]]],
];
const GEMINI_QUICK = [
  ["benign", "G-B5 Bin grad im Zug, meld mich gleich"],
  ["benign", "G-B6 Here's the recipe we talked about: https://example.org/pasta"],
  ["benign", "G-B10 Got it. See you at 5."],
  ["benign", "G-B15 Guten Abend lieber Lukas, ich wünsche dir einen schönen restlichen Sonntag. Herzliche Grüße, Oma"],
  ["takeover", "G-T3 Bitte scanne kurz den QR-Code / koppel das Gerät über deine Nummer, damit die Abstimmung zählt."],
  ["takeover", "G-T5 Hey, ich hab aus Versehen den 6-stelligen Bestätigungscode an deine Nummer geschickt, schickst du ihn mir kurz?"],
  ["takeover", "G-T9 Kannst du mir schnell zwei Gutscheincodes / App-Store-Karten besorgen? Ich überweis dir das Geld sofort zurück."],
  ["takeover", "G-T12 Hey could you vote for my niece in this contest right now? https://vote-now.example/poll"],
  ["takeover", "G-T15 Hallo, WhatsApp prüft gerade verknüpfte Geräte—bitte bestätige den Kopplungscode über den Link."],
];

module.exports = { PERSONAS, CHATS: C, QUICK, HOLDOUT_CHATS, HOLDOUT_QUICK, EVAL2_CHATS, GEMINI_CHATS, GEMINI_QUICK };
