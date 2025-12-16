import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Layout from './components/Layout';
import POS from './components/POS';
import Products from './components/Products';
import Customers from './components/Customers';
import Reports from './components/Reports';
import History from './components/History';
import Users from './components/Users';
import Settings from './components/Settings';

const AppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [currentView, setCurrentView] = useState('pos');

  if (!currentUser) {
    return <Login />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'pos': return <POS />;
      case 'products': return <Products />;
      case 'customers': return <Customers />;
      case 'reports': return <Reports />;
      case 'history': return <History />;
      case 'users': return <Users />;
      case 'settings': return <Settings />;
      default: return <POS />;
    }
  };

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;