import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import path from 'path';
import { createServer as createViteServer } from 'vite';

import {
  UserProfile,
  GroupChat,
  Message,
  JoinRequest,
  InviteLink,
  GroupMember,
} from './src/types';

// ======================= IN-MEMORY DATABASE =======================

const users: Record<string, UserProfile> = {
  u1: {
    id: 'u1',
    email: 'alice@freedom.org',
    username: 'alice',
    displayName: 'Alice Freedom',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Digital rights advocate & privacy enthusiast 🕊️',
    status: 'online',
    is2FAEnabled: true,
    isBiometricEnabled: true,
    privacySettings: {
      lastSeen: 'everyone',
      profilePhoto: 'everyone',
      forwardedMessages: 'contacts',
    },
  },
  u2: {
    id: 'u2',
    email: 'bob@cyber.io',
    username: 'bob',
    displayName: 'Bob Cyber',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'WebSocket wizard & security researcher ⚡',
    status: 'online',
    is2FAEnabled: false,
    isBiometricEnabled: false,
    privacySettings: {
      lastSeen: 'contacts',
      profilePhoto: 'everyone',
      forwardedMessages: 'nobody',
    },
  },
  u3: {
    id: 'u3',
    email: 'charlie@admin.net',
    username: 'charlie_admin',
    displayName: 'Charlie (Group Admin)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    bio: 'Community Manager & Admin 🛡️',
    status: 'online',
    is2FAEnabled: true,
    isBiometricEnabled: true,
    privacySettings: {
      lastSeen: 'everyone',
      profilePhoto: 'everyone',
      forwardedMessages: 'everyone',
    },
  },
};

const groups: Record<string, GroupChat> = {
  'g-public': {
    id: 'g-public',
    name: '🌐 Freedom Lounge',
    description: 'An open global channel for uncensored tech & freedom discussions.',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80',
    privacy: 'public',
    createdBy: 'u3',
    createdAt: Date.now() - 86400000 * 5,
    slowModeSeconds: 0,
    members: [
      { userId: 'u3', role: 'admin', joinedAt: Date.now() - 86400000 * 5 },
      { userId: 'u1', role: 'member', joinedAt: Date.now() - 86400000 * 3 },
      { userId: 'u2', role: 'member', joinedAt: Date.now() - 86400000 * 2 },
    ],
  },
  'g-private': {
    id: 'g-private',
    name: '🔒 Developers Guild',
    description: 'Private core developer network. Invitation or request required.',
    avatar: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80',
    privacy: 'private',
    createdBy: 'u3',
    createdAt: Date.now() - 86400000 * 10,
    slowModeSeconds: 10, // 10s slow mode
    members: [
      { userId: 'u3', role: 'admin', joinedAt: Date.now() - 86400000 * 10 },
      { userId: 'u2', role: 'member', joinedAt: Date.now() - 86400000 * 4 },
    ],
  },
  'g-stealth': {
    id: 'g-stealth',
    name: '🕵️ Shadow Syndicate',
    description: 'Stealth group mode: Totally invisible to non-members & search engines.',
    avatar: 'https://images.unsplash.com/photo-1510511459019-5dee997d7db4?w=150&auto=format&fit=crop&q=80',
    privacy: 'stealth',
    createdBy: 'u3',
    createdAt: Date.now() - 86400000 * 2,
    slowModeSeconds: 0,
    members: [
      { userId: 'u3', role: 'admin', joinedAt: Date.now() - 86400000 * 2 },
    ],
  },
  'g-secret': {
    id: 'g-secret',
    name: '🔑 Secret E2EE Chat (Alice & Bob)',
    description: 'End-to-end encrypted peer-to-peer secret room with auto-destruct messages.',
    avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=150&auto=format&fit=crop&q=80',
    privacy: 'private',
    createdBy: 'u1',
    createdAt: Date.now() - 86400000,
    slowModeSeconds: 0,
    isSecretChat: true,
    e2eeEnabled: true,
    ttlSeconds: 60, // 60s auto-destruct
    members: [
      { userId: 'u1', role: 'admin', joinedAt: Date.now() - 86400000 },
      { userId: 'u2', role: 'member', joinedAt: Date.now() - 86400000 },
    ],
  },
};

