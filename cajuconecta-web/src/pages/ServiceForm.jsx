import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Button, Chip, ErrorBanner, Field, PageHead, Segmented } from '../components/ui';
import { useToast } from '../components/Feedback';
import { api } from '../lib/api';
import { useTitle } from '../lib/hooks';

export default function ServiceForm() {
  const { id } = useParams();
  const editing = !!id;
  useTitle(editing ? 'Editar anúncio' : 'Novo anúncio');
  const nav = useNavigate(), toast = useToast();
  const [type, setType] = useState('OFFER');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [cats, setCats] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [improving, setImproving] = useState(false);

  useEffect(() => { api('/services/categories').then(setCats).catch(() => {}); }, []);
  useEffect(() => {
    if (!editing) return;
    api(`/services/${id}`).then((s) => { setType(s.type); setTitle(s.title); setDescription(s.description); setCategory(s.category); }).catch((e) => setError(e.message));
  }, [id, editing]);

  const improve = async () => {
    if (title.trim().length < 3 || description.trim().length < 10) return setError('Escreva o título e um pouco sobre o serviço para a Cajú ajudar.');
    setImproving(true); setError(null);
    try {
      const r = await api('/ai/improve-description', { method: 'POST', body: { title: title.trim(), text: description.trim(), type }, timeout: 45000 });
      setDescription(r.reply); toast('A Cajú reescreveu o texto. Confira e ajuste se quiser.');
    } catch (e) { setError(e.message); } finally { setImproving(false); }
  };
  const save = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (title.trim().length < 3) e.title = 'Escreva um título.';
    if (!category) e.category = 'Escolha uma categoria.';
    if (description.trim().length < 10) e.description = 'Conte um pouco mais (mínimo de 10 letras).';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setError(null);
    try {
      const body = { type, title: title.trim(), description: description.trim(), category };
      if (editing) await api(`/services/${id}`, { method: 'PUT', body }); else await api('/services', { method: 'POST', body });
      toast(editing ? 'Anúncio atualizado.' : 'Anúncio publicado.');
      nav(editing ? `/servico/${id}` : '/servicos', { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return (
    <div className="page narrow">
      <PageHead back title={editing ? 'Editar anúncio' : 'Novo anúncio'} subtitle="Conte o que você sabe fazer ou precisa" />
      <form onSubmit={save} noValidate>
        <ErrorBanner message={error} />
        <Segmented value={type} onChange={setType} options={[{ key: 'OFFER', label: 'Quero oferecer' }, { key: 'REQUEST', label: 'Preciso de ajuda' }]} />
        <Field label="Título" placeholder="Ex.: Conserto de tomadas e chuveiros" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <p className="filter-label" style={{ marginTop: 0 }}>Categoria</p>
        <div className="chips" style={{ marginBottom: '1rem' }}>{cats.map((k) => <Chip key={k} label={k} on={category === k} onClick={() => setCategory(k)} />)}</div>
        {errors.category ? <p className="small" style={{ color: 'var(--danger)', fontWeight: 600, margin: '-0.4rem 0 1rem 0.3rem' }}>{errors.category}</p> : null}
        <Field label="Descrição" multiline placeholder="Conte o que você faz, onde e quando está disponível." maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} />
        <div className="actions">
          <Button icon={Sparkles} loading={improving} onClick={improve}>Melhorar com a Cajú</Button>
          <Button type="submit" variant="primary" icon={CheckCircle2} loading={busy}>{editing ? 'Salvar alterações' : 'Publicar anúncio'}</Button>
        </div>
        <p className="small muted" style={{ textAlign: 'center', marginTop: '1rem' }}>Valores e pagamentos são combinados direto com a outra pessoa. O site não faz pagamentos.</p>
      </form>
    </div>
  );
}
