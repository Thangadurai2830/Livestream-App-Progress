import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import styled from 'styled-components';
import LandingPage from './components/LandingPage';
import StreamPlayer from './components/StreamPlayer';
import OverlayManager from './components/OverlayManager';
import Header from './components/Header';
import './App.css';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Arial', sans-serif;
`;

const MainContent = styled.main`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

function App() {
  return (
    <Router>
      <AppContainer>
        <Header />
        <MainContent>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/stream" element={<StreamPlayer />} />
            <Route path="/overlays" element={<OverlayManager />} />
          </Routes>
        </MainContent>
      </AppContainer>
    </Router>
  );
}

export default App;