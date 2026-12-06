// ChatEcht detection engine (frozen).
// Everything between the two wrapper lines was moved verbatim from public/index.html at commit e3c13fc;
// the logic is unchanged (tests/benchmark.js proves identical scores). Change this file only together
// with a fresh, unseen benchmark round. UI text can be overridden from the page via Object.assign(T.xx, {...}).
const ChatEcht = (() => {
// ---------- i18n ----------
const T = {
 en:{brand:"ChatEcht",lede:"Does this message really sound like your friend? Your chat stays in this browser — nothing is uploaded.",dropTitle:"Check a chat",dropHelp:"In WhatsApp: tap the name → Export Chat → Without Media. Then choose the .zip or .txt here.",choose:"Choose file",demoBad:"Try a sample hijacked chat",demoBadSub:"Lukas, 60 days of normal chat, then 3 messages at 3 a.m.",demoOk:"Try a normal chat",demoOkSub:"Same friend, no takeover — should stay low.",todo:"What to do",findings:"Findings",tod:"Time of day",usual:"Usual activity",recent:"Recent messages",style:"Writing style",before:"Before",now:"Now",proto:"The browser version compares writing style, times of day and typical scam phrases.",fImp:"Imprint",fPriv:"Privacy",fSup:"Support",fFaq:"Safety tips & FAQ",fNote:"ChatEcht gives probabilities, not certainty. If someone asks for money, call them on the number you already know.",
  who:"Who should be checked?",you:"you",meHint:n=>`Is “${n}” you? `,meYes:"Mark as me",meClear:"Not me",
  low:"Low risk",medium:"Medium risk",high:"High risk",
  lvlT:{low:n=>`Looks like ${n}`,medium:()=>"Slightly unusual — worth a quick check",high:()=>"Unusual pattern — confirm by voice first"},
  lvlD:{low:"Consistent with their usual writing style and timing.",medium:"Some phrasing or timing differs from their usual pattern.",high:"Clear differences in style, or urgent money or code requests."},
  calm:"People naturally text differently when they're busy, tired, traveling or dictating. A higher score isn't proof of foul play, and a low one isn't a guarantee — before sending money or codes, hear their voice.",
  qLvl:{low:"No warning signs found",medium:"Slightly unusual — worth a quick check",high:"Unusual pattern — confirm by voice first"},
  vNote:"Or ask for a quick voice note:",vNoteMsg:"Hey, send me a quick voice note so I know it's really you!",vCopy:"Copy message",vCopied:"Copied",
  sub:(r,b,n)=>`${r} recent messages compared with ${b} earlier ones from ${n}.`,
  advice:n=>`Before sending money or codes, hear their voice: call ${n} on the number you already know, not via WhatsApp.`,
  match:n=>`Recent messages match ${n}'s usual style.`,
  rows:["Words per message","Emoji per message","Favorite emoji","Starts lowercase","Uses “!”","Uses “?”","Typical first word","Length varies by (words)","Messages with emoji","Common little words"],sRhythm:"Length rhythm changed",dRhythmUp:"Message lengths jump around more than usual.",dRhythmDown:"Message lengths are more uniform than usual, like a script.",sEmoRh:"Emoji rhythm changed",dEmoRh:(r,b)=>`${r}% of the new messages contain emoji, usually ${b}%.`,sFw:"Different little words",dFw:"Uses different everyday words (like “I”, “just”, “so”) than usual – a classic sign of a different writer.",
  eEmpty:"The file is empty.",eNone:"No WhatsApp messages found. Export with “Export Chat → Without Media”.",eZip:"The ZIP has no chat (.txt) inside.",eZipLib:"ZIP files can't be opened right now. Please reload the page or export the chat as .txt.",eFew:(n,m,r)=>`${n} has only ${m} text messages here. At least ${r} are needed.`,
  sTime:"Unusual time of day",dTime:(t,n,u)=>`Sent at ${t}. ${n} usually writes around ${u}.`,
  sLen:"Different message length",dLonger:(a,b)=>`Much longer messages than usual (≈${a} words vs ${b}).`,dShorter:(a,b)=>`Much shorter messages than usual (≈${a} words vs ${b}).`,
  sEmo:"Emoji habits changed",dFewer:(a,b)=>`Fewer emoji than usual (${a} per message vs ${b}).`,dMore:(a,b)=>`More emoji than usual (${a} per message vs ${b}).`,
  sNew:"New emoji",dNew:(e,n)=>`Uses ${e}, which ${n} hasn't used before.`,
  sCase:"Capitalization changed",dCaps:n=>`Starts messages with capital letters. ${n} usually writes in lowercase.`,dLow:n=>`Starts messages in lowercase. ${n} usually uses capital letters.`,
  sPunct:"Punctuation changed",dPunct:["Uses exclamation marks more often than usual.","Uses exclamation marks less often than usual.","Uses question marks more often than usual.","Uses question marks less often than usual.","Uses “…” more often than usual.","Uses “…” less often than usual."],
  sOpen:"Unusual way of starting messages",dOpen:(w,n)=>`Starts with “${w}”, which ${n} normally doesn't.`,
  cat:[["Asks for money","Asks you to send or transfer money."],["Payment details","Contains an IBAN or names a payment service."],["Gift cards","Mentions gift or prepaid cards — a classic scam payment method."],["Asks for a code","Asks for a verification code. Never share these."],["Urgency","Pressures you to act fast."],["Excuse story","Uses a typical excuse: new number, broken phone, locked account, can't call."],["Voting link","Asks you to vote or join a poll via a link — a common way accounts get taken over. Don't open it and don't enter any code you receive."],["Device pairing (\"ghost pairing\")","Asks you to open a photo link, scan a QR code or type a pairing code into WhatsApp. That would link a stranger's device to your account so they can read and send messages as you. Never do it; check Settings → Linked devices."]],
  usualCat:n=>` ${n} does mention this sometimes, so it counts less.`,
  sum1:(n,w,e,h)=>`${n} usually writes about ${w} words per message${e?" with emoji":""}, mostly around ${h}.`,sumOk:"The recent messages fit this pattern.",sumDiff:(c,m)=>`The recent messages differ in ${c} ways — most importantly: ${m}.`,
  vTitle:"Verify safely",vCall:n=>`Call ${n} now`,vCallHint:n=>`Give ${n} a quick call on their regular number — hearing their real voice clears things up in seconds.`,vPhone:"Phone number",vSave:"Save",vChange:"Change number",vVoice:"Ask for a short voice message or video call.",vAsk:"Ask something only the real person knows and that was never written in this chat.",vCodeTip:"Tip: agree on a family code word in person. Never send it by WhatsApp.",vCodePh:"Family code word",vCodeAsk:"Ask for your family code word.",vShow:"Show",vHide:"Hide",vStore:"Phone numbers and the code word are stored only in this browser.",
  qTitle:"Quick check: paste one message",qHelp:"No export needed. Checks scam wording only — to compare with how the person usually writes, use a full chat export.",qBtn:"Check message",qPh:"Paste the suspicious message here…",qNone:"No typical scam phrases found. That doesn't prove the message is genuine — if money or codes are involved, call the person."},
 de:{brand:"ChatEcht",lede:"Klingt diese Nachricht wirklich nach deinem Freund? Dein Chat bleibt in diesem Browser – nichts wird hochgeladen.",dropTitle:"Chat prüfen",dropHelp:"In WhatsApp: auf den Namen tippen → Chat exportieren → Ohne Medien. Dann hier die .zip oder .txt wählen.",choose:"Datei wählen",demoBad:"Beispiel eines gehackten Chats",demoBadSub:"Lukas: 60 Tage normaler Chat, dann 3 Nachrichten um 3 Uhr nachts.",demoOk:"Normalen Chat testen",demoOkSub:"Derselbe Freund, keine Übernahme – sollte niedrig bleiben.",todo:"Was du tun solltest",findings:"Auffälligkeiten",tod:"Tageszeit",usual:"Übliche Aktivität",recent:"Neue Nachrichten",style:"Schreibstil",before:"Vorher",now:"Jetzt",proto:"Die Browser-Version vergleicht Schreibstil, Uhrzeiten und typische Betrugsformulierungen.",fImp:"Impressum",fPriv:"Datenschutz",fSup:"Support",fFaq:"Sicherheits-Tipps & FAQ",fNote:"ChatEcht liefert Wahrscheinlichkeiten, keine Gewissheit. Fragt jemand nach Geld, ruf die Person unter der bekannten Nummer an.",
  who:"Wer soll geprüft werden?",you:"du",meHint:n=>`Bist du „${n}“? `,meYes:"Das bin ich",meClear:"Nicht ich",
  low:"Geringes Risiko",medium:"Mittleres Risiko",high:"Hohes Risiko",
  lvlT:{low:n=>`Klingt ganz nach ${n}`,medium:()=>"Etwas ungewöhnlich – kurz nachfragen lohnt sich",high:()=>"Ungewöhnliches Muster – bitte kurz anrufen"},
  lvlD:{low:"Passt zum gewohnten Schreibstil und zu den üblichen Zeiten.",medium:"Schreibstil oder Uhrzeit weichen etwas vom gewohnten Muster ab.",high:"Deutliche Abweichungen im Stil oder dringende Geld- bzw. Code-Anfragen."},
  calm:"Jeder schreibt mal anders – etwa unterwegs, müde, unter Zeitdruck oder per Spracheingabe. Ein erhöhter Wert ist kein Beweis für Betrug und ein niedriger keine Garantie – hör vor Überweisungen oder Code-Weitergaben kurz die echte Stimme.",
  qLvl:{low:"Keine Warnzeichen gefunden",medium:"Etwas ungewöhnlich – kurz nachfragen lohnt sich",high:"Ungewöhnliches Muster – bitte kurz anrufen"},
  vNote:"Oder bitte um eine kurze Sprachnachricht:",vNoteMsg:"Hey, schick mir kurz eine Sprachnachricht, damit ich weiß, dass du es wirklich bist!",vCopy:"Nachricht kopieren",vCopied:"Kopiert",
  sub:(r,b,n)=>`${r} neue Nachrichten verglichen mit ${b} früheren von ${n}.`,
  advice:n=>`Bevor du Geld oder Codes schickst, hör die echte Stimme: Ruf ${n} unter der bekannten Nummer an, nicht über WhatsApp.`,
  match:n=>`Die neuen Nachrichten passen zum üblichen Stil von ${n}.`,
  rows:["Wörter pro Nachricht","Emojis pro Nachricht","Lieblings-Emojis","Beginnt kleingeschrieben","Nutzt „!“","Nutzt „?“","Typisches erstes Wort","Länge schwankt um (Wörter)","Nachrichten mit Emoji","Häufige kleine Wörter"],sRhythm:"Längen-Rhythmus verändert",dRhythmUp:"Die Nachrichtenlängen schwanken stärker als sonst.",dRhythmDown:"Die Nachrichten sind gleichmäßiger lang als sonst – wie nach Skript.",sEmoRh:"Emoji-Rhythmus verändert",dEmoRh:(r,b)=>`${r} % der neuen Nachrichten enthalten Emojis, sonst ${b} %.`,sFw:"Andere kleine Wörter",dFw:"Nutzt andere Alltagswörter (wie „ich“, „mal“, „so“) als sonst – ein klassisches Zeichen für einen anderen Schreiber.",
  eEmpty:"Die Datei ist leer.",eNone:"Keine WhatsApp-Nachrichten gefunden. Exportiere mit „Chat exportieren → Ohne Medien“.",eZip:"Die ZIP enthält keinen Chat (.txt).",eZipLib:"ZIP-Dateien lassen sich gerade nicht öffnen. Lade die Seite neu oder exportiere den Chat als .txt.",eFew:(n,m,r)=>`Von ${n} gibt es hier nur ${m} Textnachrichten. Mindestens ${r} sind nötig.`,
  sTime:"Ungewöhnliche Uhrzeit",dTime:(t,n,u)=>`Gesendet um ${t}. ${n} schreibt meist gegen ${u}.`,
  sLen:"Andere Nachrichtenlänge",dLonger:(a,b)=>`Viel längere Nachrichten als sonst (≈${a} Wörter statt ${b}).`,dShorter:(a,b)=>`Viel kürzere Nachrichten als sonst (≈${a} Wörter statt ${b}).`,
  sEmo:"Emoji-Gewohnheiten verändert",dFewer:(a,b)=>`Weniger Emojis als sonst (${a} pro Nachricht statt ${b}).`,dMore:(a,b)=>`Mehr Emojis als sonst (${a} pro Nachricht statt ${b}).`,
  sNew:"Neue Emojis",dNew:(e,n)=>`Nutzt ${e} – das hat ${n} bisher nie verwendet.`,
  sCase:"Groß-/Kleinschreibung verändert",dCaps:n=>`Beginnt Nachrichten mit Großbuchstaben. ${n} schreibt sonst klein.`,dLow:n=>`Beginnt Nachrichten kleingeschrieben. ${n} schreibt sonst groß.`,
  sPunct:"Zeichensetzung verändert",dPunct:["Nutzt öfter Ausrufezeichen als sonst.","Nutzt seltener Ausrufezeichen als sonst.","Nutzt öfter Fragezeichen als sonst.","Nutzt seltener Fragezeichen als sonst.","Nutzt öfter „…“ als sonst.","Nutzt seltener „…“ als sonst."],
  sOpen:"Ungewöhnlicher Nachrichtenbeginn",dOpen:(w,n)=>`Beginnt mit „${w}“ – so beginnt ${n} normalerweise nicht.`,
  cat:[["Bittet um Geld","Bittet dich, Geld zu schicken oder zu überweisen."],["Zahlungsdaten","Enthält eine IBAN oder nennt einen Zahlungsdienst."],["Gutscheinkarten","Erwähnt Gutschein- oder Prepaid-Karten – eine typische Betrugsmasche."],["Fragt nach einem Code","Fragt nach einem Bestätigungscode. Gib so etwas nie weiter."],["Zeitdruck","Setzt dich unter Druck, schnell zu handeln."],["Typische Ausrede","Nutzt eine typische Ausrede: neue Nummer, Handy kaputt, Konto gesperrt, kann nicht telefonieren."],["Abstimm-Link","Bittet dich, über einen Link abzustimmen – so werden oft Konten übernommen. Öffne den Link nicht und gib keinen Code ein, den du bekommst."],["Geräte-Kopplung („Ghost Pairing“)","Bittet dich, einen Foto-Link zu öffnen, einen QR-Code zu scannen oder einen Kopplungscode in WhatsApp einzugeben. Damit würde ein fremdes Gerät mit deinem Konto verknüpft, das dann mitliest und in deinem Namen schreibt. Niemals machen; prüfe Einstellungen → Verknüpfte Geräte."]],
  usualCat:n=>` ${n} erwähnt so etwas manchmal, daher zählt es weniger.`,
  sum1:(n,w,e,h)=>`${n} schreibt meist etwa ${w} Wörter pro Nachricht${e?" mit Emojis":""}, vor allem gegen ${h}.`,sumOk:"Die neuen Nachrichten passen zu diesem Muster.",sumDiff:(c,m)=>`Die neuen Nachrichten weichen in ${c} Punkten ab – vor allem: ${m}.`,
  vTitle:"Sicher nachprüfen",vCall:n=>`${n} jetzt anrufen`,vCallHint:n=>`Ruf ${n} kurz unter der bekannten Nummer an – die echte Stimme schafft in Sekunden Klarheit.`,vPhone:"Telefonnummer",vSave:"Speichern",vChange:"Nummer ändern",vVoice:"Bitte um eine kurze Sprachnachricht oder einen Videoanruf.",vAsk:"Frag etwas, das nur die echte Person weiß und das nie in diesem Chat stand.",vCodeTip:"Tipp: Vereinbart persönlich ein Familien-Codewort. Schick es nie per WhatsApp.",vCodePh:"Familien-Codewort",vCodeAsk:"Frag nach eurem Familien-Codewort.",vShow:"Anzeigen",vHide:"Verbergen",vStore:"Telefonnummern und Codewort werden nur in diesem Browser gespeichert.",
  qTitle:"Schnell-Check: eine Nachricht einfügen",qHelp:"Kein Export nötig. Prüft nur typische Betrugsformulierungen – für den Vergleich mit dem üblichen Schreibstil exportiere den ganzen Chat.",qBtn:"Nachricht prüfen",qPh:"Verdächtige Nachricht hier einfügen …",qNone:"Keine typischen Betrugsformulierungen gefunden. Das beweist nicht, dass die Nachricht echt ist – geht es um Geld oder Codes, ruf die Person an."}
};

Object.assign(T.en,{heroTitle:"Everyone writes with a fingerprint.",lede:"Someone who takes over a WhatsApp account can copy the name and the photo, but not the way your friend writes. ChatEcht compares both, right in your browser.",b1:"100% in your browser",b2:"Nothing uploaded",b3:"No account, no tracking",pvBad:"Taken over",pvOk:"Normal",pvOpen:"See the full report",fpCap:"Lukas's writing fingerprint, built from 60 days of chat. Switch to see what a takeover does to it.",youMsg:"Your message, checked for typical scam phrases.",tryTitle:"Got a strange message? Paste it here.",tryHelp:"Suspicious phrases light up while you type, and the fingerprint reacts. Nothing leaves this page.",checkTitle:"Compare a whole chat",checkLede:"For the real fingerprint, ChatEcht needs the chat history. It stays on your device; close the page and it's gone.",dropTitle:"Choose an exported chat",st1:"In WhatsApp, open the chat and tap the name.",st2:"Tap “Export Chat”, then “Without Media”.",st3:"Save the file and choose it here (.zip or .txt).",dropSmall:"You can also drag the file here.",whatTitle:"What gets compared",w1t:"Writing style",w1d:"Message length, emoji, capital letters, punctuation, first words.",w2t:"Time of day",w2d:"Does this person usually write at this hour?",w3t:"Scam phrases",w3d:"Money, IBANs, gift cards, codes, pressure, vote links.",breakdown:"What stood out",whyTitle:"In plain words",todSub:"When this person usually writes, and when the new messages came",styleSub:"Before and now, side by side"});
Object.assign(T.de,{heroTitle:"Jeder schreibt mit einem Fingerabdruck.",lede:"Wer ein WhatsApp-Konto übernimmt, kann Name und Foto kopieren – aber nicht, wie dein Kontakt schreibt. ChatEcht vergleicht beides, direkt in deinem Browser.",b1:"100 % im Browser",b2:"Kein Upload",b3:"Kein Konto, kein Tracking",pvBad:"Übernommen",pvOk:"Normal",pvOpen:"Ganzen Bericht ansehen",fpCap:"Lukas’ Schreib-Fingerabdruck aus 60 Tagen Chat. Schalte um und sieh, was eine Übernahme daraus macht.",youMsg:"Deine Nachricht, geprüft auf typische Betrugsformulierungen.",tryTitle:"Komische Nachricht bekommen? Füg sie hier ein.",tryHelp:"Verdächtige Stellen leuchten beim Tippen auf, und der Fingerabdruck reagiert. Nichts verlässt diese Seite.",checkTitle:"Einen ganzen Chat vergleichen",checkLede:"Für den echten Fingerabdruck braucht ChatEcht den Chatverlauf. Er bleibt auf deinem Gerät; Seite zu, alles weg.",dropTitle:"Exportierten Chat auswählen",st1:"Öffne in WhatsApp den Chat und tippe oben auf den Namen.",st2:"Tippe auf „Chat exportieren“, dann „Ohne Medien“.",st3:"Speichere die Datei und wähle sie hier aus (.zip oder .txt).",dropSmall:"Du kannst die Datei auch hierher ziehen.",whatTitle:"Was verglichen wird",w1t:"Schreibstil",w1d:"Länge, Emojis, Groß- und Kleinschreibung, Satzzeichen, erste Wörter.",w2t:"Uhrzeit",w2d:"Schreibt die Person sonst um diese Uhrzeit?",w3t:"Betrugsmaschen",w3d:"Geld, IBAN, Gutscheinkarten, Codes, Zeitdruck, Abstimm-Links.",breakdown:"Was auffällt",whyTitle:"Einfach erklärt",todSub:"Wann die Person sonst schreibt – und wann die neuen Nachrichten kamen",styleSub:"Vorher und jetzt im Vergleich"});
Object.assign(T.en,{exLabel:"Interactive example: sample chat",tryTitle:"Check a suspicious message",tryHelp:"Paste a message from a contact that feels off. Suspicious phrases light up while you type. Nothing leaves this page.",toWhole:"Or compare a whole chat",qYour:"Your result",qSingleT:"Single message only.",qSingle:"This checks known takeover phrases. To compare against this person's own writing fingerprint, export the whole chat.",
  fpCap:"Lukas's writing fingerprint from 60 days of chat. Switch to see what a takeover does to it. This is a demo, not your message.",
  confTitle:"How much history was compared",conf:{strong:"Strong baseline",good:"Good baseline",limited:"Limited baseline"},
  confD:{strong:(b,r,n)=>`${b} earlier messages from ${n} were compared with the ${r} most recent. That's plenty for a reliable writing fingerprint.`,good:(b,r,n)=>`${b} earlier messages from ${n} were compared with the ${r} most recent. Enough for a fingerprint; a longer chat makes it more reliable.`,limited:(b,r,n)=>`Only ${b} earlier messages from ${n} were compared with the ${r} most recent. The fingerprint is rough, so the score is turned down. Export a longer chat if you can.`}});
Object.assign(T.de,{exLabel:"Interaktives Beispiel: Beispiel-Chat",tryTitle:"Verdächtige Nachricht prüfen",tryHelp:"Füg eine Nachricht von einem Kontakt ein, die dir komisch vorkommt. Verdächtige Stellen leuchten beim Tippen auf. Nichts verlässt diese Seite.",toWhole:"Oder einen ganzen Chat vergleichen",qYour:"Dein Ergebnis",qSingleT:"Nur eine Nachricht.",qSingle:"Geprüft werden bekannte Übernahme-Formulierungen. Für den Vergleich mit dem persönlichen Schreib-Fingerabdruck dieser Person exportiere den ganzen Chat.",
  fpCap:"Lukas’ Schreib-Fingerabdruck aus 60 Tagen Chat. Schalte um und sieh, was eine Übernahme daraus macht. Das ist ein Beispiel, nicht deine Nachricht.",
  confTitle:"Wie viel Verlauf verglichen wurde",conf:{strong:"Starke Grundlage",good:"Gute Grundlage",limited:"Begrenzte Grundlage"},
  confD:{strong:(b,r,n)=>`${b} frühere Nachrichten von ${n} wurden mit den ${r} neuesten verglichen. Das reicht für einen verlässlichen Schreib-Fingerabdruck.`,good:(b,r,n)=>`${b} frühere Nachrichten von ${n} wurden mit den ${r} neuesten verglichen. Genug für einen Fingerabdruck; ein längerer Chat macht ihn verlässlicher.`,limited:(b,r,n)=>`Nur ${b} frühere Nachrichten von ${n} wurden mit den ${r} neuesten verglichen. Der Fingerabdruck ist grob, deshalb wird der Wert gedämpft. Exportiere wenn möglich einen längeren Chat.`}});
Object.assign(T.en,{driftT:"Time and writing style changed together",driftD:n=>`New messages arrive at an hour ${n} rarely writes AND sound clearly different. Each alone happens; together they are a typical sign of a takeover warming up.`,splitT:"Looks like a shared cost",splitD:"Mentions something you shared (food, tickets, a trip) with no pressure, excuse or code. Money requests like this are usually genuine, so they count less.",travelT:"Mentions travelling",travelD:n=>`${n} mentions a trip, so unusual times count less.`});
Object.assign(T.de,{driftT:"Uhrzeit und Schreibstil gleichzeitig verändert",driftD:n=>`Die neuen Nachrichten kommen zu einer Uhrzeit, zu der ${n} selten schreibt, UND klingen deutlich anders. Einzeln kommt beides vor; zusammen ist es ein typisches Zeichen für eine Übernahme, die sich „anwärmt“.`,splitT:"Klingt nach geteilten Kosten",splitD:"Es geht um etwas Gemeinsames (Essen, Karten, Reise) – ohne Zeitdruck, Ausrede oder Code. Solche Geldfragen sind meist echt und zählen weniger.",travelT:"Erwähnt eine Reise",travelD:n=>`${n} erwähnt eine Reise, deshalb zählen ungewöhnliche Uhrzeiten weniger.`});
Object.assign(T.en,{proofTitle:"Proof, not promises",pfReq:n=>`${n} requests sent since you started checking`,pfIdle:"Start a check and watch this counter stay at 0.",wipe:"Delete my data on this device",wiped:"Done. Everything ChatEcht stored on this device is deleted.",pfLockOn:"Network lock is on: your browser blocks this page from sending any data (checked just now).",pfLockOff:"Network lock couldn't be checked in this browser. ChatEcht still sends nothing.",pfOffOk:"Works offline: the site is saved on this device.",pfOffWait:"Offline mode gets ready after this first visit.",pfOffNow:"You're offline right now, and ChatEcht still works.",pfTip:"Try it yourself: switch on airplane mode, then check a chat.",share:"Ask someone you trust",speak:"Read aloud",stop:"Stop reading",copied:"Copied. Paste it into a message to someone you trust.",sharedOk:"Opened the chat you shared.",
  shareMsg:(n,p,why)=>`ChatEcht check: the latest messages from ${n} look unusual (${p}%). ${why ? "Main reasons: "+why+". " : ""}Before I send money or codes: can you help me check? Let's call ${n} on the number we already know.`,
  shareQuick:(p,why)=>`I got a message that ChatEcht flags (${p}%): ${why}. Can you take a look with me before I reply?`});
Object.assign(T.de,{proofTitle:"Beweise statt Versprechen",pfReq:n=>`${n} Anfragen gesendet, seit du prüfst`,pfIdle:"Starte eine Prüfung und sieh zu, wie dieser Zähler bei 0 bleibt.",wipe:"Meine Daten auf diesem Gerät löschen",wiped:"Erledigt. Alles, was ChatEcht auf diesem Gerät gespeichert hatte, ist gelöscht.",pfLockOn:"Netzwerk-Sperre aktiv: Dein Browser verbietet dieser Seite, Daten zu senden (gerade geprüft).",pfLockOff:"Die Netzwerk-Sperre ließ sich in diesem Browser nicht prüfen. ChatEcht sendet trotzdem nichts.",pfOffOk:"Funktioniert offline: Die Seite ist auf diesem Gerät gespeichert.",pfOffWait:"Der Offline-Modus ist nach diesem ersten Besuch bereit.",pfOffNow:"Du bist gerade offline – und ChatEcht funktioniert trotzdem.",pfTip:"Probier es aus: Flugmodus an, dann einen Chat prüfen.",share:"Vertrauensperson fragen",speak:"Vorlesen",stop:"Vorlesen stoppen",copied:"Kopiert. Füg es in eine Nachricht an eine Vertrauensperson ein.",sharedOk:"Der geteilte Chat wurde geöffnet.",
  shareMsg:(n,p,why)=>`ChatEcht-Check: Die letzten Nachrichten von ${n} wirken ungewöhnlich (${p} %). ${why ? "Hauptgründe: "+why+". " : ""}Bevor ich Geld oder Codes schicke: Hilfst du mir beim Prüfen? Lass uns ${n} unter der bekannten Nummer anrufen.`,
  shareQuick:(p,why)=>`Ich habe eine Nachricht bekommen, die ChatEcht markiert (${p} %): ${why}. Schaust du sie dir mit mir an, bevor ich antworte?`});
const store = { get(k){try{return localStorage.getItem(k)}catch{return null}}, set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}} };
let lang = store.get("cg-lang") || ((navigator.language||"en").toLowerCase().startsWith("de") ? "de" : "en");
const t = k => T[lang][k];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ---------- Parser ----------
const IOS = /^\[(\d{1,4}[./-]\d{1,2}[./-]\d{1,4})\.?,? (\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?: ?[AaPp]\.? ?[Mm]\.?)?)\] (.*)$/;
const AND = /^(\d{1,4}[./-]\d{1,2}[./-]\d{1,4})\.?,? (\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?: ?[AaPp]\.? ?[Mm]\.?)?) [-–] (.*)$/;
const MEDIA = ["<attached:","<anhang:","<media omitted>","<medien ausgeschlossen>"];
const MEDIA_IOS = /^[\p{L}\p{N} .,•()-]{0,80}\b(omitted|weggelassen)$/iu; // "image omitted", "Bild weggelassen", "file.pdf • 2 Seiten Dokument weggelassen"
const DELETED = ["this message was deleted","you deleted this message","diese nachricht wurde gelöscht","du hast diese nachricht gelöscht"];
const EDITED = /\s*<(this message was edited|diese nachricht wurde bearbeitet\.?)>\s*$/i;
const strip = s => s.replace(/[‎‏‪-‮⁦-⁩]/g, "");

