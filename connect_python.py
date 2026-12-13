from pathlib import Path
import re

p = Path("src/App.jsx")
s = p.read_text()
app = s.index("export default function App()")
head, tail = s[:app], s[app:]

pattern = r"  useEffect\(\(\) => \{\n    let alive = true.*?\n  \}, \[\]\)"
replacement = """  useEffect(() => {
    let alive = true
    fetch('http://127.0.0.1:8000/')
      .then(r => {
        if (!r.ok) throw new Error('Backend offline')
        return r.json()
      })
      .then(() => {
        if (alive) {
          setEngineReady(true)
          setStatus('PYTHON GENERATOR ONLINE')
          setError('')
        }
      })
      .catch(() => {
        if (alive) {
          setEngineReady(false)
          setStatus('PYTHON BACKEND OFFLINE')
          setError('Start Python backend: python python_backend.py')
        }
      })
    try { setSaved(JSON.parse(localStorage.getItem('tf3d-projects') || '[]')) } catch {}
    return () => { alive = false }
  }, [])"""

tail, n = re.subn(pattern, replacement, tail, count=1, flags=re.S)
if n != 1:
    raise SystemExit("Startup block not found. No changes made.")

pattern = r"  const generate = async \(source = prompt\) => \{.*?\n  \}\n\n  const updateCode"
replacement = """  const generate = async (source = prompt) => {
    if (!source.trim()) {
      setError('Describe the object you want to create.')
      return
    }
    setBusy(true)
    setError('')
    setStatus('GENERATING WITH PYTHON')
    try {
      const response = await fetch('http://127.0.0.1:8000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: source })
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Generation failed')
      }
      setModelName(source.trim().slice(0, 42))
      setModelUrl('/generated/model.glb?v=' + Date.now())
      setStatus('MODEL GENERATED')
      setTab('prompt')
    } catch (e) {
      setError(e.message || 'Python generation failed')
      setStatus('GENERATION ERROR')
    } finally {
      setBusy(false)
    }
  }

  const updateCode"""
tail, n = re.subn(pattern, replacement, tail, count=1, flags=re.S)
if n != 1:
    raise SystemExit("Generate function not found. No changes made.")

s = head + tail
s = s.replace("SCULTA ENGINE ONLINE", "PYTHON GENERATOR ONLINE")
s = s.replace("LOADING ENGINE", "CHECKING PYTHON")
s = s.replace("SCULTA / WASM", "PYTHON / TRIMESH")
s = s.replace("SCULTA B-rep", "TRIMESH GEOMETRY")
p.write_text(s)
print("SUCCESS: Python generator connected to React.")
