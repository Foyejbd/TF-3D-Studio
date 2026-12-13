import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { Download, Box, WandSparkles, RotateCcw, Maximize2, Code2, Layers3, Upload, Save, Sparkles, Smartphone, Monitor, CircleHelp, LoaderCircle, ChevronDown } from 'lucide-react'
import { promptToPipe } from './generator.js'

const starter = 'Create a futuristic smartphone with curved edges and three rear cameras'
const samples = ['Futuristic smartphone with triple cameras', 'Mechanical hex nut with center hole', 'Minimal modern coffee mug', 'Small electronics enclosure with screw holes', 'Modern desk with four legs']

function Viewport({ modelUrl, busy }) {
  const host = useRef(null)
  const sceneRef = useRef(null)
  const [view, setView] = useState('perspective')

  useEffect(() => {
    const el = host.current
    if (!el) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0b1020')
    scene.fog = new THREE.Fog('#0b1020', 500, 1500)
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 4000)
    camera.position.set(190, 150, 210)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    el.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.minDistance = 25
    controls.maxDistance = 1200
    scene.add(new THREE.HemisphereLight(0x9bdcff, 0x15162b, 2.0))
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(120, 180, 140); scene.add(key)
    const rim = new THREE.PointLight(0x00d9ff, 1100, 800); rim.position.set(-150, 80, -100); scene.add(rim)
    const grid = new THREE.GridHelper(500, 50, 0x1d7590, 0x18263b); grid.position.y = -0.1; scene.add(grid)
    const axes = new THREE.AxesHelper(45); axes.material.transparent = true; axes.material.opacity = 0.35; scene.add(axes)
    const placeholder = new THREE.Group()
    const geo = new THREE.BoxGeometry(70, 70, 70)
    const mat = new THREE.MeshStandardMaterial({ color: 0x08c8e8, metalness: 0.65, roughness: 0.24 })
    const cube = new THREE.Mesh(geo, mat); placeholder.add(cube)
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x9af5ff }))
    placeholder.add(edges); scene.add(placeholder)
    sceneRef.current = { scene, camera, renderer, controls, placeholder }
    const resize = () => {
      const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight)
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false)
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()
    let raf
    const animate = () => { raf = requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera) }
    animate()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); sceneRef.current = null }
  }, [])

  useEffect(() => {
    const state = sceneRef.current
    if (!state || !modelUrl) return
    const { scene, camera, controls, placeholder } = state
    const loader = new GLTFLoader()
    loader.load(modelUrl, gltf => {
      scene.remove(placeholder)
      const model = gltf.scene
      model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) o.material.side = THREE.DoubleSide } })
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      model.position.sub(center)
      scene.add(model)
      const maxDim = Math.max(size.x, size.y, size.z, 1)
      camera.position.set(maxDim * 1.7, maxDim * 1.35, maxDim * 1.9)
      controls.target.set(0, 0, 0); controls.update()
      state.currentModel = model
    }, undefined, err => console.error('GLB preview error', err))
  }, [modelUrl])

  const reset = () => {
    const s = sceneRef.current
    if (!s) return
    s.camera.position.set(190, 150, 210); s.controls.target.set(0,0,0); s.controls.update()
  }
  const setPreset = (preset) => {
    const s = sceneRef.current; if (!s) return
    const d = 230
    const pos = preset === 'top' ? [0,d,0.01] : preset === 'front' ? [0,0,d] : preset === 'side' ? [d,0,0] : [190,150,210]
    s.camera.position.set(...pos); s.controls.target.set(0,0,0); s.controls.update()
    setView(preset)
  }
  return <div className="viewport-wrap">
    <div className="viewport-top"><span className="live-dot"/> LIVE VIEWPORT <span className="viewport-hint">DRAG TO ORBIT · SCROLL TO ZOOM</span></div>
    <div className="viewport" ref={host}>
      {busy && <div className="viewport-loading"><LoaderCircle className="spin" size={22}/> Building geometry…</div>}
      <div className="view-tools">
        <button title="Perspective" onClick={()=>setPreset('perspective')} className={view==='perspective'?'active':''}>ISO</button>
        <button title="Front" onClick={()=>setPreset('front')} className={view==='front'?'active':''}>FRONT</button>
        <button title="Top" onClick={()=>setPreset('top')} className={view==='top'?'active':''}>TOP</button>
        <button title="Side" onClick={()=>setPreset('side')} className={view==='side'?'active':''}>SIDE</button>
        <button title="Reset camera" onClick={reset}><RotateCcw size={14}/></button>
      </div>
      <div className="axis-label">X <b>Y</b> Z</div>
    </div>
    <div className="viewport-bottom"><span><i/> WEBGL RENDERER</span><span>GRID: 10 MM</span><span>CAMERA: ORBIT</span></div>
  </div>
}

