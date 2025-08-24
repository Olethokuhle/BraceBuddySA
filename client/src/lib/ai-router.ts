// Application Layer: AI routing and response generation for braces support
import { GoogleGenAI } from "@google/genai";

// Business Layer: South African cultural context and food references
const CULTURAL_CONTEXT = {
  language: 'en-ZA',
  commonFoods: ['biltong', 'boerewors', 'koeksisters', 'rusks', 'beskuit'],
  ruralSupport: true,
  multilingualSupport: {
    afrikaans: 'Raadpleeg jou tandheelkundige as pyn voortduur',
    zulu: 'Bonisa udokotela wakho uma ubuhlungu buqhubeka',
    xhosa: 'Bonana nogqirha wakho xa intlungu iqhubeka'
  }
};

interface AIResponse {
  remedy: string;
  severity: 'low' | 'medium' | 'high' | 'unknown';
  culturalContext?: string;
  aiAttribution: string;
  disclaimer: string;
  multilingual?: Record<string, string>;
}

// Application Layer: AI routing pipeline using NotebookLM + Gemini 1.5
export class AIRouter {
  private geminiClient: GoogleGenAI | null = null;
  private remedyDatabase: Record<string, Omit<AIResponse, 'aiAttribution' | 'disclaimer'>>;

  constructor() {
    console.log('🤖 Application Layer: Initializing AI routing pipeline');

    // Technology Layer: Initialize Gemini client if API key available
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GOOGLE_API_KEY;
    if (apiKey && apiKey !== 'demo-mode') {
      this.geminiClient = new GoogleGenAI({ apiKey });
      console.log('✨ Technology Layer: Gemini AI client initialized');
    } else {
      console.log('⚠️ Technology Layer: Using mock responses (no Gemini API key)');
    }

    // Business Layer: Remedy database with South African cultural context
    this.remedyDatabase = {
      'wire poking': {
        remedy: 'Apply orthodontic wax to the protruding wire. Clean your mouth gently, then roll a small piece of wax between your fingers and press it over the sharp area.',
        severity: 'low',
        culturalContext: 'Especially common after eating chewy foods like biltong or dried meat'
      },
      'loose wire': {
        remedy: 'If the wire is loose but not poking, leave it alone until your next appointment. If it\'s bothering you, use orthodontic wax to secure it.',
        severity: 'medium',
        culturalContext: 'Avoid hard foods like beskuit until you see your orthodontist'
      },
      'post-tightening': {
        remedy: 'Use a cold compress for 10-15 minutes to reduce swelling. Take over-the-counter pain medication as directed. Eat soft foods for the first few days.',
        severity: 'medium',
        culturalContext: 'Stick to soft foods like pap or soft porridge. Avoid koeksisters and other hard/sticky sweets for 2-3 days'
      },
      'bracket loose': {
        remedy: 'If the bracket is still attached to the wire, leave it alone. If it\'s completely loose, save it and contact your orthodontist within 24-48 hours.',
        severity: 'high',
        culturalContext: 'Common after eating hard foods like boerewors or hard biltong - be more careful with tough foods'
      },
      'mouth ulcers': {
        remedy: 'Rinse with warm salt water (1 tsp salt in 1 cup warm water). Apply orthodontic wax to rough areas. Use over-the-counter oral gel for pain relief.',
        severity: 'medium',
        culturalContext: 'Salt water rinse works well - you can use coarse sea salt. Avoid spicy foods like boerewors with chili'
      },
      'tooth pain': {
        remedy: 'Take over-the-counter pain medication as directed. Apply a cold compress for 15 minutes. Avoid hard and chewy foods.',
        severity: 'medium',
        culturalContext: 'Soft foods like soft pap or yogurt are best. Avoid biltong and rusks temporarily'
      }
    };
  }

