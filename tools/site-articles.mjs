// Copy for the two pages the website audit of 2026-12-27 asked for: a
// comparison with Trimsub and "which tracker should I use". Rendered by
// tools/build-guides.mjs into backend/articles/ and served by backend/server.js.
//
// EVERY CLAIM ABOUT ANOTHER APP IS THAT APP'S OWN, read on its Google Play page
// on the `checked` date, and quoted where it is quoted. Comparing with a named
// rival is allowed in Austria only while it is true and checkable (UWG § 2a), so
// changing a claim means reading the listing again and moving `checked`.
// `__tests__/site-articles.test.js` fails six months after that date.

export const CHECKED = "2026-12-27";

export const ARTICLES = [
  {
    file: "trimio-vs-trimsub",
    path: { en: "/trimio-vs-trimsub", de: "/de/trimio-oder-trimsub" },
    en: {
      title: "Trimio vs Trimsub: which one fits you? (2026)",
      description: "Two Android subscription trackers that never ask for your bank login, compared on account, limits, ads, reminders and help with cancelling.",
      h1: "Trimio vs Trimsub",
      sub: "Two Android subscription trackers that never ask for your bank login. They make different trades after that.",
      meta: "Checked on {date} against both Google Play listings. We make Trimio, so read this as one side's view. Trimio is not affiliated with Trimsub.",
      sections: [
        { h2: "The short answer", list: [
          "<strong>Choose Trimsub</strong> if you want no account at all, have more than five subscriptions and do not want to pay, or want to see which apps you no longer open.",
          "<strong>Choose Trimio</strong> if cancelling is the part you put off, you want your list back when you change phones, or you do not want ads.",
        ] },
        { h2: "Side by side", table: {
          head: ["", "Trimio", "Trimsub"],
          rows: [
            ["Bank login", "Not needed", "Not needed"],
            ["Account", "Email or Google, so your list is there when you sign in on a new phone", "None: “No account, no login, no bank or card linking. Your list stays on your phone.”"],
            ["Limit and price", "Free for up to five subscriptions. Premium, a paid plan, removes the limit", "“No 4- or 5-subscription cap.” Its listing says it contains ads"],
            ["Reminders", "Before a renewal and before a free trial turns into a paid plan, at the lead time you choose. By email too with Premium", "“Get a notification before each renewal and before a free trial turns paid. Choose the time and how many days ahead.”"],
            ["Help with cancelling", "Step by step guides for over 30 services, with a direct link to the right page", "“One tap to your Google Play subscriptions page or the service's cancel page.”"],
            ["Finding waste", "Points out two services of the same kind, and estimates what paying yearly could save", "“Flags apps you haven't opened in 30+ days”, if you turn on usage access"],
            ["Adding a subscription", "Pick a template, paste a confirmation email, or type it in", "“Tick the subscription apps already on your phone”, the rest by hand"],
            ["Changing phones", "Sign in and your list is there", "“Export and import a backup file anytime.”"],
            ["Home screen widget", "No", "Yes"],
          ] } },
        { h2: "The trade behind it", p: [
          "Trimsub keeps everything on one phone and asks for nothing. That is the simplest form of privacy, and the backup file is your job.",
          "Trimio asks for an account so a lost or new phone does not lose your list. It stores what you enter, sends it encrypted over HTTPS and never sells it. You can delete the account and everything in it from inside the app.",
        ] },
      ],
      faqTitle: "Questions about both",
      faq: [
        ["Does Trimio or Trimsub need my bank login?", "Neither does. In both apps you add your subscriptions yourself, so each app only knows about what you add."],
        ["Which one is free without a limit?", "Trimsub: its listing says there is no cap, and that it contains ads. Trimio is free for up to five subscriptions, without ads, and Premium removes the limit."],
        ["Which one helps me cancel?", "Both take you to the right page. Trimio also shows the steps one by one for over 30 services, among them Netflix, Spotify, Disney+, Amazon Prime and YouTube Premium. Neither app cancels for you."],
      ],
    },
    de: {
      title: "Trimio oder Trimsub: Was passt zu dir? (2026)",
      description: "Zwei Abo-Apps für Android ohne Bankzugang im Vergleich: Konto, Limit, Werbung, Erinnerungen und Hilfe beim Kündigen.",
      h1: "Trimio oder Trimsub",
      sub: "Zwei Abo-Apps für Android, die nie nach deinem Bankzugang fragen. Danach gehen sie verschiedene Wege.",
      meta: "Geprüft am {date} anhand beider Einträge bei Google Play. Trimio ist von uns, lies das also als eine Seite der Geschichte. Trimio ist nicht mit Trimsub verbunden.",
      sections: [
        { h2: "Die kurze Antwort", list: [
          "<strong>Nimm Trimsub</strong>, wenn du gar kein Konto willst, mehr als fünf Abos hast und nichts zahlen möchtest oder sehen willst, welche Apps du nicht mehr öffnest.",
          "<strong>Nimm Trimio</strong>, wenn du das Kündigen vor dir herschiebst, deine Liste auch auf einem neuen Handy haben willst oder keine Werbung möchtest.",
        ] },
        { h2: "Im direkten Vergleich", table: {
          head: ["", "Trimio", "Trimsub"],
          rows: [
            ["Bankzugang", "Nicht nötig", "Nicht nötig"],
            ["Konto", "E-Mail oder Google, damit deine Liste auch auf einem neuen Handy da ist", "Keines: „Kein Konto, kein Login, keine Bank- oder Kartenverknüpfung. Deine Liste bleibt auf deinem Handy.“"],
            ["Limit und Preis", "Kostenlos für bis zu fünf Abos. Premium, ein bezahlter Plan, hebt das Limit auf", "„Kein Limit von 4 oder 5 Einträgen.“ Laut Eintrag enthält die App Werbung"],
            ["Erinnerungen", "Vor einer Verlängerung und bevor eine Testphase kostenpflichtig wird, so früh du willst. Mit Premium auch per E-Mail", "„Benachrichtigung vor jeder Verlängerung und bevor ein kostenloses Probeabo kostenpflichtig wird. Uhrzeit und Vorlauf frei wählbar.“"],
            ["Hilfe beim Kündigen", "Anleitungen Schritt für Schritt für über 30 Dienste, mit direktem Link zur richtigen Seite", "„Ein Tipp zu deinen Google Play-Abos oder zur Kündigungsseite des Dienstes.“"],
            ["Unnötiges finden", "Zeigt, wenn du zwei Dienste derselben Art hast, und schätzt, was jährliche Zahlung sparen könnte", "Markiert mit Nutzungszugriff Apps, „die du seit über 30 Tagen nicht geöffnet hast“"],
            ["Abo hinzufügen", "Vorlage wählen, Bestätigungsmail einfügen oder selbst eintragen", "„Hake die Abo-Apps an, die schon auf deinem Handy sind“, den Rest von Hand"],
            ["Neues Handy", "Anmelden, und deine Liste ist da", "„Backup-Datei jederzeit exportieren und importieren.“"],
            ["Widget", "Nein", "Ja"],
          ] } },
        { h2: "Was dahintersteckt", p: [
          "Trimsub behält alles auf einem Handy und verlangt nichts von dir. Einfacher geht Datenschutz nicht, dafür ist das Backup deine Sache.",
          "Trimio braucht ein Konto, damit deine Liste ein verlorenes oder neues Handy übersteht. Gespeichert wird, was du einträgst, übertragen wird es verschlüsselt über HTTPS, verkauft wird es nie. Dein Konto und alles darin kannst du direkt in der App löschen.",
        ] },
      ],
      faqTitle: "Fragen zu beiden",
      faq: [
        ["Brauchen Trimio oder Trimsub meinen Bankzugang?", "Nein, beide nicht. Du fügst deine Abos selbst hinzu, deshalb kennt jede App nur das, was du einträgst."],
        ["Welche App ist ohne Limit kostenlos?", "Trimsub: Laut Eintrag gibt es kein Limit, dafür Werbung. Trimio ist für bis zu fünf Abos kostenlos und ohne Werbung, Premium hebt das Limit auf."],
        ["Welche App hilft mir beim Kündigen?", "Beide bringen dich zur richtigen Seite. Trimio zeigt dir für über 30 Dienste auch die einzelnen Schritte, darunter Netflix, Spotify, Disney+, Amazon Prime und YouTube Premium. Kündigen musst du bei beiden selbst."],
      ],
    },
  },
  {
    file: "best-subscription-tracker-android",
    path: { en: "/best-subscription-tracker-android", de: "/de/beste-abo-app-android" },
    en: {
      title: "Best subscription tracker for Android, no bank login (2026)",
      description: "Which subscription tracker to use on Android without linking your bank: five things to check first, and three apps compared by what you need.",
      h1: "Which subscription tracker should I use on Android without linking my bank?",
      sub: "The best one is the one that warns you early enough to cancel. Five things to check, then three apps by what you need.",
      meta: "Checked on {date} against each app's Google Play listing. We make Trimio, so this is not a neutral test: where another app fits better, it says so.",
      sections: [
        { h2: "Five things to check before you install", steps: [
          "Does it ask for your bank login? An app that reads your account finds subscriptions by itself. An app that does not knows only what you add, and sees nothing else.",
          "Does the reminder come before the charge, and can you choose how many days before?",
          "Does it know about free trials, not only renewals? A trial you forgot to cancel is the most expensive kind of free.",
          "Does it help you cancel, or only list what you pay?",
          "What does the free version include, and is there an annual fee? Look for the limit and for ads.",
        ] },
        { h2: "Three apps, by what you need", cards: [
          ["You want a warning in time and help with cancelling: Trimio", "Reminders before a renewal and before a free trial turns into a paid plan, and step by step cancellation guides for over 30 services. No bank login and no ads. Free for up to five subscriptions, and Premium, a paid plan, removes the limit. It needs an account, so your list survives a new phone."],
          ["You want no account and no limit: Trimsub", "Its listing says “No account, no login, no bank or card linking” and “No 4- or 5-subscription cap”, and that it contains ads. It can also flag apps you have not opened for a month, if you turn on usage access. Your list stays on one phone, with a backup file you keep yourself.", ["/trimio-vs-trimsub", "Trimio vs Trimsub in detail"]],
          ["You want your bank account read for you: Rocket Money", "The opposite trade: “just link them once and let the app handle the rest”, says its listing about your accounts. Less typing, and the app sees your transactions. Google Play showed no install button for it when we opened its page for Austria."],
        ] },
        { h2: "What an app without your bank cannot do", p: [
          "It cannot find a subscription you never told it about. So give it one good start: go through twelve months of bank statements, your Google Play subscriptions and your PayPal automatic payments, and add everything that repeats. After that the reminders do the work.",
        ], link: ["/cancel", "How to cancel Netflix, Spotify, Disney+, Amazon Prime and YouTube Premium"] },
      ],
      faqTitle: "Short answers",
      faq: [
        ["Which subscription tracker works without linking my bank?", "Trimio and Trimsub both do, on Android. You add your subscriptions yourself, and the app reminds you before each renewal."],
        ["Is there a free subscription tracker for Android?", "Yes. Trimio is free for up to five subscriptions, without ads. Trimsub has no limit and contains ads."],
        ["How do I stop forgetting to cancel a free trial?", "Write down the last free day the moment you start the trial, and set a reminder a few days before it. In Trimio you add the trial with its end date, and it reminds you before it turns into a paid plan."],
      ],
    },
    de: {
      title: "Beste Abo-App für Android ohne Bankzugang (2026)",
      description: "Welche Abo-App für Android passt, wenn du dein Bankkonto nicht verknüpfen willst: fünf Fragen vorab und drei Apps im Vergleich.",
      h1: "Welche Abo-App für Android passt, wenn ich mein Bankkonto nicht verknüpfen will?",
      sub: "Die beste ist die, die dich früh genug warnt, um zu kündigen. Fünf Fragen vorab, dann drei Apps je nach Bedarf.",
      meta: "Geprüft am {date} anhand der Einträge bei Google Play. Trimio ist von uns, das hier ist also kein neutraler Test: Wo eine andere App besser passt, steht es da.",
      sections: [
        { h2: "Fünf Fragen, bevor du etwas installierst", steps: [
          "Will die App deinen Bankzugang? Eine App, die dein Konto ausliest, findet Abos von selbst. Eine ohne Bankzugang kennt nur, was du einträgst, und sieht auch sonst nichts.",
          "Kommt die Erinnerung vor der Abbuchung, und kannst du wählen, wie viele Tage vorher?",
          "Kennt sie auch Testphasen, nicht nur Verlängerungen? Eine vergessene Testphase ist die teuerste Art von kostenlos.",
          "Hilft sie dir beim Kündigen, oder listet sie nur auf, was du zahlst?",
          "Was ist kostenlos dabei, und gibt es eine Jahresgebühr? Achte auf das Limit und auf Werbung.",
        ] },
        { h2: "Drei Apps, je nach Bedarf", cards: [
          ["Du willst rechtzeitig gewarnt werden und Hilfe beim Kündigen: Trimio", "Erinnerungen vor einer Verlängerung und bevor eine Testphase kostenpflichtig wird, dazu Kündigungsanleitungen Schritt für Schritt für über 30 Dienste. Ohne Bankzugang und ohne Werbung. Kostenlos für bis zu fünf Abos, Premium, ein bezahlter Plan, hebt das Limit auf. Du brauchst ein Konto, dafür übersteht deine Liste ein neues Handy."],
          ["Du willst kein Konto und kein Limit: Trimsub", "Laut Eintrag „Kein Konto, kein Login, keine Bank- oder Kartenverknüpfung“ und „Kein Limit von 4 oder 5 Einträgen“, dafür mit Werbung. Mit Nutzungszugriff markiert die App auch, was du seit einem Monat nicht geöffnet hast. Deine Liste bleibt auf einem Handy, um das Backup kümmerst du dich selbst.", ["/de/trimio-oder-trimsub", "Trimio oder Trimsub im Detail"]],
          ["Du willst, dass die App dein Konto ausliest: Rocket Money", "Der umgekehrte Weg: Du verknüpfst deine Konten einmal, und die App erledigt laut Eintrag den Rest. Weniger Tippen, dafür sieht die App deine Umsätze. Google Play zeigte uns auf der Seite für Österreich keinen Button zum Installieren."],
        ] },
        { h2: "Was eine App ohne Bankzugang nicht kann", p: [
          "Sie findet kein Abo, von dem du ihr nichts erzählst. Nimm dir deshalb einmal Zeit: Geh zwölf Monate Kontoauszüge, deine Abos bei Google Play und die automatischen Zahlungen bei PayPal durch und trag alles ein, was sich wiederholt. Danach übernehmen die Erinnerungen.",
        ], link: ["/de/kuendigen", "Netflix, Spotify, Disney+, Amazon Prime und YouTube Premium kündigen"] },
      ],
      faqTitle: "Kurz beantwortet",
      faq: [
        ["Welche Abo-App funktioniert ohne Bankzugang?", "Trimio und Trimsub, beide für Android. Du trägst deine Abos selbst ein, und die App erinnert dich vor jeder Verlängerung."],
        ["Gibt es eine kostenlose Abo-App für Android?", "Ja. Trimio ist für bis zu fünf Abos kostenlos und ohne Werbung. Trimsub hat kein Limit und enthält Werbung."],
        ["Wie vergesse ich nicht mehr, eine Testphase zu kündigen?", "Notier dir den letzten kostenlosen Tag gleich beim Start und stell dir eine Erinnerung ein paar Tage vorher. In Trimio trägst du die Testphase mit ihrem Enddatum ein, und die App erinnert dich, bevor sie kostenpflichtig wird."],
      ],
    },
  },
];
