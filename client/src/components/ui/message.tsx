import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Bot, User, Globe, AlertTriangle } from "lucide-react";

interface AIResponse {
  remedy: string;
  severity: 'low' | 'medium' | 'high' | 'unknown';
  culturalContext?: string;
  aiAttribution: string;
  disclaimer: string;
  multilingual?: Record<string, string>;
}

interface MessageProps {
  content: string | AIResponse;
  sender: 'user' | 'bot';
  timestamp: string;
}

export function Message({ content, sender, timestamp }: MessageProps) {
  // Business Layer: User message display
  if (sender === 'user') {
    return (
      <div className="flex justify-end message-animation" data-testid={`message-user-${timestamp}`}>
        <Card className="bg-primary text-primary-foreground rounded-lg px-4 py-2 max-w-xs lg:max-w-md">
          <p className="text-sm" data-testid="text-user-message">{content as string}</p>
          <div className="flex items-center gap-1 mt-2 opacity-75">
            <Clock className="w-3 h-3" />
            <span className="text-xs" data-testid="text-message-timestamp">{timestamp}</span>
          </div>
        </Card>
      </div>
    );
  }

  // Application Layer: Bot response display with EA layer information
  const response = content as AIResponse;
  const severityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800', 
    high: 'bg-red-100 text-red-800',
    unknown: 'bg-gray-100 text-gray-800'
  };

  return (
    <div className="flex justify-start message-animation" data-testid={`message-bot-${timestamp}`}>
      <div className="flex items-start space-x-2 max-w-xs lg:max-w-md">
        <div className="text-lg mt-1">
          <Bot className="w-5 h-5 text-primary" data-testid="icon-bot" />
        </div>
        <Card className="bg-muted rounded-lg px-4 py-3">
          {/* Business Layer: Main remedy content */}
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className={severityColors[response.severity]} data-testid={`badge-severity-${response.severity}`}>
                {response.severity.toUpperCase()}
              </Badge>
            </div>
            <p className="font-medium text-sm" data-testid="text-remedy">
              <strong>Remedy:</strong> {response.remedy}
            </p>
          </div>

          {/* Business Layer: South African cultural context */}
          {response.culturalContext && (
            <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
              <div className="flex items-start gap-2">
                <span className="text-sm">🇿🇦</span>
                <p className="text-xs text-blue-800" data-testid="text-cultural-context">
                  <em>{response.culturalContext}</em>
                </p>
              </div>
            </div>
          )}

          {/* Business Layer: Multilingual support indicator */}
          {response.multilingual && (
            <div className="mb-3 p-2 bg-purple-50 border border-purple-200 rounded">
              <div className="flex items-start gap-2">
                <Globe className="w-3 h-3 text-purple-600 mt-0.5" />
                <div className="text-xs text-purple-800">
                  <p className="font-medium" data-testid="text-multilingual-header">Multilingual Support:</p>
                  {Object.entries(response.multilingual).map(([lang, translation]) => (
                    <p key={lang} className="mt-1" data-testid={`text-translation-${lang}`}>
                      <strong>{lang}:</strong> {translation}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Technology Layer: AI attribution and disclaimer */}
          <div className="pt-2 border-t border-gray-200 text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-1">
              <span>💡</span>
              <p data-testid="text-ai-attribution">
                <em>{response.aiAttribution}</em>
              </p>
            </div>
            <div className="flex items-start gap-1">
              <AlertTriangle className="w-3 h-3 text-yellow-600 mt-0.5 flex-shrink-0" />
              <p data-testid="text-disclaimer">
                <em>{response.disclaimer}</em>
              </p>
            </div>
            <div className="flex items-center gap-1 mt-2 opacity-75">
              <Clock className="w-3 h-3" />
              <span data-testid="text-bot-timestamp">{timestamp}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// Application Layer: Typing indicator component
export function TypingIndicator() {
  return (
    <div className="flex justify-start" data-testid="typing-indicator">
      <div className="flex items-start space-x-2">
        <div className="text-lg mt-1">
          <Bot className="w-5 h-5 text-primary animate-pulse" />
        </div>
        <Card className="bg-muted rounded-lg px-4 py-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
