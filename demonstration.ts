import assert from "node:assert/strict";
import { registerUser } from "./domaine/utilisateur.ts";
import { BoiteMailMemoire } from "./infrastructure/bienvenue.ts";
import {
  creerRepository,
  MemoryUserRepository,
  MongoUserRepository,
  PostgresUserRepository,
} from "./infrastructure/fabrique-utilisateurs.ts";
import { RequeteHttpBuilder } from "./infrastructure/requete-http.ts";
import { creerStockageMemoire, JsonStorageAdapter, saveUser } from "./infrastructure/stockage.ts";

const valeurs = new Map<string, string>();
const stockageNavigateurSimule = {
  getItem: (key: string) => valeurs.get(key) ?? null,
  setItem: (key: string, value: string) => { valeurs.set(key, value); },
  removeItem: (key: string) => { valeurs.delete(key); },
};

const user = { id: 1, name: "Youness", email: "youness@example.com" };
for (const storage of [creerStockageMemoire(), new JsonStorageAdapter(stockageNavigateurSimule)]) {
  assert.equal(storage.get("user:1"), null);
  saveUser(storage, user);
  assert.deepEqual(storage.get("user:1"), user);
  storage.remove("user:1");
  assert.equal(storage.get("user:1"), null);
}

const postgres = creerRepository({
  env: "production",
  client: { async query(sql, values) {
    assert.match(sql, /INSERT INTO users/);
    assert.deepEqual(values, [user.id, user.name, user.email]);
  } },
});
assert.ok(postgres instanceof PostgresUserRepository);
await postgres.save(user);

const mongo = creerRepository({
  env: "development",
  collection: { async replaceOne(filter, value, options) {
    assert.deepEqual(filter, { id: user.id });
    assert.deepEqual(value, user);
    assert.equal(options.upsert, true);
  } },
});
assert.ok(mongo instanceof MongoUserRepository);
await mongo.save(user);

const requete = new RequeteHttpBuilder("https://example.com/users")
  .avecMethode("POST")
  .avecEntete("Accept", "application/json")
  .avecParametre("source", "demo")
  .avecJson({ id: user.id })
  .construire();
assert.equal(requete.method, "POST");
assert.equal(new URL(requete.url).searchParams.get("source"), "demo");
assert.equal(requete.headers.get("content-type"), "application/json");
assert.deepEqual(await requete.json(), { id: user.id });

const repository = creerRepository({ env: "test" });
assert.ok(repository instanceof MemoryUserRepository);
const mailer = new BoiteMailMemoire();
await registerUser({ ...user, name: " Youness " }, { repository, mailer });
assert.deepEqual(repository.lire(user.id), user);
assert.equal(mailer.messages[0]?.to, user.email);
await assert.rejects(registerUser(user, {
  repository: { async save() { throw new Error("Stockage indisponible"); } },
  mailer,
}), /Stockage indisponible/);
assert.equal(mailer.messages.length, 1);
console.log("Tous les exercices ont été vérifiés.");
