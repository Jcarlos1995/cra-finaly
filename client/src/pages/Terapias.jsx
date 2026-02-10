import { useState, useEffect } from 'react';
import { terapiasApi, pacientesApi } from '../api/client';
import styles from './Terapias.module.css';

export default function Terapias() {
  const [list, setList] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ pacienteId: '', nombreTerapia: '', descripcion: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    terapiasApi
      .list()
      .then((r) => setList(r.data || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);
  useEffect(() => {
    pacientesApi.list().then((r) => setPacientes(r.data || [])).catch(() => setPacientes([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await terapiasApi.create({
        pacienteId: form.pacienteId,
        nombreTerapia: form.nombreTerapia.trim(),
        descripcion: form.descripcion?.trim() || null,
      });
      setForm({ pacienteId: '', nombreTerapia: '', descripcion: '' });
      load();
    } catch (err) {
      setError(err.message || 'Errore nel salvataggio');
    } finally {
      setSaving(false);
    }
  };

  const toggleEfectuada = async (t) => {
    setError('');
    try {
      await terapiasApi.update(t.id, { efectuada: !t.efectuada });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const nombreCompleto = (p) => [p?.nombre, p?.apellidos].filter(Boolean).join(' ');

  return (
    <div className={styles.page}>
      <h1>Terapia</h1>
      <p className={styles.subtitle}>Terapie di riabilitazione per residente. Registro e monitoraggio.</p>

      <div className={styles.card}>
        <h2>Aggiungi registro di terapia</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            Residente
            <select
              value={form.pacienteId}
              onChange={(e) => setForm((f) => ({ ...f, pacienteId: e.target.value }))}
              required
              className={styles.select}
            >
              <option value="">Seleziona residente...</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>
              ))}
            </select>
          </label>
          <label>
            Terapia di riabilitazione *
            <input
              type="text"
              value={form.nombreTerapia}
              onChange={(e) => setForm((f) => ({ ...f, nombreTerapia: e.target.value }))}
              placeholder="Nome della terapia"
              required
              className={styles.input}
            />
          </label>
          <label>
            Descrizione
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              placeholder="Breve registro o note..."
              className={styles.textarea}
              rows={2}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Salvataggio…' : 'Aggiungi terapia'}
          </button>
        </form>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.card} style={{ marginTop: '1.5rem' }}>
        <h2>Elenco residenti e terapie</h2>
        {loading ? (
          <p className={styles.status}>Caricamento…</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nome completo</th>
                  <th>Terapia di riabilitazione</th>
                  <th>Descrizione</th>
                  <th>Effettuata</th>
                </tr>
              </thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id}>
                    <td>{nombreCompleto(t.paciente)}</td>
                    <td>{t.nombreTerapia}</td>
                    <td className={styles.cellWrap}>{t.descripcion || '—'}</td>
                    <td>
                      <label className={styles.checkLabel}>
                        <input
                          type="checkbox"
                          checked={!!t.efectuada}
                          onChange={() => toggleEfectuada(t)}
                        />
                        <span>{t.efectuada ? 'Sì' : 'No'}</span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && list.length === 0 && (
          <p className={styles.empty}>Nessuna terapia registrata. Aggiungine una sopra.</p>
        )}
      </div>
    </div>
  );
}
