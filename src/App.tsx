import { useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChannelOfferModal } from './components/ChannelOfferModal';
import { ChatView } from './components/ChatView';
import { FloatingGojoAI } from './components/FloatingGojoAI';
import { HomeView } from './components/HomeView';
import { LoginScreen } from './components/LoginScreen';
import { ProfileView } from './components/ProfileView';
import { PurpleClickEffect } from './components/PurpleClickEffect';
import { SplashScreen } from './components/SplashScreen';
import { StatusView } from './components/StatusView';
import { ToolHubView, type ToolSection } from './components/ToolHubView';
import { TopBar } from './components/TopBar';
import {
  formatGroupWelcomeMessage,
  getRoleDisplayLabel,
  USER_REMIX_AUDIO_SRC,
} from './utils/simulatorLogic';
import { playTone } from './utils/soundFx';
import type {
  ActivityLog,
  ChatMessage,
  NavTab,
  NotificationItem,
  PayloadId,
  PaymentReceipt,
  PersonaMode,
  SenderSession,
  ToolId,
  UserAccount,
  UserProfile,
  UserStatusPost,
} from './types';

const STORAGE_KEYS = {
  profile: 'gojo_x_profile_v3',
  authSession: 'gojo_x_auth_v3',
  accounts: 'gojo_x_accounts_v3',
  balance: 'gojo_x_balance_v3',
  sender: 'gojo_x_sender_v3',
  logs: 'gojo_x_logs_v3',
  chat: 'gojo_x_chat_v3',
  statuses: 'gojo_x_statuses_v3',
  highScore: 'gojo_x_highscore_v3',
};

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Jacob',
  handle: '@jacob',
  avatarUrl: '/assets/gojo-avatar.png',
  role: 'owner',
  tier: 'POWERED BY JACOB',
  roleLabel: 'OWNER',
  defaultPrivateMode: true,
  soundEnabled: true,
  musicEnabled: false,
  gojoMode: true,
  theme: 'violet',
};

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'welcome-1',
    senderName: 'Jacob',
    senderRole: 'OWNER',
    isMe: false,
    role: 'model',
    text: 'Selamat datang di Gojo X Squad Group! Kirim pesan, stiker Gojo, foto, atau panggil Gojo AI.',
    timestamp: '19:58',
  },
  {
    id: 'welcome-2',
    senderName: 'Gojo AI',
    senderRole: 'AI',
    isMe: false,
    role: 'model',
    text: 'Yo! Gue Gojo. Ketik "gojo" di grup atau buka avatar 2D gue di pojok kanan bawah kapan saja.',
    timestamp: '19:59',
  },
];

