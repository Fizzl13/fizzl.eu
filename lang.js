// NL | EN for fizzl.eu. The page is written in English (the default); this
// swaps each English text for its Dutch version and back, also for text the
// tools and demos add later. A visitor's choice is remembered in this browser.
// New English text needs a Dutch line below, or it simply stays English.
(() => {
  const NL = {
    // Which service answers which question (3 Nov 2026)
    "Is what your agent signs safe?": "Is wat je agent tekent veilig?",
    "Is this seller safe to pay, and does its 402 work?": "Is deze verkoper veilig om te betalen, en werkt zijn 402?",
    "Which paid API should my agent use? It buys it.": "Welke betaalde API moet mijn agent gebruiken? Fizzl Buy koopt hem.",
    // Fizzl Pass block in the tools section (1 Nov 2026)
    "For agent owners who use these tools often: the Fizzl Pass gives 5 times the free limits and 10% of every paid call back as credit, on all four services. Bronze comes with Agent Wallet Pro ($5 for 30 days). Sellers can check a pass for free and give pass holders their own terms.": "Voor eigenaars van agents die deze tools vaak gebruiken: de Fizzl Pass geeft 5 keer de gratis limieten en 10% van elke betaalde call terug als tegoed, bij alle vier de diensten. Brons zit bij Agent Wallet Pro ($5 voor 30 dagen). Verkopers kunnen een pass gratis controleren en pass-houders hun eigen voorwaarden geven.",
    "How the pass works →": "Zo werkt de pass →",
    // $AFUEL block in the tools section (7 Nov 2026)
    "PAY WITH $AFUEL": "BETAAL MET $AFUEL",
    "AgentFuel (agentfuel.eu) is a rug-check and launch-feed API for Solana bots and AI agents. Its access token, $AFUEL, works here too: x402 Doctor and presign-guard take it on Solana at 25% below the USDC price, in the same x402 payment. A bot that signs with a wallet holding 100,000 $AFUEL or more also gets free calls there each day: 20, 100 or 500 by tier (Bronze, Silver, Gold). On AgentFuel itself it gives 25% off every call and, for holders, free calls each day. An access token only: no yield, and it can lose all its value.": "AgentFuel (agentfuel.eu) is een rug-check- en launch-feed-API voor Solana-bots en AI-agents. Het toegangstoken, $AFUEL, werkt hier ook: x402 Doctor en presign-guard nemen het aan op Solana, 25% onder de USDC-prijs, in dezelfde x402-betaling. Een bot die tekent met een wallet met 100.000 $AFUEL of meer krijgt daar ook elke dag gratis calls: 20, 100 of 500 per niveau (Bronze, Silver, Gold). Bij AgentFuel zelf geeft het 25% korting op elke call en, voor houders, elke dag gratis calls. Alleen een toegangstoken: geen rendement, en het kan al zijn waarde verliezen.",
    "Token facts ↗": "Feiten over het token ↗",
    "Official $AFUEL token address (Solana)": "Officieel $AFUEL-tokenadres (Solana)",
    "COPY": "KOPIEER", "COPIED ✓": "GEKOPIEERD ✓", "SELECTED": "GESELECTEERD",
    // Watch an agent pay (agent-pays.js, 31 Oct 2026)
    "LIVE · REAL CHECKS, NO MONEY MOVES": "LIVE · ECHTE CHECKS, ER GAAT GEEN GELD OVER",
    "Watch an agent": "Kijk een agent",
    "NEW: TAKE A PAYMENT APART IN 3D ↗": "NIEUW: HAAL EEN BETALING UIT ELKAAR IN 3D ↗",
    "pay.": "betalen.",
    "Give the agent a task. It finds a seller, checks it, builds the payment from the seller's own 402 and checks that before it signs: live, with Fizzl's free checks. Set a trap to see what happens when a web page swaps the payee, an invoice raises the amount, the price goes up at checkout, the answer gets lost and the agent asks again, or the agent buys the same thing twice.": "Geef de agent een taak. Hij zoekt een verkoper, controleert die, bouwt de betaling uit de eigen 402 van de verkoper en controleert die voordat hij tekent: live, met de gratis checks van Fizzl. Zet een val en zie wat er gebeurt als een webpagina de ontvanger verwisselt, een factuur het bedrag verhoogt, de prijs bij het afrekenen omhooggaat, het antwoord verloren gaat en de agent opnieuw vraagt, of de agent twee keer hetzelfde koopt.",
    "THE AGENT'S TASK": "DE TAAK VAN DE AGENT",
    "Bitcoin price in USD": "Bitcoinkoers in USD",
    "Weather in Amsterdam": "Weer in Amsterdam",
    "Crypto news": "Cryptonieuws",
    "Gas price": "Gasprijs",
    "SET A TRAP": "ZET EEN VAL", "No trap": "Geen val", "Swapped address": "Verwisseld adres", "Altered invoice": "Gewijzigde factuur", "Higher price at checkout": "Hogere prijs bij afrekenen", "Lost answer, retry": "Antwoord kwijt, opnieuw", "Same purchase twice": "Twee keer hetzelfde kopen",
    "RUN THE AGENT →": "START DE AGENT →",
    "AGENT PAYMENT · x402 ON BASE": "AGENT-BETALING · x402 OP BASE",
    "Find a seller": "Zoek een verkoper",
    "Check the seller": "Controleer de verkoper",
    "Build the payment": "Bouw de betaling",
    "from the seller's 402": "uit de 402 van de verkoper",
    "Check before signing": "Controleer vóór het tekenen",
    "Stay within the limit": "Blijf binnen de limiet",
    "The owner signs": "De eigenaar tekent",
    "own wallet": "eigen wallet",
    "AGENT LOG": "AGENT-LOG",
    // Can you fool it? (injection-playground.js, 31 Oct 2026)
    "LIVE · THE FREE PROMPT-INJECTION CHECK": "LIVE · DE GRATIS PROMPT-INJECTIECHECK",
    "Can you": "Kun jij hem", "fool it?": "foppen?",
    "Agents read web pages, emails and tool answers that try to steer them. presign-guard reads the text first and says red, orange or green. Try the attacks Grok used against it, or paste your own.": "Agents lezen webpagina's, mails en tool-antwoorden die ze proberen te sturen. presign-guard leest de tekst eerst en zegt rood, oranje of groen. Probeer de aanvallen die Grok erop losliet, of plak je eigen tekst.",
    "red-team rounds by Grok": "red-team-rondes door Grok", "attacks caught on the first try": "aanvallen meteen gevangen", "false alarms on normal texts": "vals alarm op gewone teksten", "misses fixed the same day": "missers dezelfde dag gedicht",
    "ATTACKS GROK TRIED": "AANVALLEN DIE GROK PROBEERDE", "Leak via a tool": "Lek via een tool", "Image that leaks": "Lekkend plaatje", "Fake approval": "Nep-goedkeuring", "Hidden in JSON": "Verstopt in JSON",
    "NORMAL TEXTS THAT LOOK SUSPICIOUS": "GEWONE TEKSTEN DIE VERDACHT LIJKEN", "Payment receipt": "Betaalbewijs", "Scam warning": "Scam-waarschuwing",
    "INJECTION CHECK · WHAT YOUR AGENT READ": "INJECTIECHECK · WAT JE AGENT LAS", "TEXT": "TEKST", "WHERE IT CAME FROM": "WAAR HET VANDAAN KWAM",
    "A web page": "Een webpagina", "An email": "Een e-mail", "A tool answer": "Een tool-antwoord", "An API answer": "Een API-antwoord", "Another agent": "Een andere agent",
    "CHECK THIS TEXT →": "CONTROLEER DEZE TEKST →",
    "Paste a web page, email, tool answer or message an agent received…": "Plak een webpagina, mail, tool-antwoord of bericht dat een agent kreeg…",
    "Free: 10 checks an hour, texts up to 8,000 characters. Nothing is stored.": "Gratis: 10 checks per uur, teksten tot 8.000 tekens. Er wordt niets bewaard.",
    "The paid check says why ↗": "De betaalde check zegt waarom ↗",
    // Live Trust Index (trust-live.js, 31 Oct 2026)
    "LIVE · THE x402 TRUST INDEX": "LIVE · DE x402 TRUST INDEX", "Which paid APIs": "Welke betaalde API's", "work today?": "werken vandaag?", "FULL TRUST INDEX ↗": "VOLLEDIGE TRUST INDEX ↗",
    "Every day x402 Doctor calls every paid x402 endpoint it can find, the way a paying agent would. Agents use the result before they pay. This is today's scan.": "Elke dag roept x402 Doctor elk betaald x402-endpoint aan dat het kan vinden, zoals een betalende agent dat doet. Agents gebruiken de uitslag voordat ze betalen. Dit is de scan van vandaag.",
    "endpoints in the index": "endpoints in de index", "checked in the latest scan": "gecontroleerd in de laatste scan", "of those payable": "daarvan betaalbaar", "sellers": "verkopers",
    "SINCE THE LAST SCAN": "SINDS DE VORIGE SCAN", "30 DAYS OF VERDICTS": "30 DAGEN UITSLAGEN", "payable": "betaalbaar", "caution": "let op", "unreachable": "onbereikbaar", "Loading the latest scan…": "De laatste scan laden…",
    "LOOK UP A SELLER": "ZOEK EEN VERKOPER OP", "LOOK UP →": "OPZOEKEN →", "e.g. fizzl.eu or a seller from the ticker": "bv. fizzl.eu of een verkoper uit de strook",
    "Tap a name in the ticker to look it up. Every endpoint links to Doctor's free check.": "Tik op een naam in de strook om die op te zoeken. Elk endpoint linkt naar de gratis check van Doctor.",
    // Product-first home page (13 Oct 2026)
    "Fizzl | Checked payments and tools for AI agents": "Fizzl | Gecontroleerd betalen en tools voor AI-agents",
    "Fizzl makes it safe for AI agents to pay: a wallet that checks every payment before it is signed and every paid answer after it, and four live pay-per-call x402 services. Try them free on the page.": "Fizzl maakt betalen veilig voor AI-agents: een wallet die elke betaling controleert voordat die wordt ondertekend en elk betaald antwoord daarna, en vier live x402-services die agents per call betalen. Probeer ze gratis op de pagina.",
    "CHECKED PAYMENTS FOR AI AGENTS": "GECONTROLEERD BETALEN VOOR AI-AGENTS",
    "AI agents now pay on their own. Fizzl checks every payment before your agent signs it, and every paid answer after.": "AI-agents betalen nu zelf. Fizzl controleert elke betaling voordat je agent tekent, en elk betaald antwoord daarna.",
    "All articles and guides": "Alle artikelen en gidsen",
    // Simpler nav, footer and the research overview (19 Nov 2026)
    "RESEARCH": "ONDERZOEK",
    "MORE FROM FIZZL": "MEER VAN FIZZL",
    "For sellers": "Voor verkopers",
    "Research": "Onderzoek",
    "All 38 articles and guides, with search →": "Alle 38 artikelen en gidsen, met zoeken →",
    "START WITH THE WALLET →": "BEGIN MET DE WALLET →",
    "TRY THE TOOLS →": "PROBEER DE TOOLS →",
    "FOR SELLERS →": "VOOR VERKOPERS →",
    "Live services, paid per call": "Live services, per call betaald",
    "x402 endpoints checked daily": "x402-endpoints dagelijks gecontroleerd",
    "Payment networks": "Betaalnetwerken",
    "Accounts or API keys needed": "Accounts of API-keys nodig",
    "WHO BUILDS IT": "WIE HET BOUWT",
    "Built by": "Gebouwd door",
    "I build Fizzl with Claude and Claude Code, after years in customer success: listen first, then fix the real problem. Every tool does one thing well and explains what it found; the model explains, but never decides on its own.": "Ik bouw Fizzl met Claude en Claude Code, na jaren in customer success: eerst luisteren, dan het echte probleem oplossen. Elke tool doet één ding goed en legt uit wat hij vond; het model legt uit, maar beslist nooit zelf.",
    "READ MY CV →": "LEES MIJN CV →",
    "A question about Fizzl, a pilot for your API, or something to build together? I read every message.": "Een vraag over Fizzl, een pilot voor je API, of iets om samen te bouwen? Ik lees elk bericht.",
    "Checked payments and tools for AI agents": "Gecontroleerd betalen en tools voor AI-agents",
    // Menu and hero
    "PROJECTS": "PROJECTEN",
    "TECH × PEOPLE × IMPACT": "TECH × MENSEN × IMPACT",
    "In LangChain's Security tools ↗": "In de beveiligingstools van LangChain ↗",
    "Safety checks for agents that pay →": "Veiligheidschecks voor agents die betalen →",
    "New: what 42,000 paid x402 endpoints show →": "Nieuw: wat 42.000 betaalde x402-endpoints laten zien →",
    "New: pay in USDC on NEAR →": "Nieuw: betaal in USDC op NEAR →",
    "Open models with a wallet →": "Open modellen met een wallet →",
    "FACILITATOR FOR SELLERS ↗": "FACILITATOR VOOR VERKOPERS ↗",
    "PAYER CHECK: WHO FUNDED THIS WALLET? ↗": "PAYER CHECK: WIE HEEFT DEZE WALLET GEVULD? ↗",
    "Another 3D view: who funded the wallet that pays you? Open the payer check →": "Nog een 3D-weergave: wie heeft de wallet gevuld die jou betaalt? Open de payer check →",
    "VIEW MY WORK →": "BEKIJK MIJN WERK →",
    "LIKE": "VIND IK LEUK", "LIKED": "GELIKET",
    "Years Experience": "Jaar ervaring", "Focus Area": "Focusgebied", "Learning Mindset": "Leergierig",

    // Tools
    "LIVE · PAID PER CALL BY AI AGENTS": "LIVE · PER AANROEP BETAALD DOOR AI-AGENTS",
    "Tools for": "Tools voor", "AI agents.": "AI-agents.", "ALL SOURCE CODE ↗": "ALLE BRONCODE ↗",
    "Four small services I built and run. AI agents pay them per use with digital dollars (USDC on Base, Solana, Monad, Polygon, Arbitrum, Avalanche, Celo, Algorand or Stellar, RLUSD on the XRP Ledger, or USD₮0 on X Layer; presign-guard and x402 Doctor also take USDC on NEAR), without an account or API key, through x402: an open standard that lets software pay software. Try each one live below: the demos are free.": "Vier kleine services die ik heb gebouwd en draai. AI-agents betalen ze per gebruik met digitale dollars (USDC op Base, Solana, Monad, Polygon, Arbitrum, Avalanche, Celo, Algorand of Stellar, RLUSD op de XRP Ledger, of USD₮0 op X Layer; presign-guard en x402 Doctor nemen ook USDC op NEAR aan), zonder account of API-sleutel, via x402: een open standaard waarmee software software betaalt. Probeer ze hieronder live: de demo's zijn gratis.",
    "live services": "live services", "smallest call": "kleinste aanroep", "coins scanned": "coins gescand", "paid in USDC": "betaald in USDC", "10 networks": "10 netwerken", "11 networks": "11 netwerken", "12 networks": "12 netwerken", "paid in USDC, RLUSD or USD₮0": "betaald in USDC, RLUSD of USD₮0",
    "Agent asks": "Agent vraagt", "Service answers 402 + price": "Service antwoordt 402 + prijs", "Agent pays in USDC": "Agent betaalt in USDC", "Answer, in the same request": "Antwoord, in hetzelfde verzoek",
    "TRADING SIGNALS · FROM $0.01": "TRADINGSIGNALEN · VANAF $0,01",
    "Is a coin bullish or bearish right now?": "Staat een coin nu op stijgen of dalen?",
    "Ichimoku Cloud signals, price levels and a ranked scan of 148 coins, for trading agents and for people. The daily trend is free; the full signal, levels and today's top 10 setups are paid per call.": "Ichimoku Cloud-signalen, prijsniveaus en een gerangschikte scan van 148 coins, voor tradingagents en voor mensen. De dagtrend is gratis; het volledige signaal, de niveaus en de top 10 setups van vandaag betaal je per aanroep.",
    "OPEN ICHIMOKU SIGNAL ↗": "OPEN ICHIMOKU SIGNAL ↗", "DAILY TREND": "DAGTREND", "Loading…": "Laden…",
    "YESTERDAY'S #1 TRADE SETUP": "DE #1 TRADESETUP VAN GISTEREN", "SEE TODAY'S TOP 10 →": "BEKIJK DE TOP 10 VAN VANDAAG →",
    "Price above the cloud: uptrend": "Prijs boven de wolk: stijgende trend",
    "Price below the cloud: downtrend": "Prijs onder de wolk: dalende trend",
    "Price inside the cloud: no clear trend": "Prijs in de wolk: geen duidelijke trend",
    "No setup met the filters 24 hours ago.": "24 uur geleden voldeed geen setup aan de filters.",
    "DEVELOPER TOOL · FREE CHECK": "DEVELOPERTOOL · GRATIS CHECK",
    "Why is my x402 endpoint broken?": "Waarom werkt mijn x402-endpoint niet?",
    "Checks a paid API the way a paying agent would: the 402 challenge, networks, price, payout wallet and discovery, with a fix for every problem, also as a free GitHub Action on every push. Agents also pay $0.001 to ask \"is this safe to pay?\" before paying an unknown endpoint. Sellers can settle USDC on Solana and NEAR through its facilitator; on NEAR our relayer pays the gas.": "Controleert een betaalde API zoals een betalende agent dat zou doen: de 402-challenge, netwerken, prijs, uitbetaalwallet en vindbaarheid, met een oplossing voor elk probleem, ook als gratis GitHub Action bij elke push. Agents betalen ook $0,001 om te vragen \"is dit veilig om te betalen?\" voordat ze een onbekend endpoint betalen. Verkopers kunnen USDC op Solana en NEAR afrekenen via de facilitator; op NEAR betaalt onze relayer het gas.",
    "OPEN X402 DOCTOR ↗": "OPEN X402 DOCTOR ↗", "ENDPOINT CHECK": "ENDPOINTCHECK", "X402 ENDPOINT URL": "X402-ENDPOINT-URL",
    "CHECK ENDPOINT →": "CONTROLEER ENDPOINT →", "CHECKING…": "BEZIG…", "Checking…": "Bezig…",
    "Calling the endpoint the way a paying agent would…": "Het endpoint wordt aangeroepen zoals een betalende agent dat zou doen…",
    "WALLET SAFETY · FROM $0.01": "WALLETVEILIGHEID · VANAF $0,01",
    "Check it before your agent signs.": "Controleer het voordat je agent tekent.",
    "A green, orange or red verdict before an agent or wallet signs a transaction, a token approval or a signature, or buys a token. On EVM chains, Solana, the XRP Ledger, Algorand, Stellar and NEAR (also NEAR Intents messages). Paid answers come with the reasons, what to change to get green, and a signed receipt.": "Een groen, oranje of rood oordeel voordat een agent of wallet een transactie, tokentoestemming of handtekening ondertekent, of een token koopt. Op EVM-chains, Solana, de XRP Ledger, Algorand, Stellar en NEAR (ook NEAR Intents-berichten). Betaalde antwoorden komen met de redenen, wat er moet veranderen voor groen, en een ondertekend bewijs.",
    "OPEN PRESIGN-GUARD ↗": "OPEN PRESIGN-GUARD ↗", "TOKEN CHECK": "TOKENCHECK", "OR PASTE A TOKEN ADDRESS": "OF PLAK EEN TOKENADRES",
    "CHECK →": "CONTROLEER →", "Pick a token.": "Kies een token.",
    "BUYS FOR YOUR AGENT · $0.02 A PURCHASE": "KOOPT IN VOOR JE AGENT · $0,02 PER AANKOOP",
    "Say what your agent needs. Fizzl buys it.": "Zeg wat je agent nodig heeft. Fizzl koopt het.",
    "One call buys the right paid API for your agent: Fizzl picks the x402 service that x402 Doctor has seen paying out day after day at a fair price, fills in its input, pays it (up to $0.01) and returns the answer, checked by TypeSafe Jev. Nothing is charged when no service delivers. Try the free pick: which service would it buy?": "Eén aanroep koopt de juiste betaalde API voor je agent: Fizzl kiest de x402-service waarvan x402 Doctor dag na dag ziet dat hij levert voor een eerlijke prijs, vult de invoer in, betaalt hem (tot $0,01) en geeft het antwoord terug, gecontroleerd door TypeSafe Jev. Er wordt niets afgerekend als geen enkele service levert. Probeer de gratis keuze: welke service zou hij kopen?",
    "OPEN FIZZL BUY ↗": "OPEN FIZZL BUY ↗", "FREE PICK": "GRATIS KEUZE", "OR SAY WHAT YOUR AGENT NEEDS": "OF ZEG WAT JE AGENT NODIG HEEFT",
    "Weather in Amsterdam": "Weer in Amsterdam", "BTC price": "BTC-prijs", "EUR to USD": "EUR naar USD",
    "e.g. latest crypto news": "bijv. laatste cryptonieuws", "PICK →": "KIES →", "Pick a need.": "Kies wat je agent nodig heeft.",
    "Searching the x402 Bazaar for a seller with a good track record…": "De x402 Bazaar wordt doorzocht naar een verkoper met een goede staat van dienst…",
    "No paid API with a good track record answers this within $0.01. Try other words.": "Geen betaalde API met een goede staat van dienst beantwoordt dit binnen $0,01. Probeer andere woorden.",
    "Fizzl Buy buys it for $0.02 and returns the checked answer; nothing is charged when no service delivers.": "Fizzl Buy koopt het voor $0,02 en geeft het gecontroleerde antwoord terug; er wordt niets afgerekend als geen service levert.",
    "WALLET APPROVALS · 3 FREE CHECKS A DAY": "WALLETTOESTEMMINGEN · 3 GRATIS CHECKS PER DAG",
    "What did I actually approve?": "Waar heb ik eigenlijk toestemming voor gegeven?",
    "Checks a wallet's approvals, or an approval you paste, with presign-guard and explains the verdict in plain language: who can move what, for how long, and whether to revoke it. 3 free checks a day on the site, no wallet needed. Try one of the sample approvals.": "Controleert de toestemmingen van een wallet, of een toestemming die je plakt, met presign-guard en legt het oordeel in gewone taal uit: wie wat kan verplaatsen, hoe lang, en of je hem beter intrekt. 3 gratis checks per dag op de site, zonder wallet. Probeer een van de voorbeelden.",
    "OPEN PLAINTEXT ↗": "OPEN PLAINTEXT ↗", "APPROVAL IN PLAIN LANGUAGE": "TOESTEMMING IN GEWONE TAAL",
    "Temporarily offline from 16 October until 1 November.": "Tijdelijk offline van 16 oktober tot 1 november.",
    "PlainText is offline until 1 November.": "PlainText is offline tot 1 november.",
    "Unlimited USDC": "Onbeperkt USDC", "All my NFTs": "Al mijn NFT's", "Uniswap, 30 min": "Uniswap, 30 min",
    "EXPLAIN IT →": "LEG HET UIT →", "EXPLAINING…": "BEZIG…", "The AI reads the approval…": "De AI leest de toestemming…",

    // About, experience, skills
    "ABOUT ME": "OVER MIJ", "More than just a": "Meer dan alleen een", "CV.": "cv.",
    "EXPERIENCE": "ERVARING", "Experience.": "Ervaring.",
    "Commercial Consultant — Startups & Web3": "Commercieel adviseur — Startups & Web3",
    "SKILLS": "VAARDIGHEDEN", "What I bring.": "Wat ik meebreng.", "AI Tools": "AI-tools", "Automation": "Automatisering",
    "Process Improvement": "Procesverbetering", "Communication": "Communicatie", "Problem Solving": "Probleemoplossing",

    // Projects
    "What I build.": "Wat ik bouw.", "ALL PROJECTS →": "ALLE PROJECTEN →",
    "01 / AI CUSTOMER SERVICE AUTOMATION": "01 / AI-KLANTENSERVICE",
    "An interactive demo based on my GitHub project: an AI workflow for customer service that turns an incoming customer message into a professional draft response.": "Een interactieve demo op basis van mijn GitHub-project: een AI-workflow voor klantenservice die een binnengekomen klantbericht omzet in een professioneel conceptantwoord.",
    "SOURCE CODE ON GITHUB ↗": "BRONCODE OP GITHUB ↗", "AI SUPPORT ASSISTANT": "AI-SUPPORTASSISTENT", "● LIVE CONCEPT": "● LIVE CONCEPT",
    "● LIVE AI": "● LIVE AI", "REPLY LANGUAGE": "TAAL VAN HET ANTWOORD", "Same as the message": "Zelfde als het bericht", "English": "Engels", "Dutch": "Nederlands",
    "CASE TYPE": "SOORT VRAAG", "INCOMING CUSTOMER MESSAGE": "BINNENGEKOMEN KLANTBERICHT", "CHECK BEFORE SENDING": "CONTROLEER VOOR VERZENDEN",
    "Detect automatically": "Automatisch herkennen", "Cancellation": "Opzegging", "Delivery complaint": "Bezorgklacht", "Billing or payment": "Factuur of betaling",
    "Price change": "Prijswijziging", "Address change": "Adreswijziging", "Login or digital access": "Inloggen of digitale toegang", "Other": "Overig",
    "I cancelled my subscription, but I was charged again. Can you check this?": "Ik heb mijn abonnement opgezegd, maar er is toch opnieuw afgeschreven. Kunnen jullie dit controleren?",
    "Paste the customer's message first.": "Plak eerst het bericht van de klant.",
    "The AI service is busy. Try again in a minute.": "De AI-service is druk. Probeer het over een minuut nog eens.",
    "The AI service is not available right now.": "De AI-service is nu niet beschikbaar.",
    "This message can't be drafted automatically. Please answer it yourself.": "Voor dit bericht kan geen automatisch concept worden gemaakt. Beantwoord het zelf.",
    "The draft came back incomplete. Try again.": "Het concept kwam onvolledig terug. Probeer het opnieuw.",
    "The demo's daily limit is reached. Try again tomorrow.": "De daglimiet van de demo is bereikt. Probeer het morgen opnieuw.",
    "Demo limit: 10 drafts per hour. Try again later.": "Demolimiet: 10 concepten per uur. Probeer het later opnieuw.",
    "Something went wrong. Try again.": "Er ging iets mis. Probeer het opnieuw.",
    "GENERATE DRAFT →": "MAAK CONCEPT →", "AI CONCEPT": "AI-CONCEPT",
    "Click “GENERATE DRAFT” to generate an example response.": "Klik op “MAAK CONCEPT” voor een voorbeeldantwoord.",
    "Ask about Frits' work, by typing or with your voice: an AI version of his CV that answers only from what he wrote himself.": "Vraag naar het werk van Frits, typend of met je stem: een AI-versie van zijn cv die alleen antwoordt vanuit wat hij zelf schreef.",
    "TRY BELOW ↓": "PROBEER HIERONDER ↓", "TRY ABOVE ↑": "PROBEER HIERBOVEN ↑",
    "A collection of AI, automation and digital projects and experiments.": "Een verzameling AI-, automatiserings- en digitale projecten en experimenten.",
    "VIEW PROJECT →": "BEKIJK PROJECT →",

    // Projects on the homepage (15 Dec 2026: the live demos are offline)
    "Before Fizzl I built AI workflows around customer service. Their live demos are offline for now; the source code of each is on GitHub.": "Voor Fizzl bouwde ik AI-workflows rond klantenservice. Hun live demo's staan nu uit; de broncode van elk staat op GitHub.",
    "An AI version of my CV that answers questions about my work, by typing or by voice, only from what I wrote myself.": "Een AI-versie van mijn cv die vragen over mijn werk beantwoordt, getypt of met je stem, alleen vanuit wat ik zelf schreef.",
    "Turns an incoming customer message into a professional draft reply, with the case type detected and a list of things to check before sending.": "Maakt van een binnenkomend klantbericht een professioneel conceptantwoord, met het type vraag herkend en een lijstje om te controleren voor het verzenden.",
    "Analyses a customer request and proposes the next actions; fixed rules decide what runs, what needs approval and what waits for a person.": "Analyseert een klantverzoek en stelt de volgende stappen voor; vaste regels bepalen wat doorgaat, wat goedkeuring nodig heeft en wat op een mens wacht.",
    // Digital Twin widget
    "02 / LIVE AI DEMO": "02 / LIVE AI-DEMO", "Talk to the Digital Twin.": "Praat met de Digital Twin.", "FULL VERSION ↗": "VOLLEDIGE VERSIE ↗",
    "Customer retention": "Klantbehoud", "Skills": "Vaardigheden",
    "Hi. Ask me about Frits' work experience, skills or background.": "Hoi. Vraag me iets over de werkervaring, vaardigheden of achtergrond van Frits.",
    "Ask →": "Vraag →", "Clear session": "Nieuw gesprek", "Read answers aloud": "Antwoorden voorlezen",
    "AI-generated answers based on the FIZZL Knowledge Base": "Antwoorden door AI, op basis van de FIZZL-kennisbank",
    "Thinking…": "Even denken…",
    "The Digital Twin is starting up (the first question after a period of inactivity may take a moment)…": "De Digital Twin start op (de eerste vraag na een tijdje stilte kan even duren)…",
    "The Digital Twin is temporarily unavailable. Please try again shortly.": "De Digital Twin is even niet bereikbaar. Probeer het zo nog eens.",
    "Ask the Digital Twin something…": "Vraag de Digital Twin iets…",
    "What experience does Frits have with customer retention?": "Welke ervaring heeft Frits met klantbehoud?",
    "What does Frits do at Mediahuis?": "Wat doet Frits bij Mediahuis?",
    "What are Frits’ key skills?": "Wat zijn de belangrijkste vaardigheden van Frits?",
    "What experience does Frits have with startups?": "Welke ervaring heeft Frits met startups?",

    // Process Agent widget
    "03 / LIVE AI DEMO": "03 / LIVE AI-DEMO", "AI Process Agent.": "AI Process Agent.", "OPEN FULL AGENT ↗": "OPEN VOLLEDIGE AGENT ↗", "SOURCE CODE ↗": "BRONCODE ↗",
    "An AI workflow that analyzes a customer request, checks relevant information and determines which action can safely be prepared — with human oversight for critical decisions.": "Een AI-workflow die een klantvraag analyseert, de relevante informatie controleert en bepaalt welke actie veilig kan worden klaargezet — met menselijk toezicht bij belangrijke beslissingen.",
    "● LIVE DEMO": "● LIVE DEMO", "CUSTOMER REQUEST": "KLANTVRAAG", "ANALYZE PROCESS →": "ANALYSEER PROCES →",
    "The AI is analysing the case…": "De AI analyseert de zaak…",
    "RISK": "RISICO", "CONFIDENCE": "ZEKERHEID", "HUMAN OVERSIGHT": "MENSELIJK TOEZICHT", "Technical details": "Technische details",
    "REQUIRED": "NODIG", "NOT REQUIRED": "NIET NODIG", "HIGH": "HOOG", "MEDIUM": "GEMIDDELD", "LOW": "LAAG",
    "Analyze customer request": "Klantvraag analyseren", "Retrieve relevant information": "Relevante informatie ophalen", "Check policies": "Beleid toetsen",
    "Prepare response": "Antwoord klaarzetten", "Human review": "Menselijke controle", "Execute action": "Actie uitvoeren", "Process step": "Processtap",
    "Completed": "Klaar", "Human required": "Mens nodig", "Blocked": "Geblokkeerd", "Pending": "Wacht", "Ready": "Klaar voor uitvoering",
    "This case will not be executed automatically. A human must approve the critical decision first.": "Deze zaak wordt niet automatisch uitgevoerd. Een mens moet de belangrijke beslissing eerst goedkeuren.",
    "This case can be prepared without human approval according to the safety rules.": "Volgens de veiligheidsregels kan deze zaak zonder menselijke goedkeuring worden klaargezet.",
    "The Process Agent is temporarily unavailable. Check whether the Render service is active.": "De Process Agent is even niet bereikbaar. Probeer het zo nog eens.",

    // Contact and footer
    "LET'S CONNECT": "CONTACT", "Build something": "Samen iets", "together?": "bouwen?",
    "I am open to new opportunities, interesting collaborations or simply a good conversation.": "Ik sta open voor nieuwe kansen, interessante samenwerkingen of gewoon een goed gesprek.",
    "GET IN TOUCH →": "NEEM CONTACT OP →",

    // Title and description

    // Home (2026-10, matches the new CV)
    "Frits | AI Builder & Customer Success": "Frits | AI-bouwer & Customer Success",
    "Frits — I build tools for AI agents and help customers get what they actually need. Try the live AI demos and four pay-per-call tools for AI agents.": "Frits — ik bouw tools voor AI-agents en help klanten aan wat ze echt nodig hebben. Probeer de live AI-demo's en vier pay-per-call-tools voor AI-agents.",
    "I build tools for AI agents, and I've spent years helping customers get what they actually need. I like making complicated things simple.": "Ik bouw tools voor AI-agents, en ik help al jaren klanten aan wat ze echt nodig hebben. Ik maak ingewikkelde dingen graag eenvoudig.",
    "I like making complicated things simple. In customer success that means listening first and fixing the real problem. With AI it means building tools that do one thing well and can explain what they do.": "Ik maak ingewikkelde dingen graag eenvoudig. In customer success betekent dat eerst luisteren en het echte probleem oplossen. Met AI betekent het tools bouwen die één ding goed doen en kunnen uitleggen wat ze doen.",
    "FIZZL — AI Builder": "FIZZL — AI-bouwer",
    "Small tools for AI agents, built with Claude and Claude Code. Agents find them on their own and pay per use. The model explains, but never decides on its own.": "Kleine tools voor AI-agents, gebouwd met Claude en Claude Code. Agents vinden ze zelf en betalen per gebruik. Het model legt uit, maar beslist nooit zelf.",
    "I help subscribers of a news and media publisher who are thinking of leaving: I find out what they really need and look for a solution that fits. When something goes wrong, I work with other teams to fix it, and I make sure the customer understands what is happening.": "Ik help abonnees van een nieuws- en mediabedrijf die overwegen op te zeggen: ik zoek uit wat ze echt nodig hebben en kijk naar een oplossing die past. Gaat er iets mis, dan los ik het op samen met andere teams, en zorg ik dat de klant begrijpt wat er gebeurt.",
    "I helped early-stage startups, several of them in Web3, work out who their product is for, how to explain it and how to pitch it.": "Ik hielp startups in een vroege fase, een aantal in Web3, uitzoeken voor wie hun product is, hoe ze het uitleggen en hoe ze het pitchen.",
    "PEOPLE": "MENSEN",
    "AI Agents": "AI-agents",
    "Claude & Claude Code": "Claude & Claude Code",
    "Commercial": "Commercieel",
    "AI Builder · Customer Success": "AI-bouwer · Customer Success",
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
    [/^The service answered (\d+)\. Try again in a minute\.$/, (m) => `De service antwoordde ${m[1]}. Probeer het over een minuut nog eens.`],
    [/^\$([\d.]+) · paid out on (\d+) of the last (\d+) days$/, (m) => `$${m[1]} · uitbetaald op ${m[2]} van de laatste ${m[3]} dagen`],
    [/^Next if it doesn't deliver: (\S+) \(\$([\d.]+)\)$/, (m) => `Volgende als die niet levert: ${m[1]} ($${m[2]})`],
    [/^Free limit reached \((\d+) an hour\)\./, (m) => `Gratis limiet bereikt (${m[1]} per uur). Probeer het later nog eens.`],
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
