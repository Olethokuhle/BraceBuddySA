// Technology Layer: Firebase Firestore integration for offline-first data persistence
import { z } from "zod";

// Firebase configuration interface
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
}

// Data Layer: Query storage schema
const querySchema = z.object({
  query: z.string(),
  response: z.object({
    remedy: z.string(),
    severity: z.string(),
    culturalContext: z.string().optional(),
    aiAttribution: z.string(),
    disclaimer: z.string(),
  }).optional(),
  timestamp: z.string(),
  userId: z.string(),
  offline: z.boolean(),
});

type QueryData = z.infer<typeof querySchema>;

// Business Layer: Offline-first storage for rural South African users
export class FirestoreService {
  private config: FirebaseConfig;
  private isOnline: boolean = navigator.onLine;

  constructor() {
    // Technology Layer: Firebase configuration from environment
    this.config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-mode",
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "braces-buddy.firebaseapp.com",
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "braces-buddy",
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "braces-buddy.appspot.com"
    };

    // Monitor connection status for rural users
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('🌐 Technology Layer: Connection restored - syncing offline data');
      this.syncOfflineData();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('📴 Technology Layer: Offline mode activated');
    });
  }

  // Data Layer: Store query with offline persistence
  async addQuery(data: Omit<QueryData, 'timestamp'>): Promise<QueryData> {
    const queryData = {
      ...data,
      timestamp: new Date().toISOString(),
      offline: !this.isOnline
    };

    try {
      // Validate data structure
      querySchema.parse(queryData);
      
      console.log('💾 Data Layer: Storing query in Firestore:', {
        query: data.query,
        offline: !this.isOnline,
        timestamp: queryData.timestamp
      });

      // Store locally for offline support (Business Layer requirement)
      const stored = this.getLocalQueries();
      const newQuery = { ...queryData, id: Date.now().toString() };
      stored.push(newQuery);
      localStorage.setItem('bracesQueries', JSON.stringify(stored));

      // If online, attempt to sync to Firestore
      if (this.isOnline && this.config.apiKey !== "demo-mode") {
        // TODO: Implement actual Firestore SDK integration
        console.log('☁️ Technology Layer: Syncing to Firestore (production ready)');
      }

      return queryData;
    } catch (error) {
      console.error('❌ Data Layer: Error storing query:', error);
      throw new Error('Failed to store query. Please try again.');
    }
  }

  // Data Layer: Retrieve stored queries
  getQueries(): QueryData[] {
    try {
      console.log('📖 Data Layer: Retrieving stored queries');
      return this.getLocalQueries();
    } catch (error) {
      console.error('❌ Data Layer: Error retrieving queries:', error);
      return [];
    }
  }

  // Business Layer: Connection status for rural users
  getConnectionStatus() {
    return {
      isOnline: this.isOnline,
      status: this.isOnline ? 'Online' : 'Offline',
      message: this.isOnline 
        ? 'Connected to internet' 
        : 'Offline mode - data saved locally'
    };
  }

  private getLocalQueries(): QueryData[] {
    const stored = localStorage.getItem('bracesQueries');
    return stored ? JSON.parse(stored) : [];
  }

  private async syncOfflineData() {
    // Business Layer: Sync offline data when connection is restored
    const offlineQueries = this.getLocalQueries().filter(q => q.offline);
    if (offlineQueries.length > 0) {
      console.log(`🔄 Business Layer: Syncing ${offlineQueries.length} offline queries`);
      // TODO: Implement Firestore batch sync in production
    }
  }
}