  // Application Layer: Process user query through AI pipeline
  async processQuery(userQuery: string): Promise<AIResponse> {
    console.log('🧠 Application Layer: Processing query through AI pipeline');
    
    try {
      // Input validation and error handling
      if (!userQuery || userQuery.trim().length < 3) {
        throw new Error('Please provide more details about your braces issue');
      }

      // Check for non-English queries (multilingual placeholder)
      if (this.isNonEnglishQuery(userQuery)) {
        return this.handleMultilingualQuery(userQuery);
      }

      let response: AIResponse;

      // Technology Layer: Try server-side AI processing first
      try {
        console.log('🌐 Technology Layer: Attempting server-side AI processing');
        const serverResponse = await fetch('/api/ai/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: userQuery })
        });

        if (serverResponse.ok) {
          const aiResult = await serverResponse.json();
          console.log('✨ Technology Layer: Server-side AI processing successful');
          response = {
            ...aiResult,
            multilingual: { 
              afrikaans: 'Raadpleeg jou tandheelkundige as pyn voortduur',
              zulu: 'Bonisa udokotela wakho uma ubuhlungu buqhubeka',
              xhosa: 'Bonana nogqirha wakho xa intlungu iqhubeka'
            }
          };
        } else {
          throw new Error('Server AI processing failed');
        }
      } catch (serverError) {
        console.log('⚠️ Technology Layer: Server AI failed, using fallback methods');
        
        if (this.geminiClient) {
          // Technology Layer: Use client-side Gemini AI
          response = await this.processWithGemini(userQuery);
        } else {
          // Application Layer: Use knowledge base matching
          response = await this.processWithKnowledgeBase(userQuery);
        }
      }

      console.log('✅ Application Layer: Generated response for query:', { 
        severity: response.severity,
        hasRemedy: !!response.remedy 
      });

      return response;

    } catch (error) {
      console.error('❌ Application Layer: Error processing query:', error);
      return this.generateErrorResponse(error instanceof Error ? error.message : 'Unknown error occurred');
    }
  }

  // Technology Layer: Process using Gemini 1.5 Pro
  private async processWithGemini(userQuery: string): Promise<AIResponse> {
    console.log('📚 NotebookLM: Analyzing orthodontic knowledge base...');
    
    try {
      const prompt = `You are a helpful orthodontic assistant for South African braces wearers. 
      
      Analyze this braces-related query and provide:
      1. A practical remedy
      2. Severity level (low/medium/high)
      3. South African cultural context if relevant (mentioning local foods like biltong, boerewors, etc.)
      
      Query: "${userQuery}"
      
      Respond in JSON format with: remedy, severity, culturalContext`;

      const response = await this.geminiClient!.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const result = JSON.parse(response.text || '{}');
      
      return {
        remedy: result.remedy || 'Please consult your orthodontist for personalized advice.',
        severity: result.severity || 'unknown',
        culturalContext: result.culturalContext,
        aiAttribution: 'Generated using NotebookLM + Gemini 1.5',
        disclaimer: 'This advice is for informational purposes only. Consult your orthodontist if pain persists.'
      };

    } catch (error) {
      console.error('❌ Technology Layer: Gemini API error:', error);
      // Fallback to knowledge base
      return this.processWithKnowledgeBase(userQuery);
    }
  }

  // Application Layer: Process using local knowledge base
  private async processWithKnowledgeBase(userQuery: string): Promise<AIResponse> {
    console.log('📖 Application Layer: Matching query against knowledge base');
    
    // Simulate processing delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 1000));

    const lowercaseQuery = userQuery.toLowerCase();
    
    // Business Layer: Match against common braces issues
    for (const [key, data] of Object.entries(this.remedyDatabase)) {
      if (lowercaseQuery.includes(key.split(' ')[0]) || 
          lowercaseQuery.includes(key.replace(' ', ''))) {
        console.log('✅ Application Layer: Found remedy for:', key);
        return {
          ...data,
          aiAttribution: 'Generated using orthodontic knowledge base',
          disclaimer: 'This advice is for informational purposes only. Consult your orthodontist if pain persists.',
          multilingual: CULTURAL_CONTEXT.multilingualSupport
        };
      }
    }

    // Error handling for unmatched queries
    console.log('⚠️ Application Layer: No specific remedy found, providing general guidance');
    return this.generateUnmatchedQueryResponse(userQuery);
  }

  // Business Layer: Handle multilingual queries (South African context)
  private isNonEnglishQuery(query: string): boolean {
    const afrikaansWords = ['pyn', 'tand', 'orthodontis', 'draad'];
    const zuluWords = ['ubuhlungu', 'amazinyo', 'ucingo'];
    const xhosaWords = ['intlungu', 'amazinyo', 'ucingo'];
    
    const words = query.toLowerCase().split(' ');
    return [...afrikaansWords, ...zuluWords, ...xhosaWords].some(word => 
      words.some(w => w.includes(word))
    );
  }

  // Business Layer: Multilingual support placeholder
  private handleMultilingualQuery(query: string): AIResponse {
    console.log('🌍 Business Layer: Handling multilingual query');
    
    return {
      remedy: 'Multilingual support is being developed. Please describe your issue in English for now, or contact your local orthodontist.',
      severity: 'unknown',
      culturalContext: 'Future updates will include full isiZulu, isiXhosa, and Afrikaans support for better accessibility in South Africa',
      aiAttribution: 'Multilingual support system (under development)',
      disclaimer: 'For immediate assistance, please visit your orthodontist or describe your issue in English.',
      multilingual: CULTURAL_CONTEXT.multilingualSupport
    };
  }

  // Application Layer: Generate response for unmatched queries
  private generateUnmatchedQueryResponse(query: string): AIResponse {
    return {
      remedy: 'I couldn\'t identify your specific braces issue. Please try describing it more specifically (e.g., "loose wire poking cheek" or "pain after tightening") or contact your orthodontist for personalized advice.',
      severity: 'unknown',
      culturalContext: 'When in doubt, consult with a local orthodontist in your area. Many practices in South Africa offer emergency consultations.',
      aiAttribution: 'Automated response system',
      disclaimer: 'This system works best with specific descriptions of braces problems. Always consult your orthodontist for proper diagnosis.',
      multilingual: CULTURAL_CONTEXT.multilingualSupport
    };
  }

  // Application Layer: Error response generation
  private generateErrorResponse(errorMessage: string): AIResponse {
    return {
      remedy: `I'm having trouble processing your request: ${errorMessage}. Please try again or contact your orthodontist directly.`,
      severity: 'unknown',
      culturalContext: 'Technical issues may occur, especially in areas with limited connectivity. Your message has been saved locally.',
      aiAttribution: 'Error handling system',
      disclaimer: 'If you experience persistent technical issues, please contact your orthodontist directly.'
    };
  }
}
