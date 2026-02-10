import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/roles';
import styles from './Layout.module.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.rol === 'ADMINISTRADOR';
  const isRaa = user?.rol === 'RAA';
  const isRas = user?.rol === 'RAS';
  const isMedico = user?.rol === 'MEDICO';
  const isEnfermera = user?.rol === 'ENFERMERA';
  const isRecepcionista = user?.rol === 'RECEPCIONISTA';
  const isOss = user?.rol === 'OSS';
  const isFisioterapeuta = user?.rol === 'FISIOTERAPEUTA';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.logo}>CracareIT</span>
          <span className={styles.tagline}>Casa di Riposo</span>
        </div>
        <nav className={styles.nav}>
          <NavLink to="/" end className={({ isActive }) => (isActive ? styles.navActive : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/consignas" className={({ isActive }) => (isActive ? styles.navActive : '')}>
            Comunicazioni
          </NavLink>
          {(isAdmin || isRaa || isRas) && (
            <NavLink to="/inventario" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Inventario
            </NavLink>
          )}
          {isRaa && (
            <NavLink to="/horarios" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Turni
            </NavLink>
          )}
          {isRas && (
            <NavLink to="/horarios-enfermera" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Turni infermieristici
            </NavLink>
          )}
          <NavLink to="/pacientes" className={({ isActive }) => (isActive ? styles.navActive : '')}>
            Pazienti
          </NavLink>
          {isOss && (
            <>
              <NavLink to="/mis-turnos" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                I miei turni
              </NavLink>
              <NavLink to="/registro-diario" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Registro giornaliero
              </NavLink>
              <NavLink to="/actividades" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Attività
              </NavLink>
            </>
          )}
          {(isRaa && !isOss) && (
            <>
              <NavLink to="/registro-diario" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Registro giornaliero
              </NavLink>
              <NavLink to="/actividades" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Attività
              </NavLink>
            </>
          )}
          {(isAdmin || isRas || isMedico || isEnfermera) && (
            <NavLink to="/medicaciones" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Somministrazioni
            </NavLink>
          )}
          {isFisioterapeuta && (
            <NavLink to="/terapias" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Terapia
            </NavLink>
          )}
          <NavLink to="/diario-unificado" className={({ isActive }) => (isActive ? styles.navActive : '')}>
            Diario unificato
          </NavLink>
          {(isAdmin || isRas || isMedico || isEnfermera) && (
            <NavLink to="/diario-medicaciones" className={({ isActive }) => (isActive ? styles.navActive : '')}>
              Diario somministrazioni
            </NavLink>
          )}
          {isRecepcionista && (
            <>
              <NavLink to="/citas" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Appuntamenti
              </NavLink>
              <NavLink to="/materiales" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Materiali
              </NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <NavLink to="/contratos" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Contratti
              </NavLink>
              <NavLink to="/reportes" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Report
              </NavLink>
              <NavLink to="/usuarios" className={({ isActive }) => (isActive ? styles.navActive : '')}>
                Utenti
              </NavLink>
            </>
          )}
        </nav>
        <div className={styles.user}>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.nombre}</span>
            <span className={styles.userRol}>{ROLE_LABELS[user?.rol] || user?.rol}</span>
          </div>
          <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
            Esci
          </button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
