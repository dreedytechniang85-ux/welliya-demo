export async function getAssureData() {
  const res = await fetch("/api/assure/data", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  if (!res.ok) {
    throw new Error(data.error || "Erreur chargement espace assuré");
  }

  return data;
}
