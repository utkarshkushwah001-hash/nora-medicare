"""Download and verify Nora's local model and CPU runtime."""
from pathlib import Path
import concurrent.futures, hashlib, json, time, urllib.request, zipfile

root = Path(__file__).resolve().parent / 'local-ai'
root.mkdir(exist_ok=True)
def checksum(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def download(name,url,size,digest):
    dest=root/name
    if dest.exists() and dest.stat().st_size==size and checksum(dest)==digest:
        return dest
    chunk=8*1024**2
    def part(i):
        end=min(size,i+chunk)
        path=root/f'{name}.{i}.part'
        if path.exists() and path.stat().st_size==end-i:
            return path
        for n in range(5):
            try:
                req=urllib.request.Request(url,headers={'Range':f'bytes={i}-{end-1}'})
                with urllib.request.urlopen(req,timeout=65) as f:
                    data=f.read(chunk+1)
                    if len(data)!=end-i: raise ValueError(len(data))
                path.write_bytes(data)
                return path
            except Exception as e:
                if n==4: raise
                time.sleep(1+n)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        parts=list(pool.map(part,range(0,size,chunk)))
    h=hashlib.sha256()
    tmp=dest.with_suffix('.assembling')
    with tmp.open('wb') as f:
        for path in parts:
            data=path.read_bytes()
            h.update(data)
            f.write(data)
    if h.hexdigest()!=digest:
        for path in parts: path.unlink()
        tmp.unlink()
        raise ValueError('Invalid checksum')
    tmp.replace(dest)
    for path in parts: path.unlink()
    print(name,'verified',flush=True)
    return dest

def runtime():
    with urllib.request.urlopen('https://api.github.com/repos/ggml-org/llama.cpp/releases/tags/b13550') as f:
        a=next(a for a in json.load(f)['assets'] if a['name'].endswith('bin-win-cpu-x64.zip'))
    dest=download('cpu.zip',a['browser_download_url'],a['size'],a['digest'].split(':')[1])
    with zipfile.ZipFile(dest) as z: z.extractall(root/'cpu')

if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        future=pool.submit(runtime)
        download('qwen.gguf','https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf?download=true',1117320736,'6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e')
        future.result()
    import sys
    if '--vision' in sys.argv:
        for name,size,digest in [
            ("SmolVLM-500M-Instruct-Q8_0.gguf",436806912,"9d4612de6a42214499e301494a3ecc2be0abdd9de44e663bda63f1152fad1bf4"),
            ("mmproj-SmolVLM-500M-Instruct-Q8_0.gguf",108783360,"d1eb8b6b23979205fdf63703ed10f788131a3f812c7b1f72e0119d5d81295150")
        ]:
            download(name,"https://huggingface.co/ggml-org/SmolVLM-500M-Instruct-GGUF/resolve/main/"+name,size,digest)
