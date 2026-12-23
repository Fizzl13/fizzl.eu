// fizzl.eu/concordium/proof: every on-chain claim of the submission, re-read from Concordium in the visitor's browser.
// Sources, all Concordium's own public services (no Fizzl server is asked anything):
// - CCDScan's GraphQL API (mainnet and testnet): each transaction, its block, sender, sponsor, events and memo.
// - Concordium's wallet proxy: the anchor account's RegisterData transactions (the daily Trust Index roots).
// - Concordium's check-badge service (Agent Registry): x402 Doctor's Verified by Concordium badge (agent #5120), and agents #5695 and #1692's (the ccd-agent-kit runs, mainnet and testnet).
// - Concordium's Agent Registry service (owner_of_key, MCP): who owns the Stellar key bound with CIS-8.
// The page holds only what each claim says (hash, network, expected sender, receiver, contract, entrypoint, memo);
// the chain answers. A claim that the chain doesn't back shows a red cross.
(function () {
  const API = { mainnet: 'https://mainnet.api.ccdscan.io/api/graphql', testnet: 'https://testnet.api.ccdscan.io/api/graphql' };
  const SCAN = { mainnet: 'https://ccdexplorer.io/mainnet', testnet: 'https://ccdexplorer.io/testnet' }; // links: CCDExplorer
  const PROXY = 'https://wallet-proxy.mainnet.concordium.software';
  const BADGE_CHECK = 'https://agent-registry-mcp.concordium.com/v1/check-badge/';
  const REGISTRY_MCP = 'https://agent-registry-mcp.concordium.com/mcp';
  const ANCHOR_ACCOUNT = '3t4YnWTTYwqLNQHcrYvE5bQWtgkfx8gMNwwm1dRbi61ofFURpp';
  const DOCTOR_BADGE = 'Mf22oVsbu3vf4Jb1cga49';
  const SELLER = '45R4vB9JnXDUkYVNBrQE8yyg6o2qH32g7fX5N7i9yWxHxnFP7J'; // Fizzl's mainnet account: seller, owner, registrant
  const BUYER = '4qqrSf3Ca8SnbsxGDQSVritpBULxGPPRzB6bVFB3KNzLkeoVoq'; // Fizzl's own test buyer (Frits's account in the Concordium app)
  const AGENT = '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G'; // the procurement agent's own account (agents #5695, #5696)
  const FIZZL_PAY = '3h5FxEBUs4x14GbB7MJDyQ1An12Lr7d74EkqAGsnUmpkh2vcaG'; // Fizzl Pay's account (paid into; sends refunds)
  const TESTNET_OWNER = '3HFbRLEGSVUsebprTBmTvpdbTkHg4ncutEYWf4EEaQfgQae9v3'; // Fizzl's testnet account (agent #1516's owner)
  const FREE_OWNER = '3acKWtGJQuFqoDgt16ghwvrcEVSQygj67fynVWaAKbmnEHaWeZ'; // Fizzl's second testnet account, the owner of agent #1518 (the free route)
  const MAINSMARKER = '4J2SFgeVrLHVqPkb3dczpYKP99wFMm7FDFp3fEPwXMff3ieLi2'; // MainsMarker, agent #990 (another team)
  const MAINSMARKER_SPONSOR = '3p6DTnSwRwczJL5JxmB89jveUFJq6x6npc1azREG7bzXvQiP6c'; // its independent facilitator's sponsor account

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const short = (h, a = 8, b = 4) => (h && h.length > a + b + 1 ? `${h.slice(0, a)}…${h.slice(-b)}` : h || '');
  const scanTx = (net, h) => `${SCAN[net]}/transaction/${h}`;
  const scanAcc = (net, a) => `${SCAN[net]}/account/${a}`;
  const ccd = (micro) => `${(Number(micro) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 6 })} CCD`;
  const utc = (iso) => (iso ? `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC` : '');
  const hexToBytes = (hex) => new Uint8Array((hex.match(/../g) || []).map((b) => parseInt(b, 16)));
  const bytesToHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

  // A memo is CBOR: a text string, or (from @x402/concordium) a tag-24 byte string that holds one.
  function cborText(bytes) {
    let i = 0;
    const len = (ai) => {
      if (ai < 24) return ai;
      if (ai === 24) return bytes[i++];
      if (ai === 25) { const v = (bytes[i] << 8) | bytes[i + 1]; i += 2; return v; }
      return -1;
    };
    const ib = bytes[i++];
    const mt = ib >> 5;
    if (mt === 3) { const n = len(ib & 31); return n < 0 ? null : new TextDecoder().decode(bytes.slice(i, i + n)); }
    if (mt === 6 && len(ib & 31) === 24) {
      const ib2 = bytes[i++];
      if (ib2 >> 5 !== 2) return null;
      const n = len(ib2 & 31);
      return n < 0 ? null : cborText(bytes.slice(i, i + n));
    }
    return null;
  }
  function memoText(m) {
    if (!m || !m.decoded) return null;
    if (m.decoded.decodeType !== 'HEX') return m.decoded.text;
    try { return cborText(hexToBytes(m.decoded.text)); } catch { return null; }
  }

  // ---- What each claim says ----------------------------------------------------------------------------------------
  const PAY = { type: 'SIMPLE_TRANSFER_WITH_MEMO', to: SELLER, sponsored: true };
  const CLAIMS = [
    {
      id: 'pay', net: 'mainnet', title: 'Real CCD, paid on mainnet, the fee paid by my sponsor',
      lead: 'x402 payments to a seller, approved by a person in a real Concordium wallet. The buyer pays only the price; the transaction fee is paid by my facilitator\'s sponsor account, which the chain records. These are my own payments: the buyer is Fizzl\'s test account and the seller is Fizzl. Payments by people outside Fizzl are counted separately, below.',
      txs: [
        { h: 'c5984d956e46d7da4dbe10df7ec81055312f33db5fd8b9c15ef7ad9024649a5b', what: 'A real identity proof first, then paid (Concordium Wallet for Web)', expect: { ...PAY, memo: 'x402:' } },
        { h: '60d661e8538f564ed4743030176f16271b1e6b6797a924043d7ff51f84dac815', what: 'Paid from the Concordium app on an iPhone (WalletConnect)', expect: { ...PAY, from: BUYER, memo: 'x402:' } },
        { h: 'a75fee15808afc195a0cf4d448c57ce667f4b0c33dd2aeea0ee3800ecbd50a02', what: 'A provable receipt: the memo is the SHA-256 of the receipt, paid from the same iPhone', expect: { ...PAY, from: BUYER, memo: 'x402r:' } },
        { h: '73bab29fef8203036157f570e1d1c8a387be7463fc5dcf9924834f53f1392062', what: 'Fizzl Checkout (29 Nov): a zero-knowledge 18+ proof, then 1 CCD from the Concordium app on an iPhone. In this test Fizzl\'s main account was the buyer and the link paid my test account, so the two names are the other way round from the payments above', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: SELLER, to: BUYER, toLabel: 'Paid to the account the pay link named (my test account, the seller in this test)', sponsored: true, memo: 'x402r:' } },
        { h: 'b0909b0f3e421e198b97b35e65ccdfe9152da678ad1570f129eaff3b4cc25770', what: 'After the release (28 Nov): x402 Doctor\'s fix bought for 20 CCD from the Fizzl Agent Wallet, approved on a phone', expect: { ...PAY, from: BUYER, memo: 'x402r:' } },
      ],
    },
    {
      id: 'refund', net: 'mainnet', summary: ['chain'], title: 'A refund, matched to its payment by the memo',
      lead: 'The seller sent a payment back. Both memos carry the same receipt fingerprint, so anyone can pair the refund with the payment it answers, without asking the seller.',
      txs: [
        { h: 'a5b1a6170e3e1ae01f9e8413ad2760ba2daac682e6a434697b4403b33a947ecf', what: 'The payment, with its receipt fingerprint (x402r:…)', expect: { ...PAY, memo: 'x402r:' } },
        { h: 'd402cd484c183f16bf761e62e643008847b115460092eeba3740e6eb3c78d052', what: 'The refund, with the same fingerprint (x402refund:…)', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: SELLER, memo: 'x402refund:' } },
      ],
      cross: ([pay, ref]) => {
        const fp = (t, p) => { const m = new RegExp(`${p}([0-9a-f]{64})`).exec(t.memo || ''); return m ? m[1] : null; }; // in an old memo or a readable line
        const a = fp(pay, 'x402r:'), b = fp(ref, 'x402refund:');
        return [
          [!!a && a === b, `Same receipt fingerprint in both memos (${(a || '?').slice(0, 12)}…)`],
          [ref.from === pay.to, 'The refund comes from the account that was paid'],
          [ref.to === pay.from, 'The refund goes back to the account that paid'],
          [ref.amount === pay.amount, `The full amount goes back (${ccd(pay.amount)})`],
          [Date.parse(ref.time) > Date.parse(pay.time), 'The refund comes after the payment'],
        ];
      },
    },
    {
      id: 'mandate', net: 'mainnet', summary: ['chain', 'sponsored'], title: 'An agent paid on its own, then its owner pulled the plug from a phone',
      lead: 'An agent with its own account paid under a mandate kept in its owner\'s on-chain registry. Minutes later the owner revoked the mandate in the Concordium app; the agent\'s next payment was refused before anything was signed.',
      txs: [
        { h: '5b52288e002f5b3b5473886f09c7820f254f6d481a7a792f86dbd617d82d3f1e', what: 'The owner\'s mandate registry is made on Concordium\'s credential_registry contract (<10110,0>), the owner named as its issuer; my sponsor sends it, since the Concordium iPhone app can\'t deploy a contract', expect: { type: 'INITIALIZE_SMART_CONTRACT_INSTANCE', init: 'init_credential_registry' } },
        { h: '18e75886808868e5027b3c332e62d8d7c1d0361ec618f0abc66ad766ea12b403', what: 'The owner writes the agent\'s mandate into it (at most 20 CCD a payment, 50 a day), approved in the Concordium app', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10110, entry: 'credential_registry.registerCredential' } },
        { h: '3fc860fd4e4d5fed2847f5565375103e3c5b8fe198104a76c022aaf3102a00f7', what: 'The agent pays from its own account, under its owner\'s mandate', expect: { ...PAY, memo: 'x402r:', notFrom: SELLER } },
        { h: '7f27f1e17a2f5dab3ec2dbbf7ccc940faa291722012b561ea242cb5c94879e85', what: 'The agent pays a second time, still under the mandate', expect: { ...PAY, memo: 'x402r:', notFrom: SELLER } },
        { h: 'b81efdbd186d614b7662d13c25717d731c32a319dc01953171ff786f1db567af', what: 'The owner revokes the mandate (the kill switch), approved in the Concordium app', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10110, entry: 'credential_registry.revokeCredentialIssuer' } },
      ],
      cross: ([init, reg, pay, pay2, rev]) => [
        [pay.from !== rev.from && pay2.from === pay.from, `The agent paid from its own account (${short(pay.from)}), not its owner's`],
        [Date.parse(init.time) < Date.parse(reg.time) && Date.parse(reg.time) < Date.parse(pay.time) && Date.parse(pay.time) < Date.parse(pay2.time) && Date.parse(pay2.time) < Date.parse(rev.time), 'In order on chain: registry made, mandate written, two payments, mandate revoked'],
        [Date.parse(rev.time) > Date.parse(pay2.time), `The revocation came ${Math.round((Date.parse(rev.time) - Date.parse(pay2.time)) / 60000)} minutes after the last payment`],
      ],
    },
    {
      id: 'procure', net: 'mainnet', summary: ['chain', 'sponsored'], title: 'An agent bought a service on its own, under a mandate',
      lead: 'On 1 Dec my procurement agent bought an Ichimoku signal through Fizzl Pay: 20 CCD from its own account, with no person approving the payment. Its owner\'s mandate allows at most 25 CCD a payment and 50 a day. The agent checked the transaction before it signed it, and the facilitator checked the mandate again at settle. In the same run the agent tried 25.000001 CCD, one micro-CCD over the limit, and refused itself; that attempt never reached the chain, so it is not a row here.',
      txs: [
        { h: '893ad031cdaf884011deee4a021bc28cc033cc12884039387112d0766ab24856', what: 'The owner writes the agent\'s mandate (at most 25 CCD a payment, 50 a day, until 31 Jan 2027) into the owner\'s registry on Concordium\'s credential_registry contract', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10114, entry: 'credential_registry.registerCredential', sponsored: true } },
        { h: '9d4d19e95f36e846b48ff9b6baac99ce0cda8f4da46eba2ac2917e20d95b33f2', what: 'The agent pays 20 CCD from its own account for the signal, through Fizzl Pay; no person approved it', expect: { ...PAY, memo: 'x402r:', from: '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G' } },
      ],
      cross: ([reg, pay]) => [
        [Date.parse(reg.time) < Date.parse(pay.time), 'In order on chain: the mandate was written before the agent paid'],
        [pay.from !== reg.from, `The agent paid from its own account (${short(pay.from)}), not its owner's`],
        [Number(pay.amount) <= 25e6, `Within the mandate: ${ccd(pay.amount)}, at most 25 CCD a payment`],
      ],
    },
    {
      id: 'approval', net: 'mainnet', summary: ['chain', 'sponsored'], title: 'An agent paid one payment its owner approved in the Concordium app',
      lead: 'On 9 Dec the owner approved exactly one payment in the Concordium app on an iPhone: an Agent OS DecisionReceipt (Open Protocol v1.0) signed by the owner\'s Concordium account, naming the paying account, the payee, the amount and a one-time ticket. The agent then paid it from its own account; my facilitator checked the approval\'s terms, its signature against the owner\'s keys on chain, its age and the owner\'s adult proof before sponsoring. Below, your browser recomputes the approval\'s digests and checks that the payment on chain is the one the owner signed for. (The signature itself was checked by the facilitator; this page does not read account keys.)',
      txs: [
        { h: '88dd2f68f212f6b3d2146553ba51fc4330892540d45f5f4b5c619d603c9f8956', what: 'The agent pays 0.001 CCD from its own account, with the owner\'s approval of this one payment', expect: { ...PAY, memo: 'x402r:', from: AGENT } },
      ],
      // The owner's signed approval, exactly as the approval page handed it over (x402-examples concordium-facilitator
      // mandate/approve.html; the facilitator's check is src/approval.js).
      approval: {
        network: 'ccd:9dd9ca4d19e9393877d2c44b70f89acb', payer: AGENT, payTo: SELLER, amount: '1000', asset: 'CCD', ticket: 'elUl4qmusrwRzHSJZCVELeMc62z8jYLf',
        receipt: {
          payload: { version: 1, request_id: 'req-elUl4qmu', lobby_id: 'fizzl-approve', decision: 'approved', agent_id: AGENT, terms_digest: '3f504d4b08358b6b95db20126ae7b8bfbfb86f0bee0a399a183f60b760411f4f', decided_by: `did:ccd:mainnet:acc:${SELLER}`, decided_at: '2026-12-09T17:46:40.217Z' },
          payload_digest: 'ea13b605714990bd229e1d888f44b4570bef08d70a35a6bc9ca99e3b44134193',
          signer: { scheme: 'concordium-account', id: SELLER },
          signature: '{"0":{"0":"afda076fcb394185380163385d8cede280cb688ef5519c8d3d993d047872e6d30ce66384ee3421856fce538edf568a8bbe5bc6d1a0f345f0428d210ca4ab0609"}}',
        },
      },
    },
    {
      id: 'registry', net: 'mainnet', summary: ['chain', 'contract'], title: 'The owner\'s mandate registry, made with Concordium\'s own contract',
      lead: 'A registry of the owner\'s mandates on Concordium\'s credential_registry contract: made from a Concordium wallet, a mandate written into it, and the mandate revoked from a phone with the fee sponsored, so revoking cost the owner nothing.',
      txs: [
        { h: 'a261e892e3816c6708c3db35cf76b7e6beda22df0f9e96dce6c5c9c951793e4b', what: 'The registry is made (Concordium Wallet for Web)', expect: { type: 'INITIALIZE_SMART_CONTRACT_INSTANCE', from: SELLER, init: 'init_credential_registry' } },
        { h: '3e03bde4f1dd212ea89f35c65ab90711e140c9b1f7fe70853e6fe91ad4d39a74', what: 'A mandate is written into it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10109, entry: 'credential_registry.registerCredential' } },
        { h: 'c513cbe8f8eed8491b28618a052f648bc6d2ed5d51dc83395ca6f6fcce665f24', what: 'The kill switch from a phone (WalletConnect)', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10109, entry: 'credential_registry.revokeCredentialIssuer' } },
      ],
      cross: ([init, reg, rev]) => [
        [init.contract === reg.contract && reg.contract === rev.contract, `All three act on the same contract, <${init.contract},0>`],
        [Date.parse(init.time) < Date.parse(reg.time) && Date.parse(reg.time) < Date.parse(rev.time), 'In order: made, mandate written, revoked'],
      ],
    },
    {
      id: 'agent', net: 'mainnet', summary: ['chain', 'contract'], title: 'x402 Doctor is a registered agent in Concordium\'s Agent Registry',
      lead: 'Agent #5120: registered, its Agent Card pinned by hash, its Base payout key bound with CIS-8. Then Concordium\'s own check-badge service is asked, live, whether the badge is valid.',
      txs: [
        { h: 'e86da1f3f49daf1898a488b7f2532b00793b5990f3b6bc826f339959015234d6', what: 'Registered in the Agent Registry (CIS-8004)', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.register' } },
        { h: 'c900d51b95be9808466009462462558218f3468d17f536b4b0a57f5750b4ee00', what: 'Its Agent Card pinned (4 Nov)', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setAgentURI' } },
        { h: 'dd44ccdd8ab64668bd6a7533577dbab0a38ecdb276772e863409d4c6d65e1a8e', what: 'Its Agent Card pinned again (18 Nov)', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setAgentURI' } },
        { h: 'a4e17dbf944cfe857650951254724c3f07a5401c28803eadef517a374663ea52', what: 'Its Agent Card pinned again (3 Dec, now with A2A): the card served today, the one Concordium\'s badge check compares', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setAgentURI' } },
        { h: '6ba997caf1691b4511d254cead6461f2fae5f011f93155315ae8758052ea4ae3', what: 'Its Base payout key bound (CIS-8)', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setExternalReference' } },
      ],
      badge: true,
    },
    {
      id: 'stellar', net: 'mainnet', summary: ['chain', 'contract'], title: 'A Stellar key bound to the owner\'s Concordium account (CIS-8)',
      lead: 'Concordium\'s External Key Registry (CIS-8) binds a key on another chain to a Concordium account, signed with that key. Stellar is one of the chains bound with a raw ed25519 signature (tier 2), which wallets on that chain can\'t make yet, so the key signed offline. Then the registry is asked, live, who owns the key, and your browser turns the key into its Stellar address.',
      txs: [
        { h: '51eef89e3e697d8e3888b14af6aff3b371c532c2932d7e47f61ae30224613b00', what: 'The binding, sent from the owner\'s Concordium Wallet for Web', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10081, entry: 'CIS-8.registerExternalKey' } },
      ],
      cis8: { namespace: 'stellar:pubnet', key: 'b02544164c154537d90c672d519d3b71c6b3f65476f385996b7435c46aa28ad3', address: 'GCYCKRAWJQKUKN6ZBRTS2UM5HNY4NM7WKR3PHBMZNN2DLRDKUKFNGDVJ' },
    },
    {
      id: 'badge', net: 'testnet', summary: ['chain', 'contract', 'ownerFree'], title: 'An agent\'s own badge, made from a real Concordium wallet, also for free',
      lead: 'The Agent Wallet\'s own-badge flow with Concordium Wallet for Web and Concordium\'s Agent Registry on testnet: register the agent, then pin its Agent Card with the badge on it. First the owner paid the two fees (agent #1516); then the free route (agent #1518): the owner signed both, a sponsor paid both fees. On mainnet Concordium\'s own registry sponsor service pays; on testnet, where it doesn\'t run, my sponsor stands in. The cards were hosted on a preview that ends at the release, so this checks the chain, not the cards.',
      txs: [
        { h: 'fc2c2e11dd24e990d2cac7a035426127da6603fe38011bd765b341e11d58ffab', what: 'Agent #1516 registered, the owner pays the fee', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: TESTNET_OWNER, contract: 12802, entry: 'CIS-8004.register' } },
        { h: 'f57b7b955e5192aab702dd725e3ef032b201bb34b2fcdf7a278bf6d6d99236b0', what: 'Its Agent Card pinned with the badge', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: TESTNET_OWNER, contract: 12802, entry: 'CIS-8004.setAgentURI' } },
        { h: '374f605462b6d451ab23bbc75184236b9390a8f9ed616e31c7be66e0a03ff85a', what: 'Agent #1518 registered, free for the owner', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.register', ownerFree: true } },
        { h: '06ecb5c07d1334284c0a8394d35ce5f8b59a57d6618e3d63e1d97a7ab5385693', what: 'Its Agent Card pinned with the badge, free for the owner', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.setAgentURI', ownerFree: true } },
      ],
      cross: ([r1, p1, r2, p2]) => [
        [Date.parse(r1.time) < Date.parse(p1.time) && Date.parse(r2.time) < Date.parse(p2.time), 'Each agent was registered before its card was pinned'],
        [r1.contract === r2.contract && p1.contract === p2.contract && r1.contract === p1.contract, `All four act on Concordium's testnet Agent Registry, <${r1.contract},0>`],
      ],
    },
    {
      id: 'kitbuy', net: 'mainnet', summary: ['chain', 'contract', 'sponsored'], title: 'On mainnet my agent found a seller outside Fizzl by itself and paid it in CCD, within the owner\'s pinned limit',
      lead: 'On 3 Dec Fizzl\'s daily buyer (agent #5696) was not told what to buy. It looked through Concordium\'s Agent Registry and x402 Doctor\'s Trust Index (60,419 x402 endpoints on Base, 15,950 of them payable on each of the last 30 days), asked a handful of them their price without paying, and picked a crypto price service of another team (vending-machine-seven.vercel.app, $0.005). It paid 20 CCD from its own account through Fizzl Pay: ccd-agent-kit signed after Fizzl\'s pay guard checked the payment against the rules the owner pinned (CCD only, at most 30 CCD a payment and 150 a day), my sponsor paid the fee, and Fizzl Pay paid the seller in USDC on Base (0x1219b594\u2026). The answer came back: Bitcoin and Ether prices. Asked to pay 100 CCD the same way, the guard refused ("above the 30 CCD per payment the owner pinned"): nothing was signed, so it is not a row here. Then Concordium\'s own badge check is asked, live, whether the card it reads today is the one pinned.',
      txs: [
        { h: '59d1e7d1758c77e0e7c0ce1de5a5581fad417124174a7b82686b59d0f5b41e04', what: 'Agent #5696 registered by its owner in Concordium\'s Agent Registry', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.register' } },
        { h: 'ccb7897ed3a9307e7d61be44b82908902937c7dacf44d89748aee8b3c5f6058b', what: 'Its Agent Card pinned by hash, with the owner\'s spending rules in it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setAgentURI' } },
        { h: '21225a509aae23efdad4d82aaedf57683fb48e0cb31e02c33c0e1f7270acb0a5', what: 'The agent pays 20 CCD for a seller it found itself, through Fizzl Pay; signed by ccd-signer, the fee on my sponsor', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: AGENT, to: FIZZL_PAY, toLabel: 'Paid to Fizzl Pay, which paid the seller on Base', sponsored: true, memo: 'x402r:' } },
      ],
      cross: ([reg, pin, pay]) => [
        [Date.parse(reg.time) < Date.parse(pin.time) && Date.parse(pin.time) < Date.parse(pay.time), 'In order on chain: registered, rules pinned, then the payment'],
        [Number(pay.amount) <= 30000000, `Within the pinned limit: ${ccd(pay.amount)}, at most 30 CCD a payment`],
      ],
      badge: 'Mf22phvvH5cEYsP691C2H', agentId: 5696,
    },
    {
      id: 'autorefund', net: 'mainnet', summary: ['chain', 'sponsored'], title: 'Twice a seller took my agent\'s payment and sent nothing back; Fizzl Pay refunded it within seconds',
      lead: 'My daily buyer (agent #5696) pays sellers it finds itself, through Fizzl Pay. Twice the seller took the payment on Base and answered nothing usable: x402-trust.com on 4 Dec and x402-factory.com on 7 Dec. Each time Fizzl Pay sent the full amount back to the agent\'s own account, on its own, about ten seconds later, with the payment\'s receipt fingerprint in the memo. Since 7 Dec the agent also skips such a seller for 7 days.',
      txs: [
        { h: '3b3f001f76c84868351f82fbe7d49d6cfc2fd11f3ce34c7da7245041d9c63f7d', what: '4 Dec: the agent pays 20 CCD for x402-trust.com\'s answer, through Fizzl Pay', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: AGENT, to: FIZZL_PAY, toLabel: 'Paid to Fizzl Pay, which paid the seller on Base', sponsored: true, memo: 'x402r:' } },
        { h: '771c65ef18d2e42fc53e6fea27b2032f403ce62eaa190c930b59a20fd632828c', what: 'The seller brought nothing back: Fizzl Pay refunds it, with the same fingerprint (x402refund:…)', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: FIZZL_PAY, to: AGENT, memo: 'x402refund:' } },
        { h: '0e06168bc138687efa9133734552234f6e0795e03d10111ffca78f9e0b5e11b7', what: '7 Dec: the agent pays 24 CCD for x402-factory.com\'s fire-weather alert, through Fizzl Pay', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: AGENT, to: FIZZL_PAY, toLabel: 'Paid to Fizzl Pay, which paid the seller on Base', sponsored: true, memo: 'x402r:' } },
        { h: '0ffd3e046fa2e3f84c5940b661c091f6b662db5480880abdd62b6eea97091a39', what: 'Again nothing came back: refunded with the same fingerprint, the memo reads "the paid call brought nothing back"', expect: { type: 'SIMPLE_TRANSFER_WITH_MEMO', from: FIZZL_PAY, to: AGENT, memo: 'x402refund:' } },
      ],
      cross: ([p1, r1, p2, r2]) => {
        const fp = (t, p) => { const m = new RegExp(`${p}([0-9a-f]{64})`).exec(t.memo || ''); return m ? m[1] : null; };
        const pair = ([pay, ref], day) => {
          const a = fp(pay, 'x402r:'), b = fp(ref, 'x402refund:');
          const secs = Math.round((Date.parse(ref.time) - Date.parse(pay.time)) / 1000);
          return [
            [!!a && a === b, `${day}: the same receipt fingerprint in both memos (${(a || '?').slice(0, 12)}…)`],
            [ref.amount === pay.amount, `${day}: the full amount went back (${ccd(pay.amount)})`],
            [secs > 0 && secs <= 600, `${day}: refunded ${secs} seconds after the payment`],
          ];
        };
        return [...pair([p1, r1], '4 Dec'), ...pair([p2, r2], '7 Dec')];
      },
    },
    {
      id: 'kitmain', net: 'mainnet', summary: ['chain', 'contract'], title: 'The same on mainnet, with real CCD: ccd-agent-kit paid within the owner\'s pinned limit; above it, nothing was signed',
      lead: 'The same run on mainnet, also on 3 Dec. The owner registered the agent as #5695 and pinned its Agent Card with the same rules: CCD only, at most 0.01 CCD a payment and 0.05 a day, the owner\'s own account as the one payee. The agent paid from its own account with ccd-agent-kit, the signer unlocked for the whole run and Fizzl\'s pay guard in front of it. 0.001 CCD was signed and is below. Asked to pay 0.02 CCD the same way, the guard stopped sign_transaction ("above the 0.01 CCD per payment the owner pinned"): nothing was signed, so that attempt never reached the chain and is not a row here. Then Concordium\'s own badge check is asked, live, whether the card it reads today is the one pinned.',
      txs: [
        { h: '223db953b1f02a0c7be5efc395ab3e278a695ee43fae0775f82354c1245fa346', what: 'Agent #5695 registered by its owner in Concordium\'s Agent Registry', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.register' } },
        { h: '8256a54a0b9b08ce34eb623be6cbdd581367abf911dbbf7571f7ba5dd55692a9', what: 'Its Agent Card pinned by hash, with the owner\'s spending rules in it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: SELLER, contract: 10082, entry: 'CIS-8004.setAgentURI' } },
        { h: 'e406bc469a619fccb4974e3cc1697def8e9503b5066b056c7b812337f182fa6c', what: 'The agent pays 0.001 CCD from its own account, signed by ccd-signer and submitted by ccd-chain-client', expect: { type: 'SIMPLE_TRANSFER', from: '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G', to: SELLER, toLabel: 'Paid to the owner\'s account, the one payee the owner pinned' } },
      ],
      cross: ([reg, pin, pay]) => [
        [Date.parse(reg.time) < Date.parse(pin.time) && Date.parse(pin.time) < Date.parse(pay.time), 'In order on chain: registered, rules pinned, then the payment'],
        [Number(pay.amount) <= 10000, `Within the pinned limit: ${ccd(pay.amount)}, at most 0.01 CCD a payment`],
      ],
      badge: 'Mf22pgqSM47Jik9LCEXJi', agentId: 5695,
    },
    {
      id: 'kitfind', net: 'testnet', summary: ['chain', 'contract'], title: 'My agent found another team\'s agent in Concordium\'s Agent Registry and paid it, within the owner\'s pinned limit',
      lead: 'On 3 Dec my agent was not told what to buy. It read Concordium\'s Agent Registry (1699 agents on testnet), the cards they pin and the services those cards name, and asked each, without paying, what it costs. One service of another team took testnet CCD within its owner\'s limit: MainsMarker (agent #990), which reviews an exam answer for 0.5 CCD. The agent filled in the input MainsMarker describes and paid it in the x402 exact scheme: ccd-agent-kit signed as the sender, with Fizzl\'s pay guard in front of the signer, and MainsMarker\'s own facilitator added its signature as sponsor and submitted the payment. The review came back (7 of 10). Its owner had registered it as agent #1698 and pinned its Agent Card with the rules: CCD only, at most 1 CCD a payment and 5 a day. Asked to pay 2 CCD, the guard refused ("above the 1 CCD per payment the owner pinned"): nothing was signed, so it is not a row here. Then Concordium\'s own badge check is asked, live, whether the card it reads today is the one pinned.',
      txs: [
        { h: '20776300f36ba3c02c7021f4c01d1d62740511edb83f538e1aa9f5b242401c09', what: 'Agent #1698 registered by its owner in Concordium\'s Agent Registry', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.register' } },
        { h: 'f48345fb9b045926ce14a90bf562f4a0f305b1590c1defa8981db73fada10f3d', what: 'Its Agent Card pinned by hash, with the owner\'s spending rules in it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.setAgentURI' } },
        { h: 'd62c0656f6b372939d43eebd17a1ec6ace4759ed0a924c7d2dca01d9bca3ab92', what: 'The agent pays MainsMarker 0.5 CCD for a review: signed by ccd-signer, sponsored and submitted by MainsMarker\'s own facilitator', expect: { type: 'SIMPLE_TRANSFER', from: FREE_OWNER, to: MAINSMARKER, toLabel: 'Paid to MainsMarker (agent #990), another team\'s agent the buyer found in the registry' } },
      ],
      cross: ([reg, pin, pay]) => [
        [Date.parse(reg.time) < Date.parse(pin.time) && Date.parse(pin.time) < Date.parse(pay.time), 'In order on chain: registered, rules pinned, then the payment'],
        [Number(pay.amount) <= 1000000, `Within the pinned limit: ${ccd(pay.amount)}, at most 1 CCD a payment`],
        [pay.sponsor === MAINSMARKER_SPONSOR, 'The fee paid by MainsMarker\'s own facilitator (3p6D…), not by me or the buyer'],
      ],
      badge: 'JyP9WwjhEbHGSQoD13Voc', agentId: 1698,
    },
    {
      id: 'kit', net: 'testnet', summary: ['chain', 'contract'], title: 'Concordium\'s own ccd-agent-kit paid within the owner\'s pinned limit; above it, nothing was signed',
      lead: 'On 3 Dec an agent paid with ccd-agent-kit itself: ccd-chain-client built and submitted, ccd-signer signed, and the signer stayed unlocked for the whole run. Its owner registered it as agent #1692 and pinned its Agent Card, with the rules in it: CCD only, at most 0.01 CCD a payment and 0.05 a day, one payee. Fizzl\'s pay guard sits in front of the signer. 0.001 CCD was signed and is below. Asked to pay 0.02 CCD the same way, the guard stopped sign_transaction ("above the 0.01 CCD per payment the owner pinned"): nothing was signed, so that attempt never reached the chain and is not a row here. Then Concordium\'s own badge check is asked, live, whether the card it reads today is the one pinned.',
      txs: [
        { h: '11e43e6ec4295636bcf236a6965b0fcf03a06ee151a0f1fbee897c46eceaaaf9', what: 'Agent #1692 registered by its owner in Concordium\'s Agent Registry', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.register' } },
        { h: '6439b6a1750a43bc51847f6fa702c83460a64301909d047aba27d627bbfe3b20', what: 'Its Agent Card pinned by hash, with the owner\'s spending rules in it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', from: FREE_OWNER, contract: 12802, entry: 'CIS-8004.setAgentURI' } },
        { h: 'f96cd3481e9ef2c6de7da3090a6593e502f77d130f95bef74892a972811e010a', what: 'The agent pays 0.001 CCD, signed by ccd-signer and submitted by ccd-chain-client', expect: { type: 'SIMPLE_TRANSFER', from: FREE_OWNER, to: TESTNET_OWNER, toLabel: 'Paid to the testnet demo seller, the one payee the owner pinned' } },
      ],
      cross: ([reg, pin, pay]) => [
        [Date.parse(reg.time) < Date.parse(pin.time) && Date.parse(pin.time) < Date.parse(pay.time), 'In order on chain: registered, rules pinned, then the payment'],
        [Number(pay.amount) <= 10000, `Within the pinned limit: ${ccd(pay.amount)}, at most 0.01 CCD a payment`],
      ],
      badge: 'JyP9WqAoeSHhTfNZRW9EL', agentId: 1692,
    },
    {
      id: 'testnet', net: 'testnet', collapsed: true, title: 'Also on testnet: the first steps, another team\'s check, and VCHF',
      lead: 'Where it started, and what I tried on testnet before mainnet: the first sponsored payment, x402\'s own unmodified client, a token with an allow-list that another team verified with its own verifier (10 of 10 checks), the mandates, and a payment in VCHF, a Swiss franc token.',
      txs: [
        { h: '1b2edc98d09914df0df49a96ff3371cdd6edbdf4c9390ce5d9e522b093254c98', what: 'First sponsored x402 payment', expect: {} },
        { h: '9738ee11db6dd405502a774d3073269fefc5ff7775871d464dbe37f4e935d335', what: 'Buyer proof, then paid (real wallet, sponsor first)', expect: {} },
        { h: '49f6a9dbc78cf113d156e9718907381ecafe437ea890db10d3bfb7f362cdabe3', what: 'Paid with x402\'s own client (@x402/concordium 2.30.0, unmodified)', expect: {} },
        { h: 'cc82c764e3eccb457283caa8f547dceae46923550d3758646027cd4ab91758d8', what: 'A token with an allow-list (EUDemo), verified by another team: 10/10 checks', expect: {} },
        { h: 'f7957cba63e040c365e5e00a1fb1329d7b7df2cd89d137b48f57a326fc1b658d', what: 'The owner\'s mandate registry', expect: { type: 'INITIALIZE_SMART_CONTRACT_INSTANCE', init: 'init_credential_registry' } },
        { h: '05de39663b374bb768db8f98c1174f6c49b1e87f4e6c0be44402466ddb56954d', what: 'A mandate given: 20 CCD per payment, 50 per day', expect: {} },
        { h: '24fa20a9bca78e322dcd89b142d1c9958220517023813cacff08b4bd92bb6920', what: 'The kill switch: the owner revoked it', expect: { type: 'UPDATE_SMART_CONTRACT_INSTANCE', entry: 'credential_registry.revokeCredentialIssuer' } },
        { h: '41723b1cf206dc4eb0e230f861fa1afa5b214af08f16413fe9200008ea41d803', what: 'A new mandate for an agent account of its own', expect: {} },
        { h: 'c5cec1be8153c270fc91f4503de0f74c7d58a77f54c356413036d87e9077f4bf', what: 'The agent pays on its own with that mandate', expect: {} },
        { h: '2054996180359e6bc0caa95559e8eb4629f3914f8dcb3c3dd186c30f235920c5', what: 'Paid in VCHF, VNX\'s Swiss franc token, through a Fizzl Checkout pay link (6 Dec): 1 VCHF from a real Concordium wallet, the fee paid by my sponsor', expect: { sponsored: true } },
        { h: 'c3c0d174b6386cea5b9b6640787bf780d197851b07d57ccee7a4a171075ef930', what: 'VCHF again, after the memo change (6 Dec): the memo of a token payment now reads as text on the explorers, {"Fizzl Checkout":"payment","fee":"paid by Fizzl","receipt":"x402r:…"}, like a CCD payment\'s', expect: { sponsored: true } },
      ],
    },
  ];

  const TYPE_NAME = {
    SIMPLE_TRANSFER_WITH_MEMO: 'a transfer with a memo',
    SIMPLE_TRANSFER: 'a transfer',
    UPDATE_SMART_CONTRACT_INSTANCE: 'a smart contract call',
    INITIALIZE_SMART_CONTRACT_INSTANCE: 'a new smart contract instance',
  };

  // ---- Reading the chain -------------------------------------------------------------------------------------------
  const FIELDS = `transactionHash block { blockHeight blockSlotTime finalized } senderAccountAddress { asString }
    sponsorAccountAddress { asString } ccdCost transactionType { __typename ... on AccountTransaction { accountTransactionType } }
    result { __typename ... on Success { events(first: 8) { nodes { __typename
      ... on Transferred { amount to { ... on AccountAddress { asString } } }
      ... on TransferMemo { decoded { text decodeType } }
      ... on ContractUpdated { contractAddress { index } receiveName }
      ... on ContractInitialized { contractAddress { index } initName } } } } }`;

  async function readTxs(net, hashes) {
    const query = `query { ${hashes.map((h, i) => `t${i}: transactionByTransactionHash(transactionHash: "${h}") { ${FIELDS} }`).join('\n')} }`;
    const res = await fetch(API[net], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query }) });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body) throw new Error(`${net} explorer answered ${res.status}`);
    const out = {};
    hashes.forEach((h, i) => { out[h] = body.data ? body.data[`t${i}`] : null; });
    return out;
  }

  function flatten(raw) {
    if (!raw) return null;
    const ev = (raw.result && raw.result.events && raw.result.events.nodes) || [];
    const tr = ev.find((e) => e.__typename === 'Transferred');
    const memo = ev.find((e) => e.__typename === 'TransferMemo');
    const calls = ev.filter((e) => e.__typename === 'ContractUpdated');
    const init = ev.find((e) => e.__typename === 'ContractInitialized');
    const last = calls[calls.length - 1];
    return {
      ok: raw.result && raw.result.__typename === 'Success',
      finalized: !!(raw.block && raw.block.finalized),
      time: raw.block && raw.block.blockSlotTime,
      height: raw.block && raw.block.blockHeight,
      from: raw.senderAccountAddress && raw.senderAccountAddress.asString,
      sponsor: raw.sponsorAccountAddress && raw.sponsorAccountAddress.asString,
      cost: raw.ccdCost,
      type: raw.transactionType && raw.transactionType.accountTransactionType,
      amount: tr ? tr.amount : null,
      to: tr && tr.to ? tr.to.asString : null,
      memo: memoText(memo),
      contract: last ? last.contractAddress.index : init ? init.contractAddress.index : null,
      entries: calls.map((c) => c.receiveName),
      init: init ? init.initName : null,
    };
  }

  // The anchors are a claim of their own, read from the wallet proxy instead of CCDScan.
  CLAIMS.splice(CLAIMS.length - 1, 0, {
    id: 'anchors', net: 'mainnet', anchors: true, txs: [],
    title: 'The x402 Trust Index, anchored on Concordium every day',
    lead: 'Every day x402 Doctor checks every x402 resource it can find and writes the Merkle root of that day\'s records to Concordium mainnet in one transaction, as one line of text an explorer shows. Anyone can check one seller\'s record against it on the Concordium page.',
  });
  const NAV = {
    pay: 'Real CCD on mainnet, the fee paid by my sponsor',
    refund: 'A refund, matched to its payment by the memo',
    mandate: 'An agent paid on its own; its owner stopped it from a phone',
    procure: 'An agent bought a service on its own, under a mandate (1 Dec)',
    registry: 'The owner\'s mandate registry on Concordium\'s own contract',
    agent: 'x402 Doctor: agent #5120 in the Agent Registry, badge valid',
    stellar: 'A Stellar key bound to the owner\'s account (CIS-8)',
    anchors: 'The Trust Index, anchored every day',
    badge: 'An agent\'s own badge from a real wallet, also free (testnet)',
    kitmain: 'Concordium\'s ccd-agent-kit within the owner\'s pinned limit (mainnet, 3 Dec)',
    autorefund: 'Paid, nothing came back: refunded on its own, twice',
    kit: 'The same ccd-agent-kit run on testnet (3 Dec)',
    testnet: 'Also on testnet: the first steps, another team\'s check, VCHF',
  };
  // Who the accounts are, so the rows read as people and roles, not only as addresses.
  const NAMES = {
    [SELLER]: 'Fizzl (seller and owner)',
    [BUYER]: 'Fizzl\'s test buyer',
    '4HxSuKYFJw4wZaDFt3buyTTX7kogz3SxWTnXwvBDAHbq9poqQJ': 'My sponsor',
    '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G': 'The agent\'s own account',
    [FIZZL_PAY]: 'Fizzl Pay (pays sellers on Base; sends refunds)',
    [ANCHOR_ACCOUNT]: 'The anchor account',
    [TESTNET_OWNER]: 'Fizzl\'s testnet account',
    [MAINSMARKER]: 'MainsMarker, agent #990 (another team\'s agent)',
    [MAINSMARKER_SPONSOR]: 'MainsMarker\'s own facilitator (its fee sponsor)',
    [FREE_OWNER]: 'Fizzl\'s second testnet account (owner of agents #1518, #1692 and #1698)',
    '4nkWEqH5534jL4LkSQAuL6zZdZugaU171DXqVvWB7uHbecuYS6': 'My testnet sponsor',
  };
  const who = (a) => (NAMES[a] ? `${NAMES[a]} · ${short(a, 6, 4)}` : short(a, 10, 6));
  const lc = (x) => (/^(The|My) /.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);
  const when = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.getUTCDate()} ${d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })} ${d.getUTCFullYear()}, ${iso.slice(11, 16)} UTC`;
  };

  // Every check of a transaction has a key, so a claim can say in one line what held for all its transactions.
  function checksFor(net, t, x) {
    const c = [['chain', t.finalized && t.ok, `Finalized and succeeded on Concordium ${net}`]];
    if (x.type) c.push(['type', t.type === x.type, `It is ${TYPE_NAME[x.type] || x.type}`]);
    if (x.from) c.push(['from', t.from === x.from, `Sent by ${NAMES[x.from] ? lc(NAMES[x.from]) : short(x.from)}`]);
    if (x.notFrom) c.push(['notFrom', !!t.from && t.from !== x.notFrom, 'Not sent by the owner\'s account']);
    if (x.to) c.push(['to', t.to === x.to, x.toLabel || 'Paid to the seller']);
    if (x.memo) c.push(['memo', typeof t.memo === 'string' && t.memo.includes(x.memo), `The memo holds "${x.memo}"`]);
    if (x.sponsored) c.push(['sponsored', !!t.sponsor && t.sponsor !== t.from, t.sponsor ? `The fee (${ccd(t.cost)}) paid by my sponsor, not the buyer` : 'The fee paid by a sponsor']);
    if (x.ownerFree) c.push(['ownerFree', !!t.sponsor && t.sponsor !== t.from, t.sponsor ? `The fee (${ccd(t.cost)}) paid by a sponsor, ${lc(who(t.sponsor))}; the owner paid nothing` : 'The fee paid by a sponsor']);
    if (x.init) c.push(['contract', t.init === x.init, `Made from Concordium's ${x.init.replace(/^init_/, '')} contract`]);
    if (x.entry) c.push(['contract', t.entries.includes(x.entry) && (x.contract == null || t.contract === x.contract), `Calls ${x.entry.split('.').pop()}${x.contract != null ? ` on <${x.contract},0>` : ''}`]);
    return c;
  }
  const SUMMARY = {
    chain: (n, net) => (n > 1 ? `All ${n} transactions are finalized and succeeded on ${net}` : `Finalized and succeeded on ${net}`),
    to: (n) => (n > 1 ? `All ${n} paid the seller` : 'Paid the seller'),
    memo: (n) => (n > 1 ? 'Each carries its x402 memo' : 'It carries its x402 memo'),
    sponsored: (n) => (n > 1 ? 'Every fee paid by my sponsor, none by the buyer' : 'The fee paid by my sponsor, not the buyer'),
    ownerFree: (n) => (n > 1 ? 'The free route: the owner paid no fee' : 'The owner paid no fee'),
    contract: (n) => (n > 1 ? 'Each calls the contract and entrypoint the claim names' : 'It calls the contract and entrypoint the claim names'),
  };

  // ---- Drawing -----------------------------------------------------------------------------------------------------
  const tally = { pass: 0, fail: 0, mainnetTx: 0, testnetTx: 0 };
  function tick(list, ok, text, bucket) {
    const li = el('li', ok ? 'y' : 'n');
    li.append(el('span', 'm', ok ? '✓' : '✗'), el('span', '', text));
    list.append(li);
    ok ? tally.pass++ : tally.fail++;
    if (bucket) ok ? bucket.pass++ : bucket.fail++;
  }
  function link(text, href, cls) {
    const a = el('a', cls || '', text);
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  function renderSummary(done, ms) {
    const s = $('score');
    const total = tally.pass + tally.fail;
    const claimsOk = CLAIMS.filter((c) => c.bucket && c.bucket.done && !c.bucket.fail).length;
    $('score-n').textContent = done ? `${claimsOk} of ${CLAIMS.length}` : '…';
    s.classList.toggle('bad', done && tally.fail > 0);
    s.classList.toggle('busy', !done);
    $('score-sub').textContent = done
      ? (tally.fail ? `claims hold. ${tally.fail} check${tally.fail > 1 ? 's' : ''} did not: see the red crosses.` : 'claims hold, checked on Concordium just now.')
      : 'Reading Concordium…';
    $('score-meta').textContent = done
      ? `${total} checks on ${tally.mainnetTx} mainnet and ${tally.testnetTx} testnet transactions, Concordium's own badge check, the CIS-8 key registry and the daily anchors, in ${(ms / 1000).toFixed(1)} s (${new Date().toUTCString().replace(' GMT', ' UTC')}).`
      : '';
  }
  // The overview at the top: one line per claim, its state, a link down to it.
  function renderNav() {
    const ol = $('toc');
    ol.textContent = '';
    for (const c of CLAIMS) {
      const b = c.bucket || {};
      const state = !b.done ? 'wait' : b.fail ? 'n' : 'y';
      const li = el('li', state);
      const a = el('a', '');
      a.href = `#${c.id}`;
      a.append(el('span', 'm', state === 'wait' ? '·' : state === 'y' ? '✓' : '✗'), el('span', 't', NAV[c.id] || c.title));
      if (c.net === 'testnet') a.append(el('span', 'net testnet', 'testnet'));
      a.addEventListener('click', () => { const d = document.getElementById(c.id); if (d && d.tagName === 'DETAILS') d.open = true; });
      li.append(a);
      ol.append(li);
    }
  }
  function verdict(c) {
    const b = c.bucket;
    const v = c.verdictEl;
    if (b.done && b.fail && c.moreEl) c.moreEl.open = true;
    v.className = `verdict ${b.done ? (b.fail ? 'n' : 'y') : 'wait'}`;
    const parts = [];
    if (c.txs.length) parts.push(`${c.txs.length} transaction${c.txs.length > 1 ? 's' : ''}`);
    parts.push(`${b.pass + b.fail} checks`);
    v.textContent = b.done ? `${b.fail ? '✗ Does not fully hold' : '✓ Holds'} · ${parts.join(' · ')}` : 'Checking…';
  }

  function txCard(net, item, t, bucket) {
    const card = el('article', 'tx');
    const head = el('div', 'tx-h');
    head.append(el('h3', '', item.what), link(short(item.h, 8, 4), scanTx(net, item.h), 'hash'));
    card.append(head);
    const list = el('ul', 'ticks');
    if (!t) {
      tick(list, false, `Not found on Concordium ${net}`, bucket);
      card.append(list);
      return { card, checks: [['chain', false, '']] };
    }
    const facts = el('dl', 'facts');
    const fact = (k, v, href) => {
      if (v == null || v === '') return;
      const dd = el('dd');
      href ? dd.append(link(v, href)) : (dd.textContent = v);
      facts.append(el('dt', '', k), dd);
    };
    fact('When', when(t.time));
    fact('From', who(t.from), t.from && scanAcc(net, t.from));
    if (t.to) fact('To', `${who(t.to)}, ${ccd(t.amount)}`, scanAcc(net, t.to));
    if (t.sponsor) fact('Fee', `${ccd(t.cost)}, paid by ${lc(who(t.sponsor))}`, scanAcc(net, t.sponsor));
    if (t.memo) fact('Memo', t.memo.length > 40 ? `${t.memo.slice(0, 34)}…` : t.memo);
    if (t.entries.length) fact('Calls', t.entries.map((e) => e.split('.').pop()).join(', '));
    else if (t.init) fact('Made', `contract <${t.contract},0>`);
    card.append(facts);
    const checks = checksFor(net, t, item.expect);
    for (const [, ok, text] of checks) tick(list, ok, text, bucket);
    card.append(list);
    return { card, checks };
  }

  async function badgeChecks(registrant, proves, grid, bucket, badge = DOCTOR_BADGE, agentId = 5120) {
    const card = el('article', 'tx live-card');
    const head = el('div', 'tx-h');
    head.append(el('h3', '', 'Asked just now: Concordium\'s own check of the badge'), link('check-badge', BADGE_CHECK + badge, 'hash'));
    const list = el('ul', 'ticks');
    card.append(head, list);
    grid.append(card);
    const both = (ok, text) => { tick(proves, ok, text, bucket); tick(list, ok, text); tally.pass -= ok ? 1 : 0; tally.fail -= ok ? 0 : 1; };
    try {
      const res = await fetch(BADGE_CHECK + badge, { headers: { accept: 'application/json' } });
      const b = await res.json();
      const oc = b.on_chain || {};
      const ch = b.checks || {};
      both(b.badge_valid === true && b.token_id === agentId, `Concordium's own badge check, asked just now: agent #${b.token_id} is valid`);
      both(oc.status === 'Active', `Status in the registry: ${oc.status || 'unknown'}`);
      both(ch.hash_matches_on_chain === true, 'The Agent Card it serves today matches the hash pinned on chain');
      both(!!registrant && oc.owner_account === registrant, 'Its owner is the account that registered it');
    } catch (e) {
      both(false, `Concordium's check-badge service did not answer (${e.message})`);
    }
  }

  // CIS-8, asked live: who owns the bound key (Concordium's Agent Registry service, owner_of_key), and the key as a
  // Stellar address, computed here (StrKey: base32 of the version byte G, the key and its CRC16-XModem checksum).
  function stellarAddress(hex) {
    const key = hex.match(/../g).map((b) => parseInt(b, 16));
    const body = [6 << 3, ...key];
    let crc = 0;
    for (const b of body) { crc ^= b << 8; for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff; }
    const bytes = [...body, crc & 255, crc >> 8];
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bits = 0, acc = 0, out = '';
    for (const b of bytes) { acc = ((acc << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { bits -= 5; out += A[(acc >> bits) & 31]; } }
    return bits ? out + A[(acc << (5 - bits)) & 31] : out;
  }
  async function cis8Checks(c, sender, proves, grid, bucket) {
    const card = el('article', 'tx live-card');
    const head = el('div', 'tx-h');
    head.append(el('h3', '', 'Asked just now: who owns the key in Concordium\'s CIS-8 registry'));
    const list = el('ul', 'ticks');
    card.append(head, list);
    grid.append(card);
    const both = (ok, text) => { tick(proves, ok, text, bucket); tick(list, ok, text); tally.pass -= ok ? 1 : 0; tally.fail -= ok ? 0 : 1; };
    both(stellarAddress(c.cis8.key) === c.cis8.address, `The key is the Stellar account ${short(c.cis8.address, 6, 4)} (worked out in your browser)`);
    try {
      const res = await fetch(REGISTRY_MCP, {
        method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'owner_of_key', arguments: { network: 'mainnet', external_key: { namespace: c.cis8.namespace, key_type: 'ed25519', public_key_hex: c.cis8.key } } } }),
      });
      let text = await res.text();
      if (/^\s*(event|data):/.test(text)) text = text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('');
      const out = ((JSON.parse(text).result || {}).content || []).map((x) => x.text || '').join('');
      const reg = out && out !== 'null' ? JSON.parse(out) : null;
      const owner = reg && (reg.owner || reg.owner_account);
      both(!!reg && (reg.status || 'Active') === 'Active', `The registry holds the binding, status ${reg ? reg.status || 'Active' : 'none'}`);
      both(!!owner && owner === sender && owner === SELLER, 'Its owner is the account that sent the binding: Fizzl\'s');
      both(!!reg && reg.proof_scheme === 'solana-ed25519', 'Proven with a raw ed25519 signature (scheme solana-ed25519)');
    } catch (e) {
      both(false, `Concordium's Agent Registry service did not answer (${e.message})`);
    }
  }

  // The Trust Index: one RegisterData a day from the anchor account.
  // Anchor data, version 1 (until 5 Dec 2026): 45 bytes, "FZTI" || 0x01 || day (uint32 BE, YYYYMMDD) || root (32) ||
  // count (uint32 BE). Version 2 (from 6 Dec 2026): a CBOR text string (0x78, length, UTF-8) holding exactly
  // "FZTI/2 x402 Trust Index <day>: <count> records, root <root>. Verify: fizzl.eu/concordium". Version 3 (from 7 Dec 2026): the same
  // CBOR text string holding {"FZTI":3,"index":"x402 Trust Index","day","records","root","verify":"fizzl.eu/concordium"},
  // which CCDScan's site shows as JSON (it showed the version 2 line as "(unrecognized CBOR format: ...)").
  function parseAnchor(hex) {
    if (typeof hex !== 'string' || !/^([0-9a-f]{2})+$/i.test(hex)) return null;
    const b = hexToBytes(hex.toLowerCase());
    if (b.length === 45 && String.fromCharCode(b[0], b[1], b[2], b[3]) === 'FZTI' && b[4] === 1) {
      const u32 = (o) => ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
      const d = String(u32(5));
      return { version: 1, day: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, root: bytesToHex(b.slice(9, 41)), count: u32(41) };
    }
    if (b.length > 2 && b[0] === 0x78 && b[1] === b.length - 2) {
      let text = '';
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(b.slice(2)); } catch { return null; }
      const m = /^FZTI\/2 x402 Trust Index (\d{4}-\d{2}-\d{2}): (\d{1,9}) records, root ([0-9a-f]{64})\. Verify: fizzl\.eu\/concordium$/.exec(text);
      if (m) return { version: 2, day: m[1], root: m[3], count: Number(m[2]), text };
      // Version 3 (from 7 Dec 2026): the same CBOR text string holding exactly this compact JSON object.
      let o = null;
      try { o = JSON.parse(text); } catch { return null; }
      if (!o || typeof o !== 'object' || Array.isArray(o) || (o.FZTI !== 3 && o.FZTI !== 4)) return null;
      if (typeof o.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.day) || typeof o.root !== 'string' || !/^[0-9a-f]{64}$/.test(o.root)) return null;
      if (!Number.isInteger(o.records) || o.records < 0 || o.records > 999999999) return null;
      // Version 4 (PQ step 2b): version 3 plus "pq" = sha256(root (32 bytes) || ML-DSA-65 signature bytes), so the
      // line commits to the day's post-quantum cosignature.
      if (o.FZTI === 4) {
        if (typeof o.pq !== 'string' || !/^[0-9a-f]{64}$/.test(o.pq)) return null;
        if (JSON.stringify({ FZTI: 4, index: 'x402 Trust Index', day: o.day, records: o.records, root: o.root, pq: o.pq, verify: 'fizzl.eu/concordium' }) !== text) return null;
        return { version: 4, day: o.day, root: o.root, count: o.records, pq: o.pq, text };
      }
      if (JSON.stringify({ FZTI: 3, index: 'x402 Trust Index', day: o.day, records: o.records, root: o.root, verify: 'fizzl.eu/concordium' }) !== text) return null;
      return { version: 3, day: o.day, root: o.root, count: o.records, text };
    }
    return null;
  }

  // One CBOR text string that starts as another kind of Fizzl line: {"FZDL":… or {"FZIS":…
  function otherAnchor(hex) {
    if (typeof hex !== 'string' || !/^78([0-9a-f]{2})+$/i.test(hex)) return false;
    return /^\{"FZ(DL|IS)":\d+,/.test(new TextDecoder().decode(hexToBytes(hex.toLowerCase()).slice(2)));
  }

  async function anchorChecks(proves, grid, bucket) {
    const card = el('article', 'tx live-card wide');
    const head = el('div', 'tx-h');
    head.append(el('h3', '', 'One square per day: tap one to see its transaction'), link(short(ANCHOR_ACCOUNT, 8, 4), scanAcc('mainnet', ANCHOR_ACCOUNT), 'hash'));
    const strip = el('div', 'days');
    const facts = el('dl', 'facts');
    card.append(head, strip, facts);
    grid.append(card);
    try {
      const res = await fetch(`${PROXY}/v1/accTransactions/${ANCHOR_ACCOUNT}?order=d&limit=1000`, { headers: { accept: 'application/json' } });
      const body = await res.json();
      // The account also registers other daily roots: deliveries (FZDL, from 17 Dec 2026) and Ichimoku signals (FZIS).
      // They are not Trust Index anchors, so they are left out here; anything else that isn't a valid one still fails.
      const reg = (body.transactions || []).filter((t) => t.details && t.details.type === 'registerData' && t.details.outcome === 'success' && !otherAnchor(t.details.registeredData));
      const parsed = reg.map((t) => ({ a: parseAnchor(t.details.registeredData), tx: t.transactionHash, time: t.blockTime }));
      const good = parsed.filter((p) => p.a);
      const byDay = new Map();
      for (const p of good) if (!byDay.has(p.a.day)) byDay.set(p.a.day, p);
      const days = [...byDay.keys()].sort();
      const first = days[0], last = days[days.length - 1];
      const span = first ? Math.round((Date.parse(last) - Date.parse(first)) / 86400000) + 1 : 0;
      for (let i = 0; i < span; i++) {
        const d = new Date(Date.parse(first) + i * 86400000).toISOString().slice(0, 10);
        const p = byDay.get(d);
        const dot = p ? link('', scanTx('mainnet', p.tx), 'day on') : el('span', 'day off');
        dot.title = p ? `${d}: ${p.a.count.toLocaleString('en-US')} records, root ${short(p.a.root, 8, 6)}` : `${d}: no anchor`;
        dot.setAttribute('aria-label', dot.title);
        strip.append(dot);
      }
      const top = byDay.get(last);
      const fact = (k, v, href) => { const dd = el('dd'); href ? dd.append(link(v, href)) : (dd.textContent = v); facts.append(el('dt', '', k), dd); };
      if (top) {
        fact('Latest', `${last}: ${top.a.count.toLocaleString('en-US')} x402 resources`);
        fact('Root', short(top.a.root, 12, 6));
        fact('Transaction', short(top.tx, 8, 4), scanTx('mainnet', top.tx));
      }
      tick(proves, span > 0 && days.length === span, `${days.length} days in a row, ${first} to ${last}`, bucket);
      tick(proves, good.length > 0 && good.length === parsed.length, 'Every anchor is in the "FZTI" format (version 1: 45 bytes; version 2, 6 Dec: one text line; version 3, from 7 Dec: a JSON text CCDScan shows; version 4 adds the post-quantum commitment pq)', bucket);
      const ageH = top ? (Date.now() - top.time * 1000) / 3600000 : Infinity;
      tick(proves, ageH < 26, `The latest was written ${ageH < 1 ? 'less than an hour' : `${Math.round(ageH)} hours`} ago`, bucket);
      $('anchor-days').textContent = String(days.length);
    } catch (e) {
      tick(proves, false, `Concordium's wallet proxy did not answer (${e.message})`, bucket);
    }
  }

  // One claim: its verdict in a sentence, and on request what was checked and the transactions behind it. A claim that
  // does not fully hold opens by itself (see verdict).
  function claimShell(c) {
    const sec = el(c.collapsed ? 'details' : 'section', 'pclaim');
    sec.id = c.id;
    const h = el(c.collapsed ? 'summary' : 'div', 'pclaim-h');
    h.append(el('span', `net ${c.net}`, c.net), el('h2', '', c.title));
    c.bucket = { pass: 0, fail: 0, done: false };
    c.verdictEl = el('div', 'verdict wait', 'Checking…');
    const proves = el('ul', 'ticks proves');
    const grid = el('div', 'txs');
    sec.append(h, c.verdictEl, el('p', 'lead', c.lead));
    if (c.collapsed) { sec.append(proves, grid); c.moreEl = sec; }
    else {
      const more = el('details', 'more');
      const n = c.txs.length;
      more.append(el('summary', '', n ? `Show the ${n > 1 ? `${n} transactions` : 'transaction'} and every check` : 'Show the anchors'), proves, grid);
      if (c.anchors) more.open = true;
      sec.append(more);
      c.moreEl = more;
    }
    return { sec, proves, grid };
  }

  // The owner's approval of one payment (claim 'approval'): recomputed here with the browser's own SHA-256, the way
  // Agent OS Open Protocol v1.0 and my facilitator compute them, and tied to the payment on chain by its memo.
  const sha256hex = async (text) => bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));
  const canonical = (v) => (v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map((x) => (x === undefined ? 'null' : canonical(x))).join(',')}]` : `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`);
  async function approvalChecks(a, t, proves, bucket) {
    const p = a.receipt.payload;
    const memoFp = ((t.memo || '').match(/x402r:([0-9a-f]{64})/) || [])[1];
    // The memo is "x402r:" + SHA-256 of the payment's receipt (network, asset, amount, payTo, resource, ticket).
    const receipt = JSON.stringify({ kind: 'x402-concordium-receipt', v: 1, network: a.network, asset: a.asset, amount: a.amount, payTo: a.payTo, resource: null, ticket: a.ticket });
    tick(proves, memoFp === await sha256hex(receipt), `The payment's memo commits to the ticket the owner approved (${a.ticket.slice(0, 8)}…)`, bucket);
    const terms = { mode: 'structured-terms', title: 'x402 payment', category: 'payment', terms: { network: a.network, payer: a.payer, payTo: a.payTo, asset: a.asset, amount: a.amount, ticket: a.ticket } };
    tick(proves, p.terms_digest === await sha256hex(`agent-os-decision-terms-v1:${canonical(terms)}`), 'The approval was signed for exactly these terms: network, paying account, payee, amount and ticket', bucket);
    tick(proves, a.receipt.payload_digest === await sha256hex(`agent-os-decision-receipt-v1:${canonical(p)}`), 'The approval\'s payload digest matches its contents (Agent OS DecisionReceipt v1)', bucket);
    tick(proves, p.decision === 'approved' && p.agent_id === t.from && a.payTo === t.to && String(t.amount) === a.amount, `Approved for the account that paid (${short(t.from)}), the payee and the amount on chain`, bucket);
    const lag = Date.parse(t.time) - Date.parse(p.decided_at);
    tick(proves, lag > 0 && lag <= 15 * 60000, `Paid ${Math.round(lag / 1000)} s after the owner approved it, within the approval's 15 minutes`, bucket);
  }

  async function fillClaim(c, parts, data) {
    const { proves, grid } = parts;
    const flat = [];
    const all = [];
    for (const item of c.txs) {
      const t = flatten(data[item.h]);
      if (t) c.net === 'mainnet' ? tally.mainnetTx++ : tally.testnetTx++;
      flat.push(t);
      const r = txCard(c.net, item, t, c.bucket);
      all.push(r.checks);
      grid.append(r.card);
    }
    // What held for every transaction of the claim, in one line per kind of check (the details stay below).
    const keys = [...new Set(all.flat().map(([k]) => k))].filter((k) => SUMMARY[k] && (!c.summary || c.summary.includes(k)));
    for (const k of keys) {
      const rows = all.map((cs) => cs.filter(([kk]) => kk === k)).filter((cs) => cs.length);
      const ok = rows.every((cs) => cs.every(([, o]) => o));
      const li = el('li', ok ? 'y' : 'n');
      li.append(el('span', 'm', ok ? '✓' : '✗'), el('span', '', SUMMARY[k](rows.length, c.net)));
      proves.append(li);
    }
    if (c.cross && flat.every(Boolean)) for (const [ok, text] of c.cross(flat)) tick(proves, ok, text, c.bucket);
    if (c.badge) await badgeChecks(flat[0] && flat[0].from, proves, grid, c.bucket, c.badge === true ? DOCTOR_BADGE : c.badge, c.agentId ?? 5120);
    if (c.cis8) await cis8Checks(c, flat[0] && flat[0].from, proves, grid, c.bucket);
    if (c.anchors) await anchorChecks(proves, grid, c.bucket);
    if (c.approval && flat[0]) await approvalChecks(c.approval, flat[0], proves, c.bucket);
    c.bucket.done = true;
    verdict(c);
    renderNav();
  }

  // ---- Paid by people outside Fizzl ------------------------------------------------------------------------------
  // Not a claim with a verdict: a live list of x402 payments to the seller's account from accounts that aren't mine,
  // read from CCDScan. CCD transfers count when their memo is an x402 one; token transfers (USDR and other PLTs) count
  // as they are. My own accounts are left out by name, so a test payment of mine never shows up here.
  const OWN = new Set([SELLER, BUYER, ANCHOR_ACCOUNT,
    '4HxSuKYFJw4wZaDFt3buyTTX7kogz3SxWTnXwvBDAHbq9poqQJ', // my sponsor
    '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G', // my agent's own account
    FIZZL_PAY,
  ]);
  // Every transaction of an account, page by page (6 Dec 2026: a single page of 100 had already dropped the oldest
  // other-team payments once my testnet sponsor passed 100 transactions).
  const ACCOUNT_Q = `query($a: String!, $after: String) { accountByAddress(accountAddress: $a) { transactions(first: 50, after: $after) { pageInfo { hasNextPage endCursor } nodes { transaction {
    transactionHash block { blockSlotTime } senderAccountAddress { asString } sponsorAccountAddress { asString }
    result { __typename ... on Success { events(first: 6) { nodes { __typename
      ... on Transferred { amount to { ... on AccountAddress { asString } } }
      ... on TransferMemo { decoded { text decodeType } }
      ... on TokenUpdate { tokenId event { __typename ... on TokenTransferEvent { amount { value decimals }
        from { address { asString } } to { address { asString } } } } } } } } } } } } } }`;
  async function accountTxs(net, address, maxPages = 40) {
    const out = [];
    let after = null;
    for (let page = 0; page < maxPages; page++) {
      const res = await fetch(API[net], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: ACCOUNT_Q, variables: { a: address, after } }) });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body || !body.data || !body.data.accountByAddress) throw new Error(`answered ${res.status}`);
      const tx = body.data.accountByAddress.transactions;
      out.push(...tx.nodes);
      if (!tx.pageInfo || !tx.pageInfo.hasNextPage) return out;
      after = tx.pageInfo.endCursor;
    }
    throw new Error(`more than ${maxPages * 50} transactions`);
  }
  // A memo with a receipt fingerprint: the fingerprint alone (before 6 Dec 2026) or a readable line around it.
  const X402_MEMO = /x402(?:refund|r)?:/;
  function tokenAmount(a) {
    const d = Number(a.decimals) || 0;
    const v = String(a.value).padStart(d + 1, '0');
    return d ? `${v.slice(0, -d)}.${v.slice(-d)}`.replace(/\.?0+$/, '') : v;
  }
  async function outsideSection(root) {
    const sec = el('section', 'pclaim');
    sec.id = 'outside';
    const h = el('div', 'pclaim-h');
    h.append(el('span', 'net mainnet', 'mainnet'), el('h2', '', 'Paid by people outside Fizzl'));
    const lead = el('p', 'lead', 'Every x402 payment to the seller\'s account from an account that isn\'t mine, read from Concordium as you open the page. My own test payments are left out.');
    const box = el('div', 'txs');
    sec.append(h, lead, box);
    root.append(sec);
    const n = $('outside-n');
    try {
      const nodes = await accountTxs('mainnet', SELLER);
      const rows = [];
      for (const node of nodes) {
        const t = node.transaction;
        if (!t.result || t.result.__typename !== 'Success') continue;
        const ev = t.result.events.nodes;
        const tr = ev.find((e) => e.__typename === 'Transferred' && e.to && e.to.asString === SELLER);
        const memo = memoText(ev.find((e) => e.__typename === 'TransferMemo'));
        const from = t.senderAccountAddress && t.senderAccountAddress.asString;
        if (tr && from && !OWN.has(from) && typeof memo === 'string' && X402_MEMO.test(memo)) rows.push({ t, from, amount: ccd(tr.amount) });
        for (const e of ev) {
          const te = e.__typename === 'TokenUpdate' && e.event && e.event.__typename === 'TokenTransferEvent' ? e.event : null;
          const tf = te && te.from && te.from.address && te.from.address.asString;
          if (te && te.to && te.to.address && te.to.address.asString === SELLER && tf && !OWN.has(tf)) rows.push({ t, from: tf, amount: `${tokenAmount(te.amount)} ${e.tokenId}` });
        }
      }
      n.textContent = String(rows.length);
      if (!rows.length) {
        box.append(el('p', 'muted', 'None yet. They appear here, with their transaction, as they happen.'));
        return;
      }
      const card = el('article', 'tx wide');
      const facts = el('dl', 'facts');
      for (const r of rows) {
        const dd = el('dd');
        dd.append(link(`${r.amount} from ${short(r.from, 6, 4)}`, scanTx('mainnet', r.t.transactionHash)));
        facts.append(el('dt', '', when(r.t.block.blockSlotTime)), dd);
      }
      card.append(facts);
      box.append(card);
    } catch (e) {
      n.textContent = '?';
      box.append(el('p', 'err', `CCDScan did not answer (${e.message}). Try again in a minute.`));
    }
  }

  // ---- Other teams paying through my facilitator (testnet) -------------------------------------------------------
  // Every transaction my testnet sponsor paid the fee for, sent by an account that isn't mine: another team's buyer
  // paying its own seller, or mine, through my facilitator. Read from CCDScan (testnet).
  const TESTNET_SPONSOR = '4nkWEqH5534jL4LkSQAuL6zZdZugaU171DXqVvWB7uHbecuYS6';
  const TESTNET_OWN = new Set([TESTNET_SPONSOR, '3acKWtGJQuFqoDgt16ghwvrcEVSQygj67fynVWaAKbmnEHaWeZ', '3HFbRLEGSVUsebprTBmTvpdbTkHg4ncutEYWf4EEaQfgQae9v3']);
  const TESTNET_SELLER = '3HFbRLEGSVUsebprTBmTvpdbTkHg4ncutEYWf4EEaQfgQae9v3';
  async function facilitatorSection(root) {
    const sec = el('section', 'pclaim');
    sec.id = 'facilitator-users';
    const h = el('div', 'pclaim-h');
    h.append(el('span', 'net testnet', 'testnet'), el('h2', '', 'Other teams paying through my facilitator'));
    const lead = el('p', 'lead', 'My facilitator is open to anyone\'s seller. Every payment below was sent by an account that isn\'t mine, to its own seller or to mine, and my sponsor paid the fee. Read from Concordium as you open the page.');
    const box = el('div', 'txs');
    sec.append(h, lead, box);
    root.append(sec);
    const n = $('facil-n');
    try {
      const nodes = await accountTxs('testnet', TESTNET_SPONSOR);
      const rows = [];
      for (const node of nodes) {
        const t = node.transaction;
        const from = t.senderAccountAddress && t.senderAccountAddress.asString;
        const sp = t.sponsorAccountAddress && t.sponsorAccountAddress.asString;
        if (sp !== TESTNET_SPONSOR || !from || TESTNET_OWN.has(from) || !t.result || t.result.__typename !== 'Success') continue;
        for (const e of t.result.events.nodes) {
          if (e.__typename === 'Transferred' && e.to) rows.push({ t, from, to: e.to.asString, amount: ccd(e.amount) });
          const te = e.__typename === 'TokenUpdate' && e.event && e.event.__typename === 'TokenTransferEvent' ? e.event : null;
          if (te && te.to && te.to.address) rows.push({ t, from, to: te.to.address.asString, amount: `${tokenAmount(te.amount)} ${e.tokenId}` });
        }
      }
      const teams = new Set(rows.map((r) => r.from)).size;
      n.textContent = String(rows.length);
      if (!rows.length) { box.append(el('p', 'muted', 'None yet.')); return; }
      const card = el('article', 'tx wide');
      card.append(el('div', 'tx-h', ''));
      card.firstChild.append(el('h3', '', `${rows.length} payment${rows.length > 1 ? 's' : ''} from ${teams} account${teams > 1 ? 's' : ''} that aren't mine, every fee paid by my sponsor`));
      const toWho = (r) => (r.to === TESTNET_SELLER ? 'my demo seller' : `their seller ${short(r.to, 6, 4)}`);
      const day = (r) => when(r.t.block.blockSlotTime).replace(/ \d{4},.*$/, '');
      // One line per buyer and seller (rows are newest first): how many payments, from when to when, the latest linked.
      const pairs = new Map();
      for (const r of rows) {
        const k = `${r.from}>${r.to}`;
        if (!pairs.has(k)) pairs.set(k, { latest: r, first: r, n: 0 });
        const g = pairs.get(k);
        g.n += 1;
        g.first = r;
      }
      const sum = el('dl', 'facts');
      for (const g of pairs.values()) {
        const dd = el('dd');
        const span = day(g.first) === day(g.latest) ? day(g.latest) : `${day(g.first)}–${day(g.latest)}`;
        dd.append(document.createTextNode(`${short(g.latest.from, 6, 4)} to ${toWho(g.latest)}, ${span} · latest `));
        dd.append(link(short(g.latest.t.transactionHash, 8, 4), scanTx('testnet', g.latest.t.transactionHash)));
        sum.append(el('dt', '', `${g.n}×`), dd);
      }
      card.append(sum);
      const all = el('details', 'more');
      all.append(el('summary', '', `Show all ${rows.length} payments`));
      const facts = el('dl', 'facts');
      for (const r of rows) {
        const dd = el('dd');
        dd.append(link(`${r.amount} from ${short(r.from, 6, 4)} to ${toWho(r)}`, scanTx('testnet', r.t.transactionHash)));
        facts.append(el('dt', '', when(r.t.block.blockSlotTime)), dd);
      }
      all.append(facts);
      card.append(all);
      box.append(card);
    } catch (e) {
      n.textContent = '?';
      box.append(el('p', 'err', `CCDScan did not answer (${e.message}). Try again in a minute.`));
    }
  }

  // A link to one claim (#testnet, #outside…): its place settles only when everything above it is filled in. Not for a
  // visitor who already moved, nor after a reload or Back: the browser then puts them back where they were.
  let moved = (performance.getEntriesByType('navigation')[0] || {}).type !== 'navigate';
  for (const ev of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(ev, () => { moved = true; }, { once: true, passive: true });
  function toLinked() {
    const t = !moved && location.hash && document.getElementById(location.hash.slice(1));
    if (!t) return;
    if (t.tagName === 'DETAILS') t.open = true;
    t.scrollIntoView();
  }

  let running = false;
  async function run() {
    if (running) return;
    running = true;
    $('again').disabled = true;
    const t0 = performance.now();
    Object.assign(tally, { pass: 0, fail: 0, mainnetTx: 0, testnetTx: 0 });
    const root = $('claims');
    root.textContent = '';
    const shells = CLAIMS.map((c) => { const p = claimShell(c); root.append(p.sec); return p; });
    renderNav();
    renderSummary(false);
    const byNet = { mainnet: [], testnet: [] };
    for (const c of CLAIMS) for (const t of c.txs) byNet[c.net].push(t.h);
    const data = {};
    const errs = [];
    await Promise.all(Object.entries(byNet).map(async ([net, hs]) => {
      try { Object.assign(data, await readTxs(net, hs)); } catch (e) { errs.push(e.message); }
    }));
    if (errs.length) {
      root.prepend(el('p', 'err', `Concordium's explorer API did not answer: ${errs.join('; ')}. Try again in a minute.`));
      tally.fail++;
    }
    const outsideRoot = el('div', '');
    root.insertBefore(outsideRoot, shells[shells.length - 1].sec);
    await Promise.all([...CLAIMS.map((c, i) => fillClaim(c, shells[i], data)), outsideSection(outsideRoot), facilitatorSection(outsideRoot)]);
    renderSummary(true, performance.now() - t0);
    $('again').disabled = false;
    running = false;
    toLinked();
  }

  $('again').addEventListener('click', () => { run(); });
  run();
})();