function header(line){
  line = line.replace(/^‎+/, "");
  const m = line.match(IOS) || line.match(AND); if(!m) return null;
  const sep = m[1].match(/[./-]/)[0], p = m[1].split(sep).map(Number);
  const tl = m[2].toLowerCase(), tp = m[2].match(/\d+/g).map(Number);
  return {a:p[0],b:p[1],c:p[2],four:m[1].split(sep)[0].length===4,sep,h:tp[0],mi:tp[1],s:tp[2]||0,mer:tl.includes("p")?"pm":tl.includes("a")?"am":null,rest:m[3]};
}
function parse(text, title){
  text = text.replace(/﻿/g,"").replace(/[  ]/g," ");
  const lines = text.split(/\r\n|\r|\n/);
  if(!lines.some(l=>l.trim())) throw new Error(t("eEmpty"));
  const hs = lines.map(header);
  const all = hs.filter(Boolean); if(!all.length) throw new Error(t("eNone"));
  const order = all.some(h=>h.four) ? "ymd" : all.some(h=>h.a>12) ? "dmy" : all.some(h=>h.b>12) ? "mdy"
    : all.some(h=>h.sep===".") ? "dmy" : all.some(h=>h.mer) ? "mdy" : (lang==="en"&&navigator.language==="en-US" ? "mdy" : "dmy");
  const msgs = [];
  lines.forEach((line,i)=>{
    const h = hs[i];
    if(h){
      let [y,mo,d] = order==="dmy"?[h.c,h.b,h.a]:order==="mdy"?[h.c,h.a,h.b]:[h.a,h.b,h.c];
      let hr = h.h; if(h.mer==="am"&&hr===12) hr=0; if(h.mer==="pm"&&hr<12) hr+=12;
      const date = new Date(y<100?2000+y:y, mo-1, d, hr, h.mi, h.s);
      if(date.getDate()===d && mo>=1 && mo<=12){ msgs.push(makeMsg(msgs.length, date, h.rest)); return; }
    }
    if(msgs.length) msgs[msgs.length-1].body += "\n" + strip(line);
  });
  msgs.forEach(m=>{ const e = EDITED.test(m.body); m.body = m.body.replace(EDITED,"").trim(); m.edited = m.edited||e; });
  const counts = {}; msgs.forEach(m=>{ if(m.kind!=="system"&&m.sender) counts[m.sender]=(counts[m.sender]||0)+1; });
  const people = Object.keys(counts).sort((x,y)=>counts[y]-counts[x]||x.localeCompare(y));
  return {title, msgs, people, counts};
}
function makeMsg(id, ts, rest){
  const i = rest.indexOf(": ");
  if(i<0) return {id,ts,sender:null,body:strip(rest),kind:"system"};
  const raw = rest.slice(i+2), lrm = raw.startsWith("‎");
  const body = strip(raw), low = body.toLowerCase();
  const kind = DELETED.some(d=>low.startsWith(d)) ? "deleted" : ((MEDIA.some(d=>low.includes(d)) && body.length<120) || (lrm && MEDIA_IOS.test(body))) ? "media" : lrm ? "system" : "text";
  return {id,ts,sender:kind==="system"?null:strip(rest.slice(0,i)).trim(),body,kind,edited:false};
}
const titleFrom = n => { let s = n.replace(/\.[^.]+$/,""); for(const p of ["WhatsApp Chat - ","WhatsApp-Chat - ","WhatsApp Chat with ","WhatsApp-Chat mit ","WhatsApp Chat mit "]) if(s.startsWith(p)){s=s.slice(p.length);break;} s=s.trim(); return !s||s==="_chat"?"WhatsApp Chat":s; };

