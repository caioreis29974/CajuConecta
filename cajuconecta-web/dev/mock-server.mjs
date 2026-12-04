// Servidor de TESTE que imita a API do CajuConecta (dados em memória). Uso: npm run mock  (porta 8080)
import http from 'node:http';
const PORT = process.env.PORT || 8080;
const I = [['Dominó','🎲'],['Culinária','🍲'],['Caminhada','🚶'],['Música','🎵'],['Artesanato','🧵'],['Jardinagem','🌱'],['Dança','💃'],['Leitura','📚']].map(([name, emoji], i) => ({ id: i + 1, name, emoji }));
const CATS = ['Casa e reparos', 'Culinária', 'Aulas', 'Companhia', 'Saúde e bem-estar', 'Tecnologia'];
const mk = (id, name, city, nb, age, ints, bio) => ({ id, name, email: `${name.split(' ')[0].toLowerCase()}@ex.com`, age, city, neighborhood: nb, bio, interests: ints.map((x) => I[x - 1]), latitude: null, longitude: null });
let users = [mk(1, 'Maria Aparecida Souza', 'Aracaju', 'Atalaia', 63, [1, 2], 'Adoro receber visitas e jogar dominó.'), mk(2, 'José Carlos Lima', 'Aracaju', 'Farolândia', 68, [1, 3], 'Caminho todo dia cedo.'), mk(3, 'Lucia Helena Prado', 'Nossa Senhora do Socorro', 'Centro', 59, [2, 5], ''), mk(4, 'Antônio Ribeiro', 'Aracaju', 'Jardins', 71, [4, 8], 'Violão e prosa boa.'), mk(5, 'Clara Mendonça', 'Barra dos Coqueiros', 'Centro', 55, [6, 7], '')];
const pw = { 'maria@ex.com': 'senha1234' };
let groups = [{ id: 1, name: 'Dominó da praça', description: 'Toda quinta à tarde na praça da igreja.', memberCount: 12, city: 'Aracaju', neighborhood: 'Atalaia', distanceKm: 2.4, interests: [I[0]], owner: false, member: true }, { id: 2, name: 'Caminhada matinal na orla', description: 'Saímos às 5h30 do Calçadão.', memberCount: 28, city: 'Aracaju', neighborhood: 'Atalaia', distanceKm: 3.1, interests: [I[2]], owner: false, member: false }, { id: 3, name: 'Roda de violão', description: 'Músicas antigas e café.', memberCount: 9, city: 'Aracaju', neighborhood: 'Jardins', distanceKm: 6.8, interests: [I[3]], owner: false, member: false }];
const inH = (h) => new Date(Date.now() + h * 3600e3).toISOString();
let meetups = [{ id: 1, title: 'Tarde de dominó', description: 'Leve sua pedra de sorte.', locationName: 'Praça da Igreja, Atalaia', city: 'Aracaju', startsAt: inH(30), attendeeCount: 7, maxParticipants: 12, groupId: 1, groupName: 'Dominó da praça', creatorId: 2, creatorName: 'José Carlos Lima', mine: false, confirmed: true, cancelled: false }, { id: 2, title: 'Caminhada na orla', description: '', locationName: 'Calçadão da Atalaia', city: 'Aracaju', startsAt: inH(54), attendeeCount: 15, maxParticipants: null, groupId: 2, groupName: 'Caminhada matinal na orla', creatorId: 4, creatorName: 'Antônio Ribeiro', mine: false, confirmed: false, cancelled: false }, { id: 3, title: 'Oficina de bordado', description: 'Materiais por nossa conta.', locationName: 'Casa de Cultura', city: 'Aracaju', startsAt: inH(100), attendeeCount: 4, maxParticipants: 4, groupId: null, groupName: null, creatorId: 3, creatorName: 'Lucia Helena Prado', mine: false, confirmed: false, cancelled: false }];
let services = [{ id: 1, type: 'OFFER', title: 'Conserto de tomadas e chuveiros', description: 'Eletricista há 30 anos. Atendo a região de Aracaju com horário marcado.', category: 'Casa e reparos', city: 'Aracaju', neighborhood: 'Farolândia', distanceKm: 4.2, author: { id: 2, name: 'José Carlos Lima' }, mine: false }, { id: 2, type: 'OFFER', title: 'Bolos e doces caseiros por encomenda', description: 'Bolo de macaxeira, pudim e doces de festa.', category: 'Culinária', city: 'Aracaju', neighborhood: 'Atalaia', distanceKm: 1.1, author: { id: 1, name: 'Maria Aparecida Souza' }, mine: true }, { id: 3, type: 'REQUEST', title: 'Preciso de ajuda para usar o celular', description: 'Quero aprender a mandar fotos e fazer chamada de vídeo com os netos.', category: 'Tecnologia', city: 'Aracaju', neighborhood: 'Jardins', distanceKm: 6.9, author: { id: 4, name: 'Antônio Ribeiro' }, mine: false }];
let msgs = { 2: [{ id: 'a', content: 'Oi Maria, tudo bem? Vai ao dominó quinta?', mine: false, createdAt: inH(-5) }, { id: 'b', content: 'Oi José! Vou sim, levo o bolo.', mine: true, createdAt: inH(-4.9) }, { id: 'c', content: 'Perfeito, te espero lá!', mine: false, createdAt: inH(-4.8) }], 4: [{ id: 'd', content: 'Bom dia! Vi seu anúncio.', mine: false, createdAt: inH(-26) }] };
const me = () => users[0];
const pub = (u) => ({ id: u.id, name: u.name, age: u.age, city: u.city, neighborhood: u.neighborhood });
const out = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }); res.end(body === undefined ? '' : JSON.stringify(body)); };
const tok = () => ({ accessToken: 'a.' + Date.now(), refreshToken: 'r.x' });

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return out(res, 204);
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const u = new URL(req.url, 'http://x'); const p = u.pathname.replace(/^\/api/, ''); const q = u.searchParams; const m = req.method;
    let b = {}; try { b = raw ? JSON.parse(raw) : {}; } catch {}
    const auth = (req.headers.authorization || '').startsWith('Bearer a.');
    const open = ['/auth/login', '/auth/register', '/auth/refresh', '/interests'];
    if (!open.includes(p) && !auth) return out(res, 401, { message: 'Sessão expirada.' });
    let x;
    setTimeout(() => {
      if (p === '/auth/login' && m === 'POST') return b.password === pw[b.email] ? out(res, 200, { ...tok(), user: me() }) : out(res, 401, { message: 'E-mail ou senha incorretos.' });
      if (p === '/auth/register') return out(res, 200, { ...tok(), user: me() });
      if (p === '/auth/refresh') return out(res, 200, tok());
      if (p === '/auth/logout') return out(res, 204);
      if (p === '/interests') return out(res, 200, I);
      if (p === '/users/me' && m === 'GET') return out(res, 200, me());
      if (p === '/users/me' && m === 'PUT') { Object.assign(me(), b); return out(res, 200, me()); }
      if (p === '/users/me/interests') { me().interests = I.filter((i) => b.interestIds.includes(i.id)); return out(res, 200, me()); }
      if ((x = /^\/users\/(\d+)$/.exec(p))) return out(res, 200, users.find((v) => v.id == x[1]));
      if (p === '/discover/people') return out(res, 200, users.slice(1).map((v, i) => ({ user: pub(v), distanceKm: +(1.4 + i * 2.3).toFixed(1), sharedInterests: v.interests.filter((i) => me().interests.some((j) => j.id === i.id)) })));
      if (p === '/discover/groups') return out(res, 200, groups);
      if (p === '/groups/mine') return out(res, 200, groups.filter((g) => g.member));
      if (p === '/groups' && m === 'POST') { const g = { id: groups.length + 1, name: b.name, description: b.description, memberCount: 1, city: 'Aracaju', neighborhood: 'Atalaia', distanceKm: 0, interests: I.filter((i) => (b.interestIds || []).includes(i.id)), owner: true, member: true }; groups.push(g); return out(res, 201, g); }
      if ((x = /^\/groups\/(\d+)\/join$/.exec(p))) { const g = groups.find((v) => v.id == x[1]); g.member = m === 'POST'; g.memberCount += m === 'POST' ? 1 : -1; return out(res, 200, g); }
      if ((x = /^\/groups\/(\d+)\/members$/.exec(p))) return out(res, 200, users.slice(0, 3).map(pub));
      if ((x = /^\/groups\/(\d+)$/.exec(p))) return out(res, 200, groups.find((v) => v.id == x[1]));
      if (p === '/meetups' && m === 'GET') return out(res, 200, meetups.filter((v) => !q.get('groupId') || v.groupId == q.get('groupId')));
      if (p === '/meetups/mine') return out(res, 200, meetups.filter((v) => v.confirmed));
      if (p === '/meetups' && m === 'POST') { const v = { id: meetups.length + 1, ...b, city: 'Aracaju', attendeeCount: 1, groupName: groups.find((g) => g.id == b.groupId)?.name, creatorId: 1, creatorName: me().name, mine: true, confirmed: true, cancelled: false }; meetups.push(v); return out(res, 201, v); }
      if ((x = /^\/meetups\/(\d+)\/attendance$/.exec(p))) { const v = meetups.find((k) => k.id == x[1]); v.confirmed = m === 'POST'; v.attendeeCount += m === 'POST' ? 1 : -1; return out(res, 200, v); }
      if ((x = /^\/meetups\/(\d+)$/.exec(p))) { const v = meetups.find((k) => k.id == x[1]); if (m === 'DELETE') { meetups = meetups.filter((k) => k !== v); return out(res, 204); } return out(res, 200, v); }
      if (p === '/services/categories') return out(res, 200, CATS);
      if (p === '/services/mine') return out(res, 200, services.filter((s) => s.mine));
      if (p === '/services' && m === 'GET') { const t = (q.get('q') || '').toLowerCase(); return out(res, 200, services.filter((s) => (!t || (s.title + s.description).toLowerCase().includes(t)) && (!q.get('category') || s.category === q.get('category')) && (!q.get('type') || s.type === q.get('type')))); }
      if (p === '/services' && m === 'POST') { const s = { id: services.length + 1, ...b, city: 'Aracaju', neighborhood: 'Atalaia', distanceKm: 0, author: { id: 1, name: me().name }, mine: true }; services.push(s); return out(res, 201, s); }
      if ((x = /^\/services\/(\d+)$/.exec(p))) { const s = services.find((k) => k.id == x[1]); if (m === 'DELETE') { services = services.filter((k) => k !== s); return out(res, 204); } if (m === 'PUT') Object.assign(s, b); return out(res, 200, s); }
      if (p === '/chat/conversations') return out(res, 200, [{ user: pub(users[1]), lastMessage: 'Perfeito, te espero lá!', lastAt: inH(-4.8), lastMine: false, unread: 1 }, { user: pub(users[3]), lastMessage: 'Bom dia! Vi seu anúncio.', lastAt: inH(-26), lastMine: false, unread: 0 }]);
      if ((x = /^\/chat\/(\d+)\/messages$/.exec(p))) { msgs[x[1]] ||= []; if (m === 'POST') { const n = { id: String(Date.now()), content: b.content, mine: true, createdAt: new Date().toISOString() }; msgs[x[1]].push(n); return out(res, 200, n); } return out(res, 200, msgs[x[1]]); }
      if (p === '/ai/assist') return out(res, 200, { reply: `Na tela "${b.screen}", toque no botão verde grande para continuar. Se precisar, me pergunte de novo.` });
      if (p === '/ai/improve-description') return out(res, 200, { reply: `${b.text} Atendimento com carinho, horário combinado e preço justo.` });
      out(res, 404, { message: 'Não encontrado.' });
    }, 60);
  });
}).listen(PORT, () => console.log('Mock da API em http://localhost:' + PORT + '  (login: maria@ex.com / senha1234)'));
