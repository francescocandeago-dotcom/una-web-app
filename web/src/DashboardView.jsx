import './Dashboard.css';

export default function DashboardView({
  utente,
  isResponsabile,
  richieste,
  categorie,
  categoriaId,
  setCategoriaId,
  dataInizio,
  setDataInizio,
  dataFine,
  setDataFine,
  motivazione,
  setMotivazione,
  errore,
  setErrore,
  messaggio,
  setMessaggio,
  caricamento,
  invioInCorso,
  onNuovaRichiesta,
  onValutaRichiesta,
  onLogout,
}) {
  const totaleRichieste = richieste.length;
  const countInAttesa = richieste.filter((r) => (r.stato || 'In attesa') === 'In attesa').length;
  const countApprovate = richieste.filter((r) =>
    ['Approvato', 'Approvata', 'Accettato', 'Accettata'].includes(r.stato)
  ).length;
  const countRifiutate = richieste.filter((r) =>
    ['Rifiutato', 'Rifiutata'].includes(r.stato)
  ).length;

  const richiesteOrdinate = [...richieste].sort((a, b) => {
    const aInAttesa = (a.stato || 'In attesa') === 'In attesa';
    const bInAttesa = (b.stato || 'In attesa') === 'In attesa';

    if (aInAttesa && !bInAttesa) return -1;
    if (!aInAttesa && bInAttesa) return 1;

    const idA = Number(a.richiesta_id ?? a.id ?? 0);
    const idB = Number(b.richiesta_id ?? b.id ?? 0);
    return idA - idB;
  });

  const getBadgeClass = (stato) => {
    const s = stato || 'In attesa';
    if (['Approvato', 'Approvata', 'Accettato', 'Accettata'].includes(s)) {
      return 'badge-approved';
    }
    if (['Rifiutato', 'Rifiutata'].includes(s)) {
      return 'badge-rejected';
    }
    return 'badge-pending';
  };

  const formatData = (val) => {
    if (!val) return '-';
    const soloData = val.slice(0, 10);
    const [anno, mese, giorno] = soloData.split('-');
    return anno && mese && giorno ? `${giorno}/${mese}/${anno}` : soloData;
  };

  const iniziali = utente
    ? `${utente.nome?.[0] || ''}${utente.cognome?.[0] || ''}`.toUpperCase()
    : 'U';

  return (
    <div className="dash-page">
      {/* Top Navbar */}
      <header className="dash-navbar">
        <div className="dash-nav-inner">
          <div className="dash-brand">
            <div>
              <h1 className="dash-brand-title">Portale Permessi</h1>
              <span className="dash-brand-sub">Gestione ferie, assenze e approvazioni</span>
            </div>
          </div>

          <div className="dash-user-area">
            {utente && (
              <div className="dash-user-info">
                <div className="dash-avatar">{iniziali}</div>
                <div>
                  <div className="dash-user-name">
                    {utente.nome} {utente.cognome}
                  </div>
                  <div className="dash-user-meta">
                    <span>{utente.email}</span>
                    <span
                      className={`dash-role-pill ${
                        isResponsabile ? 'dash-role-responsabile' : 'dash-role-dipendente'
                      }`}
                    >
                      {utente.ruolo}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <button onClick={onLogout} className="dash-logout-btn">
              Esci
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dash-container">
        {errore && (
          <div className="dash-alert dash-alert-error">
            <span>⚠️ {errore}</span>
            <button onClick={() => setErrore('')} className="dash-alert-close">×</button>
          </div>
        )}

        {messaggio && (
          <div className="dash-alert dash-alert-success">
            <span>✅ {messaggio}</span>
            <button onClick={() => setMessaggio('')} className="dash-alert-close">×</button>
          </div>
        )}

        {/* Riepilogo KPI */}
        <section className="dash-stats-grid">
          <div className="dash-stat-card">
            <span className="dash-stat-label">Totale Richieste</span>
            <span className="dash-stat-value" style={{ color: '#0f172a' }}>{totaleRichieste}</span>
          </div>
          <div className="dash-stat-card">
            <span className="dash-stat-label">In Attesa</span>
            <span className="dash-stat-value" style={{ color: '#d97706' }}>{countInAttesa}</span>
          </div>
          <div className="dash-stat-card">
            <span className="dash-stat-label">Approvate</span>
            <span className="dash-stat-value" style={{ color: '#16a34a' }}>{countApprovate}</span>
          </div>
          <div className="dash-stat-card">
            <span className="dash-stat-label">Rifiutate</span>
            <span className="dash-stat-value" style={{ color: '#dc2626' }}>{countRifiutate}</span>
          </div>
        </section>

        {/* Form Nuova Richiesta (Solo Dipendenti) */}
        {utente && !isResponsabile && (
          <section className="dash-card">
            <div className="dash-card-header">
              <h2 className="dash-card-title">Nuova Richiesta di Permesso</h2>
              <p className="dash-card-subtitle">
                Compila i campi sottostanti per inviare una richiesta al tuo responsabile.
              </p>
            </div>

            <form onSubmit={onNuovaRichiesta}>
              <div className="dash-form-grid">
                <div>
                  <label className="dash-label">Tipologia Permesso</label>
                  <select
                    className="dash-input"
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    required
                  >
                    {categorie.map((cat) => {
                      const idCat = cat.categoria_id ?? cat.id;
                      return (
                        <option key={idCat} value={idCat}>
                          {cat.nome || cat.descrizione || `Categoria ${idCat}`}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="dash-label">Data Inizio</label>
                  <input
                    className="dash-input"
                    type="date"
                    value={dataInizio}
                    onChange={(e) => setDataInizio(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="dash-label">Data Fine</label>
                  <input
                    className="dash-input"
                    type="date"
                    value={dataFine}
                    min={dataInizio || undefined}
                    onChange={(e) => setDataFine(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <label className="dash-label">Motivazione</label>
                <input
                  className="dash-input"
                  type="text"
                  placeholder="Es. Visita medica specialistica, ferie estive, motivi personali..."
                  value={motivazione}
                  onChange={(e) => setMotivazione(e.target.value)}
                  required
                />
              </div>

              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={invioInCorso} className="dash-primary-btn">
                  {invioInCorso ? 'Invio in corso...' : '+ Invia Richiesta'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Tabella Richieste */}
        <section className="dash-card">
          <div className="dash-card-header">
            <h2 className="dash-card-title">
              {isResponsabile ? 'Richieste dei Dipendenti' : 'Storico delle tue Richieste'}
            </h2>
            <p className="dash-card-subtitle">
              {isResponsabile
                ? 'Esamina le richieste in sospeso e approva o rifiuta i permessi.'
                : 'Monitora in tempo reale lo stato di approvazione delle tue richieste.'}
            </p>
          </div>

          {caricamento ? (
            <div className="dash-empty-state">Caricamento richieste in corso...</div>
          ) : richieste.length === 0 ? (
            <div className="dash-empty-state">
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📋</div>
              <div style={{ fontWeight: '600', color: '#334155' }}>Nessuna richiesta trovata</div>
              <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>
                {isResponsabile
                  ? 'Al momento non ci sono richieste inviate dai dipendenti.'
                  : 'Usa il modulo qui sopra per inviare la tua prima richiesta.'}
              </div>
            </div>
          ) : (
            <div className="dash-table-wrapper">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th className="dash-th">#</th>
                    {isResponsabile && <th className="dash-th">Dipendente</th>}
                    <th className="dash-th">Categoria</th>
                    <th className="dash-th">Dal</th>
                    <th className="dash-th">Al</th>
                    <th className="dash-th">Motivazione</th>
                    <th className="dash-th">Stato</th>
                    {isResponsabile && (
                      <th className="dash-th" style={{ textAlign: 'right' }}>Azioni</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {richiesteOrdinate.map((req) => {
                    const reqId = req.richiesta_id ?? req.id;
                    const statoAttuale = req.stato || 'In attesa';
                    const inAttesa = statoAttuale === 'In attesa';

                    const nomeCategoria =
                      typeof req.categoria === 'object' && req.categoria !== null
                        ? req.categoria.descrizione || req.categoria.nome || '-'
                        : req.categoria || '-';

                    const nomeDipendente = req.utente
                      ? `${req.utente.nome || ''} ${req.utente.cognome || ''}`.trim()
                      : `${req.nome || ''} ${req.cognome || ''}`.trim();

                    return (
                      <tr key={reqId} className="dash-tr">
                        <td className="dash-td" style={{ color: '#64748b', fontWeight: '500' }}>
                          #{reqId}
                        </td>
                        {isResponsabile && (
                          <td className="dash-td" style={{ fontWeight: '600', color: '#0f172a' }}>
                            {nomeDipendente || '-'}
                          </td>
                        )}
                        <td className="dash-td">
                          <span className="dash-category-tag">{nomeCategoria}</span>
                        </td>
                        <td className="dash-td">{formatData(req.dataInizio || req.data_inizio)}</td>
                        <td className="dash-td">{formatData(req.dataFine || req.data_fine)}</td>
                        <td className="dash-td" style={{ maxWidth: '240px', color: '#334155' }}>
                          {req.motivazione || '-'}
                        </td>
                        <td className="dash-td">
                          <span className={`dash-status-badge ${getBadgeClass(statoAttuale)}`}>
                            <span className="dash-status-dot" />
                            {statoAttuale}
                          </span>
                        </td>
                        {isResponsabile && (
                          <td className="dash-td" style={{ textAlign: 'right' }}>
                            {inAttesa ? (
                              <div className="dash-action-group">
                                <button
                                  onClick={() => onValutaRichiesta(reqId, 'approva')}
                                  className="dash-approve-btn"
                                >
                                  ✓ Approva
                                </button>
                                <button
                                  onClick={() => onValutaRichiesta(reqId, 'rifiuta')}
                                  className="dash-reject-btn"
                                >
                                  ✕ Rifiuta
                                </button>
                              </div>
                            ) : (
                              <span className="dash-evaluated-text">Valutata</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}