import type { User, WelcomeMailer } from "../domaine/utilisateur.ts";

export class BoiteMailMemoire implements WelcomeMailer {
  readonly messages: { to: string; subject: string; text: string }[] = [];

  async sendWelcome(user: User): Promise<void> {
    this.messages.push({
      to: user.email,
      subject: "Bienvenue !",
      text: `Bonjour ${user.name}, bienvenue !`,
    });
  }
}
