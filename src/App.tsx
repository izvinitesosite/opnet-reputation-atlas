import { useEffect, useMemo, useState } from 'react';
import { useWalletConnect } from '@btc-vision/walletconnect';
import {
  BadgeCheck,
  Copy,
  Eye,
  ExternalLink,
  Gavel,
  ShieldCheck,
  ShieldAlert,
  Wallet,
} from 'lucide-react';

type NodeItem = {
  id: string;
  name: string;
  x: number;
  y: number;
  score: number;
  cluster: 'verified' | 'watch' | 'disputed';
};

const STORAGE_KEY = 'reputation_atlas_contract_address';
const DEFAULT_CONTRACT = (import.meta.env.VITE_CONTRACT_ADDRESS || '').trim();

const NODES: NodeItem[] = [
  { id: 'n1', name: 'Pilot-7', x: 20, y: 24, score: 82, cluster: 'verified' },
  { id: 'n2', name: 'VaultRoute', x: 48, y: 18, score: 73, cluster: 'watch' },
  { id: 'n3', name: 'EscrowNorth', x: 71, y: 26, score: 91, cluster: 'verified' },
  { id: 'n4', name: 'MakerHelix', x: 28, y: 60, score: 57, cluster: 'disputed' },
  { id: 'n5', name: 'AtlasBridge', x: 54, y: 48, score: 69, cluster: 'watch' },
  { id: 'n6', name: 'Counterparty-X', x: 78, y: 60, score: 44, cluster: 'disputed' },
];

const EDGES = [
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n2', 'n5'],
  ['n4', 'n5'],
  ['n5', 'n6'],
  ['n1', 'n4'],
] as const;

const ATLAS_RULES = [
  {
    title: 'Bond before visibility',
    body: 'PIL stake should back reputation weight, otherwise the score reads decorative instead of costly and credible.',
    icon: ShieldCheck,
  },
  {
    title: 'Badge gates reach',
    body: 'MOTO tier changes visibility, priority and routing inside the graph instead of replacing the trust bond itself.',
    icon: Eye,
  },
  {
    title: 'Disputes must resolve on record',
    body: 'Reputation systems become useless when disputes disappear. Atlas needs the adjudication path visible in the map.',
    icon: Gavel,
  },
] as const;

function isLikelyContract(value: string): boolean {
  return /^opt1[a-z0-9]{10,}$/.test(value) || /^tb1[a-z0-9]{10,}$/i.test(value);
}

