import React from 'react';
import { Sparkles } from 'lucide-react';
import { LinkButton } from '../components/ui';
import { Logo } from '../components/Layout';
import { useTitle } from '../lib/hooks';

// Constelação: pessoas ligadas por fios que se desenham ao abrir a página (único momento animado da tela).
const NODES = [
  { x: 50, y: 52, r: 15, n: 'MA', c: ['#F5A347', '#E2552B'] },
  { x: 20, y: 24, r: 10, n: 'JO', c: ['#4FB57C', '#1D6A45'] },
  { x: 80, y: 22, r: 11, n: 'LU', c: ['#6BA3E0', '#2F5F9E'] },
  { x: 86, y: 62, r: 9, n: 'AN', c: ['#C07BE0', '#7A3E9D'] },
  { x: 62, y: 86, r: 11, n: 'CL', c: ['#4BC7C0', '#0E7C86'] },
  { x: 22, y: 72, r: 9.5, n: 'RO', c: ['#EFB958', '#B8741A'] },
  { x: 40, y: 8, r: 6, n: 'ZE', c: ['#93E6B4', '#2E8E5F'] },
];
const LINKS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [6, 2], [5, 4], [3, 4], [1, 5]];

function Constellation() {
  return (
    <svg className="constel" viewBox="0 0 100 100" role="img" aria-label="Pessoas conectadas entre si">
      {LINKS.map(([a, b], i) => (
        <line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} pathLength="1" style={{ animationDelay: `${0.4 + i * 0.12}s` }} />
      ))}
      <defs>{NODES.map((n, i) => <linearGradient key={i} id={`n${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={n.c[0]} /><stop offset="1" stopColor={n.c[1]} /></linearGradient>)}</defs>
      {NODES.map((n, i) => (
        <g key={i} className="node" style={{ animationDelay: `${0.2 + i * 0.1}s`, transformOrigin: `${n.x}px ${n.y}px` }}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={`url(#n${i})`} />
          <text x={n.x} y={n.y} fontSize={n.r * 0.7} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight="800">{n.n}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Welcome() {
  useTitle('');
  return (
    <div className="welcome">
      <header className="w-top"><Logo /><span className="w-name">caju<b>conecta</b></span></header>
      <div className="w-body">
        <div className="w-copy">
          <p className="w-kicker">Silver economy em Sergipe</p>
          <h1>Conexões que aproximam.</h1>
          <p className="w-lead">Encontre pessoas, grupos e serviços perto de você. Simples, no seu ritmo, com a Cajú para ajudar.</p>
          <div className="w-actions">
            <LinkButton to="/cadastro" icon={Sparkles} variant="primary">Criar minha conta</LinkButton>
            <LinkButton to="/entrar" variant="light">Já tenho conta</LinkButton>
          </div>
        </div>
        <Constellation />
      </div>
    </div>
  );
}
