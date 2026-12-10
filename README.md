# Nora Health

Nora Health is a browser-based PBL demo inspired by Nora’s guest chat. It explains common uses and selected precautions for medicines, reads English prescription images, and offers general next steps for a few symptom categories. The chat uses explicit rules and a curated medicine list.

## Run on your computer

Extract the ZIP, then double-click **Start Nora Health.cmd** on Windows with Python 3 installed. It opens the app in your default browser. Keep the terminal open while using the app.

To start the local server manually, run this from the extracted folder:

```powershell
py -3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [Nora Health](http://127.0.0.1:8765). If your Python command is `python`, substitute it for `py -3`. Keep the terminal open while using the app. The web server is needed for the OCR worker to load. Once these files are on the computer, the chat and OCR can run without internet access. The reference links require internet access.

## Voice chat

In **Care chat**, choose **Voice chat**. Use **Start on-device** if an English speech pack is available, or install the pack when offered. **Use browser speech service** may send microphone audio to your browser’s speech provider. Choose it only if you’re comfortable sharing that audio. Allow microphone access when your browser asks.

Talk, then pause. Nora shows the transcript in chat, reads the reply using an available on-device English voice, and listens again. Use **Stop voice** at any time. The microphone pauses while Nora is speaking and stops when you leave the chat or when Nora gives urgent guidance. If speech recognition or an on-device English voice is unavailable, you can keep typing. Review the transcript if a medicine or symptom seems misheard.

## PBL demo

- Start in **Care chat**. Select **I feel unwell**, describe a symptom such as a mild cough, and tell Nora when it started. Or select **I’m feeling low** and answer Nora’s follow-up about how long you’ve been feeling that way.
- Open **Prescription reader** and choose **Try a sample image**. Review the extracted medicine names, then select **Explain medicines**. **Load sample** fills the field directly for a text-only demo.
- Return to chat and send “I have chest pain and trouble breathing” to show the emergency guidance branch. You can also open **Urgent help** from any tab.

Use sample data for the class presentation. The demo can miss urgent symptoms and OCR can misread or omit prescription entries, especially in handwriting. A pharmacist can verify the medicine, strength and instructions. Seek immediate human help for an emergency.

## Files and data

- `dist/index.html` and `dist/style.css` contain the interface.
- `dist/app.js` handles the chat, image reading and navigation. `dist/voice.js` handles the microphone and spoken replies.
- `dist/engine.js` contains the medicine information, source links and chat rules.
- `dist/ocr/` contains [Tesseract.js 6.0.1](https://github.com/naptha/tesseract.js/tree/v6.0.1), its [6.0.0 WebAssembly core](https://github.com/naptha/tesseract.js-core), and the bundled [English model](https://www.npmjs.com/package/@tesseract.js-data/eng/v/1.0.0). Tesseract and the language model are Apache-2.0 licensed. Model distribution is documented by the [Tesseract.js data project](https://github.com/naptha/tessdata).
- The app has no account, application server, analytics or saved chat history. Photos and typed messages remain in the browser page. Voice audio may be handled by the browser’s speech provider if that option is selected. The original Nora project is a separate app.