// ---------- Sample chats ----------
function sample(hijacked){
  let seed = 42; const rnd = ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let x=Math.imul(seed^seed>>>15,1|seed); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; };
  const L = ["yo bist du heute beim training? 😄","bin gleich da 🙌","haha voll gut 😂","läuft bei mir 👌","kommst du später noch vorbei?","hab grad gegessen, bin satt 😅","geil, machen wir so 👍","schick mal die fotos von gestern 📸","bin noch im büro, dauert bisschen","morgen fußball? ⚽️","alles klar bis später 👋","wie wars bei dir heute?","oh nein 😂😂","jo passt","hast du lust auf pizza 🍕","bin unterwegs, bis gleich","danke dir 🙏","mega, freu mich 😄","sorry hab nicht aufs handy geschaut 😅","gute nacht 😴"];
  const A = ["Ja klar!","Bin dabei","Haha ok","Klingt gut","Gerne, bis dann","Alles gut bei mir"];
  const H = ["Hallo, mein Online-Banking ist gerade gesperrt und ich kann nichts überweisen. Kannst du mir bitte dringend 350 Euro per Echtzeit-Überweisung schicken? Ich zahle es dir morgen früh sofort zurück.","Es ist wirklich ein Notfall. Hier die IBAN: DE89 3704 0044 0532 0130 00, Empfänger M. Schneider.","Bitte antworte schnell. Ich kann gerade nicht telefonieren."];
  const out = [], pad = n=>String(n).padStart(2,"0");
  const line = (day,h,m,s,who,txt)=>{ const d=new Date(2026,8,1+day); out.push(`[${pad(d.getDate())}.${pad(d.getMonth()+1)}.${pad(d.getFullYear()%100)}, ${pad(h)}:${pad(m)}:${pad(s)}] ${who}: ${txt}`); };
  const pick = arr => arr[Math.floor(rnd()*arr.length)];
  for(let day=0; day<60; day++){
    const h = 17+Math.floor(rnd()*6), n = 1+Math.floor(rnd()*2);
    for(let i=0;i<n;i++) line(day,h,Math.floor(rnd()*50)+i*5,Math.floor(rnd()*60),"Lukas",pick(L));
    line(day,h,57,Math.floor(rnd()*60),"Alex",pick(A));
  }
  if(hijacked) H.forEach((txt,i)=>line(75,3,14+i,9,"Lukas",txt));
  else for(let i=0;i<3;i++) line(75,19,10+i*3,0,"Lukas",pick(L));
  return parse(out.join("\n"), "Lukas (Demo)");
}

