export class RequeteHttpBuilder {
  private method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET";
  private readonly url: URL;
  private readonly headers = new Headers();
  private body?: string;

  constructor(url: string) {
    this.url = new URL(url);
  }

  avecMethode(method: RequeteHttpBuilder["method"]): this {
    this.method = method;
    return this;
  }

  avecEntete(name: string, value: string): this {
    this.headers.set(name, value);
    return this;
  }

  avecParametre(name: string, value: string): this {
    this.url.searchParams.set(name, value);
    return this;
  }

  avecJson(value: unknown): this {
    const body = JSON.stringify(value);
    if (body === undefined) throw new TypeError("Corps non sérialisable en JSON.");
    this.body = body;
    return this.avecEntete("Content-Type", "application/json");
  }

  construire(): Request {
    return new Request(this.url, {
      method: this.method,
      headers: this.headers,
      body: this.body,
    });
  }
}
