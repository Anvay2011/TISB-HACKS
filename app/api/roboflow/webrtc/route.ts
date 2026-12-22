import { InferenceHTTPClient, WorkflowError } from "@roboflow/inference-sdk";

// Starts the fire-detection stream. The Roboflow key stays on the server, and
// the workflow is fixed here so this route can't be used to run anything else.
export async function POST(req: Request) {
  const apiKey = process.env.ROBOFLOW_API_KEY;
  if (!apiKey) {
    return Response.json(
      { message: "ROBOFLOW_API_KEY is not set" },
      { status: 500 },
    );
  }

  try {
    const { offer, wrtcParams } = await req.json();
    const client = InferenceHTTPClient.init({
      apiKey,
      serverUrl: "https://serverless.roboflow.com",
    });
    const answer = await client.initializeWebrtcWorker({
      offer,
      workspaceName: "namanb",
      workflowId: "crisisnet-hf-model",
      config: {
        streamOutputNames: ["output_image"],
        dataOutputNames: ["predictions"],
        iceServers: wrtcParams?.iceServers,
        processingTimeout: 600,
        requestedPlan: "webrtc-gpu-medium",
        requestedRegion: "ap",
      },
    });
    return Response.json(answer);
  } catch (err) {
    if (err instanceof WorkflowError) {
      return Response.json(err.errorData, { status: err.statusCode });
    }
    console.error("Failed to start the fire-detection stream:", err);
    return Response.json(
      { message: "Could not start the fire-detection stream" },
      { status: 500 },
    );
  }
}
