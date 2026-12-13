import json
import os
from http.server import HTTPServer, BaseHTTPRequestHandler

try:
    import trimesh
except ImportError:
    print("Missing trimesh. Run: python -m pip install trimesh")
    raise

def add_box(scene, name, size, position):
    mesh = trimesh.creation.box(extents=size)
    mesh.apply_translation(position)
    scene.add_geometry(mesh, node_name=name)

def add_cylinder(scene, name, radius, height, position):
    mesh = trimesh.creation.cylinder(radius=radius, height=height, sections=32)
    mesh.apply_translation(position)
    scene.add_geometry(mesh, node_name=name)

def generate_model(prompt):
    p = prompt.lower()
    scene = trimesh.Scene()

    if any(x in p for x in ["phone", "smartphone", "mobile"]):
        add_box(scene, "Phone Body", (0.75, 0.12, 1.55), (0, 0, 0))
        add_box(scene, "Screen", (0.68, 0.015, 1.35), (0, 0.068, 0))
        for x in [-0.23, 0, 0.23]:
            add_cylinder(scene, "Camera", 0.055, 0.025, (x, -0.075, 0.65))

    elif "chair" in p:
        add_box(scene, "Seat", (0.9, 0.12, 0.9), (0, 0.8, 0))
        add_box(scene, "Back", (0.9, 1.0, 0.12), (0, 1.3, -0.39))
        for x in [-0.35, 0.35]:
            for z in [-0.35, 0.35]:
                add_box(scene, "Leg", (0.12, 0.8, 0.12), (x, 0.4, z))

    elif "table" in p:
        add_box(scene, "Table Top", (2.0, 0.15, 1.2), (0, 1.0, 0))
        for x in [-0.8, 0.8]:
            for z in [-0.4, 0.4]:
                add_box(scene, "Table Leg", (0.14, 1.0, 0.14), (x, 0.5, z))

    elif any(x in p for x in ["mug", "cup"]):
        add_cylinder(scene, "Cup Body", 0.45, 0.9, (0, 0.5, 0))
        add_cylinder(scene, "Cup Base", 0.46, 0.08, (0, 0.08, 0))
        handle = trimesh.creation.torus(major_radius=0.32, minor_radius=0.07)
        handle.apply_transform(trimesh.transformations.rotation_matrix(1.5708, [1, 0, 0]))
        handle.apply_translation([0.48, 0.5, 0])
        scene.add_geometry(handle, node_name="Mug Handle")

    elif "gear" in p:
        add_cylinder(scene, "Gear Center", 0.65, 0.2, (0, 0.5, 0))
        for i in range(12):
            import math
            a = i * math.pi / 6
            tooth = trimesh.creation.box(extents=(0.3, 0.2, 0.22))
            tooth.apply_translation([0.75, 0.5, 0])
            tooth.apply_transform(
                trimesh.transformations.rotation_matrix(a, [0, 1, 0])
            )
            scene.add_geometry(tooth, node_name="Gear Tooth")

    elif "vase" in p:
        add_cylinder(scene, "Vase Base", 0.4, 0.2, (0, 0.1, 0))
        add_cylinder(scene, "Vase Body", 0.55, 1.0, (0, 0.7, 0))
        add_cylinder(scene, "Vase Neck", 0.25, 0.6, (0, 1.5, 0))

    elif "bolt" in p:
        add_cylinder(scene, "Bolt Shaft", 0.15, 1.5, (0, 0.75, 0))
        add_cylinder(scene, "Bolt Head", 0.3, 0.25, (0, 1.6, 0))

    elif "nut" in p:
        mesh = trimesh.creation.cylinder(
            radius=0.5, height=0.3, sections=6
        )
        scene.add_geometry(mesh, node_name="Hex Nut")

    elif "enclosure" in p or "box" in p:
        add_box(scene, "Enclosure", (1.5, 0.6, 1.0), (0, 0.3, 0))

    else:
        add_box(scene, "Generated Block", (1, 1, 1), (0, 0.5, 0))

    return scene

class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()

    def do_GET(self):
        self.send_json(200, {
            "status": "running",
            "generator": "TF 3D Studio Python"
        })

    def do_POST(self):
        if self.path != "/generate":
            self.send_json(404, {"error": "Unknown endpoint"})
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length))
            prompt = str(data.get("prompt", "")).strip()

            if not prompt:
                self.send_json(400, {"error": "Enter a model prompt"})
                return

            scene = generate_model(prompt)
            os.makedirs("public/generated", exist_ok=True)
            output = "public/generated/model.glb"
            scene.export(output, file_type="glb")

            self.send_json(200, {
                "success": True,
                "file": "/generated/model.glb",
                "prompt": prompt
            })

        except Exception as e:
            self.send_json(500, {"error": str(e)})

print("TF 3D Studio Python Generator: http://127.0.0.1:8000")
HTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
