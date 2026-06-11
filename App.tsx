import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { ChatbotBuilder } from './components/ChatbotBuilder';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface SavedChatbot {
  id: string;
  userId: string;
  name: string;
  config: any;
  createdAt: string;
  updatedAt: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'dashboard' | 'builder'>('login');
  const [editingChatbot, setEditingChatbot] = useState<SavedChatbot | null>(null);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setView('dashboard');
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setView('login');
    setEditingChatbot(null);
  };

  const handleCreateNew = () => {
    setEditingChatbot(null);
    setView('builder');
  };

  const handleEditChatbot = (chatbot: SavedChatbot) => {
    setEditingChatbot(chatbot);
    setView('builder');
  };

  const handleBackToDashboard = () => {
    setEditingChatbot(null);
    setView('dashboard');
  };

  if (view === 'login') {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (view === 'dashboard' && currentUser) {
    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
        onCreateNew={handleCreateNew}
        onEditChatbot={handleEditChatbot}
      />
    );
  }

  if (view === 'builder' && currentUser) {
    return (
      <ChatbotBuilder
        user={currentUser}
        existingChatbot={editingChatbot}
        onBack={handleBackToDashboard}
        onLogout={handleLogout}
      />
    );
  }

  return null;
}