export default function App() {
  const { publicKey, walletAddress, openConnectModal, disconnect, network } = useWalletConnect();
  const [selectedId, setSelectedId] = useState('n2');
  const [contractAddress, setContractAddress] = useState(DEFAULT_CONTRACT);
  const [contractInput, setContractInput] = useState(DEFAULT_CONTRACT);
  const [notice, setNotice] = useState('Atlas seeded with trust clusters and dispute paths.');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(STORAGE_KEY)?.trim() || DEFAULT_CONTRACT;
    setContractAddress(stored);
    setContractInput(stored);
  }, []);

  const selected = useMemo(() => NODES.find((item) => item.id === selectedId) ?? NODES[0], [selectedId]);
  const timeline = [48, 54, 62, selected.score - 6, selected.score, selected.score + 4];
  const atlasTape = useMemo(() => ([
    { label: 'Selected node', value: selected.name },
    { label: 'Trust score', value: String(selected.score) },
    { label: 'Cluster', value: selected.cluster },
    { label: 'Rule rail', value: isLikelyContract(contractAddress) ? 'live' : 'seeded' },
  ]), [selected, contractAddress]);

  function applyContract() {
    const next = contractInput.trim();
    setContractAddress(next);
    if (typeof window !== 'undefined') {
      if (next) window.localStorage.setItem(STORAGE_KEY, next);
      else window.localStorage.removeItem(STORAGE_KEY);
    }
    setNotice(next ? 'Atlas source updated.' : 'Atlas returned to seeded graph mode.');
  }

  return (
    <div className="atlas-shell">
      <header className="atlas-top">
        <div>
          <p className="eyebrow">Trust explorer</p>
          <h1>Reputation Atlas</h1>
        </div>
        <div className="atlas-actions">
          <span className={isLikelyContract(contractAddress) ? 'chip live' : 'chip demo'}>
            {isLikelyContract(contractAddress) ? 'graph live' : 'seeded map'}
          </span>
          <span className="chip">{network?.network || 'wallet idle'}</span>
          {publicKey ? (
            <button type="button" className="wallet-btn" onClick={disconnect}>
              <Wallet size={15} />
              {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Connected'}
            </button>
          ) : (
            <button type="button" className="wallet-btn primary" onClick={openConnectModal}>
              <Wallet size={15} />
              Connect
            </button>
          )}
        </div>
      </header>

      <main className="atlas-main">
        <section className="atlas-tape" aria-label="Atlas tape">
          {atlasTape.map((item) => (
            <article key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </article>
          ))}
        </section>

        <section className="graph-shell">
          <article className="panel graph-panel">
            <header>
              <p className="eyebrow">Network canvas</p>
              <h2>Counterparty map</h2>
            </header>
            <div className="graph-canvas">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                {EDGES.map(([fromId, toId]) => {
                  const from = NODES.find((item) => item.id === fromId);
                  const to = NODES.find((item) => item.id === toId);
                  if (!from || !to) return null;
                  return <line key={`${fromId}-${toId}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
                })}
              </svg>
              {NODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`node ${item.cluster} ${item.id === selectedId ? 'active' : ''}`}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span>{item.name}</span>
                  <strong>{item.score}</strong>
                </button>
              ))}
            </div>
          </article>

          <article className="panel inspector-panel">
            <header>
              <p className="eyebrow">Inspector</p>
              <h2>{selected.name}</h2>
            </header>
            <div className="inspector-card">
              <span className={`cluster ${selected.cluster}`}>{selected.cluster}</span>
              <h3>{selected.score} trust score</h3>
              <p>
                PIL stake backs trust weight. MOTO badge level controls visibility and priority handling inside the atlas.
              </p>
            </div>
            <div className="mini-kpis">
              <article>
                <span>Bonded PIL</span>
                <strong>{(selected.score / 2).toFixed(0)}k</strong>
              </article>
              <article>
                <span>Disputes</span>
                <strong>{selected.cluster === 'disputed' ? '3' : '0-1'}</strong>
              </article>
            </div>
          </article>
        </section>

        <section className="atlas-grid">
          <article className="panel heatmap-panel">
            <header>
              <p className="eyebrow">Dispute heatmap</p>
              <h2>Recent clusters</h2>
            </header>
            <div className="heat-grid">
              {Array.from({ length: 24 }, (_, index) => (
                <div key={index} style={{ opacity: 0.2 + ((index * 7) % 8) * 0.1 }} />
              ))}
            </div>
          </article>

          <article className="panel timeline-panel">
            <header>
              <p className="eyebrow">Score line</p>
              <h2>Node confidence trend</h2>
            </header>
            <div className="timeline-bars">
              {timeline.map((item, index) => (
                <div key={index} className="timeline-item">
                  <div style={{ height: `${item}%` }} />
                  <span>W{index + 1}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="panel ranking-panel">
            <header>
              <p className="eyebrow">Counterparties</p>
              <h2>Top ranked</h2>
            </header>
            <div className="ranking-list">
              {NODES.slice().sort((a, b) => b.score - a.score).map((item) => (
                <article key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.cluster}</span>
                  </div>
                  <b>{item.score}</b>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section className="atlas-depth">
          <article className="panel doctrine-panel">
            <header>
              <p className="eyebrow">Trust doctrine</p>
              <h2>How the graph stays meaningful</h2>
            </header>
            <div className="doctrine-list">
              {ATLAS_RULES.map((item) => (
                <article key={item.title}>
                  <item.icon size={16} />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </article>

          <article className="panel passport-panel">
            <header>
              <p className="eyebrow">Visibility passport</p>
              <h2>Selected node operating context</h2>
            </header>
            <div className="passport-list">
              <article>
                <span>Profile state</span>
                <strong>{selected.cluster}</strong>
              </article>
              <article>
                <span>PIL bond</span>
                <strong>{(selected.score / 2).toFixed(0)}k</strong>
              </article>
              <article>
                <span>MOTO badge</span>
                <strong>{selected.score > 80 ? 'Prime' : selected.score > 60 ? 'Visible' : 'Limited'}</strong>
              </article>
            </div>
          </article>
        </section>

        <section className="panel contract-panel">
          <header>
            <p className="eyebrow">Contract source</p>
            <h2>Atlas rules rail</h2>
          </header>
          <div className="contract-row">
            <input value={contractInput} onChange={(event) => setContractInput(event.target.value)} placeholder="opt1..." />
            <button type="button" onClick={applyContract}>Apply</button>
            <button type="button" onClick={() => {
              if (contractAddress) {
                void navigator.clipboard.writeText(contractAddress);
                setNotice('Atlas source copied.');
              }
            }}>
              <Copy size={14} />
            </button>
            {contractAddress && (
              <a href={`https://testnet.opscan.org/account/${contractAddress}`} target="_blank" rel="noreferrer">
                <ExternalLink size={14} />
              </a>
            )}
          </div>
          <div className="rule-strip">
            <article>
              <BadgeCheck size={15} />
              <span>MOTO badge tier gates profile visibility.</span>
            </article>
            <article>
              <ShieldAlert size={15} />
              <span>PIL bond reduces reputation fragility after disputes.</span>
            </article>
          </div>
          <p className="notice">{notice}</p>
        </section>

        <footer className="atlas-footer">
          <div>
            <p className="eyebrow">Atlas Layer</p>
            <h2>Trust needs bonds, badges and visible dispute memory to feel real.</h2>
          </div>
          <a href="https://docs.opnet.org" target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            OPNet docs
          </a>
        </footer>
      </main>
    </div>
  );
}
