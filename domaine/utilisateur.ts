export interface User {
  readonly id: number;
  readonly name: string;
  readonly email: string;
}

export interface UserRepository {
  save(user: User): Promise<void>;
}

export interface WelcomeMailer {
  sendWelcome(user: User): Promise<void>;
}

export async function registerUser(
  input: User,
  { repository, mailer }: { repository: UserRepository; mailer: WelcomeMailer },
): Promise<User> {
  const user: User = { id: input.id, name: input.name.trim(), email: input.email.trim() };
  if (!user.name || !user.email) {
    throw new Error("Le nom et l’adresse e-mail sont requis.");
  }
  await repository.save(user);
  await mailer.sendWelcome(user);
  return user;
}
