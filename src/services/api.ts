import type { ArtworkApiResponse } from "../types/artwork";
const BASE_URL="https://api.artic.edu/api/v1/artworks"

export async function fetchArtworks(
  page: number,
  limit: number
): Promise<ArtworkApiResponse> {
  const response = await fetch(
    `${BASE_URL}?page=${page}&limit=${limit}`
  );
  if (!response.ok) {
    throw new Error("failed to fetch");
  }
  const data: ArtworkApiResponse = await response.json();
  return data;
}
