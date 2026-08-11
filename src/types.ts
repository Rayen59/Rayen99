export type ThemeMode = 'light' | 'dark' | 'sepia';

export type GroupPrivacy = 'public' | 'private' | 'stealth';

export type UserRole = 'admin' | 'member';

export interface PrivacySettings {
  lastSeen: 'everyone' | 'contacts' | 'nobody';
  profilePhoto: 'everyone' | 'contacts' | 'nobody';
  forwardedMessages: 'everyone' | 'contacts' | 'nobody';
}

export interface UserProfile {
  id: string;
  email?: string;
  password?: string;
  username: string;
  displayName: string;
  avatar: string;
  bio?: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
  is2FAEnabled: boolean;
  isBiometricEnabled: boolean;
  privacySettings: PrivacySettings;
}

export interface GroupMember {
  userId: string;
  role: UserRole;
  joinedAt: number;
  mutedUntil?: number; // timestamp in ms, or -1 for permanent mute
}

export interface GroupChat {
  id: string;
  name: string;
  description: string;
  avatar: string;
  privacy: GroupPrivacy;
  createdBy: string; // userId
  createdAt: number;
  slowModeSeconds: number; // 0 = disabled, 5, 10, 30, 60
  members: GroupMember[];
  isSecretChat?: boolean;
  e2eeEnabled?: boolean;
  ttlSeconds?: number; // auto-destruct timer for secret chats
  pinnedMessageId?: string;
}

export interface JoinRequest {
  id: string;
  groupId: string;
  groupName: string;
  userId: string;
  username: string;
  userDisplayName: string;
  userAvatar: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'denied';
}

export interface InviteLink {
  id: string;
  groupId: string;
  code: string;
  creatorId: string;
  expiresAt: number | null; // null = never
  maxUses: number | null; // null = unlimited
  currentUses: number;
  isPasswordProtected: boolean;
  password?: string;
}

export interface MessageReaction {
  emoji: string;
  users: string[]; // userIds
}

export interface MessageReply {
  messageId: string;
  senderName: string;
  content: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: number;
  deliveryLatencyMs?: number; // Latency measured from client send to socket receipt
  status: 'sent' | 'delivered' | 'read';
  replyTo?: MessageReply;
  reactions: MessageReaction[];
  isDeletedGlobal?: boolean;
  isEncrypted?: boolean;
  expiresAt?: number; // TTL expiration timestamp
  mediaUrl?: string;
  mediaType?: 'text' | 'image' | 'video' | 'audio';
}

export interface ActiveCall {
  callId: string;
  callerId: string;
  callerName: string;
  callerAvatar: string;
  targetUserId: string;
  targetName: string;
  targetAvatar: string;
  type: 'audio' | 'video';
  status: 'calling' | 'incoming' | 'connected' | 'ended';
  startTime?: number;
}

export interface TypingState {
  chatId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}

export interface StorageStats {
  mediaCacheMb: number;
  messagesCacheMb: number;
  totalLimitMb: number;
  autoDownload: 'wifi' | 'cellular' | 'never';
}
