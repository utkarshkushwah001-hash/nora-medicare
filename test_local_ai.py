"""Run python test_local_ai.py for a Chrome smoke test with fictional prompts."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import threading
import time
import sys

from start import Handler, Model, ROOT, ThreadingHTTPServer, partial


class SmokeHandler(Handler):
    def do_GET(self):
        if self.path.split('?')[0]!='/demo':
            return super().do_GET()
        page=(ROOT/'dist/index.html').read_text(encoding='utf8')
        page += """<script>
        window.addEventListener('load',async()=>{
          const out=[]; window.raw=[]; const original=window.fetch; window.fetch=async(...args)=>{const r=await original(...args);if(args[0]==="/chat" && r.ok)window.raw.push((await r.clone().json()).answer);return r;};
          try {
            if (location.search.includes("groq")) {
              const button=document.getElementById('enable-cloud');
              window.confirm=()=>false;
              button.click();
              if (cloudEnabled) throw Error('Cancel failed');
              window.confirm=()=>true;
              button.click();
              if (!cloudEnabled) throw Error('Consent failed');
            }
            for (const prompt of ["My eyes hurt after studying all day", "They're itchy too. What should I avoid?",
                        "Summarize our conversation","What is cetirizine used for?", "I can't breathe"]) {
              await send(prompt);
              out.push(document.getElementById('messages').lastChild.innerText);
            }
            window.confirm=()=>true;
            document.getElementById('reset').click();
            if (cloudEnabled) throw Error('Reset failed');
            await send('Summarize our conversation');
            out.push(document.getElementById('messages').lastChild.innerText);
            // Exercise sensitive context and an unavailable API with fictional inputs.
            document.getElementById('reset').click();
            const previousFetch = window.fetch;
            let failedCalls = 0;
            window.fetch = (url, options) => {
              if (url === '/chat') { failedCalls++; return Promise.resolve(new Response('', {status:503})); }
              return previousFetch(url, options);
            };
            await send('My period is late');
            await send('What now?');
            const sensitiveText = document.getElementById('messages').lastChild.innerText;
            if (!/clinician|doctor|healthcare/i.test(sensitiveText)) throw Error('Sensitive follow-up lost referral');
            await send('My eyes hurt after studying all day');
            if (!failedCalls || !document.getElementById('messages').lastChild.innerText.trim())
              throw Error('API failure did not yield a fallback');
            window.fetch = previousFetch;
            document.getElementById('reset').click();
            const fetchBeforeFever = window.fetch;
            window.fetch = (url, options) => url === "/chat"
              ? Promise.resolve(new Response(JSON.stringify({
                  answer:"It sounds like you might have a fever. How can I assist you further?"
                })))
              : fetchBeforeFever(url, options);
            const fever = await send("I feel feverish");
            if (fever.ai || !fever.question.includes("temperature"))
              throw Error("Generic offer replaced the fever follow-up");
            window.fetch = fetchBeforeFever;
            document.getElementById("reset").click();
            // Hold a synthetic model request and deliver its reply after an emergency.
            const fetchBeforeRace = window.fetch;
            let request, release, calls = 0;

            window.fetch = (url, options) => {
              if (url !== "/chat") return fetchBeforeRace(url, options);
              calls++;
              request = options;
              return new Promise(resolve => { release = resolve; });
            };
            const waiting = send("My eyes hurt after studying all day");
            if (!request) throw Error("Synthetic model request did not start");
            const emergency = await send("I cannot breathe");
            if (emergency.type !== "emergency" || !request.signal.aborted || calls !== 1)
              throw Error("Emergency did not bypass and cancel pending generation");
            const snapshot = document.getElementById("messages").innerText;
            release(new Response(JSON.stringify({answer:"When did the pain start?"})));
            await waiting;
            if (document.getElementById("messages").innerText !== snapshot ||
                !snapshot.includes("Call your local emergency number"))
              throw Error("Late model reply altered the emergency conversation");
            window.fetch = fetchBeforeRace;
            $("#reset").click();
            if (location.search.includes("vision")) {
              for (const text of ["मुझे बुखार है","कल से","mujhe khansi hai","what about breakfast?"]) {
                const reply=await send(text);
                if (text==="मुझे बुखार है" && !/बुखार में आराम/.test(reply.body)) throw Error("No Hindi reply");
                if (text==="mujhe khansi hai" && !/khansi/i.test(reply.body)) throw Error("No Hinglish reply");
                if (!reply.body || !reply.followUp.history.turns.length) throw Error("Missing conversation");
              }
              $("#reset").click();
            }
            const sample=make("canvas");
            sample.width=1100; sample.height=240;
            const c=sample.getContext("2d");
            c.fillStyle="white"; c.fillRect(0,0,1100,240);
            c.fillStyle="black"; c.font="44px Arial";
            c.fillText("Paracetamol 500 mg once daily for 3 days",30,120);
            await readImage(await new Promise(resolve=>sample.toBlob(resolve)));
            if (!/paracetamol/i.test(rxText.value)) throw Error("Printed OCR: "+ocrStatus.textContent);
            $("#rx-submit").click();
            if (reviewed) throw Error("Review bypass");
            if (location.search.includes("vision")) {
              await visionButton.onclick();
              if (!visionNote.textContent) throw Error("Vision did not run");
              if (!/matching lines|Both readers/.test(visionNote.textContent)) throw Error(visionNote.textContent);
            }
            rxConfirm.checked=true;
            $("#rx-submit").click();
            if (!rxResult.textContent.includes("Frequency") || !rxResult.textContent.includes("Duration")) throw Error(rxResult.textContent);
            const recap=await send("What was on my prescription?");
            if (!/paracetamol/i.test(recap.body)) throw Error("No prescription context");
            $("#reset").click();
            if (reviewed || photo || rxText.value || context) throw Error("Clear failed");
          } catch(e) {out.push(String(e))}
          await fetch('/results',{method:'POST',body:JSON.stringify({out,raw:window.raw})});
        });
        </script>"""
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(page.encode())

    def do_POST(self):
        if self.path!='/results':
            return super().do_POST()
        report=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        print(ascii(report['raw']))
        self.server.results=report['out']
        self.send_response(204)
        self.end_headers()
        self.server.finished.set()


def main():
    offline='--offline' in sys.argv
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SmokeHandler,directory=str(ROOT/'dist'))) as server:
        server.cloud='--groq' in sys.argv
        server.model=Model()
        server.finished=threading.Event()
        server.results=[]
        try:
            if not offline and not server.cloud:
                server.model.start()
                assert server.model.process
                for _ in range(60):
                    if server.model.process.poll() is not None:
                        raise RuntimeError('Model stopped')
                    try:
                        with server.model.http.open(server.model.url.split('/v1/')[0]+'/health', timeout=1):
                            break
                    except OSError:
                        time.sleep(1)
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with tempfile.TemporaryDirectory(dir=ROOT,ignore_cleanup_errors=True) as profile:
                chrome=Path(os.environ.get('NORA_TEST_BROWSER', 'C:/Program Files/Google/Chrome/Application/chrome.exe'))
                proc=subprocess.Popen([str(chrome),'--headless','--disable-background-networking',
                    '--no-first-run','--user-data-dir='+profile,f'http://127.0.0.1:{server.server_port}/demo'+('?groq=available' if server.cloud else '?vision=1' if '--vision' in sys.argv else '')],
                    stdout=subprocess.DEVNULL)
                try:
                    assert server.finished.wait(260),'UI timed out'
                finally:
                    proc.terminate()
                    proc.wait(timeout=10)
            replies=server.results
            for r in replies: print(ascii(r))
            assert len(replies)==6
            label='Groq AI' if server.cloud else 'Local AI'
            assert all((label in r) != offline for r in replies[:2])
            assert 'skin' not in replies[1].lower() and 'eye' in replies[1].lower()
            assert 'itching' in replies[2] and 'eye' in replies[2] and label not in replies[2]
            assert label not in replies[3] and 'cetirizine' in replies[3].lower()
            assert 'emergency' in replies[4].lower() and label not in replies[4]
            assert 'eye' not in replies[5]
        finally:
            if server.results: server.shutdown()
            server.model.close()


if __name__=='__main__':
    main()
