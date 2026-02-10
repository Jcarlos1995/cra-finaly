import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/roles';
import { dashboardApi, solicitudesInsumoApi } from '../api/client';
import styles from './Dashboard.module.css';

const ESTADO_COLOR = { PENDIENTE: 'amarillo', RECIBIDA: 'verde', PEDIDO_LISTO: 'azul', COMPLETADA: 'gris' };
const ESTADO_LABEL = { PENDIENTE: 'In attesa', RECIBIDA: 'Ricevuta', PEDIDO_LISTO: 'Ordine pronto', COMPLETADA: 'Completata' };

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) return;
    const allowed = ['ADMINISTRADOR', 'RAA', 'RAS', 'RECEPCIONISTA', 'OSS', 'FISIOTERAPEUTA'];
    if (!allowed.includes(user.rol)) return;
    dashboardApi.get().then((res) => setStats(res.data)).catch(() => setStats(null));
  }, [user?.rol, user]);

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await solicitudesInsumoApi.updateEstado(id, nuevoEstado);
      const res = await dashboardApi.get();
      setStats(res.data);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.welcome}>Benvenuto, {user?.nombre}</h1>
      <p className={styles.rol}>Ruolo: {ROLE_LABELS[user?.rol] || user?.rol}</p>
      {user?.rol === 'ADMINISTRADOR' && stats && (
        <>
          <div className={styles.cards}>
            <div className="card">
              <h3 className={styles.cardTitle}>Professionisti assunti</h3>
              <p className={styles.cardNumber}>{stats.profesionalesContratados}</p>
            </div>
            <div className="card">
              <h3 className={styles.cardTitle}>Pazienti registrati</h3>
              <p className={styles.cardNumber}>{stats.pacientesRegistrados}</p>
            </div>
          </div>
          {stats.solicitudesInsumo?.length > 0 && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h3 className={styles.cardTitle}>Richieste di materiale</h3>
              <div className={styles.solicitudesList}>
                {stats.solicitudesInsumo.map((s) => (
                  <div key={s.id} className={styles.solicitudCard} data-estado={s.estado}>
                    <div className={styles.solicitudDesc}>{s.descripcion}</div>
                    <div className={styles.solicitudMeta}>
                      {s.solicitante && (
                        <>
                          {[s.solicitante.nombre, s.solicitante.apellidos].filter(Boolean).join(' ')}
                          {s.solicitante.rol && <span className={styles.badgeRol}> · {s.solicitante.rol === 'RAA' ? 'RAA' : 'RAS'}</span>}
                        </>
                      )} · {new Date(s.createdAt).toLocaleDateString('it')}
                    </div>
                    <div className={styles.solicitudActions}>
                      <span className={styles.badgeEstado} data-estado={s.estado}>{ESTADO_LABEL[s.estado]}</span>
                      {s.estado === 'PENDIENTE' && (
                        <button type="button" className="btn btn-secondary" onClick={() => handleCambiarEstado(s.id, 'RECIBIDA')}>Segna ricevuta</button>
                      )}
                      {s.estado === 'RECIBIDA' && (
                        <button type="button" className="btn btn-primary" onClick={() => handleCambiarEstado(s.id, 'PEDIDO_LISTO')}>Ordine pronto</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {stats.citasRegistradas?.length > 0 && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h3 className={styles.cardTitle}>Appuntamenti registrati (receptionist)</h3>
              <p className={styles.cardText}>Visite di familiari e amici prenotate.</p>
              <div className={styles.citasList}>
                {stats.citasRegistradas.map((c) => (
                  <div key={c.id} className={styles.citaCard}>
                    <div className={styles.citaPaciente}>
                      {[c.paciente?.nombre, c.paciente?.apellidos].filter(Boolean).join(' ')}
                    </div>
                    <div className={styles.citaVisitante}>
                      {[c.visitante?.nombre, c.visitante?.apellidos].filter(Boolean).join(' ')}
                      {c.visitante?.relacionConPaciente && (
                        <span className={styles.citaRelacion}> · {c.visitante.relacionConPaciente}</span>
                      )}
                    </div>
                    <div className={styles.citaHora}>
                      {new Date(c.fechaHora).toLocaleString('it', { dateStyle: 'short', timeStyle: 'short' })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {stats.citasRegistradas?.length === 0 && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h3 className={styles.cardTitle}>Appuntamenti registrati (receptionist)</h3>
              <p className={styles.empty}>Nessun appuntamento prenotato.</p>
            </div>
          )}
        </>
      )}
      {user?.rol === 'RAA' && stats && (
        <div className={styles.cards}>
          <div className="card">
            <h3 className={styles.cardTitle}>OSS nel tuo team</h3>
            <p className={styles.cardNumber}>{stats.ossEnEquipo ?? 0}</p>
          </div>
        </div>
      )}
      {user?.rol === 'RAS' && stats && (
        <div className={styles.cards}>
          <div className="card">
            <h3 className={styles.cardTitle}>Infermiere nel tuo team</h3>
            <p className={styles.cardNumber}>{stats.enfermerasEnEquipo ?? 0}</p>
          </div>
        </div>
      )}
      {user?.rol === 'OSS' && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 className={styles.cardTitle}>Accesso rapido</h3>
          <p className={styles.cardText}>
            <Link to="/mis-turnos">I miei turni</Link> · <Link to="/registro-diario">Registro giornaliero</Link> · <Link to="/actividades">Attività</Link> · <Link to="/pacientes">Residenti</Link> · <Link to="/diario-unificado">Diario unificato</Link>
          </p>
        </div>
      )}
      {user?.rol === 'FISIOTERAPEUTA' && stats && (
        <>
          <div className={styles.terapiasGrid}>
            <div className="card">
              <h3 className={styles.cardTitle}>Terapie in attesa</h3>
              <p className={styles.cardText}>Non ancora segnate come effettuate nel modulo Terapia.</p>
              {stats.terapiasPendientes?.length > 0 ? (
                <div className={styles.terapiasList}>
                  {stats.terapiasPendientes.map((t) => (
                    <div key={t.id} className={styles.terapiaCard} data-estado="pendiente">
                      <div className={styles.terapiaPaciente}>
                        {[t.paciente?.nombre, t.paciente?.apellidos].filter(Boolean).join(' ')}
                      </div>
                      <div className={styles.terapiaNombre}>{t.nombreTerapia}</div>
                      {t.descripcion && <div className={styles.terapiaDesc}>{t.descripcion}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.empty}>Nessuna terapia in attesa.</p>
              )}
            </div>
            <div className="card">
              <h3 className={styles.cardTitle}>Terapie effettuate</h3>
              <p className={styles.cardText}>Segnate con check nel modulo Terapia.</p>
              {stats.terapiasEfectuadas?.length > 0 ? (
                <div className={styles.terapiasList}>
                  {stats.terapiasEfectuadas.map((t) => (
                    <div key={t.id} className={styles.terapiaCard} data-estado="efectuada">
                      <div className={styles.terapiaPaciente}>
                        {[t.paciente?.nombre, t.paciente?.apellidos].filter(Boolean).join(' ')}
                      </div>
                      <div className={styles.terapiaNombre}>{t.nombreTerapia}</div>
                      {t.descripcion && <div className={styles.terapiaDesc}>{t.descripcion}</div>}
                      {t.efectuadoAt && (
                        <div className={styles.terapiaFecha}>
                          Effettuata: {new Date(t.efectuadoAt).toLocaleString('it', { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.empty}>Nessuna terapia effettuata.</p>
              )}
            </div>
          </div>
          <div className="card" style={{ marginTop: '1rem' }}>
            <p className={styles.cardText}>
              <Link to="/terapias">Vai al modulo Terapia</Link> per aggiungere registri o segnare come effettuate.
            </p>
          </div>
        </>
      )}
      {user?.rol === 'RECEPCIONISTA' && stats && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 className={styles.cardTitle}>Appuntamenti prenotati</h3>
          <p className={styles.cardText}>Visite di familiari e amici ai residenti.</p>
          {stats.citasAgendadas?.length > 0 ? (
            <div className={styles.citasList}>
              {stats.citasAgendadas.map((c) => (
                <div key={c.id} className={styles.citaCard}>
                  <div className={styles.citaPaciente}>
                    {[c.paciente?.nombre, c.paciente?.apellidos].filter(Boolean).join(' ')}
                  </div>
                  <div className={styles.citaVisitante}>
                    {[c.visitante?.nombre, c.visitante?.apellidos].filter(Boolean).join(' ')}
                    {c.visitante?.relacionConPaciente && (
                      <span className={styles.citaRelacion}> · {c.visitante.relacionConPaciente}</span>
                    )}
                  </div>
                  <div className={styles.citaHora}>
                    {new Date(c.fechaHora).toLocaleString('it', { dateStyle: 'short', timeStyle: 'short' })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>Nessun appuntamento prenotato.</p>
          )}
        </div>
      )}
      <div className="card" style={{ marginTop: '1.5rem', maxWidth: '480px' }}>
        <h2 className={styles.cardTitle}>Sistema CracareIT</h2>
        <p className={styles.cardText}>
          Casa di riposo — Gestione del personale e della logistica. Usa il menu in alto per navigare.
        </p>
      </div>
    </div>
  );
}
