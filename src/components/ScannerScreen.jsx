import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BrowserMultiFormatReader } from '@zxing/library';
import { addScan, getUserScans, clearUserScans } from '../services/database';
import './ScannerScreen.css';

const ScannerScreen = ({ showToast }) => {
  const { currentUser, logout } = useAuth();
  const [activeView, setActiveView] = useState('scanner');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const videoRef = useRef(null);
  const codeReaderRef = useRef(null);

  useEffect(() => {
    codeReaderRef.current = new BrowserMultiFormatReader();
    loadHistory();
    
    return () => {
      stopScanner();
    };
  }, []);

  const loadHistory = async () => {
    const scans = await getUserScans(currentUser.email);
    scans.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    setHistory(scans);
  };

  const startScanner = async () => {
    try {
      setScanResult(null);
      setIsScanning(true);

      codeReaderRef.current.decodeFromVideoDevice(null, videoRef.current, (result, error) => {
        if (result) {
          handleScanResult(result.text);
        }
      });
    } catch (error) {
      console.error('Erreur démarrage scanner:', error);
      showToast('Impossible d\'accéder à la caméra');
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
    }
    setIsScanning(false);
  };

  const handleScanResult = async (code) => {
    stopScanner();
    setScanResult(code);

    const existingScans = await getUserScans(currentUser.email);
    const isDuplicate = existingScans.some(scan => scan.code === code);

    const scan = {
      code,
      userEmail: currentUser.email,
      timestamp: new Date().toISOString(),
      isDuplicate
    };

    await addScan(scan);

    if (isDuplicate) {
      showToast('⚠️ Code déjà scanné (duplicata)');
    } else {
      showToast('✓ Code enregistré avec succès');
    }

    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }

    loadHistory();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Copié dans le presse-papier !');
  };

  const clearHistory = async () => {
    if (window.confirm('Voulez-vous vraiment effacer tout l\'historique ?')) {
      await clearUserScans(currentUser.email);
      setHistory([]);
      showToast('Historique effacé');
    }
  };

  const filteredHistory = history.filter(scan =>
    scan.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: history.length,
    unique: new Set(history.map(s => s.code)).size,
    duplicates: history.filter(s => s.isDuplicate).length
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
  };

  return (
    <div className="scanner-screen screen active">
      <header className="app-header">
        <div className="header-content">
          <div className="user-info">
            <div className="user-avatar">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
            <div className="user-details">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-status">En ligne</span>
            </div>
          </div>
          <button className="btn-icon" title="Déconnexion" onClick={logout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>

      <nav className="bottom-nav">
        <button 
          className={`nav-btn ${activeView === 'scanner' ? 'active' : ''}`}
          onClick={() => setActiveView('scanner')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <path d="M3 9h18M9 3v18"/>
          </svg>
          <span>Scanner</span>
        </button>
        <button 
          className={`nav-btn ${activeView === 'history' ? 'active' : ''}`}
          onClick={() => { setActiveView('history'); loadHistory(); }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
            <path d="M12 7v5l4 2"/>
          </svg>
          <span>Historique</span>
        </button>
      </nav>

      <main className="main-content">
        {activeView === 'scanner' ? (
          <div className="scanner-view view active">
            <div className="scanner-container">
              <div className="scan-header">
                <h2>Scanner un code</h2>
                <p>Positionnez le code dans le cadre</p>
              </div>

              <div className="camera-container">
                <video ref={videoRef} autoPlay playsInline></video>
                <div className="scan-overlay">
                  <div className="scan-frame">
                    <div className="corner corner-tl"></div>
                    <div className="corner corner-tr"></div>
                    <div className="corner corner-bl"></div>
                    <div className="corner corner-br"></div>
                  </div>
                  {isScanning && <div className="scan-line"></div>}
                </div>
              </div>

              <div className="scanner-controls">
                {!isScanning ? (
                  <button className="btn btn-primary btn-large" onClick={startScanner}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M12 6v6l4 2"/>
                    </svg>
                    <span>Démarrer le scan</span>
                  </button>
                ) : (
                  <button className="btn btn-secondary btn-large" onClick={stopScanner}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="6" y="6" width="12" height="12"/>
                    </svg>
                    <span>Arrêter</span>
                  </button>
                )}
              </div>

              {scanResult && (
                <div className="scan-result">
                  <div className="result-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                  </div>
                  <h3>Code scanné !</h3>
                  <p className="scan-result-text">{scanResult}</p>
                  <div className="result-actions">
                    <button className="btn btn-outline" onClick={() => copyToClipboard(scanResult)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                      Copier
                    </button>
                    <button className="btn btn-primary" onClick={() => setScanResult(null)}>
                      Nouveau scan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="history-view view active">
            <div className="history-container">
              <div className="history-header">
                <h2>Historique des scans</h2>
                <div className="history-actions">
                  <button className="btn btn-outline btn-small" onClick={clearHistory}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Effacer
                  </button>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-label">Scans totaux</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{stats.unique}</div>
                  <div className="stat-label">Codes uniques</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{stats.duplicates}</div>
                  <div className="stat-label">Duplicatas</div>
                </div>
              </div>

              <div className="search-bar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
                <input 
                  type="text" 
                  placeholder="Rechercher dans l'historique..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="history-list">
                {filteredHistory.length === 0 ? (
                  <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    <h3>Aucun scan enregistré</h3>
                    <p>Commencez à scanner des codes pour voir l'historique</p>
                  </div>
                ) : (
                  filteredHistory.map((scan) => {
                    const { date, time } = formatDate(scan.timestamp);
                    return (
                      <div key={scan.id} className="history-item">
                        <div className="history-item-content">
                          <div className="history-item-code">{scan.code}</div>
                          <div className="history-item-meta">
                            <span>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                                <rect x="3" y="4" width="18" height="18" rx="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                              </svg>
                              {date}
                            </span>
                            <span>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                                <circle cx="12" cy="12" r="10"/>
                                <polyline points="12 6 12 12 16 14"/>
                              </svg>
                              {time}
                            </span>
                          </div>
                        </div>
                        <div className="history-item-actions">
                          {scan.isDuplicate && <span className="badge badge-duplicate">Duplicata</span>}
                          <button className="btn btn-icon" onClick={() => copyToClipboard(scan.code)} title="Copier">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="9" y="9" width="13" height="13" rx="2"/>
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ScannerScreen;