const INITIAL_STATUSES: UserStatusPost[] = [
  {
    id: 'st-1',
    author: 'Jacob',
    authorRole: 'OWNER',
    text: 'Domain Gojo X aktif! Pilih bug lewat Menu Bug, pasang Sender, lalu gaskeun.',
    photoUrl: '/assets/gojo-hero.png',
    mood: 'Infinite Void',
    timestamp: '19:55',
    likes: 14,
  },
  {
    id: 'st-2',
    author: 'Gojo Satoru',
    authorRole: 'MC',
    text: 'Nonton Movie, Berita Indonesia, DJ Remix ON/OFF & Al-Qur’an sudah ada di tab Tool.',
    mood: 'Six Eyes Mode',
    timestamp: '19:40',
    likes: 9,
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Powered by Jacob',
    message: 'DANA, GoPay, OVO, QRIS, Buka Banned WA, Nonton Movie & Berita Indonesia siap dipakai.',
    time: 'Baru saja',
    read: false,
  },
  {
    id: 'n2',
    title: 'Lagu Remix Siap Diputar',
    message: 'Klik tombol Lagu ON/OFF di atas untuk memutar DJ Bukan Superstar Remix.',
    time: '19:59',
    read: false,
  },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [initialSavedAuth] = useState<UserAccount | null>(() =>
    readJsonStorage<UserAccount | null>(STORAGE_KEYS.authSession, null)
  );
  const [showSplash, setShowSplash] = useState(!autostart && !initialSavedAuth);
  const [registeredAccounts, setRegisteredAccounts] = useState<UserAccount[]>(() =>
    readJsonStorage(STORAGE_KEYS.accounts, [])
  );
  const [merchantBalance, setMerchantBalance] = useState<number>(() =>
    readJsonStorage(STORAGE_KEYS.balance, 0)
  );
  const [authUser, setAuthUser] = useState<UserAccount | null>(() => {
    if (initialSavedAuth) return initialSavedAuth;
    if (autostart) {
      return {
        username: 'Jacob',
        password: '344',
        role: 'owner',
        purchasedAt: 'Owner Official',
        avatarUrl: '/assets/gojo-avatar.png',
      };
    }
    return null;
  });

  const [showChannelOffer, setShowChannelOffer] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTool, setActiveTool] = useState<ToolId>('bug');
  const [selectedBugPayload, setSelectedBugPayload] = useState<PayloadId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toolHubSection, setToolHubSection] = useState<ToolSection>('media');
  const [persona, setPersona] = useState<PersonaMode>('gojo');

  const [profile, setProfile] = useState<UserProfile>(() => {
    const base = readJsonStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    if (initialSavedAuth) {
      return {
        ...base,
        displayName: initialSavedAuth.username,
        handle: `@${initialSavedAuth.username.toLowerCase().replace(/\s+/g, '')}`,
        avatarUrl: initialSavedAuth.avatarUrl,
        role: initialSavedAuth.role,
        roleLabel: getRoleDisplayLabel(initialSavedAuth.role),
      };
    }
    return base;
  });
  const [senderSession, setSenderSession] = useState<SenderSession>(() =>
    readJsonStorage(STORAGE_KEYS.sender, {
      connected: false,
      senderNumber: '',
      deviceName: '',
      pairedAt: '',
    })
  );
  const [logs, setLogs] = useState<ActivityLog[]>(() =>
    readJsonStorage(STORAGE_KEYS.logs, [])
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    readJsonStorage(STORAGE_KEYS.chat, INITIAL_CHAT)
  );
  const [statusPosts, setStatusPosts] = useState<UserStatusPost[]>(() =>
    readJsonStorage(STORAGE_KEYS.statuses, INITIAL_STATUSES)
  );
  const [highScore, setHighScore] = useState<number>(() =>
    readJsonStorage(STORAGE_KEYS.highScore, 0)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    if (authUser && profile.musicEnabled) {
      audio.volume = 0.55;
      audio.play().catch(() => {
        // autoplay requires user gesture; next click retries cleanly
      });
    } else {
      audio.pause();
    }
  }, [authUser, profile.musicEnabled]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme);
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(registeredAccounts));
    } catch {
      // ignore
    }
  }, [registeredAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.balance, JSON.stringify(merchantBalance));
    } catch {
      // ignore
    }
  }, [merchantBalance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.authSession, JSON.stringify(authUser));
    } catch {
      // ignore
    }
  }, [authUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sender, JSON.stringify(senderSession));
    } catch {
      // ignore
    }
  }, [senderSession]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs.slice(0, 40)));
    } catch {
      // ignore
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(messages.slice(-50)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.statuses, JSON.stringify(statusPosts.slice(0, 30)));
    } catch {
      // ignore
    }
  }, [statusPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.highScore, JSON.stringify(highScore));
    } catch {
      // ignore
    }
  }, [highScore]);

  const handleLoginSuccess = (account: UserAccount) => {
    setAuthUser(account);
    setProfile((prev) => ({
      ...prev,
      displayName: account.username,
      handle: `@${account.username.toLowerCase().replace(/\s+/g, '')}`,
      avatarUrl: account.avatarUrl,
      role: account.role,
      roleLabel: getRoleDisplayLabel(account.role),
    }));
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `join-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderName: 'Gojo X System',
        senderRole: 'SYSTEM',
        senderAvatar: account.avatarUrl,
        isMe: false,
        role: 'model',
        text: formatGroupWelcomeMessage(account.username),
        timestamp: nowTime,
      },
    ]);
    setShowChannelOffer(true);
    playTone(profile.soundEnabled, 660, 0.14, 'triangle', 0.06);
  };

  const handlePaymentConfirmed = (receipt: PaymentReceipt) => {
    setMerchantBalance((prev) => prev + receipt.amountPaid);
    setNotifications((prev) => [
      {
        id: `pay-${receipt.id}`,
        title: `Saldo Masuk Rp ${receipt.amountPaid.toLocaleString('id-ID')}`,
        message: `Pembayaran ${receipt.method.toUpperCase()} dari ${receipt.senderName} membuka role ${receipt.roleId.toUpperCase()}.`,
        time: receipt.paidAt,
        read: false,
      },
      ...prev,
    ]);
  };

  const handleLogout = () => {
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
    }
    setAuthUser(null);
    setShowChannelOffer(false);
    setActiveTab('home');
    setSelectedBugPayload(null);
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.avatarUrl && authUser) {
        setAuthUser({ ...authUser, avatarUrl: patch.avatarUrl });
        setRegisteredAccounts((accs) =>
          accs.map((a) =>
            a.username.toLowerCase() === authUser.username.toLowerCase()
              ? { ...a, avatarUrl: patch.avatarUrl! }
              : a
          )
        );
      }
      return next;
    });
  };

  const handleLogActivity = (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const now = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const newEntry: ActivityLog = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
    };
    setLogs((prev) => [newEntry, ...prev].slice(0, 40));
  };

  if (showSplash) {
    return (
      <>
        <PurpleClickEffect />
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </>
    );
  }

  if (!authUser) {
    return (
      <>
        <PurpleClickEffect />
        <LoginScreen
          registeredAccounts={registeredAccounts}
          merchantBalance={merchantBalance}
          onPaymentConfirmed={handlePaymentConfirmed}
          onLoginSuccess={handleLoginSuccess}
          onRegisterAccount={(acc) => setRegisteredAccounts((prev) => [...prev, acc])}
        />
      </>
    );
  }

  return (
    <div className="comic-panel-bg min-h-screen bg-[#050505] pb-24 text-slate-100 lg:pb-12">
      <PurpleClickEffect />
      <audio ref={bgAudioRef} src={USER_REMIX_AUDIO_SRC} loop preload="none" />

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSelectToolFromMenu={(tool, bugPayload) => {
          setActiveTab('home');
          setActiveTool(tool);
          if (bugPayload) {
            setSelectedBugPayload(bugPayload);
          }
        }}
        onOpenToolHubSection={(sec) => {
          setToolHubSection(sec);
          setActiveTab('tool');
        }}
        drawerOpenExternal={drawerOpen}
        onSetDrawerOpenExternal={setDrawerOpen}
        profile={profile}
        senderSession={senderSession}
        onChangeTheme={(theme) => {
          handleUpdateProfile({ theme });
          playTone(profile.soundEnabled, 560, 0.08, 'sine', 0.05);
        }}
        onToggleMusic={() => {
          const next = !profile.musicEnabled;
          handleUpdateProfile({ musicEnabled: next });
        }}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onOpenChannel={() => setShowChannelOffer(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            activeTool={activeTool}
            selectedBugPayload={selectedBugPayload}
            senderSession={senderSession}
            onUpdateSender={setSenderSession}
            onSelectTool={(tool) => {
              setActiveTool(tool);
              playTone(profile.soundEnabled, 480, 0.06, 'sine', 0.04);
            }}
            onOpenMenuBug={() => setDrawerOpen(true)}
            onSelectBugPayload={(pid) => setSelectedBugPayload(pid)}
            onToggleGojoMode={() =>
              handleUpdateProfile({ gojoMode: !profile.gojoMode })
            }
            onNavigateTab={setActiveTab}
            onStartChatWithPersona={(selected) => {
              setPersona(selected);
              setActiveTab('chat');
            }}
            onLogActivity={handleLogActivity}
            logsCount={logs.length}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            profile={profile}
            messages={messages}
            persona={persona}
            soundEnabled={profile.soundEnabled}
            onChangePersona={setPersona}
            onAddMessage={(msg) => setMessages((prev) => [...prev, msg])}
            onClearMessages={() => setMessages([])}
          />
        )}

        {activeTab === 'status' && (
          <StatusView
            profile={profile}
            statusPosts={statusPosts}
            logs={logs}
            onAddStatus={(post) => {
              const newPost: UserStatusPost = {
                ...post,
                id: `st-${Date.now()}`,
                timestamp: new Date().toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                likes: 1,
                likedByMe: true,
              };
              setStatusPosts((prev) => [newPost, ...prev]);
            }}
            onToggleLikeStatus={(id) => {
              setStatusPosts((prev) =>
                prev.map((p) =>
                  p.id === id
                    ? {
                        ...p,
                        likedByMe: !p.likedByMe,
                        likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
                      }
                    : p
                )
              );
            }}
            onClearLogs={() => setLogs([])}
          />
        )}

        {activeTab === 'tool' && (
          <ToolHubView
            section={toolHubSection}
            onChangeSection={setToolHubSection}
            highScore={highScore}
            soundEnabled={profile.soundEnabled}
            musicEnabled={profile.musicEnabled}
            onToggleMusic={() =>
              handleUpdateProfile({ musicEnabled: !profile.musicEnabled })
            }
            onUpdateHighScore={setHighScore}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            logs={logs}
            highScore={highScore}
            merchantBalance={merchantBalance}
            onUpdateProfile={handleUpdateProfile}
            onOpenChannel={() => setShowChannelOffer(true)}
            onLogout={handleLogout}
          />
        )}
      </main>

      <FloatingGojoAI />
      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      <ChannelOfferModal
        open={showChannelOffer}
        username={profile.displayName}
        roleLabel={profile.roleLabel}
        onClose={() => setShowChannelOffer(false)}
      />
    </div>
  );
}
