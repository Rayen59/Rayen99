import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatScreen } from './components/ChatScreen';
import { PeopleScreen } from './components/PeopleScreen';
import { AuthScreen } from './components/AuthScreen';
import { VideoCallModal } from './components/VideoCallModal';
import { VideoRecorderModal } from './components/VideoRecorderModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { CreateGroupModal } from './components/CreateGroupModal';
import { InviteJoinModal } from './components/InviteJoinModal';
import { SettingsModal } from './components/SettingsModal';
import { LockScreen } from './components/LockScreen';
import { DualWindowSimulator } from './components/DualWindowSimulator';
import { ToastNotification } from './components/ToastNotification';

const MainLayout: React.FC = () => {
  const { currentView, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <AuthScreen />
        <ToastNotification />
      </>
    );
  }

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden transition-colors"
      style={{
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
      }}
    >
      {/* Top Bar Header */}
      <Header />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <Sidebar />

        {/* Dynamic Screen View */}
        {currentView === 'chats' ? <ChatScreen /> : <PeopleScreen />}
      </div>

      {/* Modals & Overlays */}
      <VideoCallModal />
      <VideoRecorderModal />
      <AdminDashboardModal />
      <CreateGroupModal />
      <InviteJoinModal />
      <SettingsModal />
      <LockScreen />
      <DualWindowSimulator />
      <ToastNotification />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
