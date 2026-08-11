import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  UserProfile,
  GroupChat,
  Message,
  JoinRequest,
  InviteLink,
  ThemeMode,
  StorageStats,
  ActiveCall,
} from '../types';

interface AppContextType {
  // Theme & User Session
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  currentUser: UserProfile;
  switchUser: (userId: string) => void;
  allUsers: UserProfile[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    displayName: string,
    username: string,
    bio?: string,
    avatar?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;

  // View Navigation: Chats vs People
  currentView: 'chats' | 'people';
  setCurrentView: (view: 'chats' | 'people') => void;
  startDirectChat: (targetUserId: string) => Promise<void>;

  // Audio & Video Call State & Controls
  activeCall: ActiveCall | null;
  initiateCall: (targetUserId: string, type: 'audio' | 'video') => void;
  acceptCall: () => void;
  declineCall: () => void;
  endCall: () => void;

  // Real-time Socket & Latency
  socket: Socket | null;
  isConnected: boolean;
  latencyMs: number;

  // App State Data
  groups: GroupChat[];
  messages: Record<string, Message[]>;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  pendingRequests: JoinRequest[];
  inviteLinks: InviteLink[];

  // Security & App Lock
  isAppLocked: boolean;
  unlockApp: (pin: string) => boolean;
  lockApp: () => void;

  // Modals & UI Toggles
  showAdminDashboard: boolean;
  setShowAdminDashboard: (show: boolean) => void;
  showCreateGroup: boolean;
  setShowCreateGroup: (show: boolean) => void;
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  showInviteJoin: boolean;
  setShowInviteJoin: (show: boolean) => void;
  showDualWindow: boolean;
  setShowDualWindow: (show: boolean) => void;
  showVideoRecorder: boolean;
  setShowVideoRecorder: (show: boolean) => void;

  // Storage Stats
  storageStats: StorageStats;
  clearCache: () => void;

  // Core Actions
  sendMessage: (
    chatId: string,
    content: string,
    replyTo?: Message['replyTo'],
    mediaUrl?: string,
    mediaType?: 'text' | 'image' | 'video' | 'audio'
  ) => void;
  sendReaction: (chatId: string, messageId: string, emoji: string) => void;
  deleteMessageGlobal: (chatId: string, messageId: string) => void;
  setSlowMode: (chatId: string, slowModeSeconds: number) => void;
  muteUser: (chatId: string, targetUserId: string, durationMinutes: number) => void;
  createGroup: (name: string, description: string, privacy: 'public' | 'private' | 'stealth', avatar?: string) => void;
  requestJoinGroup: (groupId: string) => void;
  handleJoinRequest: (requestId: string, approve: boolean) => void;
  generateInviteLink: (groupId: string, hours: number, maxUses: number, isPassword: boolean, password?: string) => void;
  joinViaInvite: (code: string, password?: string) => Promise<{ success: boolean; error?: string; group?: GroupChat }>;

  // Typing Indicators
  typingUsers: Record<string, string[]>;
  setTyping: (chatId: string, isTyping: boolean) => void;

  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [currentUserId, setCurrentUserId] = useState<string>('u1');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true); // Default true for demo, can be toggled
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    id: 'u1',
    email: 'alice@freedom.org',
    username: 'alice',
    displayName: 'Alice Freedom',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    status: 'online',
    is2FAEnabled: true,
    isBiometricEnabled: true,
    privacySettings: { lastSeen: 'everyone', profilePhoto: 'everyone', forwardedMessages: 'contacts' },
  });

  const [currentView, setCurrentView] = useState<'chats' | 'people'>('chats');
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [latencyMs, setLatencyMs] = useState<number>(14);

  const [groups, setGroups] = useState<GroupChat[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [activeChatId, setActiveChatId] = useState<string | null>('g-public');
  const [pendingRequests, setPendingRequests] = useState<JoinRequest[]>([]);
  const [inviteLinks, setInviteLinks] = useState<InviteLink[]>([]);

  const [isAppLocked, setIsAppLocked] = useState<boolean>(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState<boolean>(false);
  const [showCreateGroup, setShowCreateGroup] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showInviteJoin, setShowInviteJoin] = useState<boolean>(false);
  const [showDualWindow, setShowDualWindow] = useState<boolean>(false);
  const [showVideoRecorder, setShowVideoRecorder] = useState<boolean>(false);

  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [storageStats, setStorageStats] = useState<StorageStats>({
    mediaCacheMb: 142.5,
    messagesCacheMb: 18.2,
    totalLimitMb: 1000,
    autoDownload: 'wifi',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch initial data from server API
  const fetchInitialData = async (userId: string) => {
    try {
      const res = await fetch(`/api/initial-data?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.currentUser);
        setAllUsers(data.allUsers);
        setGroups(data.groups);
        setMessages(data.messages);
        setPendingRequests(data.pendingRequests);
        setInviteLinks(data.inviteLinks);

        if (data.groups.length > 0 && !data.groups.some((g: GroupChat) => g.id === activeChatId)) {
          setActiveChatId(data.groups[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  };

  // Login Action
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUserId(data.user.id);
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        showToast(`Welcome back, ${data.user.displayName}!`);
        await fetchInitialData(data.user.id);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to sign in.' };
      }
    } catch {
      return { success: false, error: 'Network error signing in.' };
    }
  };

  // Register Action (Enforces Single-Use Email)
  const register = async (
    email: string,
    password: string,
    displayName: string,
    username: string,
    bio?: string,
    avatar?: string
  ) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName, username, bio, avatar }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUserId(data.user.id);
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        showToast(`Account created! Welcome, ${data.user.displayName}!`);
        await fetchInitialData(data.user.id);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to register.' };
      }
    } catch {
      return { success: false, error: 'Network error registering account.' };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast('Signed out of Freedom Messenger session.');
  };

  // Direct 1-on-1 Chat Starter
  const startDirectChat = async (targetUserId: string) => {
    try {
      const res = await fetch('/api/chat/direct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId1: currentUserId, userId2: targetUserId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGroups((prev) => {
          if (prev.some((g) => g.id === data.group.id)) return prev;
          return [...prev, data.group];
        });
        setActiveChatId(data.group.id);
        setCurrentView('chats');
        showToast(`Opened private chat with ${allUsers.find((u) => u.id === targetUserId)?.displayName || 'user'}`);
      }
    } catch (err) {
      showToast('Error opening direct chat.');
    }
  };

  // Audio/Video Call Controls
  const initiateCall = (targetUserId: string, type: 'audio' | 'video') => {
    if (!socket) return;
    const target = allUsers.find((u) => u.id === targetUserId);
    if (!target) return;

    setActiveCall({
      callId: `call-${Date.now()}`,
      callerId: currentUserId,
      callerName: currentUser.displayName,
      callerAvatar: currentUser.avatar,
      targetUserId,
      targetName: target.displayName,
      targetAvatar: target.avatar,
      type,
      status: 'calling',
    });

    socket.emit('call:initiate', { callerId: currentUserId, targetUserId, type });
  };

  const acceptCall = () => {
    if (!socket || !activeCall) return;
    socket.emit('call:accept', {
      callId: activeCall.callId,
      callerId: activeCall.callerId,
      targetUserId: activeCall.targetUserId,
    });
    setActiveCall((prev) => (prev ? { ...prev, status: 'connected', startTime: Date.now() } : null));
  };

  const declineCall = () => {
    if (!socket || !activeCall) return;
    socket.emit('call:decline', {
      callId: activeCall.callId,
      callerId: activeCall.callerId,
      targetUserId: activeCall.targetUserId,
    });
    setActiveCall(null);
  };

  const endCall = () => {
    if (!socket || !activeCall) return;
    socket.emit('call:end', {
      callId: activeCall.callId,
      callerId: activeCall.callerId,
      targetUserId: activeCall.targetUserId,
    });
    setActiveCall(null);
    showToast('Call ended.');
  };

  // Initialize Socket.io connection
  useEffect(() => {
    if (!isAuthenticated) return;

    fetchInitialData(currentUserId);

    const newSocket = io({
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('user:connect', currentUserId);

      const pingInterval = setInterval(() => {
        const start = Date.now();
        newSocket.emit('ping_latency', start, () => {
          const roundtrip = Date.now() - start;
          setLatencyMs(roundtrip);
        });
      }, 3000);

      return () => clearInterval(pingInterval);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('user:registered', (newUser: UserProfile) => {
      setAllUsers((prev) => {
        if (prev.some((u) => u.id === newUser.id)) return prev;
        return [...prev, newUser];
      });
    });

    // Real-time Event Listeners
    newSocket.on('message:new', (msg: Message) => {
      setMessages((prev) => {
        const chatMsgs = prev[msg.chatId] || [];
        if (chatMsgs.some((m) => m.id === msg.id)) return prev;
        return { ...prev, [msg.chatId]: [...chatMsgs, msg] };
      });
    });

    newSocket.on('message:updated', (updatedMsg: Message) => {
      setMessages((prev) => {
        const chatMsgs = prev[updatedMsg.chatId] || [];
        const newMsgs = chatMsgs.map((m) => (m.id === updatedMsg.id ? updatedMsg : m));
        return { ...prev, [updatedMsg.chatId]: newMsgs };
      });
    });

    newSocket.on('typing:update', (data: { chatId: string; userId: string; userName: string; isTyping: boolean }) => {
      if (data.userId === currentUserId) return;
      setTypingUsers((prev) => {
        const currentList = prev[data.chatId] || [];
        if (data.isTyping) {
          if (!currentList.includes(data.userName)) {
            return { ...prev, [data.chatId]: [...currentList, data.userName] };
          }
        } else {
          return { ...prev, [data.chatId]: currentList.filter((name) => name !== data.userName) };
        }
        return prev;
      });
    });

    newSocket.on('group:updated', (updatedGroup: GroupChat) => {
      setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
    });

    newSocket.on('group:created', (newGroup: GroupChat) => {
      if (newGroup.privacy !== 'stealth' || newGroup.createdBy === currentUserId) {
        setGroups((prev) => {
          if (prev.some((g) => g.id === newGroup.id)) return prev;
          return [...prev, newGroup];
        });
      }
    });

    // Call Signaling Socket Listeners
    newSocket.on('call:incoming', (callData: ActiveCall) => {
      setActiveCall({ ...callData, status: 'incoming' });
    });

    newSocket.on('call:connected', (data: { callId: string; startTime: number }) => {
      setActiveCall((prev) => (prev ? { ...prev, status: 'connected', startTime: data.startTime } : null));
      showToast('⚡ Audio/Video Call Connected!');
    });

    newSocket.on('call:declined', (data: { message: string }) => {
      setActiveCall(null);
      showToast('Call declined.');
    });

    newSocket.on('call:ended', () => {
      setActiveCall(null);
      showToast('Call ended.');
    });

    newSocket.on('admin:new_request', (req: JoinRequest) => {
      setPendingRequests((prev) => [...prev, req]);
      showToast(`🔔 New join request for ${req.groupName} from @${req.username}`);
    });

    newSocket.on('admin:request_handled', (req: JoinRequest) => {
      setPendingRequests((prev) => prev.filter((r) => r.id !== req.id));
    });

    newSocket.on('request:result', (data: { groupId: string; groupName: string; approved: boolean }) => {
      if (data.approved) {
        showToast(`🎉 Your request to join "${data.groupName}" was APPROVED!`);
        fetchInitialData(currentUserId);
      } else {
        showToast(`❌ Your request to join "${data.groupName}" was declined.`);
      }
    });

    newSocket.on('error:slow_mode', (err: { message: string; remainingSeconds: number }) => {
      showToast(`⏳ ${err.message}`);
    });

    newSocket.on('error:muted', (err: { message: string }) => {
      showToast(`🔇 ${err.message}`);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [currentUserId, isAuthenticated]);

  // Join Active Socket Room
  useEffect(() => {
    if (socket && isConnected && activeChatId) {
      socket.emit('join_room', activeChatId);
    }
  }, [socket, isConnected, activeChatId]);

  // Actions
  const switchUser = (userId: string) => {
    setCurrentUserId(userId);
    const u = allUsers.find((x) => x.id === userId);
    if (u) setCurrentUser(u);
    showToast(`Switched active user session to: ${u?.displayName || userId}`);
    fetchInitialData(userId);
  };

  const sendMessage = (
    chatId: string,
    content: string,
    replyTo?: Message['replyTo'],
    mediaUrl?: string,
    mediaType?: 'text' | 'image' | 'video' | 'audio'
  ) => {
    if (!socket || !isConnected) {
      showToast('Offline: Reconnecting socket...');
      return;
    }
    const clientSentTime = Date.now();
    socket.emit('send_message', {
      chatId,
      senderId: currentUserId,
      content,
      replyTo,
      mediaUrl,
      mediaType,
      clientSentTime,
    });
  };

  const sendReaction = (chatId: string, messageId: string, emoji: string) => {
    if (!socket) return;
    socket.emit('react_message', {
      chatId,
      messageId,
      userId: currentUserId,
      emoji,
    });
  };

  const deleteMessageGlobal = (chatId: string, messageId: string) => {
    if (!socket) return;
    socket.emit('admin:delete_message_global', {
      chatId,
      messageId,
      adminId: currentUserId,
    });
    showToast('Message deleted globally for all members.');
  };

  const setSlowMode = (chatId: string, slowModeSeconds: number) => {
    if (!socket) return;
    socket.emit('admin:set_slow_mode', {
      chatId,
      adminId: currentUserId,
      slowModeSeconds,
    });
    showToast(`Group slow mode updated to ${slowModeSeconds}s.`);
  };

  const muteUser = (chatId: string, targetUserId: string, durationMinutes: number) => {
    if (!socket) return;
    socket.emit('admin:mute_user', {
      chatId,
      adminId: currentUserId,
      targetUserId,
      durationMinutes,
    });
    showToast(`User mute status updated (${durationMinutes === 0 ? 'Unmuted' : durationMinutes === -1 ? 'Permanently Muted' : `${durationMinutes}m`}).`);
  };

  const createGroup = (name: string, description: string, privacy: 'public' | 'private' | 'stealth', avatar?: string) => {
    if (!socket) return;
    socket.emit('group:create', {
      name,
      description,
      privacy,
      createdBy: currentUserId,
      avatar,
    });
    showToast(`Group "${name}" (${privacy.toUpperCase()}) created successfully!`);
    setShowCreateGroup(false);
  };

  const requestJoinGroup = (groupId: string) => {
    if (!socket) return;
    socket.emit('request:join', { groupId, userId: currentUserId });
    showToast('Join request sent to group administrator!');
  };

  const handleJoinRequest = (requestId: string, approve: boolean) => {
    if (!socket) return;
    socket.emit('admin:handle_request', {
      requestId,
      adminId: currentUserId,
      approve,
    });
  };

  const generateInviteLink = (groupId: string, hours: number, maxUses: number, isPassword: boolean, password?: string) => {
    if (!socket) return;
    socket.emit('invite:create', {
      groupId,
      creatorId: currentUserId,
      expirationHours: hours,
      maxUses,
      isPasswordProtected: isPassword,
      password,
    });
    showToast('Password-protected invite link generated!');
  };

  const joinViaInvite = async (code: string, password?: string) => {
    try {
      const res = await fetch('/api/invite/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, password, userId: currentUserId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Successfully joined group "${data.group.name}"!`);
        fetchInitialData(currentUserId);
        setActiveChatId(data.group.id);
        return { success: true, group: data.group };
      } else {
        return { success: false, error: data.error || 'Invalid invite link or credentials.' };
      }
    } catch {
      return { success: false, error: 'Network error joining group.' };
    }
  };

  const setTyping = (chatId: string, isTyping: boolean) => {
    if (!socket) return;
    if (isTyping) {
      socket.emit('typing_start', { chatId, userId: currentUserId, userName: currentUser.displayName });
    } else {
      socket.emit('typing_stop', { chatId, userId: currentUserId });
    }
  };

  const unlockApp = (pin: string) => {
    if (pin === '1234' || pin === '0000') {
      setIsAppLocked(false);
      showToast('Biometric / PIN Auth verified! Welcome back.');
      return true;
    }
    return false;
  };

  const lockApp = () => {
    setIsAppLocked(true);
    showToast('App locked with Biometric/PIN security.');
  };

  const clearCache = () => {
    setStorageStats((prev) => ({ ...prev, mediaCacheMb: 0, messagesCacheMb: 1.2 }));
    showToast('Media cache cleared! 142MB freed.');
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        currentUser,
        switchUser,
        allUsers,
        isAuthenticated,
        login,
        register,
        logout,
        currentView,
        setCurrentView,
        startDirectChat,
        activeCall,
        initiateCall,
        acceptCall,
        declineCall,
        endCall,
        socket,
        isConnected,
        latencyMs,
        groups,
        messages,
        activeChatId,
        setActiveChatId,
        pendingRequests,
        inviteLinks,
        isAppLocked,
        unlockApp,
        lockApp,
        showAdminDashboard,
        setShowAdminDashboard,
        showCreateGroup,
        setShowCreateGroup,
        showSettings,
        setShowSettings,
        showInviteJoin,
        setShowInviteJoin,
        showDualWindow,
        setShowDualWindow,
        showVideoRecorder,
        setShowVideoRecorder,
        storageStats,
        clearCache,
        sendMessage,
        sendReaction,
        deleteMessageGlobal,
        setSlowMode,
        muteUser,
        createGroup,
        requestJoinGroup,
        handleJoinRequest,
        generateInviteLink,
        joinViaInvite,
        typingUsers,
        setTyping,
        toastMessage,
        showToast,
      }}
    >
      <div className={theme}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
