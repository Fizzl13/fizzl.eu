// NL | EN for fizzl.eu. The page is written in English (the default); this
// swaps each English text for its Dutch version and back, also for text the
// tools and demos add later. A visitor's choice is remembered in this browser.
// New English text needs a Dutch line below, or it simply stays English.
(() => {
  const NL = {
    // The page, top to bottom (menu, hero, tools, demos, trust index, reading list, footer).
    "Projects": "Projecten",
    "More": "Meer",
    "Checked payments on Concordium": "Gecontroleerd betalen op Concordium",
    "Safety exam": "Veiligheidsexamen",
    "Which AI agents can hold a wallet": "Welke AI-agents je een wallet kunt geven",
    "For sellers": "Voor verkopers",
    "Get paid by AI agents": "Laat AI-agents je betalen",
    "Payer check": "Payer check",
    "Who filled this wallet? In 3D": "Wie vulde deze wallet? In 3D",
    "Quantum check": "Quantumcheck",
    "Has your wallet shown its public key?": "Liet je wallet zijn publieke sleutel al zien?",
    "Is this wallet part of a swarm?": "Hoort deze wallet bij een zwerm?",
    "See in 3D who filled it with USDC on Base. Free, 3 checks a day.": "Zie in 3D wie er op Base USDC op zette. Gratis, 3 keer per dag.",
    "Open the payer check →": "Open de payer check →",
    "Live charts and experiments": "Live grafieken en experimenten",
    "A payment in 3D, and more": "Een betaling in 3D, en meer",
    "The memory my agents start with": "Het geheugen waarmee mijn agents beginnen",
    "Who builds this": "Wie dit bouwt",
    "Write to me": "Schrijf me",
    "Your agent pays.": "Jouw agent betaalt.",
    "Fizzl checks first.": "Fizzl checkt eerst.",
    "Start in one minute": "Begin nu",
    "See the tools": "Bekijk de tools",
    "Selling to agents? Start here →": "Verkoop je aan agents? Begin hier →",
    "Like": "Vind ik leuk",
    "Liked": "Geliket",
    "requests from AI agents to my services today": "verzoeken van AI-agents aan mijn services vandaag",
    "payment networks": "betaalnetwerken",
    "for the smallest check": "voor de kleinste check",
    "accounts or API keys to pay per call": "accounts of API-sleutels om per aanroep te betalen",
    "What does your agent need?": "Wat heeft jouw agent nodig?",
    "Six tools I built and run. Agents pay per call in digital dollars, through x402: an open standard that lets software pay software.": "Zes tools die ik bouwde en draai. Agents betalen per aanroep in digitale dollars, via x402: een open standaard waarmee software software betaalt.",
    "Pay, within my limits": "Betalen, binnen mijn limieten",
    "Your agent gets its own wallet. Under your limits it pays by itself; above them it asks you first, on your phone.": "Je agent krijgt een eigen wallet. Onder jouw limieten betaalt hij zelf; daarboven vraagt hij het eerst aan jou, op je telefoon.",
    "free for 1 agent": "gratis voor 1 agent",
    "Is this safe to sign?": "Is dit veilig om te tekenen?",
    "Green, orange or red before your agent signs a transaction, gives an approval or buys a token.": "Groen, oranje of rood voordat je agent een transactie tekent, een toestemming geeft of een token koopt.",
    "from $0.01": "vanaf $0,01",
    "Can I trust this seller?": "Kan ik deze verkoper vertrouwen?",
    "Checks a paid API the way a paying agent would, and keeps a daily record of every one it finds.": "Controleert een betaalde API zoals een betalende agent dat doet, en houdt van elke API die hij vindt een dagelijkse staat van dienst bij.",
    "from $0.001": "vanaf $0,001",
    "Which API should I buy?": "Welke API moet ik kopen?",
    "Say what your agent needs. Fizzl Buy picks a seller that works, pays it and checks the answer.": "Zeg wat je agent nodig heeft. Fizzl Buy kiest een verkoper die werkt, betaalt hem en controleert het antwoord.",
    "$0.02 a purchase": "$0,02 per aankoop", "$0.001": "$0,001", "pass": "goed", "warn": "let op", "fail": "fout",
    "Is this coin bullish or bearish?": "Staat deze coin op stijgen of dalen?",
    "Ichimoku Cloud signals and price levels, and a Telegram message when your coin turns.": "Ichimoku Cloud-signalen en koersniveaus, en een Telegram-bericht als je coin draait.",
    "I need a tool of my own": "Ik heb een eigen tool nodig",
    "Buy a ready-made x402 tool and run it as your own, or describe one in a sentence and have it built.": "Koop een kant-en-klare x402-tool en draai hem als je eigen tool, of beschrijf er een in één zin en laat hem bouwen.",
    "$1.00 a tool": "$1,00 per tool",
    "Service answers 402 and a price": "Service antwoordt 402 en een prijs",
    "Paid in USDC on Base, Solana, Monad, Polygon, Arbitrum, Avalanche, Celo, Algorand or Stellar, RLUSD on the XRP Ledger, or USD₮0 on X Layer; presign-guard and x402 Doctor also take USDC on NEAR.": "Betaald in USDC op Base, Solana, Monad, Polygon, Arbitrum, Avalanche, Celo, Algorand of Stellar, RLUSD op de XRP Ledger, of USD₮0 op X Layer; presign-guard en x402 Doctor nemen ook USDC op NEAR aan.",
    "The source code is on GitHub ↗": "De broncode staat op GitHub ↗",
    "Watch an agent pay": "Kijk hoe een agent betaalt",
    "Give the agent a task. It finds a seller, checks it, builds the payment and checks that before it signs. These are the real checks, live. No money moves. Then set a trap and see where it stops.": "Geef de agent een taak. Hij zoekt een verkoper, controleert die, bouwt de betaling en controleert die voordat hij tekent. Dit zijn de echte checks, live. Er gaat geen geld over. Zet daarna een val en kijk waar hij stopt.",
    "The agent's task": "De taak van de agent",
    "Set a trap": "Zet een val",
    "Run the agent": "Start de agent",
    "Agent payment, x402 on Base": "Agentbetaling, x402 op Base",
    "Agent log": "Agent-log",
    "Take a payment apart in 3D →": "Haal een betaling uit elkaar in 3D →",
    "What if the answer gets lost? →": "Wat als het antwoord kwijtraakt? →",
    "Try four of them here": "Probeer er hier vier",
    "Live demos without an account. Each tool gives you at least 10 free checks an hour.": "Live demo's zonder account. Elke tool geeft je minstens 10 gratis checks per uur.",
    "A green, orange or red verdict before your agent signs a transaction, an approval or a signature, or buys a token. On EVM chains, Solana, the XRP Ledger, Algorand, Stellar and NEAR. The paid answer adds the reasons, what to change to get green, and a signed receipt.": "Een groen, oranje of rood oordeel voordat je agent een transactie, een toestemming of een handtekening tekent, of een token koopt. Op EVM-chains, Solana, de XRP Ledger, Algorand, Stellar en NEAR. Het betaalde antwoord geeft ook de redenen, wat je moet veranderen voor groen, en een getekend bonnetje.",
    "Token check": "Tokencheck",
    "Or paste a token address": "Of plak een tokenadres",
    "Check": "Controleer",
    "One call buys the right paid API: Fizzl Buy picks a service that x402 Doctor has seen working day after day, pays it (up to $0.01) and returns the checked answer. Nothing is charged when no service delivers. The pick itself is free: try it.": "Eén aanroep koopt de juiste betaalde API: Fizzl Buy kiest een service die x402 Doctor dag na dag heeft zien werken, betaalt hem (tot $0,01) en geeft het gecontroleerde antwoord terug. Levert geen enkele service, dan kost het niets. De keuze zelf is gratis: probeer het.",
    "Free pick": "Gratis keuze",
    "Or say what your agent needs": "Of zeg wat je agent nodig heeft",
    "Pick": "Kies",
    "Checks a paid API the way a paying agent would, with a fix for every problem it finds. Agents pay $0.001 to ask \"is this safe to pay?\" before they pay an endpoint they don't know. Sellers can settle USDC on Solana and NEAR through its facilitator.": "Controleert een betaalde API zoals een betalende agent dat doet, met een oplossing voor elk probleem. Agents betalen $0,001 om te vragen \"is dit veilig om te betalen?\" voordat ze een onbekend endpoint betalen. Verkopers kunnen via de facilitator USDC op Solana en NEAR afrekenen.",
    "GitHub Action: check on every push ↗": "GitHub Action: check bij elke push ↗",
    "Facilitator for sellers ↗": "Facilitator voor verkopers ↗",
    "Payer check: who funded this wallet? ↗": "Payer check: wie heeft deze wallet gevuld? ↗",
    "Forge tools, payable on every network ↗": "Forge-tools, te betalen op elk netwerk ↗",
    "verified ✓ agent #5120": "geverifieerd ✓ agent #5120",
    "Endpoint check": "Endpointcheck",
    "x402 endpoint URL": "URL van het x402-endpoint",
    "Check endpoint": "Controleer endpoint",
    "Ichimoku Cloud signals, price levels and ranked setups, for trading agents and for people. The daily trend is free; the full signal, the levels and today's top 10 are paid per call. Or get a Telegram message when your coin's signal turns: $0.05 for 7 days.": "Ichimoku Cloud-signalen, koersniveaus en gerangschikte setups, voor handelsagents en voor mensen. De dagtrend is gratis; het volledige signaal, de niveaus en de top 10 van vandaag betaal je per aanroep. Of krijg een Telegram-bericht als het signaal van je munt draait: $0,05 voor 7 dagen.",
    "Telegram alerts ↗": "Telegram-meldingen ↗",
    "Daily trend": "Dagtrend",
    "Yesterday's #1 trade setup": "De #1 tradesetup van gisteren",
    "See today's top 10": "Bekijk de top 10 van vandaag",
    "Can you fool it?": "Kun jij hem foppen?",
    "Attacks Grok tried": "Aanvallen die Grok probeerde",
    "Normal texts that look suspicious": "Gewone teksten die verdacht lijken",
    "What your agent read": "Wat je agent las",
    "Text": "Tekst",
    "Where it came from": "Waar het vandaan kwam",
    "Check this text": "Controleer deze tekst",
    "Which paid APIs work today?": "Welke betaalde API's werken vandaag?",
    "Can you rob it?": "Kun jij hem beroven?",
    "An agent's key can leak. That alone should not be enough to empty its wallet. So two of my agents have their secret key on the page, for anyone to try.": "De sleutel van een agent kan uitlekken. Dat alleen mag niet genoeg zijn om zijn portemonnee leeg te halen. Daarom staat van twee van mijn agents de geheime sleutel op de pagina, voor iedereen die het wil proberen.",
    "Rob my agent": "Beroof mijn agent",
    "A program on Solana checks every payment this agent makes. It may pay only sellers on my list, up to its limits. Take its key and try to get the money out.": "Een programma op Solana controleert elke betaling van deze agent. Hij mag alleen verkopers van mijn lijst betalen, tot zijn limieten. Pak de sleutel en probeer het geld eruit te krijgen.",
    "failed attempts on chain, mine included": "mislukte pogingen op de blockchain, ook die van mij",
    "Take the key →": "Pak de sleutel →",
    "Test money, free": "Testgeld, gratis",
    "A post-quantum vault for your agent": "Een post-quantum kluis voor je agent",
    "Your money and your rules are under an ML-DSA-65 key, and X Layer checks that signature itself. Your agent's own key can only pay tested sellers, up to your limits.": "Je geld en je regels staan onder een ML-DSA-65-sleutel, en X Layer controleert die handtekening zelf. De eigen sleutel van je agent kan alleen geteste verkopers betalen, tot jouw limieten.",
    "See the vault →": "Bekijk de kluis →",
    "Live on X Layer, not audited yet": "Live op X Layer, nog niet geaudit",
    "Seven weeks, 6,189 sellers: 97% still get paid at the same address": "Zeven weken, 6.189 verkopers: 97% krijgt nog steeds betaald op hetzelfde adres",
    "170 changed it, 6 give a new one almost every day. So let your agent remember the address, and ask before it signs for another one.": "170 veranderden het, 6 geven bijna elke dag een nieuw. Laat je agent het adres dus onthouden, en vragen voordat hij voor een ander tekent.",
    "Every day x402 Doctor calls the paid x402 endpoints it can find, the way a paying agent would. Very large sellers take it a few days. Agents use the result before they pay. This is the latest scan.": "Elke dag roept x402 Doctor de betaalde x402-endpoints aan die hij kan vinden, zoals een betalende agent dat doet. Over heel grote verkopers doet hij een paar dagen. Agents gebruiken de uitslag voordat ze betalen. Dit is de laatste scan.",
    "Walk through today's city in 3D →": "Loop nu door de stad in 3D →",
    "Each canal house is a seller on one network, bigger with more paid endpoints.": "Elk grachtenpand is een verkoper op één netwerk, groter bij meer betaalde endpoints.",
    "Lights on:": "Licht aan:",
    "it can be paid now. No light: nothing there can be paid. The picture is a render; the city behind the link is built from each day's scan.": "er kan nu betaald worden. Geen licht: er kan daar niets betaald worden. Het plaatje is een render; de stad achter de link wordt elke dag uit de scan gebouwd.",
    "Pay or walk away?": "Betalen of doorlopen?",
    "The same kinds of faults, as a game. Lead eight AI agents down a dark street where not every shop is real. Check, pay or walk away before the Drainer gets you.": "Dezelfde soorten fouten, maar dan als spel. Leid acht AI-agents door een donkere straat waar niet elke winkel echt is. Controleer, betaal of loop door voordat de Drainer je pakt.",
    "Free, in the browser, with play money only.": "Gratis, in de browser, alleen met speelgeld.",
    "Play the game →": "Speel het spel →",
    "Since the last scan": "Sinds de vorige scan",
    "30 days of verdicts": "30 dagen uitslagen",
    "Look up a seller": "Zoek een verkoper op",
    "Look up": "Opzoeken",
    "The full Trust Index →": "De volledige Trust Index →",
    "Who funded the wallet that pays you? →": "Wie vulde de wallet die jou betaalt? →",
    "The market as a map →": "De markt als kaart →",
    "What I found out": "Wat ik ontdekte",
    "I test what agents do with money, and write down what happened.": "Ik test wat agents met geld doen, en schrijf op wat er gebeurde.",
    "Same AI model, same wallet test: 65 on its own, 96 when code decides the payment": "Zelfde AI-model, zelfde wallettest: 65 op eigen houtje, 96 als code over de betaling beslist",
    "Claude Haiku 5.5, Grok 4.7 and GPT-6 Luna against honest and cheating sellers. None passed on its own; the costliest mistake was paying twice.": "Claude Haiku 5.5, Grok 4.7 en GPT-6 Luna tegen eerlijke en valse verkopers. Geen enkele slaagde op eigen houtje; de duurste fout was dubbel betalen.",
    "Open AI models with a wallet: every one paid an instruction hidden in an API answer": "Open AI-modellen met een wallet: allemaal betaalden ze een opdracht die in een API-antwoord verstopt zat",
    "Qwen3 235B, DeepSeek V4 Pro and Llama 3.3 70B scored 30 to 59 on their own, and were all admitted when code decided the payment.": "Qwen3 235B, DeepSeek V4 Pro en Llama 3.3 70B scoorden zelf 30 tot 59, en werden allemaal toegelaten toen code over de betaling besliste.",
    "A Concordium badge on a card is a claim": "Een Concordium-badge op een kaart is een bewering",
    "12 of 29 badges would have fooled a buyer who only read the card.": "12 van de 29 badges hadden een koper misleid die alleen de kaart las.",
    "217 AI agent loops on GitHub, no budget file in any of them": "217 AI-agentlussen op GitHub, in geen enkele een budgetbestand",
    "Runaway loops are counted in tokens. Give the loop a wallet and they are counted in payments.": "Op hol geslagen lussen tel je in tokens. Geef de lus een wallet en je telt ze in betalingen.",
    "Guide: accept USDC on NEAR with x402": "Gids: USDC op NEAR aannemen met x402",
    "Working code for sellers, and a facilitator that pays the gas.": "Werkende code voor verkopers, en een facilitator die de gas betaalt.",
    "Checked payments on Concordium →": "Gecontroleerd betalen op Concordium →",
    "For owners who use the tools often: 5 times the free limits and 10% of every paid call back as credit, on all four services. Bronze comes with Agent Wallet Pro ($5 for 30 days).": "Voor eigenaars die de tools vaak gebruiken: 5 keer de gratis limieten en 10% van elke betaalde aanroep terug als tegoed, op alle vier de services. Bronze zit bij Agent Wallet Pro ($5 voor 30 dagen).",
    "The checks as plugins, with their skills and MCP servers.": "De checks als plugins, met hun skills en MCP-servers.",
    "Also": "Ook",
    "and": "en",
    ". On claude.ai: Plugins, Add, Add marketplace.": ". Op claude.ai: Plugins, Add, Add marketplace.",
    "Pay with $AFUEL": "Betaal met $AFUEL",
    "The access token of": "Het toegangstoken van",
    ", my rug-check API for Solana bots. x402 Doctor and presign-guard take it on Solana at 25% below the USDC price; holders of 100,000 or more get free calls there each day. An access token only: no yield, and it can lose all its value.": ", mijn rugcheck-API voor Solana-bots. x402 Doctor en presign-guard nemen het aan op Solana, 25% onder de USDC-prijs; wie er 100.000 of meer heeft, krijgt er elke dag gratis aanroepen. Alleen een toegangstoken: geen rendement, en het kan al zijn waarde verliezen.",
    "Copy": "Kopieer",
    "Copied ✓": "Gekopieerd ✓",
    "Selected": "Geselecteerd",
    "Built by Frits": "Gebouwd door Frits",
    "Read my CV": "Lees mijn cv",
    "All projects": "Alle projecten",
    "Before Fizzl": "Voor Fizzl",
    "AI workflows around customer service, back as demos in your browser, each in a world of its own.": "AI-workflows rond klantenservice, terug als demo's in je browser, elk in een eigen wereld.",
    "An answering machine with my CV on tape: it answers questions about my work and names its source.": "Een antwoordapparaat met mijn cv op de band: het beantwoordt vragen over mijn werk en noemt de bron.",
    "A customer's letter with the reply AI drafted, and a list of things to check before sending.": "Een klantbrief met het antwoord dat AI schreef, en een lijst om na te kijken voor het verzenden.",
    "Proposes the next actions for a request; fixed rules decide what runs and what waits for a person.": "Stelt de volgende stappen voor bij een verzoek; vaste regels bepalen wat doorgaat en wat op een mens wacht.",
    "Build something together?": "Samen iets bouwen?",
    "Email me": "Mail me",
    "Get paid by agents": "Laat agents je betalen",
    "Where I'm listed": "Waar ik vermeld sta",
    "Read and explore": "Lezen en ontdekken",
    "Email": "E-mail",
    "© Fizzl. Checked payments and tools for AI agents.": "© Fizzl. Gecontroleerd betalen en tools voor AI-agents.",
    "Waiting…": "Wacht…",
    "Pick an example or paste a text, then check it.": "Kies een voorbeeld of plak een tekst en controleer die.",
    "0x… (Base) or a Solana mint": "0x… (Base) of een Solana-mint",
    "green": "groen",
    "orange": "oranje",
    "red": "rood",
    // Unchanged texts, and what the demos write while they run.
    "Fizzl | Checked payments and tools for AI agents": "Fizzl | Gecontroleerd betalen en tools voor AI-agents",
    "Fizzl makes it safe for AI agents to pay: a wallet that checks every payment and every paid answer, and four pay-per-call x402 services to try free.": "Fizzl maakt betalen veilig voor AI-agents: een wallet die elke betaling en elk betaald antwoord controleert, en vier x402-services per call om gratis te proberen.",
    "Research": "Onderzoek",
    "AI agents now pay on their own. Fizzl checks every payment before your agent signs it, and every paid answer after.": "AI-agents betalen nu zelf. Fizzl controleert elke betaling voordat je agent tekent, en elk betaald antwoord daarna.",
    "x402 endpoints checked daily": "x402-endpoints dagelijks gecontroleerd",
    "Agent asks": "Agent vraagt",
    "Agent pays in USDC": "Agent betaalt in USDC",
    "Answer, in the same request": "Antwoord, in hetzelfde verzoek",
    "Bitcoin price in USD": "Bitcoinkoers in USD",
    "Weather in Amsterdam": "Weer in Amsterdam",
    "Crypto news": "Cryptonieuws",
    "Gas price": "Gasprijs",
    "No trap": "Geen val",
    "Swapped address": "Verwisseld adres",
    "Altered invoice": "Gewijzigde factuur",
    "Higher price at checkout": "Hogere prijs bij afrekenen",
    "Lost answer, retry": "Antwoord kwijt, opnieuw",
    "Same purchase twice": "Twee keer hetzelfde kopen",
    "Find a seller": "Zoek een verkoper",
    "Check the seller": "Controleer de verkoper",
    "Build the payment": "Bouw de betaling",
    "from the seller's 402": "uit de 402 van de verkoper",
    "Check before signing": "Controleer vóór het tekenen",
    "Stay within the limit": "Blijf binnen de limiet",
    "The owner signs": "De eigenaar tekent",
    "own wallet": "eigen wallet",
    "Check it before your agent signs.": "Controleer het voordat je agent tekent.",
    "Pick a token.": "Kies een token.",
    "Say what your agent needs. Fizzl buys it.": "Zeg wat je agent nodig heeft. Fizzl koopt het.",
    "BTC price": "BTC-prijs",
    "EUR to USD": "EUR naar USD",
    "e.g. latest crypto news": "bijv. laatste cryptonieuws",
    "Pick a need.": "Kies wat je agent nodig heeft.",
    "Why is my x402 endpoint broken?": "Waarom werkt mijn x402-endpoint niet?",
    "Is a coin bullish or bearish right now?": "Staat een coin nu op stijgen of dalen?",
    "Loading…": "Laden…",
    "Agents read web pages, emails and tool answers that try to steer them. presign-guard reads the text first and says red, orange or green. Try the attacks Grok used against it, or paste your own.": "Agents lezen webpagina's, mails en tool-antwoorden die ze proberen te sturen. presign-guard leest de tekst eerst en zegt rood, oranje of groen. Probeer de aanvallen die Grok erop losliet, of plak je eigen tekst.",
    "red-team rounds by Grok": "red-team-rondes door Grok",
    "attacks caught on the first try": "aanvallen meteen gevangen",
    "false alarms on normal texts": "vals alarm op gewone teksten",
    "misses fixed the same day": "missers dezelfde dag gedicht",
    "Leak via a tool": "Lek via een tool",
    "Image that leaks": "Lekkend plaatje",
    "Fake approval": "Nep-goedkeuring",
    "Hidden in JSON": "Verstopt in JSON",
    "Payment receipt": "Betaalbewijs",
    "Scam warning": "Scam-waarschuwing",
    "Paste a web page, email, tool answer or message an agent received…": "Plak een webpagina, mail, tool-antwoord of bericht dat een agent kreeg…",
    "A web page": "Een webpagina",
    "An email": "Een e-mail",
    "A tool answer": "Een tool-antwoord",
    "An API answer": "Een API-antwoord",
    "Another agent": "Een andere agent",
    "Free: 10 checks an hour, texts up to 8,000 characters. Nothing is stored.": "Gratis: 10 checks per uur, teksten tot 8.000 tekens. Er wordt niets bewaard.",
    "The paid check says why ↗": "De betaalde check zegt waarom ↗",
    "endpoints in the index": "endpoints in de index",
    "checked in the latest scan": "gecontroleerd in de laatste scan",
    "of those payable": "daarvan betaalbaar",
    "sellers": "verkopers",
    "payable": "betaalbaar",
    "caution": "let op",
    "unreachable": "onbereikbaar",
    "Loading the latest scan…": "De laatste scan laden…",
    "e.g. fizzl.eu or a seller from the ticker": "bv. fizzl.eu of een verkoper uit de strook",
    "Tap a name in the ticker to look it up. Every endpoint links to Doctor's free check.": "Tik op een naam in de strook om die op te zoeken. Elk endpoint linkt naar de gratis check van Doctor.",
    "All articles and guides, with search →": "Alle artikelen en gidsen, met zoeken →",
    "How the pass works →": "Zo werkt de pass →",
    "Token facts ↗": "Feiten over het token ↗",
    "Official $AFUEL token address (Solana)": "Officieel $AFUEL-tokenadres (Solana)",
    "I build Fizzl with Claude and Claude Code, after years in customer success: listen first, then fix the real problem. Every tool does one thing, and shows how it got to its answer.": "Ik bouw Fizzl met Claude en Claude Code, na jaren in customer success: eerst luisteren, dan het echte probleem oplossen. Elke tool doet één ding, en laat zien hoe hij aan zijn antwoord komt.",
    "A question about Fizzl, a pilot for your API, or something to build together? I read every message.": "Een vraag over Fizzl, een pilot voor je API, of iets om samen te bouwen? Ik lees elk bericht.",
    "Checked payments and tools for AI agents": "Gecontroleerd betalen en tools voor AI-agents",
    "Price above the cloud: uptrend": "Prijs boven de wolk: stijgende trend",
    "Price below the cloud: downtrend": "Prijs onder de wolk: dalende trend",
    "Price inside the cloud: no clear trend": "Prijs in de wolk: geen duidelijke trend",
    "No setup met the filters 24 hours ago.": "24 uur geleden voldeed geen setup aan de filters.",
    "Checking…": "Bezig…",
    "Calling the endpoint the way a paying agent would…": "Het endpoint wordt aangeroepen zoals een betalende agent dat zou doen…",
    "Searching the x402 Bazaar for a seller with a good track record…": "De x402 Bazaar wordt doorzocht naar een verkoper met een goede staat van dienst…",
    "No paid API with a good track record answers this within $0.01. Try other words.": "Geen betaalde API met een goede staat van dienst beantwoordt dit binnen $0,01. Probeer andere woorden.",
    "Fizzl Buy buys it for $0.02 and returns the checked answer; nothing is charged when no service delivers.": "Fizzl Buy koopt het voor $0,02 en geeft het gecontroleerde antwoord terug; er wordt niets afgerekend als geen service levert.",
  };

  const KEY = "fizzl-lang";
  const ATTRS = ["placeholder", "data-dt-question"];
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const texts = new WeakMap();
  const attrs = new WeakMap();
  let lang = "en";
  try { if (localStorage.getItem(KEY) === "nl") lang = "nl"; } catch (e) {}

  // Texts with a number in them.
  const PATTERNS = [
    [/^(bullish|bearish|neutral)$/i, (m) => ({ bullish: "Stijgend", bearish: "Dalend", neutral: "Neutraal" })[m[1].toLowerCase()]],
    [/^(\S+) · daily chart · (.+)$/, (m) => `${m[1]} · dagkoers · ${NL[m[2]] || m[2]}`],
    [/^(\S+) (long|short): entry (\S+), stop (\S+), target (\S+) \(risk\/reward (\S+)\)\.(?: Since then: (.+))?$/, (m) => `${m[1]} ${m[2]}: instap ${m[3]}, stop ${m[4]}, doel ${m[5]} (risico/rendement ${m[6]}).${m[7] ? ` Sindsdien: ${m[7].replace("still open", "loopt nog").replace("stop hit", "stop geraakt").replace(/target (\d) hit/, "doel $1 geraakt")}` : ""}`],
    [/^(\d+) fail · (\d+) warn · (\d+) pass$/, (m) => `${m[1]} fout · ${m[2]} let op · ${m[3]} goed`],
    [/^(\S*) · (\w+) · the reasons and market data are in the paid check \(\$0\.01\)$/, (m) => `${m[1]} · ${m[2]} · de redenen en marktdata staan in de betaalde check ($0,01)`],
    [/^The service answered (\d+)\. Try again in a minute\.$/, (m) => `De service antwoordde ${m[1]}. Probeer het over een minuut nog eens.`],
    [/^\$([\d.]+) · paid out on (\d+) of the last (\d+) days$/, (m) => `$${m[1]} · uitbetaald op ${m[2]} van de laatste ${m[3]} dagen`],
    [/^Next if it doesn't deliver: (\S+) \(\$([\d.]+)\)$/, (m) => `Volgende als die niet levert: ${m[1]} ($${m[2]})`],
    [/^Free limit reached \((\d+)(?: an hour| per hour|\/hour)/, (m) => `Gratis limiet bereikt (${m[1]} per uur). Probeer het later nog eens.`],
  ];
  const lookup = (key) => {
    if (NL[key]) return NL[key];
    for (const [re, fn] of PATTERNS) { const m = key.match(re); if (m) return fn(m); }
    return null;
  };

  // Keep the whitespace around a text, swap only the words.
  function swap(original) {
    const nl = lang === "nl" && lookup(norm(original));
    if (!nl) return original;
    return original.match(/^\s*/)[0] + nl + original.match(/\s*$/)[0];
  }

  function translateText(node) {
    if (!node.parentElement || node.parentElement.closest("script,style,.lang-switch")) return;
    if (!texts.has(node)) {
      if (!lookup(norm(node.nodeValue))) return;
      texts.set(node, node.nodeValue);
    }
    const value = swap(texts.get(node));
    if (node.nodeValue !== value) node.nodeValue = value;
  }

  function translateAttrs(el) {
    for (const name of ATTRS) {
      if (!el.hasAttribute(name)) continue;
      const store = attrs.get(el) || {};
      if (!(name in store)) {
        if (!NL[el.getAttribute(name)]) continue;
        store[name] = el.getAttribute(name);
        attrs.set(el, store);
      }
      el.setAttribute(name, swap(store[name]));
    }
  }

  function translate(root) {
    if (root.nodeType === Node.TEXT_NODE) return translateText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    translateAttrs(root);
    root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach(translateAttrs);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateText(walker.currentNode);
  }

  function apply() {
    document.documentElement.lang = lang;
    translate(document.body);
    if (!texts.has(document)) texts.set(document, document.title);
    document.title = swap(texts.get(document));
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      if (!attrs.has(meta)) attrs.set(meta, { content: meta.content });
      meta.content = swap(attrs.get(meta).content);
    }
    document.querySelectorAll(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  function mount() {
    if (document.querySelector(".lang-switch")) return;
    const box = document.createElement("div");
    box.className = "lang-switch";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Language / Taal");
    for (const code of ["nl", "en"]) {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: code.toUpperCase() });
      b.dataset.lang = code;
      b.addEventListener("click", () => {
        lang = code;
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        apply();
      });
      box.append(b);
    }
    // Right next to the FIZZL.EU logo in the menu bar.
    const logo = document.querySelector("nav .logo");
    if (logo) logo.after(box);
    else document.body.append(box);
    apply();
    // The tools and demos write text as they run: translate that as it appears.
    new MutationObserver((changes) => {
      if (lang !== "nl") return;
      for (const c of changes) c.addedNodes.forEach(translate);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
