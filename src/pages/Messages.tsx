import React, { useState, useRef, useEffect } from 'react';
import { Search, Phone, Video, MoreVertical, Paperclip, Smile, Send, Mic, Pin, Archive, Settings, Plus, Check, CheckCheck, ArrowLeft, Flag } from 'lucide-react';
import { User } from '../types';
import { router } from '../lib/router';

interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: Date;
  read: boolean;
  edited?: boolean;
  replyTo?: string;
}

interface Chat {
  id: string;
  type: 'direct' | 'group' | 'channel';
  name: string;
  avatar: string;
  lastMessage?: Message;
  unreadCount: number;
  pinned: boolean;
  muted: boolean;
  online?: boolean;
  members?: User[];
  description?: string;
}

export function Messages({ currentUser, users }: { currentUser: User; users: User[] }) {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [chats, setChats] = useState<Chat[]>(generateMockChats(users));
  const [messages, setMessages] = useState<Message[]>(generateMockMessages());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentMessages = selectedChat
    ? messages.filter(m => m.chatId === selectedChat.id)
    : [];

  const sendMessage = () => {
    if (!messageText.trim() || !selectedChat) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      chatId: selectedChat.id,
      senderId: currentUser.id,
      content: messageText,
      timestamp: new Date(),
      read: false,
    };

    setMessages([...messages, newMessage]);
    setMessageText('');

    // Update chat's last message
    setChats(chats.map(chat =>
      chat.id === selectedChat.id
        ? { ...chat, lastMessage: newMessage }
        : chat
    ));

    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  return (
    <div className="flex w-full" style={{ height: '100vh', maxHeight: '100vh' }}>
      {/* Left Sidebar - Chats List */}
      <div className={`${selectedChat ? 'hidden sm:flex' : 'flex'} w-full sm:w-80 lg:w-96 border-r border-gray-800 flex-col bg-black`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {/* Back to Home button for mobile */}
              <button
                onClick={() => router.navigate('home')}
                className="sm:hidden p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"
                title="Back to Home"
                aria-label="Back to Home"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="font-bold text-2xl">Messages</h1>
            </div>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Settings size={20} />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Plus size={20} />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search messages"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900 rounded-full pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-red-600/50"
            />
          </div>
        </div>

        {/* Chats List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {filteredChats
            .sort((a, b) => {
              if (a.pinned && !b.pinned) return -1;
              if (!a.pinned && b.pinned) return 1;
              return 0;
            })
            .map((chat) => (
              <ChatItem
                key={chat.id}
                chat={chat}
                selected={selectedChat?.id === chat.id}
                onClick={() => setSelectedChat(chat)}
              />
            ))}
        </div>
      </div>

      {/* Right Side - Messages */}
      {selectedChat ? (
        <div className="flex-1 flex flex-col bg-black">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Back button for mobile */}
              <button
                onClick={() => setSelectedChat(null)}
                className="sm:hidden p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"
                title="Back to chats"
                aria-label="Back to chats"
              >
                <ArrowLeft size={20} />
              </button>

              <div className="relative flex-shrink-0">
                <img
                  src={selectedChat.avatar}
                  alt={selectedChat.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                {selectedChat.online && (
                  <div className="online-badge absolute bottom-0 right-0"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold truncate">{selectedChat.name}</h2>
                <p className="text-xs text-gray-500 truncate">
                  {selectedChat.type === 'group'
                    ? `${selectedChat.members?.length} members`
                    : selectedChat.online
                    ? 'online'
                    : 'last seen recently'}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Phone size={20} />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Video size={20} />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <MoreVertical size={20} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <div className="space-y-4">
              {currentMessages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.senderId === currentUser.id}
                  sender={users.find(u => u.id === message.senderId)}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-800 pb-20 sm:pb-4">
            <div className="flex items-end gap-2">
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors mb-1">
                <Paperclip size={20} className="text-gray-500" />
              </button>

              <div className="flex-1 bg-gray-900 rounded-2xl px-4 py-2">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Write a message..."
                  className="w-full bg-transparent outline-none resize-none max-h-32 text-sm"
                  rows={1}
                />
              </div>

              <button className="p-2 hover:bg-white/10 rounded-full transition-colors mb-1">
                <Smile size={20} className="text-gray-500" />
              </button>

              {messageText.trim() ? (
                <button
                  onClick={sendMessage}
                  className="p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors mb-1"
                >
                  <Send size={20} />
                </button>
              ) : (
                <button className="p-2 hover:bg-white/10 rounded-full transition-colors mb-1">
                  <Mic size={20} className="text-gray-500" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 items-center justify-center bg-black hidden sm:flex">
          <div className="text-center">
            <div className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-red-600/20 to-gray-900 rounded-full flex items-center justify-center">
              <span className="text-6xl">☭</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Select a message</h2>
            <p className="text-gray-500">Choose from your conversations</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatItem({ chat, selected, onClick }: { chat: Chat; selected: boolean; onClick: () => void }) {
  const formatTime = (date?: Date) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      onClick={onClick}
      className={`p-3 cursor-pointer transition-colors border-l-2 ${
        selected
          ? 'bg-white/5 border-red-600'
          : 'border-transparent hover:bg-white/5'
      }`}
    >
      <div className="flex gap-3">
        <div className="relative flex-shrink-0">
          <img
            src={chat.avatar}
            alt={chat.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          {chat.online && (
            <div className="online-badge absolute bottom-0 right-0"></div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between mb-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate">{chat.name}</h3>
              {chat.pinned && <Pin size={14} className="text-gray-500" />}
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0">
              {formatTime(chat.lastMessage?.timestamp)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 truncate">
              {chat.lastMessage?.content || 'No messages yet'}
            </p>
            {chat.unreadCount > 0 && (
              <span className="bg-red-600 text-white text-xs rounded-full px-2 py-0.5 ml-2 flex-shrink-0">
                {chat.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, isOwn, sender }: { message: Message; isOwn: boolean; sender?: User }) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} gap-2`}>
      {!isOwn && sender && (
        <img
          src={sender.avatar}
          alt={sender.displayName}
          className="w-8 h-8 rounded-full object-cover"
        />
      )}

      <div className={`max-w-md ${isOwn ? 'order-first' : ''}`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwn
              ? 'bg-red-600 text-white'
              : 'bg-gray-900 text-gray-200'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        <div className={`flex items-center gap-1 mt-1 px-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <span className="text-xs text-gray-600">
            {message.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </span>
          {isOwn && (
            message.read ? (
              <CheckCheck size={14} className="text-blue-500" />
            ) : (
              <Check size={14} className="text-gray-600" />
            )
          )}
        </div>
      </div>
    </div>
  );
}

// Mock data generators
function generateMockChats(users: User[]): Chat[] {
  return [
    {
      id: '1',
      type: 'direct',
      name: users[1]?.displayName || 'Lenin',
      avatar: users[1]?.avatar || 'https://i.pravatar.cc/150?img=1',
      pinned: true,
      muted: false,
      unreadCount: 3,
      online: true,
      lastMessage: {
        id: '1',
        chatId: '1',
        senderId: users[1]?.id || '2',
        content: 'Товарищ, revolution is coming!',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        read: false,
      },
    },
    {
      id: '2',
      type: 'group',
      name: 'USSR X Developers',
      avatar: 'https://i.pravatar.cc/150?img=50',
      pinned: false,
      muted: false,
      unreadCount: 0,
      members: users.slice(0, 5),
      lastMessage: {
        id: '2',
        chatId: '2',
        senderId: users[2]?.id || '3',
        content: 'New feature deployed!',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        read: true,
      },
    },
    {
      id: '3',
      type: 'channel',
      name: 'USSR X News',
      avatar: 'https://i.pravatar.cc/150?img=60',
      pinned: true,
      muted: false,
      unreadCount: 12,
      members: [],
      description: 'Official USSR X announcements',
      lastMessage: {
        id: '3',
        chatId: '3',
        senderId: 'admin',
        content: 'New update available! Check it out.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        read: false,
      },
    },
  ];
}

function generateMockMessages(): Message[] {
  return [
    {
      id: '1',
      chatId: '1',
      senderId: '2',
      content: 'Hey comrade! How are you doing?',
      timestamp: new Date(Date.now() - 1000 * 60 * 10),
      read: true,
    },
    {
      id: '2',
      chatId: '1',
      senderId: '1',
      content: 'Great! Working on the new USSR X features',
      timestamp: new Date(Date.now() - 1000 * 60 * 8),
      read: true,
    },
    {
      id: '3',
      chatId: '1',
      senderId: '2',
      content: 'Товарищ, revolution is coming!',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      read: false,
    },
  ];
}
