import { InferenceHTTPClient } from "@roboflow/inference-sdk";

// Relay servers that help the camera stream get through firewalls.
export async function GET() {
  const apiKey = process.env.ROBOFLOW_API_KEY;
  if (!apiKey) return Response.json({ iceServers: null });

  const client = InferenceHTTPClient.init({ apiKey });
  return Response.json({ iceServers: await client.fetchTurnConfig() });
}
