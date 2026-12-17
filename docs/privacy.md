# What stays on the device

[English setup](../README.md) · [دليل الاستخدام](../README.ar.md)

## Installation

npm retrieves the three locked dependencies from the public npm registry. The first start downloads the [versioned hand model](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) from Google Storage. These are ordinary internet requests, so those providers receive connection information such as the requesting IP address. Setup requires no camera, footage, account or API key.

[The installer](../model.mjs) checks the model's SHA-256 digest before saving it to `.cache/hand_landmarker.task` and checks it again on startup. If verification fails, startup stops before serving the model. The npm lockfile records package integrity hashes. The installation instructions disable package lifecycle scripts.

## In the browser

| Mode | Input and retention |
| --- | --- |
| Rehearsal | An animation calculated from elapsed time. The drawn hands use no recordings, landmarks or camera input. |
| Local video | A browser object URL reads the selected file. The video stays on the device. The app revokes the URL when changing sources. |
| Camera | Video is requested after the camera button is selected. Switching sources or leaving the page stops the camera tracks. The microphone is disabled. |
| Recording | The canvas stream is buffered in memory and saved through the browser when you stop or change sources. The recording can include your face, surroundings and edited numbers. |
| Report | Edits and tracked points live in page memory. Reloading resets the report. |

The [server](../serve.mjs) listens on the loopback address and accepts only GET and HEAD on specific asset paths. It has no upload, analytics, login or video storage endpoint. The browser loads the font, model, map, scripts and WebAssembly locally. No third-party scripts are requested by the page during use.

If you plan to keep recordings private, check whether your browser's download folder syncs to a cloud drive. Closing the page does not remove files you saved. The app does not control extensions, screen recorders or operating-system backups.

## Components

| Component | Purpose | Upstream |
| --- | --- | --- |
| MediaPipe Tasks Vision | Hand landmarks in the browser | [Package and Apache-2.0 notice](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304) |
| Hand Landmarker model | Detection and joint positions | [Model information](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) |
| Almarai | Arabic and Latin type | [Fontsource, OFL-1.1](https://www.npmjs.com/package/@fontsource/almarai/v/5.2.5) |
| World Atlas | Country outlines from Natural Earth | [world-atlas, ISC](https://www.npmjs.com/package/world-atlas/v/2.0.2) |

These packages and model weights are installed locally. The repository includes source code, documentation, synthetic tests and a screenshot of the generated guide.
