import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpClient, HttpError } from "../src/http/http-client";

describe("Client HTTP", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("envoie une requete GET et lit le JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ name: "Alice" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(new HttpClient().get<{ name: string }>("/users/1")).resolves.toEqual({ name: "Alice" });
    expect(fetchMock).toHaveBeenCalledWith("/users/1", expect.objectContaining({ method: "GET" }));
  });

  it("supporte POST, PUT et DELETE", async () => {
    // Une requete fetch retourne toujours une nouvelle Response.
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response("{}", { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);
    const client = new HttpClient();
    await client.post("/todos", { title: "A" });
    await client.put("/todos/1", { title: "B" });
    await client.delete("/todos/1");
    expect(fetchMock.mock.calls.map((call) => call[1]?.method)).toEqual(["POST", "PUT", "DELETE"]);
  });

  it("transforme une reponse invalide en HttpError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404 })));
    await expect(new HttpClient().get("/inconnu"))
      .rejects.toMatchObject({ status: 404 });
  });
});
