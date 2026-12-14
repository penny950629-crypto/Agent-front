import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Login from './components/Login';
import WaitingList from './components/WaitingList';
import {
  logoutFromBackend,
  readDemoSession,
  saveDemoSession,
  type DemoUser,
} from './services/demoAuth';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(readDemoSession);

  if (!currentUser) {
    return (
      <Login
        onLogin={(user) => {
          saveDemoSession(user);
          setCurrentUser(user);
        }}
      />
    );
  }

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', margin: 0, padding: 0, backgroundColor: '#F8FAFC' }}>
        <Header
          userName={currentUser.name}
          onLogout={() => {
            void logoutFromBackend();
            setCurrentUser(null);
          }}
        />
        <main style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<WaitingList />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;