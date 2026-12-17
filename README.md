# Gesture TV Studio

[دليل التثبيت والاستخدام بالعربية](README.ar.md) · [Privacy and dependencies](docs/privacy.md)

Present an Arabic sales report with your hands. Point to show weekly orders, lift two fingers to bring up a map, then move your hands apart to reveal how much changed. The browser runs hand tracking locally. You can try the entire sequence with the camera off.

![An illustrated pointing hand controls a chart of four weeks of sample orders in an Arabic studio](docs/preview.png)

## Why use it?

A teacher can explain **why 400 extra orders means 50% growth** without leaving the camera to advance slides. A presenter can rehearse with a video file, change the example, and record the graphics for a later voice-over. The interface and on-screen text are in Arabic.

The included report is an editable teaching example. It uses four weekly counts and an illustrative city split. The app responds to visible hands. It has no speech recognition, microphone capture or live-streaming service.

## Install and start

You need [Node.js](https://nodejs.org/) 22 or newer with npm and a current desktop version of Google Chrome. No account, API key, Python or GPU setup is required.

1. On GitHub, choose **Code → Download ZIP** and extract it. Or clone the repository with Git.
2. Open a terminal in the extracted folder containing `package.json`. On Windows, you can open the folder in File Explorer, type `cmd` in its address bar and press Enter.
3. Run these commands, one at a time.

```sh
npm ci --ignore-scripts
npm start
```

4. Open the address printed in the terminal, normally [http://127.0.0.1:8787/](http://127.0.0.1:8787/). If the port is busy, the app prints a different port. Keep the terminal open.

The first install needs internet access. The first start downloads a 7.8 MB hand model from Google Storage and verifies its SHA-256 checksum. Later starts work offline while the installed dependencies and model are present. Press **Ctrl+C** in the terminal to stop the server. Run `npm start` to return.

## Try it in a minute

1. **Watch the guide.** The default **عرض تجريبي** plays a 16-second simulation with drawn hands. Press **1–4** to jump to a scene. The camera stays off.
2. **Change a number.** Open **تعديل الأرقام**, change week four from 1,200 to 1,000, then choose **تطبيق الأرقام**. Press **4**. The increase becomes 25% instead of 50%. Use **استعادة المثال** and apply to reset.
3. **Use your hands.** Choose **تشغيل الكاميرا** and grant video access, or **فيديو من جهازك** to select a video that shows hands. Sit centered with your hands at chest level. Hold each gesture for a moment with good light on your fingers.

| Show the camera | What appears | Shortcut |
| --- | --- | --- |
| One index finger | A chart of the four weeks | 1 |
| Index and middle fingers on one hand | A map that moves with your hand | 2 |
| Two hands, then move them apart | Weeks one and four with the difference between your hands | 3 |
| One open hand, then spread your thumb and index finger | A percentage gauge that grows with the gesture | 4 |

**Two visible hands take priority.** Keep the other hand outside the frame for a one-hand cue. If you like to talk with both hands, select a scene or use its number key to lock it. Click **تلقائي** to resume automatic switching. Put your hands out of view to clear automatic graphics.

## Record a take

Use **الرسومات** to toggle overlays. Click **تسجيل بلا صوت**, perform the sequence, then **إيقاف وحفظ**. The browser saves only the 1920 × 1080 program canvas, without the controls or audio. The format is MP4 or WebM depending on browser support. Add narration separately. Click **إغلاق الكاميرا** when done.

The example starts at 800 orders and ends at 1,200. The difference is 400, so the increase is 400 ÷ 800 = 50%. The map always estimates the final week's distribution across Riyadh (45%), Dubai (35%) and Cairo (20%), with rounding. The sample label stays visible after edits. Reloading resets the values.

## Troubleshooting

| Symptom | Try this |
| --- | --- |
| No hand reactions | Switch from the animated guide to camera or video. Select **تلقائي** and make sure graphics are visible. |
| Camera denied or busy | Check Chrome's camera permission for the address in your terminal, close other camera apps and try again. You can still use video files. |
| Face or hands cropped | Move farther back and stay in the middle. The camera is mirrored. Wide videos are cropped at the sides to leave space for graphics. |
| Local video won't open | Try an H.264 MP4 that Chrome can play directly. |
| First start fails | Check `node --version`, run the install command again and allow access to npm and Google Storage. Run `npm run setup` to retry the verified model download. |
| Blank page | Use the printed HTTP address. Opening the HTML file directly skips the asset server. |

## For developers

Run `npm test` after installing dependencies. The tests use synthetic hand joints, check the example math and exercise the loopback server. They never request camera access.

- [Gesture rules, sample counts and city allocation](web/motion.mjs)
- [Scene rendering and city coordinates](web/graphics.mjs)
- [Illustrated demo](web/demo.mjs)
- [Source switching, camera tracking and recording](web/app.mjs)
- [Local server](serve.mjs) and [model integrity check](model.mjs)

See [how local processing works](docs/privacy.md) before using real recordings.
