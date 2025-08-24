import { type User, type InsertUser, type BracesQuery, type InsertBracesQuery } from "@shared/schema";
import { randomUUID } from "crypto";

// Data Layer: Enhanced storage interface for braces support application
export interface IStorage {
  // Business Layer: User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Application Layer: Braces query management with cultural context
  createBracesQuery(query: InsertBracesQuery): Promise<BracesQuery>;
  getBracesQuery(id: string): Promise<BracesQuery | undefined>;
  getBracesQueriesByUser(userId: string): Promise<BracesQuery[]>;
  getAllBracesQueries(): Promise<BracesQuery[]>;
  updateBracesQueryResponse(id: string, response: any): Promise<BracesQuery | undefined>;
}

// Technology Layer: In-memory storage implementation with logging
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bracesQueries: Map<string, BracesQuery>;

  constructor() {
    console.log('🏗️ Technology Layer: Initializing in-memory storage');
    this.users = new Map();
    this.bracesQueries = new Map();
    
    // Business Layer: Seed with demo data for South African context
    this.initializeDemoData();
  }

  // Business Layer: User management methods
  async getUser(id: string): Promise<User | undefined> {
    console.log('👤 Business Layer: Retrieving user by ID:', id);
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    console.log('👤 Business Layer: Retrieving user by username:', username);
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    console.log('👤 Business Layer: Creating new user');
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    console.log('✅ Business Layer: User created successfully');
    return user;
  }

  // Data Layer: Braces query management with EA layer logging
  async createBracesQuery(insertQuery: InsertBracesQuery): Promise<BracesQuery> {
    console.log('💾 Data Layer: Creating braces query');
    console.log('📝 Application Layer: Query content:', {
      queryLength: insertQuery.query?.length || 0,
      hasResponse: !!insertQuery.response,
      severity: insertQuery.severity,
      offline: insertQuery.offline
    });
    
    const id = randomUUID();
    const query: BracesQuery = {
      ...insertQuery,
      id,
      userId: insertQuery.userId || null,
      timestamp: new Date(),
    };
    
    this.bracesQueries.set(id, query);
    console.log('✅ Data Layer: Braces query stored successfully with ID:', id);
    
    return query;
  }

  async getBracesQuery(id: string): Promise<BracesQuery | undefined> {
    console.log('📖 Data Layer: Retrieving braces query by ID:', id);
    return this.bracesQueries.get(id);
  }

  async getBracesQueriesByUser(userId: string): Promise<BracesQuery[]> {
    console.log('📖 Data Layer: Retrieving braces queries for user:', userId);
    const userQueries = Array.from(this.bracesQueries.values()).filter(
      (query) => query.userId === userId,
    );
    console.log(`✅ Data Layer: Found ${userQueries.length} queries for user`);
    return userQueries.sort((a, b) => 
      (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    );
  }

  async getAllBracesQueries(): Promise<BracesQuery[]> {
    console.log('📖 Data Layer: Retrieving all braces queries');
    const allQueries = Array.from(this.bracesQueries.values());
    console.log(`✅ Data Layer: Retrieved ${allQueries.length} total queries`);
    return allQueries.sort((a, b) => 
      (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    );
  }

  async updateBracesQueryResponse(id: string, response: any): Promise<BracesQuery | undefined> {
    console.log('🔄 Application Layer: Updating query response for ID:', id);
    const query = this.bracesQueries.get(id);
    
    if (!query) {
      console.log('❌ Data Layer: Query not found for update');
      return undefined;
    }
    
    const updatedQuery = { ...query, response };
    this.bracesQueries.set(id, updatedQuery);
    console.log('✅ Application Layer: Query response updated successfully');
    
    return updatedQuery;
  }

  // Business Layer: Initialize demo data with South African cultural context
  private async initializeDemoData() {
    console.log('🇿🇦 Business Layer: Initializing South African cultural demo data');
    
    // Create demo user
    const demoUser = await this.createUser({
      username: 'demo-user',
      password: 'demo-password'
    });

    // Create sample queries with South African context
    const sampleQueries: InsertBracesQuery[] = [
      {
        userId: demoUser.id,
        query: 'Wire poking my cheek after eating biltong',
        response: {
          remedy: 'Apply orthodontic wax to the protruding wire. Clean your mouth gently, then roll a small piece of wax between your fingers and press it over the sharp area.',
          severity: 'low',
          culturalContext: 'Especially common after eating chewy foods like biltong or dried meat',
          aiAttribution: 'Generated using orthodontic knowledge base',
          disclaimer: 'This advice is for informational purposes only. Consult your orthodontist if pain persists.'
        },
        severity: 'low',
        offline: 'false',
        culturalContext: 'Biltong-related wire displacement'
      }
    ];

    for (const query of sampleQueries) {
      await this.createBracesQuery(query);
    }

    console.log('✅ Business Layer: Demo data initialized with cultural context');
  }
}

export const storage = new MemStorage();
console.log('🚀 Technology Layer: Storage instance created and exported');