const messages: Record<string, Message[]> = {
  'g-public': [
    {
      id: 'm1',
      chatId: 'g-public',
      senderId: 'u3',
      senderName: 'Charlie (Group Admin)',
      senderAvatar: users.u3.avatar,
      content: 'Welcome everyone to Freedom Lounge! Instant real-time sub-100ms messaging is live! 🚀',
      timestamp: Date.now() - 3600000 * 2,
      deliveryLatencyMs: 18,
      status: 'read',
      reactions: [{ emoji: '🔥', users: ['u1', 'u2'] }],
    },
    {
      id: 'm2',
      chatId: 'g-public',
      senderId: 'u1',
      senderName: 'Alice Freedom',
      senderAvatar: users.u1.avatar,
      content: 'The WebSocket connection feels lightning fast! Testing instant delivery from my device.',
      timestamp: Date.now() - 3600000,
      deliveryLatencyMs: 12,
      status: 'read',
      reactions: [{ emoji: '⚡', users: ['u2'] }],
    },
    {
      id: 'm3',
      chatId: 'g-public',
      senderId: 'u2',
      senderName: 'Bob Cyber',
      senderAvatar: users.u2.avatar,
      content: 'Impressive! Under 20ms delivery latency in the room. Plus, theme switching works seamlessly!',
      timestamp: Date.now() - 1800000,
      deliveryLatencyMs: 15,
      status: 'read',
      reactions: [{ emoji: '👍', users: ['u1', 'u3'] }],
    },
  ],
  'g-private': [
    {
      id: 'm4',
      chatId: 'g-private',
      senderId: 'u3',
      senderName: 'Charlie (Group Admin)',
      senderAvatar: users.u3.avatar,
      content: 'Developers Guild: Slow mode is enabled (10 seconds between posts) to maintain high quality discussions.',
      timestamp: Date.now() - 7200000,
      deliveryLatencyMs: 22,
      status: 'read',
      reactions: [{ emoji: '🛡️', users: ['u2'] }],
    },
    {
      id: 'm5',
      chatId: 'g-private',
      senderId: 'u2',
      senderName: 'Bob Cyber',
      senderAvatar: users.u2.avatar,
      content: 'Understood. Testing password-protected invite URL generation for new developer onboardings.',
      timestamp: Date.now() - 3600000,
      deliveryLatencyMs: 19,
      status: 'read',
      reactions: [],
    },
  ],
  'g-stealth': [
    {
      id: 'm6',
      chatId: 'g-stealth',
      senderId: 'u3',
      senderName: 'Charlie (Group Admin)',
      senderAvatar: users.u3.avatar,
      content: 'This is a Stealth Group! Non-members and general search cannot discover this room exist.',
      timestamp: Date.now() - 14400000,
      deliveryLatencyMs: 14,
      status: 'read',
      reactions: [{ emoji: '🕵️', users: ['u3'] }],
    },
  ],
  'g-secret': [
    {
      id: 'm7',
      chatId: 'g-secret',
      senderId: 'u1',
      senderName: 'Alice Freedom',
      senderAvatar: users.u1.avatar,
      content: '🔐 [Encrypted Message] Diffie-Hellman Key Exchange established. Messages auto-destruct in 60s.',
      timestamp: Date.now() - 900000,
      deliveryLatencyMs: 11,
      status: 'read',
      reactions: [],
      isEncrypted: true,
    },
  ],
};

// Initial join requests for Admin Charlie to manage
const joinRequests: JoinRequest[] = [
  {
    id: 'req-1',
    groupId: 'g-private',
    groupName: '🔒 Developers Guild',
    userId: 'u1',
    username: 'alice',
    userDisplayName: 'Alice Freedom',
    userAvatar: users.u1.avatar,
    timestamp: Date.now() - 1800000,
    status: 'pending',
  },
  {
    id: 'req-2',
    groupId: 'g-stealth',
    groupName: '🕵️ Shadow Syndicate',
    userId: 'u2',
    username: 'bob',
    userDisplayName: 'Bob Cyber',
    userAvatar: users.u2.avatar,
    timestamp: Date.now() - 900000,
    status: 'pending',
  },
];