export default function App() {
  const [prompt, setPrompt] = useState(starter)
  const [pipe, setPipe] = useState('')
  const [modelName, setModelName] = useState('Untitled Model')
  const [modelUrl, setModelUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('READY')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('prompt')
  const [color, setColor] = useState('#20c9ed')
  const [engineReady, setEngineReady] = useState(false)
  const [mobilePanel, setMobilePanel] = useState(false)
  const [saved, setSaved] = useState([])
  const [sculta, setSculta] = useState(null)
  const fileInput = useRef(null)

  useEffect(() => {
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
  }, [])

  const generate = async (source = prompt) => {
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

  const updateCode = async () => {
    if (!sculta || !pipe.trim()) return
    setBusy(true); setError(''); setStatus('REBUILDING')
    try {
      const glb = await sculta.exportMesh(pipe, 'glb', { strict: true })
      const blob = glb instanceof Blob ? glb : new Blob([glb], { type: 'model/gltf-binary' })
      const url = URL.createObjectURL(blob)
      setModelUrl(old => { if (old) URL.revokeObjectURL(old); return url })
      setStatus('MODEL UPDATED')
    } catch (e) { setError(e?.message || 'Sculta could not evaluate this script.'); setStatus('BUILD ERROR') }
    finally { setBusy(false) }
  }

  const downloadGlb = () => { if (!modelUrl) return; const a = document.createElement('a'); a.href = modelUrl; a.download = `${modelName.toLowerCase().replace(/[^a-z0-9]+/g,'-') || 'model'}.glb`; a.click() }
  const downloadPipe = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pipe], {type:'text/plain'})); a.download = 'model.sculta'; a.click() }
  const saveProject = () => {
    const item = { id: Date.now(), name: modelName, prompt, pipe, savedAt: new Date().toISOString() }
    const next = [item, ...saved.filter(x => x.name !== modelName)].slice(0, 30)
    setSaved(next); localStorage.setItem('tf3d-projects', JSON.stringify(next)); setStatus('PROJECT SAVED LOCALLY')
  }
  const loadProject = async (p) => {
    setPrompt(p.prompt); setPipe(p.pipe); setModelName(p.name); setTab('code'); setMobilePanel(false)
    if (sculta && p.pipe) {
      setBusy(true); setError('')
      try {
        const glb = await sculta.exportMesh(p.pipe, 'glb', { strict: true })
        const blob = glb instanceof Blob ? glb : new Blob([glb], { type: 'model/gltf-binary' })
        const url = URL.createObjectURL(blob)
        setModelUrl(old => { if (old) URL.revokeObjectURL(old); return url })
        setStatus('PROJECT LOADED')
      } catch (e) { setError(e?.message || 'Could not rebuild saved project.') }
      finally { setBusy(false) }
    }
  }
  const importFile = async (file) => {
    if (!file) return
    const url = URL.createObjectURL(file); setModelUrl(old => { if(old) URL.revokeObjectURL(old); return url }); setModelName(file.name.replace(/\.[^.]+$/,'')); setStatus('IMPORTED MODEL')
  }
  const examples = samples.map((s,i) => <button className="sample" key={i} onClick={()=>{setPrompt(s);setTab('prompt')}}><span>0{i+1}</span>{s}</button>)

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Box size={21}/></div><div><strong>TF <em>3D</em> STUDIO</strong><small>LOCAL AI MODELING WORKSPACE</small></div></div>
      <div className="top-center"><span className="status-pill"><i className={engineReady?'green':''}/>{engineReady?'PYTHON GENERATOR ONLINE':'CHECKING PYTHON'}</span><span className="version">v1.0.0 · BETA</span></div>
      <div className="top-actions"><button className="icon-btn" title="Save project" onClick={saveProject}><Save size={16}/></button><button className="btn-outline" onClick={()=>fileInput.current?.click()}><Upload size={15}/> Import</button><input ref={fileInput} type="file" accept=".glb,.gltf" hidden onChange={e=>importFile(e.target.files?.[0])}/><button className="btn-primary" disabled={!modelUrl} onClick={downloadGlb}><Download size={15}/> Export GLB</button></div>
    </header>

    <main className="workspace">
      <aside className={`left-panel ${mobilePanel?'open':''}`}>
        <div className="panel-head"><div><span className="eyebrow">WORKSPACE</span><h2>Creation Lab</h2></div><button className="close-mobile" onClick={()=>setMobilePanel(false)}>×</button></div>
        <div className="tabs"><button className={tab==='prompt'?'selected':''} onClick={()=>setTab('prompt')}><WandSparkles size={15}/> Prompt</button><button className={tab==='code'?'selected':''} onClick={()=>setTab('code')}><Code2 size={15}/> Pipe Code</button></div>
        {tab==='prompt' ? <div className="panel-content">
          <label className="field-label">DESCRIBE YOUR OBJECT <span>LOCAL GENERATOR</span></label>
          <textarea className="prompt-input" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe a 3D object…"/>
          <div className="prompt-tip"><Sparkles size={14}/> Try: smartphone, mug, gear, nut, bolt, table, chair or enclosure.</div>
          <button className="generate-btn" onClick={()=>generate()} disabled={busy||!engineReady}><WandSparkles size={17}/>{busy?'Generating…':'Generate 3D Model'}<span>↗</span></button>
          <div className="section-title"><span>QUICK START</span><span>LOCAL PRESETS</span></div>
          <div className="sample-list">{examples}</div>
          <div className="section-title"><span>APPEARANCE</span><span>PREVIEW MATERIAL</span></div>
          <div className="color-row"><div><b>Accent color</b><small>Used by generated geometry</small></div><input type="color" value={color} onChange={e=>setColor(e.target.value)}/></div>
          <div className="local-note"><span className="note-icon"><Smartphone size={16}/></span><div><b>Runs locally in your browser</b><small>No AI API key. Prompt matching uses built-in templates and rules.</small></div></div>
        </div> : <div className="panel-content code-panel">
          <label className="field-label">SCULTA-PIPE SCRIPT <span>EDITABLE</span></label>
          <textarea className="code-input" spellCheck="false" value={pipe} onChange={e=>setPipe(e.target.value)} placeholder={'part = box(40, 30, 10) | bevel(2)'}/>
          <button className="generate-btn" onClick={updateCode} disabled={busy||!engineReady}><Layers3 size={16}/>{busy?'Building…':'Build from Code'}<span>↗</span></button>
          <button className="btn-outline full" onClick={downloadPipe}><Download size={14}/> Download .sculta script</button>
          <p className="help-text">Sculta-Pipe is the geometry language. Edit dimensions and operations, then rebuild to update the viewport.</p>
        </div>}
        <div className="panel-footer"><span><i className="green-dot"/> LOCAL MODE</span><span>NO CLOUD REQUIRED</span></div>
      </aside>

      <section className="center-stage">
        <div className="stage-heading"><div><span className="eyebrow">3D WORKSPACE / SCENE 01</span><h1>{modelName}</h1></div><div className="stage-actions"><button className="icon-btn" onClick={saveProject} title="Save"><Save size={15}/></button><button className="icon-btn" onClick={()=>setMobilePanel(true)} title="Open tools"><WandSparkles size={15}/></button></div></div>
        <Viewport modelUrl={modelUrl} busy={busy}/>
        <div className="bottom-strip"><div><span className="eyebrow">BUILD STATUS</span><b className={error?'error-text':''}>{error?'ERROR':status}</b></div><div><span className="eyebrow">ENGINE</span><b>PYTHON / TRIMESH</b></div><div><span className="eyebrow">OUTPUT</span><b>GLB · GLTF</b></div><div><span className="eyebrow">DEVICE</span><b className="device"><Monitor size={13}/> RESPONSIVE</b></div></div>
        {error && <div className="error-banner">{error}<button onClick={()=>setError('')}>×</button></div>}
      </section>

      <aside className="right-panel">
        <div className="panel-head"><div><span className="eyebrow">PROJECT DATA</span><h2>Inspector</h2></div><Maximize2 size={16} className="muted-icon"/></div>
        <div className="inspector-section"><div className="section-title"><span>OBJECT DETAILS</span><span>01 / 01</span></div><div className="detail-row"><span>Name</span><b>{modelName}</b></div><div className="detail-row"><span>Generator</span><b>Local Rules</b></div><div className="detail-row"><span>Geometry</span><b>Sculta B-rep</b></div><div className="detail-row"><span>Export</span><b>GLB Binary</b></div></div>
        <div className="inspector-section"><div className="section-title"><span>SCENE TOOLS</span></div><button className="tool-row" onClick={()=>generate(prompt)} disabled={busy}><WandSparkles size={15}/> Regenerate from prompt <span>↗</span></button><button className="tool-row" onClick={saveProject}><Save size={15}/> Save to local library <span>↗</span></button><button className="tool-row" onClick={downloadGlb} disabled={!modelUrl}><Download size={15}/> Export GLB <span>↗</span></button></div>
        <div className="inspector-section"><div className="section-title"><span>RECENT PROJECTS</span><span>{saved.length}</span></div>{saved.length===0?<div className="empty-projects">Your saved models will appear here.</div>:saved.slice(0,5).map(x=><button className="project-item" key={x.id} onClick={()=>loadProject(x)}><Box size={14}/><span>{x.name}<small>{new Date(x.savedAt).toLocaleDateString()}</small></span><ChevronDown size={13}/></button>)}</div>
        <div className="license-note"><CircleHelp size={15}/><span>Sculta is distributed under GPL-3.0. Review its license before distributing a modified or bundled engine.</span></div>
      </aside>
    </main>
    <footer className="footer"><span>TF 3D STUDIO <b>×</b> SCULTA ENGINE</span><span>MADE FOR CREATORS · DESKTOP + MOBILE</span><span>LOCAL-FIRST WORKFLOW</span></footer>
  </div>
}