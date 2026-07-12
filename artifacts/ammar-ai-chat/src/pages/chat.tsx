import { useState, useRef, useEffect, useMemo } from 'react';
import { useUser, useClerk } from '@clerk/react';
import { 
  useListConversations, 
  useCreateConversation, 
  useGetConversation, 
  useUpdateConversation, 
  useDeleteConversation,
  useListMessages,
  Message,
  Conversation,
  getGetConversationQueryKey,
  getListMessagesQueryKey
} from '@workspace/api-client-react';
import { useChatStream } from '@/hooks/use-chat-stream';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { 
  MessageSquare, 
  Plus, 
  Send, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  Menu, 
  LogOut, 
  Bot,
  User,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function ChatPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  
  // Data hooks
  const { data: conversations, isLoading: isLoadingConversations } = useListConversations();
  const createConversation = useCreateConversation();
  
  const { data: activeConversation, isLoading: isLoadingActiveConversation } = useGetConversation(
    activeConversationId as number,
    { query: { enabled: activeConversationId !== null, queryKey: getGetConversationQueryKey(activeConversationId as number) } }
  );
  
  const { data: serverMessages, isLoading: isLoadingMessages } = useListMessages(
    activeConversationId as number,
    { query: { enabled: activeConversationId !== null, queryKey: getListMessagesQueryKey(activeConversationId as number) } }
  );

  // Set initial active conversation if none selected
  useEffect(() => {
    if (conversations && conversations.length > 0 && activeConversationId === null) {
      // Sort by updatedAt descending to get the most recent
      const sorted = [...conversations].sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      setActiveConversationId(sorted[0].id);
    }
  }, [conversations, activeConversationId]);

  // Handle new conversation creation
  const handleNewConversation = () => {
    createConversation.mutate(
      { data: { title: "New Conversation" } },
      {
        onSuccess: (newConv) => {
          setActiveConversationId(newConv.id);
          if (window.innerWidth < 768) {
            setSidebarOpen(false);
          }
        }
      }
    );
  };

  return (
    <div className="flex h-[100dvh] w-full bg-background overflow-hidden">
      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed md:static inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 ease-in-out flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-sidebar-foreground tracking-tight">Ammar AI</span>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-sidebar-foreground"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-4 shrink-0">
          <Button 
            className="w-full justify-start gap-2 h-11 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            onClick={handleNewConversation}
            disabled={createConversation.isPending}
          >
            {createConversation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1 pb-4">
          {isLoadingConversations ? (
            <div className="p-4 text-center text-sm text-sidebar-foreground/50">
              Loading conversations...
            </div>
          ) : conversations?.length === 0 ? (
            <div className="p-4 text-center text-sm text-sidebar-foreground/50">
              No conversations yet.
            </div>
          ) : (
            [...(conversations || [])]
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
              .map((conv, index) => (
                <ConversationItem 
                  key={conv.id} 
                  conversation={conv} 
                  isActive={activeConversationId === conv.id}
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    if (window.innerWidth < 768) setSidebarOpen(false);
                  }}
                  index={index}
                />
            ))
          )}
        </div>

        <div className="p-4 border-t border-sidebar-border shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3 h-12 px-2 hover:bg-sidebar-accent">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="text-sm font-medium text-primary">
                    {user?.firstName?.[0] || user?.emailAddresses[0].emailAddress[0].toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 overflow-hidden text-left">
                  <div className="text-sm font-medium text-sidebar-foreground truncate">
                    {user?.fullName || user?.firstName || 'User'}
                  </div>
                  <div className="text-xs text-sidebar-foreground/60 truncate">
                    {user?.emailAddresses[0].emailAddress}
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative">
        <header className="h-16 px-4 flex items-center gap-4 border-b border-border/40 shrink-0 sticky top-0 bg-background/95 backdrop-blur z-10">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(true)}
            className="md:hidden shrink-0"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="font-medium truncate flex-1">
            {activeConversation?.title || 'Select a conversation'}
          </h1>
        </header>

        {activeConversationId ? (
          <ChatView 
            conversationId={activeConversationId} 
            serverMessages={serverMessages || []} 
            isLoading={isLoadingMessages} 
          />
        ) : (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-sm animate-in fade-in zoom-in-95 duration-500">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Bot className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">Welcome to Ammar AI</h2>
              <p className="text-muted-foreground mb-6">
                Create a new conversation to start drafting ideas, asking questions, and thinking out loud.
              </p>
              <Button onClick={handleNewConversation} size="lg" className="w-full gap-2 rounded-xl">
                <Plus className="w-5 h-5" />
                Start Chatting
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ConversationItem({ 
  conversation, 
  isActive, 
  onClick,
  index 
}: { 
  conversation: Conversation; 
  isActive: boolean; 
  onClick: () => void;
  index: number;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(conversation.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const updateConversation = useUpdateConversation();
  const deleteConversation = useDeleteConversation();

  const handleRename = () => {
    if (editTitle.trim() && editTitle !== conversation.title) {
      updateConversation.mutate({
        id: conversation.id,
        data: { title: editTitle.trim() }
      });
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteConversation.mutate({ id: conversation.id });
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div 
        className={cn(
          "group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all duration-200 animate-in fade-in slide-in-from-left-2",
          isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        )}
        style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
        onClick={onClick}
      >
        <MessageSquare className="w-4 h-4 shrink-0" />
        
        {isEditing ? (
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            autoFocus
            className="h-7 text-sm px-2 flex-1"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="flex-1 truncate text-sm font-medium">
            {conversation.title}
          </div>
        )}

        {!isEditing && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                  "w-6 h-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100",
                  isActive && "opacity-100"
                )}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}>
                <Pencil className="w-4 h-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Conversation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{conversation.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ChatView({ 
  conversationId, 
  serverMessages, 
  isLoading 
}: { 
  conversationId: number; 
  serverMessages: Message[]; 
  isLoading: boolean;
}) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Streaming state
  const [streamingContent, setStreamingContent] = useState('');
  const [optimisticUserMessage, setOptimisticUserMessage] = useState<string | null>(null);
  
  const { sendMessage, isStreaming } = useChatStream();

  // Scroll to bottom when messages change or streaming updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [serverMessages, optimisticUserMessage, streamingContent]);

  // Adjust textarea height
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
  };

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;

    const content = input.trim();
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    setOptimisticUserMessage(content);
    setStreamingContent('');

    sendMessage({
      conversationId,
      content,
      onChunk: (chunk) => {
        setStreamingContent(prev => prev + chunk);
      },
      onDone: () => {
        setOptimisticUserMessage(null);
        setStreamingContent('');
      },
      onError: (err) => {
        console.error("Failed to send message:", err);
        setOptimisticUserMessage(null);
        setStreamingContent('');
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Combine server messages with optimistic ones
  const displayMessages = useMemo(() => {
    const list: Array<{ id: string | number, role: 'user' | 'assistant', content: string }> = [...serverMessages];
    
    if (optimisticUserMessage) {
      list.push({
        id: 'opt-user',
        role: 'user',
        content: optimisticUserMessage
      });
      
      if (streamingContent || isStreaming) {
        list.push({
          id: 'opt-assistant',
          role: 'assistant',
          content: streamingContent
        });
      }
    }
    
    return list;
  }, [serverMessages, optimisticUserMessage, streamingContent, isStreaming]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-card/50">
      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {displayMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center mt-20 animate-in fade-in duration-700">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">How can I help you today?</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Ask a question, draft an email, or just start typing to explore your thoughts.
              </p>
            </div>
          ) : (
            displayMessages.map((msg, i) => (
              <div 
                key={msg.id} 
                className={cn(
                  "flex gap-4",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row",
                  "animate-in fade-in slide-in-from-bottom-2 duration-300"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                  msg.role === 'user' ? "bg-primary/20 text-primary" : "bg-primary text-primary-foreground shadow-sm"
                )}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-primary text-primary-foreground shadow-sm rounded-tr-sm" 
                    : "bg-background border border-border shadow-sm rounded-tl-sm",
                  msg.role === 'assistant' && msg.id === 'opt-assistant' && !msg.content && "animate-pulse"
                )}>
                  {msg.role === 'assistant' && msg.id === 'opt-assistant' && !msg.content ? (
                    <div className="flex items-center gap-1 h-5">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce" />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce delay-150" />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce delay-300" />
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap font-sans break-words">
                      {msg.content}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border/40 shrink-0">
        <div className="max-w-3xl mx-auto relative flex items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="min-h-[56px] max-h-[200px] w-full resize-none rounded-2xl border-input bg-card pl-4 pr-14 py-4 text-base shadow-sm focus-visible:ring-primary focus-visible:ring-offset-0 scrollbar-thin"
            disabled={isStreaming}
            rows={1}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            className="absolute right-2 bottom-2 h-10 w-10 rounded-xl transition-all"
          >
            {isStreaming ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
        <div className="text-center mt-2">
          <span className="text-[11px] text-muted-foreground font-medium">Ammar AI can make mistakes. Consider verifying important information.</span>
        </div>
      </div>
    </div>
  );
}
