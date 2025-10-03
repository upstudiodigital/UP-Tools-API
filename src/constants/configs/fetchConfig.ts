
export const api = async ({
  baseURL,
  method,
  endpoint,
  data,
  contentType,
  authorization,
}: {
  baseURL?: string;
  method: string;
  endpoint: string;
  data?: string;
  contentType?: string | null;
  authorization?: string | null;
}) => {

  const response = await fetch(
    `${baseURL ?? process.env.PAGBANK_URL}${endpoint}`,
    {
      method: method ?? "POST",
      headers: {
        "Content-Type": contentType ?? "application/json",
        ...(authorization && { Authorization: authorization }),
      },
      body: data ?? null,
    
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  return response.json();
};
