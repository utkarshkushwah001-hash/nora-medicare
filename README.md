# Nora Health

Nora Health is an educational Windows demo. A local [Qwen2.5 1.5B Instruct model](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) generates conversational replies through [llama.cpp](https://github.com/ggml-org/llama.cpp/releases/tag/b13550). It requires no API key or paid inference service. It can make mistakes and is not clinically validated.

## Start Nora

Double-click **Start Nora Health.cmd** or run `python start.py` with Python 3.12 on Windows x64. Allow a few seconds for the model to load. Use the browser tab opened by the launcher. Keep its terminal open and press Ctrl+C to stop the app and model.

The local-ai folder contains the model and runtime. If they are missing on a fresh copy, run **python fetch_ai.py** once with an internet connection. This downloads roughly 1.15 GB and checks SHA-256 before installing. The model and runtime are excluded from Git. The prescription reader operates separately.

## How chat works

- **Nora · Local AI** identifies generated replies. The model sees the current message, up to six previous exchanges, a short symptom summary and relevant built-in guidance. Recap uses structured symptom and medicine notes. Reset clears the conversation in the page.
- **Nora · Built-in guidance** identifies fallback replies. Emergency, urgent and recognized medicine requests use the built-in pathways. Filters cannot detect every dangerous symptom or inaccurate answer. Reference links support the underlying guidance and do not validate every generated sentence.
- Starting another message while the model is thinking displays built-in guidance for the previous turn. The app ignores late answers after reset.
- Test with **node chat.test.cjs**, **node conversation.test.cjs** and **python test_local_ai.py** (Chrome required). Use **python test_local_ai.py --offline** to check fallback.

## Optional cloud comparison

**Start Nora Health with Groq option.cmd** enables an optional button before the first message. Choose **Use Groq for this chat** and confirm to send messages, recent replies and symptom notes to Groq. Use only fictional scenarios. New chat switches back to local processing. The app reads provider settings from the original Nora configuration or NORA_MODEL_CONFIG. The key stays on the server. Provider quotas or costs may apply. The standard launcher refuses cloud routes.

## Voice chat

In **Care chat**, choose **Voice chat**. Use **Start on-device** if an English speech pack is available, or install the pack when offered. **Use browser speech service** may send microphone audio to your browser’s speech provider. Choose it only if you’re comfortable sharing that audio. Allow microphone access when your browser asks.

Talk, then pause. Nora shows the transcript in chat, reads the reply using an available on-device English voice, and listens again. Use **Stop voice** at any time. The microphone pauses while Nora is speaking and stops when you leave the chat or when Nora gives urgent guidance. If speech recognition or an on-device English voice is unavailable, you can keep typing. Review the transcript if a medicine or symptom seems misheard.

## PBL demo

- Start in **Care chat**. Select **I feel unwell**, describe a symptom such as a mild cough, and tell Nora when it started. Or select **I’m feeling low** and answer Nora’s follow-up about how long you’ve been feeling that way.
- Open **Prescription reader** and choose **Try a sample image**. Use **Rotate 90° and reread** for sideways photos or **Reread with higher contrast** for faint print. For blue pen on a preprinted form, try **Enhance blue ink and reread**. This isolates colored strokes and can hide black print, so compare with the original photo. To isolate handwriting, choose an area under **Handwriting area** and select **Read handwriting area**. The OCR draft marks low-confidence words as [unclear] and flags readable numbers for review. The reader can miss complete lines. Check the recognized names before selecting **Explain medicines**. Ask a pharmacist or the prescriber to clarify unclear entries. **Load sample** fills the field directly for a text-only demo.
- Return to chat and send “I have chest pain and trouble breathing” to show the emergency guidance branch. You can also open **Urgent help** from any tab.

Use sample data for the class presentation. The demo can miss urgent symptoms and OCR can misread or omit prescription entries, especially in handwriting. A pharmacist can verify the medicine, strength and instructions. Seek immediate human help for an emergency.

## Files and data

- `dist/index.html` and `dist/style.css` contain the interface.
- `dist/app.js` handles the chat, image reading and navigation. `dist/voice.js` handles the microphone and spoken replies.
- `dist/engine.js` contains the medicine information, source links and chat rules.
- `dist/ocr/` contains [Tesseract.js 6.0.1](https://github.com/naptha/tesseract.js/tree/v6.0.1), its [6.0.0 WebAssembly core](https://github.com/naptha/tesseract.js-core), and the bundled [English model](https://www.npmjs.com/package/@tesseract.js-data/eng/v/1.0.0). Tesseract and the language model are Apache-2.0 licensed. Model distribution is documented by the [Tesseract.js data project](https://github.com/naptha/tessdata).
- The Python server and inference process listen on loopback. The default launcher processes typed chat locally. No transcript is deliberately saved. Model context can remain in memory while the server is running. Browser voice services may transmit audio if selected.


## Local vision and chat upgrade

Run `python fetch_ai.py --vision` from the project folder to install the text model, llama.cpp and [SmolVLM 500M Q8](https://huggingface.co/ggml-org/SmolVLM-500M-Instruct-GGUF) with its projector. The two additional files total about 546 MB. Their SHA-256 checksums are pinned in the installer. No extra Python packages are required. Set GROQ_API_KEY and optionally GROQ_MODEL in the server environment for the optional Groq launcher. Never put credentials in dist.

Use **Cross-check with local vision** after OCR. The browser resizes the displayed crop and sends a JPEG only to the loopback Python server. A separate temporary model process reads it. The UI displays matching lines only. Agreement can still be wrong. Low quality handwriting may yield no matches. Try a sharper crop or ask the pharmacist. Never use this tool to choose doses. Reports and labels are treated as text. There is no lab interpretation or diagnosis from images.

Review every field before choosing **Explain medicines**. The parser shows literal units, common English schedules, durations and meal instructions on the same line. It skips marked uncertain lines and does not infer missing instructions or decode shorthand. Ask “What was on my prescription?” in Care chat for the supported names. Editing or replacing the draft clears the link. New chat clears the reader and visible chat together. Clear the chat as well if you want to remove previously displayed replies.

The 23-entry library provides educational information. It cannot rule out interactions or establish individual suitability. Safety rules and linked educational content constrain model generation. Language coverage varies. Common Hindi and Roman Hindi symptoms have fallback support, some warnings and questions remain in English. Model output and urgent detection need human review. This educational demo is not clinically validated.

Additional tests require Node.js and Chrome. Run `node health.test.cjs` and `python test_local_ai.py --vision`. The latter uses a temporary Chrome profile and synthetic image. It checks recognition, review, local vision response, chat recall and reset. It does not measure handwriting accuracy. Never commit patient examples, model weights, Chrome profiles or keys.
