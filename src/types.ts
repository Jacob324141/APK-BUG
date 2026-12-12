export type NavTab = 'home' | 'chat' | 'status' | 'tool' | 'profile';

export type ThemeId = 'violet' | 'cyan' | 'crimson';

export type RoleId = 'biasa' | 'veteran' | 'pollos' | 'admin' | 'mc' | 'owner';

export type PaymentMethodId = 'dana' | 'gopay' | 'ovo' | 'qris';

export type ToolId =
  | 'bug'
  | 'banned'
  | 'unban'
  | 'vpn'
  | 'sender'
  | 'remote'
  | 'tracking'
  | 'more';

export type BugTargetType = 'nomor' | 'saluran' | 'komunitas' | 'grup';

export type PayloadId =
  | 'force-close'
  | 'freeze-blank'
  | 'pending-media'
  | 'failed-download'
  | 'temp-ban'
  | 'session-expired';

export type PersonaMode = 'gojo' | 'tanjiro' | 'mentor';

export interface RolePackage {
  id: RoleId;
  name: string;
  priceAmount: number;
  priceLabel: string;
  badgeColor: string;
  perks: string[];
}

export interface PaymentReceipt {
  id: string;
  method: PaymentMethodId;
  roleId: RoleId;
  amountPaid: number;
  senderName: string;
  paidAt: string;
}

export interface UserAccount {
  username: string;
  password: string;
  role: RoleId;
  purchasedAt: string;
  avatarUrl: string;
  paidAmount?: number;
  paymentMethod?: PaymentMethodId;
}

export interface ActivityLog {
  id: string;
  tool: ToolId | 'system' | 'chat' | 'game';
  title: string;
  detail: string;
  timestamp: string;
  status: 'success' | 'warning' | 'info';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole?: string;
  senderAvatar?: string;
  isMe: boolean;
  role: 'user' | 'model';
  text?: string;
  stickerId?: string;
  photoUrl?: string;
  timestamp: string;
  persona?: PersonaMode;
}

export interface UserStatusPost {
  id: string;
  author: string;
  authorRole: string;
  authorAvatar?: string;
  text: string;
  photoUrl?: string;
  mood: string;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
}

export interface SenderSession {
  connected: boolean;
  senderNumber: string;
  deviceName: string;
  pairedAt: string;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  avatarUrl: string;
  role: RoleId;
  tier: string;
  roleLabel: string;
  defaultPrivateMode: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  gojoMode: boolean;
  theme: ThemeId;
}

export interface VpnNode {
  id: string;
  city: string;
  country: string;
  code: string;
  baseLatencyMs: number;
  loadPercent: number;
  virtualIp: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  category: string;
  publishedAt: string;
}
