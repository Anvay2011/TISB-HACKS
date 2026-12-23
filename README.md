> **About this fork.** This is my copy of team 404_NAME_NOT_FOUND's 5-day build for **TISB Hacks 2026**, made with Naman Bansal. The original is [TISBHACKS2026/404_NAME_NOT_FOUND](https://github.com/TISBHACKS2026/404_NAME_NOT_FOUND).
>
> **Result:** 1st place, senior category (₹25,000 prize).
>
> **My part:** half of the software, and all of the hardware: the ESP32 sensor node that sends data to the app (`hardware/sending_data_via_esp.ino`).

# CrisisNet: fire detection that warns people automatically

CrisisNet watches a space with low-cost sensors and a camera. When it confirms a fire, it posts a public alert with a photo and a map to Bluesky, then answers people's questions under that post using live sensor data.

▶️ **[Watch the demo](https://youtu.be/Zll_FC7ZKtM)**

![Dashboard during the demo: a flame near the sensors trips the temperature threshold, the webcam turns on and the model detects fire](docs/images/dashboard_fire_detected.jpg)

| The hardware | The automatic Bluesky alert | AI reply to a comment |
|---|---|---|
| <img src="docs/images/hardware.jpg" width="300" alt="ESP32 and sensors wired on a breadboard"> | <img src="docs/images/bluesky_alert.jpg" width="260" alt="Bluesky FIRE ALERT post with webcam photo and map"> | <img src="docs/images/bluesky_ai_reply.jpg" width="300" alt="CrisisNet account replying to 'where did this happen?'"> |

<sub>Stills from our demo videos, 6–7 February 2026.</sub>

## How it works

```
ESP32 sensor node ──HTTP every 5 s───► Next.js dashboard ──temperature ≥ 40 °C──► webcam + fire-detection model (Roboflow)
  DHT11, MQ-2, MQ-135, BNO055                                                            │ fire seen
                                                                                         ▼
                              Bluesky post: "FIRE ALERT", webcam photo, map of the area, Google Maps link
                                                                                         │
                              AI replies to comments for 10 minutes, using the live sensor readings
```

1. **Sense.** An ESP32 reads temperature (DHT11), smoke and gas (MQ-2), air quality (MQ-135) and orientation and motion (BNO055 IMU), and sends them to the app over Wi-Fi every 5 seconds (after a 20-second warm-up for the gas sensors).
2. **Watch.** The dashboard shows the readings live. Once the temperature reaches 40 °C, it switches on the webcam and streams it to a fine-tuned fire-detection model through a Roboflow workflow (WebRTC).
3. **Alert.** When the model sees fire, the app posts to Bluesky with the webcam frame and a Geoapify map of a 50 km circle around the device's location.
4. **Answer.** For the next 10 minutes the app checks replies to the alert every 5 seconds and answers each one with a language model (`gpt-oss-120b` on Groq), given the current sensor data and location.

## Hardware

| Part | Measures |
|---|---|
| ESP32 | Reads the sensors, posts JSON to `/api/sensors` |
| DHT11 | Temperature |
| MQ-2 | Smoke and flammable gas |
| MQ-135 | Air quality |
| BNO055 | Orientation, acceleration, gyro, temperature |

Firmware: [`hardware/sending_data_via_esp.ino`](hardware/sending_data_via_esp.ino). Set your Wi-Fi name and password and the dashboard's address (`serverUrl`) before flashing.

| Sensor | ESP32 pin |
|---|---|
| DHT11 data | GPIO 4 |
| MQ-2 analog out | GPIO 34 |
| MQ-135 analog out | GPIO 35 |
| BNO055 SDA / SCL (address 0x28) | GPIO 21 / GPIO 22 |

Arduino libraries: **Adafruit BNO055**, **Adafruit Unified Sensor** and **DHT11** (by Dhruba Saha).

The sketch turns off the ESP32's brownout detector, so a weak supply no longer resets the board but can make it misbehave instead. Power it from a supply that can also run the heaters in the two MQ sensors.

## Tech stack

Next.js, React, Tailwind and shadcn/ui · Roboflow Inference SDK (WebRTC stream to a fine-tuned workflow) · Bluesky AT Protocol (`@atproto/api`) · Geoapify static maps · Vercel AI SDK with Groq.

## API

| Route | Purpose |
|---|---|
| `POST /api/sensors`, `GET /api/sensors` | Receive and return the latest sensor readings |
| `POST /api/roboflow/webrtc`, `GET /api/roboflow/turn-config` | Start the fire-detection stream without exposing the key |
| `POST /api/fire-detection` | Post the alert to Bluesky and start answering replies |
| `POST /api/bluesky-comments` | Answer new replies to the alert |

## Run it

```bash
npm install            # or: bun install
cp .env.example .env   # add your keys (below)
npm run dev            # http://localhost:3000
```

| Variable | For |
|---|---|
| `ROBOFLOW_API_KEY` | Fire-detection model (stays on the server) |
| `BLUESKY_IDENTIFIER`, `BLUESKY_PASSWORD` | The account that posts alerts (use an app password) |
| `GEOAPIFY_API_KEY` | Map image |
| `GROQ_API_KEY` | Reply bot |
| `NEXT_PUBLIC_BASE_URL` | Optional: where the reply bot reads the sensors (default `http://localhost:3000`) |

- **Fire-detection model:** the workflow `crisisnet-hf-model` belongs to Naman's Roboflow workspace (`namanb`), so your key can't run it. Make your own Roboflow workflow with outputs named `output_image` and `predictions` and a class called `fire`, then put its workspace and workflow names in `app/api/roboflow/webrtc/route.ts` and `components/crisis-dashboard.tsx`.
- **Port:** keep the app on port 3000. The timer that checks for replies (`lib/bluesky-comments-poller.ts`) always calls `http://localhost:3000`.

## Build log (5 days)

| Day | Work |
|---|---|
| 1 | Idea, Next.js app with a custom shadcn/ui theme |
| 2 | Fine-tuned the fire-detection model and connected it to the app over WebRTC |
| 3 | Bluesky posts with images, camera integration, ESP32 sensor data, camera turns on from sensor data |
| 4 | Map image in the alert; feature-complete |
| 5 | AI reply bot, final polish |

## Team

Team **404_NAME_NOT_FOUND**: Naman Bansal and Anvay Varshney. We split the software between us, and Anvay built the hardware.

## Licence

MIT, see [LICENSE](LICENSE).