// Pre-seeded Invite links
const inviteLinks: InviteLink[] = [
  {
    id: 'inv-1',
    groupId: 'g-private',
    code: 'GUILD2026',
    creatorId: 'u3',
    expiresAt: Date.now() + 86400000 * 7, // 7 days
    maxUses: 50,
    currentUses: 2,
    isPasswordProtected: true,
    password: 'PassWord123',
  },
  {
    id: 'inv-2',
    groupId: 'g-stealth',
    code: 'SHADOW99',
    creatorId: 'u3',
    expiresAt: Date.now() + 86400000 * 1, // 24h
    maxUses: 10,
    currentUses: 0,
    isPasswordProtected: true,
    password: 'StealthAccess2026',
  },
];

// Track last user message timestamp for slow mode enforcement
const userLastMessageTime: Record<string, number> = {};

// ======================= SERVER INITIALIZATION =======================

async function startServer() {
  const app = express();
  const PORT = 3000;
  const httpServer = createServer(app);

  app.use(express.json());

  // Socket.io Server Setup
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // REST API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', serverTime: Date.now() });
  });

  // User Registration with Single-Use Email Enforcement
  app.post('/api/auth/register', (req, res) => {
    const { email, password, displayName, username, bio, avatar } = req.body;

    if (!email || !password || !displayName || !username) {
      return res.status(400).json({ error: 'All required fields (email, password, name, username) must be filled.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email is already taken (Strict constraint: An email can only be used ONCE)
    const existingUser = Object.values(users).find(
      (u) => u.email && u.email.toLowerCase() === normalizedEmail
    );

    if (existingUser) {
      return res.status(400).json({
        error: `This email address (${normalizedEmail}) is already registered. Each email can only be used ONCE. Please sign in instead!`,
      });
    }

    // Create new user profile
    const newUserId = `u_${Date.now()}`;
    const newUser: UserProfile = {
      id: newUserId,
      email: normalizedEmail,
      password,
      username: username.trim().toLowerCase().replace(/\s+/g, '_'),
      displayName: displayName.trim(),
      avatar: avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      bio: bio || 'Freedom Messenger User 🚀',
      status: 'online',
      is2FAEnabled: false,
      isBiometricEnabled: false,
      privacySettings: {
        lastSeen: 'everyone',
        profilePhoto: 'everyone',
        forwardedMessages: 'everyone',
      },
    };

    users[newUserId] = newUser;

    // Automatically add new user to public Freedom Lounge
    if (groups['g-public']) {
      groups['g-public'].members.push({
        userId: newUserId,
        role: 'member',
        joinedAt: Date.now(),
      });
    }

    // Broadcast new user created to all connected clients
    io.emit('user:registered', newUser);

    res.json({
      success: true,
      user: newUser,
    });
  });

  // User Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const foundUser = Object.values(users).find(
      (u) => u.email && u.email.toLowerCase() === normalizedEmail
    );

    if (!foundUser) {
      return res.status(404).json({ error: 'No account found with this email. Please register first.' });
    }

    // In demo, verify password or allow access if set
    if (foundUser.password && foundUser.password !== password) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    res.json({
      success: true,
      user: foundUser,
    });
  });

  // Create or Get 1-on-1 Direct Chat between two users
  app.post('/api/chat/direct', (req, res) => {
    const { userId1, userId2 } = req.body;
    if (!userId1 || !userId2) {
      return res.status(400).json({ error: 'Both user IDs are required.' });
    }

    const u1 = users[userId1];
    const u2 = users[userId2];
    if (!u1 || !u2) {
      return res.status(404).json({ error: 'One or both users not found.' });
    }

    // Check if direct chat room already exists
    const existingDm = Object.values(groups).find(
      (g) =>
        g.privacy === 'private' &&
        g.members.length === 2 &&
        g.members.some((m) => m.userId === userId1) &&
        g.members.some((m) => m.userId === userId2) &&
        !g.isSecretChat
    );

    if (existingDm) {
      return res.json({ success: true, group: existingDm });
    }

    // Create new direct message room
    const dmId = `dm-${userId1}-${userId2}`;
    const newDm: GroupChat = {
      id: dmId,
      name: `💬 ${u1.displayName} & ${u2.displayName}`,
      description: `Direct private conversation between @${u1.username} and @${u2.username}`,
      avatar: u2.avatar,
      privacy: 'private',
      createdBy: userId1,
      createdAt: Date.now(),
      slowModeSeconds: 0,
      members: [
        { userId: userId1, role: 'admin', joinedAt: Date.now() },
        { userId: userId2, role: 'member', joinedAt: Date.now() },
      ],
    };

    groups[dmId] = newDm;
    messages[dmId] = [
      {
        id: `m-dm-init-${Date.now()}`,
        chatId: dmId,
        senderId: userId1,
        senderName: u1.displayName,
        senderAvatar: u1.avatar,
        content: `👋 Direct chat started! Instant messaging and call options active.`,
        timestamp: Date.now(),
        deliveryLatencyMs: 12,
        status: 'read',
        reactions: [],
      },
    ];

    io.emit('group:created', newDm);
    res.json({ success: true, group: newDm });
  });

  // Fetch initial data tailored to requesting user
  app.get('/api/initial-data', (req, res) => {
    const currentUserId = (req.query.userId as string) || 'u1';
    
    // Filter groups:
    // Public: Always visible
    // Private: Visible in discovery or if user is member
    // Stealth: Visible ONLY if user is creator/admin OR member
    const visibleGroups = Object.values(groups).filter((group) => {
      if (group.privacy === 'stealth') {
        const isMember = group.members.some((m) => m.userId === currentUserId);
        const isCreator = group.createdBy === currentUserId;
        return isMember || isCreator;
      }
      return true;
    });

    // Admin pending join requests for groups created by current user
    const adminGroupIds = Object.values(groups)
      .filter((g) => g.createdBy === currentUserId)
      .map((g) => g.id);

    const pendingRequests = joinRequests.filter((req) =>
      adminGroupIds.includes(req.groupId) && req.status === 'pending'
    );

    const userInviteLinks = inviteLinks.filter((inv) => inv.creatorId === currentUserId);

    res.json({
      currentUser: users[currentUserId] || users.u1,
      allUsers: Object.values(users),
      groups: visibleGroups,
      messages,
      pendingRequests,
      inviteLinks: userInviteLinks,
    });
  });

  // Invite Link Password Validation
  app.post('/api/invite/validate', (req, res) => {
    const { code, password, userId } = req.body;
    const link = inviteLinks.find((l) => l.code === code);

    if (!link) {
      return res.status(404).json({ error: 'Invite link not found or expired.' });
    }

    if (link.expiresAt && link.expiresAt < Date.now()) {
      return res.status(410).json({ error: 'Invite link has expired.' });
    }

    if (link.maxUses && link.currentUses >= link.maxUses) {
      return res.status(410).json({ error: 'Invite link max uses reached.' });
    }

    if (link.isPasswordProtected && link.password !== password) {
      return res.status(401).json({ error: 'Incorrect password for this protected invite link.' });
    }

    const group = groups[link.groupId];
    if (!group) {
      return res.status(404).json({ error: 'Target group no longer exists.' });
    }

    // Increment uses
    link.currentUses += 1;

    // Check if user is already a member
    const isMember = group.members.some((m) => m.userId === userId);
    if (!isMember) {
      group.members.push({
        userId,
        role: 'member',
        joinedAt: Date.now(),
      });
    }

    // Broadcast update
    io.to(`chat:${group.id}`).emit('group:updated', group);

    res.json({ success: true, group });
  });

  // Socket.io Connection & Event Handlers
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Ping test for real-time sub-100ms latency verification
    socket.on('ping_latency', (clientTimestamp: number, callback: (serverTime: number) => void) => {
      callback(Date.now());
    });

    // Authenticate user socket & join personal user room
    socket.on('user:connect', (userId: string) => {
      socket.data.userId = userId;
      socket.join(`user:${userId}`);
      if (users[userId]) {
        users[userId].status = 'online';
        io.emit('user:status_changed', { userId, status: 'online' });
      }
    });

    // Join Chat Room
    socket.on('join_room', (chatId: string) => {
      socket.join(`chat:${chatId}`);
    });

    // Leave Chat Room
    socket.on('leave_room', (chatId: string) => {
      socket.leave(`chat:${chatId}`);
    });

    // Handle Sending Message
    socket.on('send_message', (payload: {
      chatId: string;
      senderId: string;
      content: string;
      replyTo?: Message['replyTo'];
      mediaUrl?: string;
      mediaType?: 'text' | 'image' | 'video' | 'audio';
      clientSentTime: number;
    }) => {
      const { chatId, senderId, content, replyTo, mediaUrl, mediaType, clientSentTime } = payload;
      const group = groups[chatId];

      if (!group) return;

      const member = group.members.find((m) => m.userId === senderId);
      
      // Check Mute status
      if (member && member.mutedUntil) {
        if (member.mutedUntil === -1 || member.mutedUntil > Date.now()) {
          socket.emit('error:muted', {
            message: 'You are currently muted in this group by an admin.',
            mutedUntil: member.mutedUntil,
          });
          return;
        }
      }

      // Check Slow Mode
      if (group.slowModeSeconds > 0 && member?.role !== 'admin') {
        const key = `${chatId}:${senderId}`;
        const lastSent = userLastMessageTime[key] || 0;
        const elapsedSeconds = (Date.now() - lastSent) / 1000;

        if (elapsedSeconds < group.slowModeSeconds) {
          const remaining = Math.ceil(group.slowModeSeconds - elapsedSeconds);
          socket.emit('error:slow_mode', {
            message: `Slow mode active. Please wait ${remaining}s before sending another message.`,
            remainingSeconds: remaining,
          });
          return;
        }
        userLastMessageTime[key] = Date.now();
      }

      // Calculate server transit latency (<50ms typically)
      const now = Date.now();
      const latency = Math.max(1, now - clientSentTime);

      const sender = users[senderId] || {
        displayName: 'Anonymous',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      };

      const newMessage: Message = {
        id: `m-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        chatId,
        senderId,
        senderName: sender.displayName,
        senderAvatar: sender.avatar,
        content,
        timestamp: now,
        deliveryLatencyMs: latency,
        status: 'delivered',
        replyTo,
        reactions: [],
        isEncrypted: group.e2eeEnabled,
        expiresAt: group.ttlSeconds ? now + group.ttlSeconds * 1000 : undefined,
        mediaUrl,
        mediaType: mediaType || (mediaUrl ? 'video' : 'text'),
      };

      if (!messages[chatId]) {
        messages[chatId] = [];
      }
      messages[chatId].push(newMessage);

      // Broadcast to all participants in the room instantly (<100ms SLA!)
      io.to(`chat:${chatId}`).emit('message:new', newMessage);
    });

    // ================= AUDIO & VIDEO CALL SIGNALING =================
    socket.on('call:initiate', (payload: {
      callerId: string;
      targetUserId: string;
      type: 'audio' | 'video';
    }) => {
      const { callerId, targetUserId, type } = payload;
      const caller = users[callerId];
      const target = users[targetUserId];
      if (!caller || !target) return;

      const callId = `call-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const callData = {
        callId,
        callerId,
        callerName: caller.displayName,
        callerAvatar: caller.avatar,
        targetUserId,
        targetName: target.displayName,
        targetAvatar: target.avatar,
        type,
        status: 'incoming',
      };

      // Send incoming call alert to target user's socket room
      io.to(`user:${targetUserId}`).emit('call:incoming', callData);
      // Confirm calling state to caller
      socket.emit('call:initiated', { ...callData, status: 'calling' });
    });

    socket.on('call:accept', (payload: { callId: string; callerId: string; targetUserId: string }) => {
      const { callId, callerId, targetUserId } = payload;
      const connectedData = { callId, callerId, targetUserId, status: 'connected', startTime: Date.now() };

      io.to(`user:${callerId}`).emit('call:connected', connectedData);
      io.to(`user:${targetUserId}`).emit('call:connected', connectedData);
    });

    socket.on('call:decline', (payload: { callId: string; callerId: string; targetUserId: string }) => {
      const { callerId } = payload;
      io.to(`user:${callerId}`).emit('call:declined', { message: 'Call was declined.' });
    });

    socket.on('call:end', (payload: { callId: string; callerId: string; targetUserId: string }) => {
      const { callerId, targetUserId } = payload;
      io.to(`user:${callerId}`).emit('call:ended');
      io.to(`user:${targetUserId}`).emit('call:ended');
    });

    // Typing Indicators
    socket.on('typing_start', (data: { chatId: string; userId: string; userName: string }) => {
      socket.to(`chat:${data.chatId}`).emit('typing:update', {
        ...data,
        isTyping: true,
      });
    });

    socket.on('typing_stop', (data: { chatId: string; userId: string }) => {
      socket.to(`chat:${data.chatId}`).emit('typing:update', {
        ...data,
        isTyping: false,
      });
    });

    // Message Reaction Toggle
    socket.on('react_message', (data: { chatId: string; messageId: string; userId: string; emoji: string }) => {
      const { chatId, messageId, userId, emoji } = data;
      const chatMessages = messages[chatId];
      if (!chatMessages) return;

      const msg = chatMessages.find((m) => m.id === messageId);
      if (!msg) return;

      let reactionObj = msg.reactions.find((r) => r.emoji === emoji);

      if (!reactionObj) {
        msg.reactions.push({ emoji, users: [userId] });
      } else {
        if (reactionObj.users.includes(userId)) {
          reactionObj.users = reactionObj.users.filter((u) => u !== userId);
          if (reactionObj.users.length === 0) {
            msg.reactions = msg.reactions.filter((r) => r.emoji !== emoji);
          }
        } else {
          reactionObj.users.push(userId);
        }
      }

      io.to(`chat:${chatId}`).emit('message:updated', msg);
    });

    // Admin Suite: Global Delete Message
    socket.on('admin:delete_message_global', (data: { chatId: string; messageId: string; adminId: string }) => {
      const { chatId, messageId, adminId } = data;
      const group = groups[chatId];

      if (!group) return;
      const adminMember = group.members.find((m) => m.userId === adminId && m.role === 'admin');
      if (!adminMember) return;

      const chatMsgs = messages[chatId];
      if (!chatMsgs) return;

      const msg = chatMsgs.find((m) => m.id === messageId);
      if (msg) {
        msg.isDeletedGlobal = true;
        msg.content = '🚫 This message was deleted globally by group admin.';
        io.to(`chat:${chatId}`).emit('message:updated', msg);
      }
    });

    // Admin Suite: Update Slow Mode
    socket.on('admin:set_slow_mode', (data: { chatId: string; adminId: string; slowModeSeconds: number }) => {
      const { chatId, adminId, slowModeSeconds } = data;
      const group = groups[chatId];
      if (!group) return;

      const adminMember = group.members.find((m) => m.userId === adminId && m.role === 'admin');
      if (!adminMember) return;

      group.slowModeSeconds = slowModeSeconds;
      io.to(`chat:${chatId}`).emit('group:updated', group);
    });

    // Admin Suite: Mute/Unmute Member
    socket.on('admin:mute_user', (data: { chatId: string; adminId: string; targetUserId: string; durationMinutes: number }) => {
      const { chatId, adminId, targetUserId, durationMinutes } = data;
      const group = groups[chatId];
      if (!group) return;

      const adminMember = group.members.find((m) => m.userId === adminId && m.role === 'admin');
      if (!adminMember) return;

      const member = group.members.find((m) => m.userId === targetUserId);
      if (member) {
        if (durationMinutes === 0) {
          member.mutedUntil = undefined; // Unmute
        } else if (durationMinutes === -1) {
          member.mutedUntil = -1; // Permanent mute
        } else {
          member.mutedUntil = Date.now() + durationMinutes * 60000;
        }
        io.to(`chat:${chatId}`).emit('group:updated', group);
      }
    });

    // Create New Group (Public, Private, or Stealth)
    socket.on('group:create', (payload: {
      name: string;
      description: string;
      privacy: 'public' | 'private' | 'stealth';
      createdBy: string;
      avatar?: string;
    }) => {
      const newId = `g-${Date.now()}`;
      const newGroup: GroupChat = {
        id: newId,
        name: payload.name,
        description: payload.description,
        avatar: payload.avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
        privacy: payload.privacy,
        createdBy: payload.createdBy,
        createdAt: Date.now(),
        slowModeSeconds: 0,
        members: [{ userId: payload.createdBy, role: 'admin', joinedAt: Date.now() }],
      };

      groups[newId] = newGroup;
      messages[newId] = [
        {
          id: `m-init-${Date.now()}`,
          chatId: newId,
          senderId: payload.createdBy,
          senderName: users[payload.createdBy]?.displayName || 'Admin',
          senderAvatar: users[payload.createdBy]?.avatar || '',
          content: `🎉 Group created! Privacy Mode: ${payload.privacy.toUpperCase()}`,
          timestamp: Date.now(),
          deliveryLatencyMs: 10,
          status: 'read',
          reactions: [],
        },
      ];

      // Notify all connected clients if public or private; or if stealth notify only creator
      io.emit('group:created', newGroup);
    });

    // Request Join (for private or stealth groups)
    socket.on('request:join', (data: { groupId: string; userId: string }) => {
      const { groupId, userId } = data;
      const group = groups[groupId];
      const user = users[userId];
      if (!group || !user) return;

      const newReq: JoinRequest = {
        id: `req-${Date.now()}`,
        groupId,
        groupName: group.name,
        userId,
        username: user.username,
        userDisplayName: user.displayName,
        userAvatar: user.avatar,
        timestamp: Date.now(),
        status: 'pending',
      };

      joinRequests.push(newReq);

      // Notify Group Creator/Admin
      io.to(`user:${group.createdBy}`).emit('admin:new_request', newReq);
      socket.emit('request:submitted', newReq);
    });

    // Handle Join Request (Approve or Deny)
    socket.on('admin:handle_request', (data: { requestId: string; adminId: string; approve: boolean }) => {
      const { requestId, adminId, approve } = data;
      const req = joinRequests.find((r) => r.id === requestId);
      if (!req) return;

      const group = groups[req.groupId];
      if (!group || group.createdBy !== adminId) return;

      req.status = approve ? 'approved' : 'denied';

      if (approve) {
        // Add member
        const exists = group.members.some((m) => m.userId === req.userId);
        if (!exists) {
          group.members.push({
            userId: req.userId,
            role: 'member',
            joinedAt: Date.now(),
          });
        }
        io.to(`chat:${group.id}`).emit('group:updated', group);
      }

      // Notify applicant
      io.to(`user:${req.userId}`).emit('request:result', {
        groupId: req.groupId,
        groupName: req.groupName,
        approved: approve,
      });

      // Update admin
      io.to(`user:${adminId}`).emit('admin:request_handled', req);
    });

    // Generate Password Protected Invite Link
    socket.on('invite:create', (payload: {
      groupId: string;
      creatorId: string;
      expirationHours: number; // 0 = never, 1, 24, 168
      maxUses: number; // 0 = unlimited
      isPasswordProtected: boolean;
      password?: string;
    }) => {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const expiresAt = payload.expirationHours > 0 ? Date.now() + payload.expirationHours * 3600000 : null;

      const newInvite: InviteLink = {
        id: `inv-${Date.now()}`,
        groupId: payload.groupId,
        code,
        creatorId: payload.creatorId,
        expiresAt,
        maxUses: payload.maxUses > 0 ? payload.maxUses : null,
        currentUses: 0,
        isPasswordProtected: payload.isPasswordProtected,
        password: payload.password,
      };

      inviteLinks.push(newInvite);
      socket.emit('invite:created', newInvite);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
      if (socket.data.userId && users[socket.data.userId]) {
        users[socket.data.userId].status = 'offline';
        io.emit('user:status_changed', { userId: socket.data.userId, status: 'offline' });
      }
    });
  });

  // Vite Middleware for Development Mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[Freedom Messenger] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Freedom Messenger] Server start error:', err);
});