// ---------- Engine ----------
const seg = typeof Intl!=="undefined" && Intl.Segmenter ? new Intl.Segmenter() : null;
const graphemes = s => seg ? Array.from(seg.segment(s), x=>x.segment) : Array.from(s);
const isEmoji = g => /\p{Extended_Pictographic}/u.test(g);
const top = (o,n) => Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
// Function words: the small words people use without thinking. Their mix is a classic authorship signal.
const FW = ["ich","du","und","ist","nicht","das","die","der","mir","mal","ja","aber","auch","so","noch","schon","bin","hab","doch","gerade",
  "i","you","the","and","is","it","to","a","not","just","my","me","that","have","can","are","was","so","but","really"];
function profile(ms){
  const p = {n:ms.length,words:0,emoji:0,excl:0,q:0,ell:0,low:0,starts:0,emojis:{},opens:{},lens:[],comma:0,emoMsg:0,fw:{},fwN:0};
  for(const m of ms){
    const tx = m.body; if(tx.includes("!")) p.excl++; if(tx.includes("?")) p.q++; if(tx.includes("...")||tx.includes("…")) p.ell++;
    for(const g of graphemes(tx)) if(isEmoji(g)){ p.emoji++; p.emojis[g]=(p.emojis[g]||0)+1; }
    const fl = tx.match(/\p{L}/u); if(fl){ p.starts++; if(fl[0]!==fl[0].toUpperCase()) p.low++; }
    const ws = tx.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[]; p.words += ws.length; if(ws[0]) p.opens[ws[0]]=(p.opens[ws[0]]||0)+1;
    p.lens.push(ws.length); if(tx.includes(",")) p.comma++; if(graphemes(tx).some(isEmoji)) p.emoMsg++;
    for(const w of ws) if(FW.includes(w)){ p.fw[w]=(p.fw[w]||0)+1; p.fwN++; }
  }
  const mean = p.lens.reduce((a,b)=>a+b,0)/Math.max(p.lens.length,1);
  const sd = Math.sqrt(p.lens.reduce((a,b)=>a+(b-mean)**2,0)/Math.max(p.lens.length,1));
  const n = Math.max(p.n,1);
  return {n:p.n,wpm:p.words/n,epm:p.emoji/n,excl:p.excl/n,q:p.q/n,ell:p.ell/n,lowStart:p.low/Math.max(p.starts,1),emojis:Object.fromEntries(top(p.emojis,20)),opens:Object.fromEntries(top(p.opens,50)),
    sd, comma:p.comma/n, emoMsg:p.emoMsg/n, fw:p.fw, fwN:p.fwN};
}
const CATS = [
  [0.40,[/überweis|ueberweis|echtzeit|instant transfer|wire transfer|bank transfer|send (me )?(the )?money|geld (zu )?(senden|schicken|leihen|überweisen)/i,/\b\d+([.,]\d{1,2})?\s?(€|euro\b|eur\b|dollar|usd\b|\$)/i,/[€$]\s?\d+/,/pay (you|u) back|zurück\s*(zahlen|überweisen|geben)|(zahl|geb|überweis)\p{L}*\s.{0,30}zurück/iu,/aushelfen|kleinen betrag|\bbetrag\b|(geld|euro|€|\d)\s?.{0,20}leihen|leihst du mir|lend me|spot me|borrow (some )?(money|cash)|help me out with (some )?(money|cash|a bit)|sort you out tomorrow|handle (a |the )?(quick )?payment|cover (it|this|a payment|the payment|the bill|me)|begleichen|springst du .{0,15}ein|einspringen|(customs|zoll).{0,40}(fee|gebühr|pay|zahl)|help me (to )?pay|(pay|bezahl)\p{L}* (something|etwas|was) online|send you the details|schick dir die (daten|details)|bekommst (alles|es) .{0,20}wieder/iu]],
  [0.50,[/\b[a-z]{2}\d{2}(\s?[a-z0-9]{4}){3,7}(\s?[a-z0-9]{1,4})?\b/i,/paypal|revolut|western union|moneygram|\b(bitcoin|btc|krypto|crypto|usdt)\b|kontonummer|bankverbindung|account number|bank details/i]],
  [0.55,[/gift ?cards?|vouchers?|gutschein|guthabenkarte|paysafe|google ?play.{0,10}(karte|card)|(apple|itunes).{0,10}(karte|card)|amazon.{0,10}(karte|card|gutschein)/i,/(app ?store|play ?store|google ?play|itunes|steam|amazon|apple).{0,25}(karte|card|guthaben|gutschein)|rückseite|back of the card|(pic|photo|picture) of the back/i]],
  [0.65,[/bestätigungscode|verification code|security code|sicherheitscode|\b(6|sechs)[- ]?stellig|\b(6|six)[- ]?digit/i,/\bcode\b.{0,40}(sms|geschickt|bekommen|weiterleit|schick)|(sms|whatsapp).{0,30}\bcode\b|(schick|send|forward|weiterleit)\p{L}*.{0,30}\bcode\b/iu,/(zahlen|ziffern|numbers|digits) (daraus|from (it|that|the (sms|text))|aus (der|dieser) sms)|(versehentlich|aus versehen|by mistake|accidentally).{0,30}\b(sms|text message)\b|\b(sms|text)\b.{0,30}(versehentlich|aus versehen|by mistake)/iu]],
  [0.20,[/dringend|notfall|\bsofort\b|\bschnell\b|urgent|emergency|\basap\b|right now|as soon as possible/i]],
  [0.30,[/neue nummer|new number|handy (ist )?(kaputt|weg|verloren)|phone (is )?(broken|lost)|gesperrt|\blocked\b|kann (gerade )?nicht (telefonieren|anrufen|reden)|can'?t (talk|call)|komme? (gerade |grad |gerad )?nicht (mehr )?an mein (konto|banking|geld)|lost my phone|handy (verloren|ins wasser|geklaut)|neues handy|new phone|can'?t (get into|access) my (bank|account|banking)|in a (bit of a )?bind|blöde[nr]? lage|notlage|don'?t call/i]],
  [0.70,[/(abstimm|umfrage|\bpoll\b|stimm\p{L}* (für|ab)|\bvot(e|ing)\b|stipendium|scholarship|wettbewerb|contest|casting).{0,120}(https?:\/\/|www\.|\b[\w-]+\.(com|de|net|org|info|xyz|top|site|online|link|ly|me|io|app|cc|gl)\b)/iu,/(https?:\/\/|www\.).{0,120}(abstimm|umfrage|\bpoll\b|\bvot(e|ing)\b|stipendium|scholarship|wettbewerb|contest)/i]],
  // Ghost pairing (BSI warning, Jan 2026): a trusted contact sends "I found your photo" + link, then you're asked
  // to type an 8-digit pairing code into WhatsApp, which links the scammer's browser to your account. Also QR-code linking.
  [0.70,[/(found|saw|look at|check out|seen)\s.{0,20}\b(your|ur) (photo|pic|picture|video)|(foto|bild|video) von dir|dein(en)? (foto|bild|video)|bist du das (auf|im|in) (dem |diesem )?(foto|bild|video|clip)|is (this|that) you\b/iu,/(gerät|device).{0,20}(verknüpf|koppel|link|pair)|(verknüpfungs|kopplungs|pairing).?code|qr.?code.{0,30}(scann|scan)|(scann|scan).{0,30}qr.?code/iu,/\b(8|acht)[- ]?(stellig|digit)|kopplungs-?code|pairing.?code|verknüpfungs-?code|verknüpfte geräte|linked devices|gerät (über|per|mit) (deiner |der )?(telefon)?nummer|link (a |the )?device|whatsapp web.{0,30}(code|scan|log ?in|anmeld)|(enter|type|put|gib|tipp|trag)\p{L}*\s.{0,40}\bcode\b.{0,25}(in|into|bei) whatsapp|code in whatsapp (ein|eingeben|enter)|(log|sign) ?in with your (phone )?number|(gib|trag)\p{L}* .{0,20}(deine |ihre )?(handy|telefon)?nummer ein|(einloggen|log ?in|sign ?in|anmelden).{0,30}(um es zu sehen|to (see|view|open) it|damit du es siehst)|(scann|scan)\p{L}*.{0,30}qr|qr.?code.{0,30}(scann|scan)/iu]],
];
const f1 = v => v.toFixed(1);
// A shared cost (pizza, tickets, holiday...) with no pressure, excuse, code, voucher or link is usually genuine.
const SPLIT = /pizza|essen|abendessen|rechnung vom|italiener|restaurant|griechen|durch (2|zwei)|halbe-halbe|pro person|each\b|jeder \d|the bill|split the|our share|kino|karten|tickets?|konzert|urlaub|ferienhaus|hotel|anteil|teilen|split|share|cottage|dinner|lunch|drinks|getränke|tankrechnung|fuel|petrol|gas money|geschenk für|present for/i;
const TRAVEL = /urlaub|gelandet|flughafen|zeitverschiebung|hotel|reise|landed|airport|holiday|vacation|time difference|jet ?lag|abroad|im ausland/i;
function scamScore(texts, baseHit){
  // Vote/link lures are often split over two messages ("please vote" + the link), so that category also looks at them together.
  const joined = texts.join(" ").replace(/\s+/g," ");
  const URL = /(https?:\/\/|www\.|\b[\w-]+\.(com|de|net|org|info|xyz|top|site|online|link|ly|me|io|app|cc|gl)\b)/i;
  const hits = CATS.map(([w,res],i)=>{
    if(i===7){ // ghost pairing: photo lure only counts together with a link; code/QR/linked-device steps count alone
      const [photo, ...steps] = res;
      return texts.some(tx=>steps.some(r=>r.test(tx))) || (photo.test(joined) && URL.test(joined));
    }
    return texts.some(tx=>res.some(r=>r.test(tx))) || (i===6 && res.some(r=>r.test(joined)));
  });
  const split = hits[0]||hits[1] ? texts.some(tx=>SPLIT.test(tx)) && ![2,3,4,5,6,7].some(i=>hits[i]) : false;
  let scam = 0; const sig = [];
  CATS.forEach(([w],i)=>{
    if(!hits[i]) return;
    const usual = baseHit ? baseHit(i) : false;
    let wt = w*(usual?.5:1); if(split && (i===0||i===1)) wt *= .2;
    scam += wt; sig.push({i,usual,wt});
  });
  return {scam:Math.min(1,scam), sig, split};
}
function assess(chat, name){
  const ms = chat.msgs.filter(m=>m.sender===name && m.kind==="text" && m.body);
  if(ms.length < 13) throw new Error(t("eFew")(name, ms.length, 13));
  const last = ms[ms.length-1].ts, cutoff = new Date(last - 7*864e5);
  let inWin = 0; for(let i=ms.length-1;i>=0 && ms[i].ts>cutoff;i--) inWin++;
  const rc = Math.min(Math.max(inWin,3),20,ms.length-10);
  const base = ms.slice(0,ms.length-rc), rec = ms.slice(-rc);
  const B = profile(base), R = profile(rec), q = B.n<50?0.5:B.n<300?0.8:1;
  const sig = [];
  // style
  const comps = [];
  const lenD = Math.min(1,Math.abs(R.wpm-B.wpm)/Math.max(B.wpm,3));
  comps.push([t("sLen"),lenD,.25,R.wpm>B.wpm?t("dLonger")(f1(R.wpm),f1(B.wpm)):t("dShorter")(f1(R.wpm),f1(B.wpm))]);
  const emoD = (B.epm<.1&&R.epm<.1)?0:Math.min(1,Math.abs(R.epm-B.epm)/Math.max(B.epm,.3));
  comps.push([t("sEmo"),emoD,.2,R.epm<B.epm?t("dFewer")(f1(R.epm),f1(B.epm)):t("dMore")(f1(R.epm),f1(B.epm))]);
  const newE = Object.keys(R.emojis).filter(e=>!(e in B.emojis));
  comps.push([t("sNew"),(Object.keys(B.emojis).length&&newE.length&&newE.length===Object.keys(R.emojis).length)?.6:0,.1,t("dNew")(newE.slice(0,3).join(" "),name)]);
  comps.push([t("sCase"),Math.min(1,Math.abs(R.lowStart-B.lowStart)*1.5),.15,R.lowStart<B.lowStart?t("dCaps")(name):t("dLow")(name)]);
  const pp = [[B.excl,R.excl],[B.q,R.q],[B.ell,R.ell]].map(([b,r],i)=>({d:Math.min(1,Math.abs(r-b)*1.5),txt:t("dPunct")[i*2+(r>b?0:1)]}));
  const big = pp.reduce((a,b)=>b.d>a.d?b:a);
  comps.push([t("sPunct"),pp.reduce((s,x)=>s+x.d,0)/3,.15,big.txt]);
  const bo = Object.values(B.opens).reduce((a,b)=>a+b,0), ro = Object.values(R.opens).reduce((a,b)=>a+b,0);
  const novel = Object.entries(R.opens).filter(([w])=>!(w in B.opens));
  comps.push([t("sOpen"),bo>=10&&ro?novel.reduce((s,[,c])=>s+c,0)/ro*.8:0,.15,t("dOpen")(novel.slice(0,3).map(x=>x[0]).join("”, “"),name)]);
  // length rhythm: how much message length usually varies
  comps.push([t("sRhythm"),Math.min(1,Math.abs(R.sd-B.sd)/Math.max(B.sd,2)),.08,R.sd>B.sd?t("dRhythmUp"):t("dRhythmDown")]);
  // emoji rhythm: share of messages that contain any emoji
  comps.push([t("sEmoRh"),Math.min(1,Math.abs(R.emoMsg-B.emoMsg)*1.3),(B.emoMsg<.1&&R.emoMsg<.1)?0:.07,t("dEmoRh")(Math.round(R.emoMsg*100),Math.round(B.emoMsg*100))]);
  // function-word mix (cosine distance), only with enough words
  const cos = (a,b)=>{ let d=0,x=0,y=0; for(const w of FW){ const u=a[w]||0,v=b[w]||0; d+=u*v; x+=u*u; y+=v*v; } return x&&y ? d/Math.sqrt(x*y) : 0; };
  const fwOK = B.fwN>=20&&R.fwN>=4;
  comps.push([t("sFw"),fwOK?Math.min(1,(1-cos(B.fw,R.fw))*1.2):0,fwOK?.1:0,t("dFw")]);
  const conf = Math.min(1,.5+rec.length/10);
  const style = comps.reduce((s,c)=>s+c[1]*c[2],0)/comps.reduce((s,c)=>s+c[2],0)*conf;
  comps.filter(c=>c[1]>=.5).forEach(c=>sig.push({cat:"style",sev:c[1]*conf,title:c[0],detail:c[3]}));
  // scam
  const sc = scamScore(rec.map(m=>m.body), i=>{ const res=CATS[i][1]; return base.filter(m=>res.some(r=>r.test(m.body))).length/Math.max(base.length,1) >= .05; });
  const scam = sc.scam;
  sc.sig.forEach(x=>sig.push({cat:"scam",sev:x.wt,title:t("cat")[x.i][0],detail:t("cat")[x.i][1]+(x.usual?t("usualCat")(name):"")}));
  if(sc.split) sig.push({cat:"style",sev:.05,title:t("splitT"),detail:t("splitD")});
  // timing
  const hist = Array(24).fill(0); base.forEach(m=>hist[m.ts.getHours()]++);
  let timing = 0; const anom = rec.filter(m=>{const h=m.ts.getHours(); return (hist[(h+23)%24]+hist[h]+hist[(h+1)%24])/base.length < .02;});
  if(base.length>=10 && anom.length){
    timing = Math.min(1,anom.length/rec.length*1.2);
    const fmt = d=>d.toLocaleTimeString(lang==="de"?"de-DE":"en-US",{hour:"2-digit",minute:"2-digit"});
    const usualH = hist.map((c,h)=>[h,c]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]).map(x=>String(x[0]).padStart(2,"0")+":00").sort().join(", ");
    sig.push({cat:"time",sev:timing,title:t("sTime"),detail:t("dTime")(anom.slice(0,3).map(m=>fmt(m.ts)).join(", "),name,usualH)});
  }
  const travel = rec.some(m=>TRAVEL.test(m.body));
  if(timing && travel){ timing *= .5; sig.push({cat:"style",sev:.05,title:t("travelT"),detail:t("travelD")(name)}); }
  // Odd hour + clear style shift together (no strong lure yet) = typical warm-up of a takeover.
  const drift = scam<.35 && timing>=.3 && style>=.25;
  if(drift){ timing = Math.max(timing,.6); sig.push({cat:"time",sev:.3,title:t("driftT"),detail:t("driftD")(name)}); }
  const parts = [style*q*.6, scam*.7, timing*q*(scam>0||drift?.4:.3)];
  const score = 1 - parts.reduce((a,p)=>a*(1-p),1);
  return {name,score,sig:sig.sort((a,b)=>b.sev-a.sev),B,R,hist,recHours:rec.map(m=>m.ts.getHours()),rc:rec.length,bc:base.length};
}

// ---------- Quick check ----------
function quickCheck(text){
  const sc = scamScore([text]);
  const sig = sc.sig.map(x=>({sev:x.wt,title:t("cat")[x.i][0],detail:t("cat")[x.i][1]}));
  if(sc.split) sig.push({sev:.05,title:t("splitT"),detail:t("splitD")});
  return {score:sc.scam*0.95, sig:sig.sort((a,b)=>b.sev-a.sev)};
}
return { T, store, t, esc, IOS, AND, MEDIA, MEDIA_IOS, DELETED, EDITED, strip, header, parse, makeMsg, titleFrom, sample, seg, graphemes, isEmoji, top, FW, profile, CATS, f1, SPLIT, TRAVEL, scamScore, assess, quickCheck, get lang(){ return lang; }, setLang(l){ lang = l; } };
})();
