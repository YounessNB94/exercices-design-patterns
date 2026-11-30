import type { User, UserRepository } from "../domaine/utilisateur.ts";

interface PostgresClient {
  query(sql: string, values: readonly unknown[]): Promise<unknown>;
}

interface MongoCollection {
  replaceOne(filter: { id: number }, user: User, options: { upsert: boolean }): Promise<unknown>;
}

export class PostgresUserRepository implements UserRepository {
  private readonly client: PostgresClient;

  constructor(client: PostgresClient) {
    this.client = client;
  }

  async save(user: User): Promise<void> {
    await this.client.query(
      "INSERT INTO users (id, name, email) VALUES ($1, $2, $3) " +
      "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email",
      [user.id, user.name, user.email],
    );
  }
}

export class MongoUserRepository implements UserRepository {
  private readonly collection: MongoCollection;

  constructor(collection: MongoCollection) {
    this.collection = collection;
  }

  async save(user: User): Promise<void> {
    await this.collection.replaceOne({ id: user.id }, user, { upsert: true });
  }
}

export class MemoryUserRepository implements UserRepository {
  private readonly users = new Map<number, User>();

  async save(user: User): Promise<void> {
    this.users.set(user.id, { ...user });
  }

  lire(id: number): User | undefined {
    const user = this.users.get(id);
    return user && { ...user };
  }
}

type Configuration =
  | { env: "production"; client: PostgresClient }
  | { env: "development"; collection: MongoCollection }
  | { env: "test" };

export function creerRepository(config: Configuration): UserRepository {
  switch (config.env) {
    case "production": return new PostgresUserRepository(config.client);
    case "development": return new MongoUserRepository(config.collection);
    case "test": return new MemoryUserRepository();
  }
}
