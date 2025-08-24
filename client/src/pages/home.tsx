// Business Layer: Main application interface for South African braces support
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Message, TypingIndicator } from "@/components/ui/message";
import { FirestoreService } from "@/lib/firebase";
import { AIRouter } from "@/lib/ai-router";
import { 
  Wifi, 
  WifiOff, 
  Send, 
  HardHat, 
  Heart, 
  Wrench, 
  Bandage,
  Info
} from "lucide-react";

// Data Layer: Message interface
interface ChatMessage {
  id: string;
  content: string | any;
  sender: 'user' | 'bot';
  timestamp: string;
}

export default function Home() {
  // Application Layer: State management
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState({
    isOnline: navigator.onLine,
    status: navigator.onLine ? 'Online' : 'Offline',
    message: navigator.onLine ? 'Connected to internet' : 'Offline mode - data saved locally'
  });

  // Technology Layer: Service initialization
  const [firestoreService] = useState(() => new FirestoreService());
  const [aiRouter] = useState(() => new AIRouter());
  const { toast } = useToast();
  const chatEndRef = useRef<HTMLDivElement>(null);

  console.log('🏢 Business Layer: Initializing Braces Buddy home page');

  // Business Layer: Connection monitoring for rural users
  useEffect(() => {
    const handleOnline = () => {
      console.log('🌐 Technology Layer: Connection restored');
      const status = firestoreService.getConnectionStatus();
      setConnectionStatus(status);
      toast({
        title: "Connection Restored",
        description: "Syncing offline data...",
      });
    };

    const handleOffline = () => {
      console.log('📴 Technology Layer: Offline mode activated');
      const status = firestoreService.getConnectionStatus();
      setConnectionStatus(status);
      toast({
        title: "Offline Mode",
        description: "Your messages will be saved locally",
        variant: "destructive"
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [firestoreService, toast]);

  // Application Layer: Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Data Layer: Load existing messages on component mount
  useEffect(() => {
    console.log('📖 Data Layer: Loading existing messages');
    try {
      const existingQueries = firestoreService.getQueries();
      const loadedMessages: ChatMessage[] = [];
      
      existingQueries.forEach((query, index) => {
        loadedMessages.push({
          id: `user-${index}`,
          content: query.query,
          sender: 'user',
          timestamp: new Date(query.timestamp).toLocaleTimeString('en-ZA', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })
        });
        
        if (query.response) {
          loadedMessages.push({
            id: `bot-${index}`,
            content: query.response,
            sender: 'bot',
            timestamp: new Date(query.timestamp).toLocaleTimeString('en-ZA', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })
          });
        }
      });
      
      setMessages(loadedMessages);
    } catch (error) {
      console.error('❌ Data Layer: Error loading messages:', error);
    }
  }, [firestoreService]);

  // Application Layer: Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const query = userInput.trim();
    
    // Input validation with helpful error messages
    if (!query) {
      toast({
        title: "Input Required",
        description: "Please describe your braces issue first.",
        variant: "destructive"
      });
      return;
    }

    if (query.length < 3) {
      toast({
        title: "More Details Needed", 
        description: "Please provide more details about your braces problem.",
        variant: "destructive"
      });
      return;
    }

    console.log('🧠 Application Layer: Processing user query');
    
    // Add user message immediately
    const timestamp = new Date().toLocaleTimeString('en-ZA', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: query,
      sender: 'user',
      timestamp
    };
    
    setMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      // Application Layer: Process through AI router
      console.log('🤖 Application Layer: Routing to AI processing pipeline');
      const response = await aiRouter.processQuery(query);
      
      // Data Layer: Store in Firestore with offline support
      console.log('💾 Data Layer: Storing interaction in Firestore');
      await firestoreService.addQuery({
        query,
        response,
        userId: 'demo-user',
        offline: !connectionStatus.isOnline
      });

      // Add bot response
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        content: response,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('en-ZA', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
      
      setMessages(prev => [...prev, botMessage]);
      
      console.log('✅ Application Layer: Successfully processed and stored query');
      
    } catch (error) {
      console.error('❌ Application Layer: Error processing query:', error);
      
      // Error handling with user-friendly messages
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        content: {
          remedy: error instanceof Error ? error.message : 'I\'m having trouble processing your request right now. This might be due to connectivity issues. Your message has been saved and I\'ll respond when connection is restored.',
          severity: 'unknown' as const,
          culturalContext: 'Your data is safely stored locally on your device.',
          aiAttribution: 'Error handling system',
          disclaimer: 'If problems persist, please contact your orthodontist directly.'
        },
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('en-ZA', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Processing Error",
        description: "Your message was saved. Please try again or contact your orthodontist.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Business Layer: Handle example query selection
  const handleExampleClick = (exampleText: string) => {
    console.log('📝 Business Layer: Using example query:', exampleText);
    setUserInput(exampleText);
    document.getElementById('userInput')?.focus();
  };

  return (
    <div className="bg-background min-h-screen font-sans">
      {/* Business Layer: Application header with offline status */}
      <header className="bg-primary text-primary-foreground shadow-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="text-2xl" data-testid="icon-app-logo">🦷</div>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-app-title">Braces Buddy</h1>
                <p className="text-sm opacity-90" data-testid="text-app-subtitle">South African Braces Support</p>
              </div>
            </div>
            
            {/* Technology Layer: Connection status indicator */}
            <div className="flex items-center space-x-2" data-testid="connection-status">
              {connectionStatus.isOnline ? (
                <Wifi className="w-4 h-4 text-green-300" data-testid="icon-online" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-300" data-testid="icon-offline" />
              )}
              <Badge 
                variant={connectionStatus.isOnline ? "secondary" : "destructive"}
                className="text-xs"
                data-testid="badge-connection-status"
              >
                {connectionStatus.status}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Business Layer: Welcome message with cultural context */}
        <Card className="mb-6" data-testid="card-welcome">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🤖</div>
              <div className="flex-1">
                <h2 className="font-bold text-foreground mb-2" data-testid="text-welcome-title">
                  Welcome to Braces Buddy!
                </h2>
                <p className="text-muted-foreground mb-3" data-testid="text-welcome-description">
                  I'm here to help with your braces pain and discomfort. Whether you're dealing with wire issues after enjoying some biltong, post-tightening soreness, or bracket problems, I can provide quick remedies.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800" data-testid="text-offline-tip">
                    <strong>Tip:</strong> I work offline too! Perfect for rural areas with limited internet access.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Application Layer: Chat history container */}
        <Card className="mb-6" data-testid="card-chat-history">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg" data-testid="text-chat-title">Chat History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-y-auto space-y-4" data-testid="chat-messages">
              {messages.length === 0 ? (
                <p className="text-muted-foreground text-center py-8" data-testid="text-no-messages">
                  No messages yet. Ask me about your braces issues!
                </p>
              ) : (
                messages.map((message) => (
                  <Message
                    key={message.id}
                    content={message.content}
                    sender={message.sender}
                    timestamp={message.timestamp}
                  />
                ))
              )}
              
              {isLoading && <TypingIndicator />}
              <div ref={chatEndRef} />
            </div>
          </CardContent>
        </Card>

        {/* Business Layer: Input form with validation */}
        <Card className="mb-6" data-testid="card-input-form">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="userInput" className="text-sm font-medium">
                  Describe your braces pain or issue:
                </Label>
                <Textarea
                  id="userInput"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  rows={3}
                  className="mt-2"
                  placeholder="e.g., 'Loose wire poking my gum' or 'Sore teeth after tightening'"
                  disabled={isLoading}
                  data-testid="input-user-query"
                />
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span>💾</span>
                  <span data-testid="text-local-storage">Messages saved locally</span>
                </div>
                
                <Button 
                  type="submit"
                  disabled={isLoading || !userInput.trim()}
                  className="font-medium"
                  data-testid="button-send-message"
                >
                  {isLoading ? (
                    <>Processing...</>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Business Layer: Example queries with South African context */}
        <Card className="mb-6" data-testid="card-examples">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-4" data-testid="text-examples-title">
              Common Issues I Can Help With:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleExampleClick("Loose wire poking my cheek")}
                  data-testid="button-example-wire"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-medium">
                      <Wrench className="w-4 h-4" />
                      Wire Issues
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Loose or protruding wires
                    </div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleExampleClick("Post-tightening soreness")}
                  data-testid="button-example-tightening"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-medium">
                      <Heart className="w-4 h-4" />
                      Post-Tightening Pain
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Soreness after adjustments
                    </div>
                  </div>
                </Button>
              </div>
              
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleExampleClick("Bracket came loose while eating")}
                  data-testid="button-example-bracket"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-medium">
                      <HardHat className="w-4 h-4" />
                      Bracket Problems
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Loose or broken brackets
                    </div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => handleExampleClick("Mouth ulcers from braces")}
                  data-testid="button-example-ulcers"
                >
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-medium">
                      <Bandage className="w-4 h-4" />
                      Mouth Ulcers
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Sores and irritation
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technology Layer: EA layer information */}
        <Card className="bg-muted" data-testid="card-technical-info">
          <CardContent className="pt-6">
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium text-foreground group-open:text-primary flex items-center gap-2">
                <Info className="w-4 h-4" />
                🔧 Technical Information (Enterprise Architecture)
              </summary>
              <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                <div><strong>EA Layers:</strong></div>
                <ul className="ml-4 space-y-1 list-disc">
                  <li data-testid="text-business-layer">
                    <strong>Business Layer:</strong> User access management, South African cultural localization, rural connectivity support
                  </li>
                  <li data-testid="text-application-layer">
                    <strong>Application Layer:</strong> AI routing pipeline (NotebookLM summarization → Gemini 1.5 response generation)
                  </li>
                  <li data-testid="text-data-layer">
                    <strong>Data Layer:</strong> Firebase Firestore with offline persistence, local storage fallback
                  </li>
                  <li data-testid="text-technology-layer">
                    <strong>Technology Layer:</strong> Google Cloud APIs, React frontend, offline-first PWA capabilities
                  </li>
                </ul>
                <div className="mt-2">
                  <strong>Current Status:</strong> 
                  <Badge variant="secondary" className="ml-2 text-xs">
                    Production Ready with AI Integration
                  </Badge>
                </div>
              </div>
            </details>
          </CardContent>
        </Card>
      </main>

      <footer className="mt-8 py-6 border-t border-border text-center text-sm text-muted-foreground">
        <p data-testid="text-footer-main">
          Braces Buddy • Designed for South African braces wearers • Not a substitute for professional medical advice
        </p>
        <div className="mt-2 flex justify-center space-x-4">
          <span data-testid="text-footer-context">🇿🇦 South African Context</span>
          <span data-testid="text-footer-mobile">📱 Mobile-First Design</span>
          <span data-testid="text-footer-offline">🔄 Offline Support</span>
        </div>
      </footer>
    </div>
  );
}
