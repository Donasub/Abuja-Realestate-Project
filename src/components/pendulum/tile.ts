import { MARK, markPoints } from "@/content/brand";

export type Tile = {
  resize: (width: number, height: number) => void;
  /** Screen-space centre, cord angle, angular velocity, size in px. */
  render: (x: number, y: number, theta: number, omega: number, size: number) => void;
  dispose: () => void;
};

/**
 * The key-fob: a glossy ink tile with the Paradise mark on its face and a
 * metal ring at the top, rendered with an orthographic camera in CSS pixel
 * space so it sits exactly where the physics says. three.js is loaded on
 * demand — the swing, cord and wipe run before it arrives.
 */
export async function createTile(canvas: HTMLCanvasElement): Promise<Tile | null> {
  const THREE = await import("three");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);

  // soft studio reflections for the clearcoat
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.035);
  scene.environment = env.texture;
  room.dispose?.();

  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(-1, 2, 3);
  scene.add(key);

  // body — rounded square, extruded and bevelled
  const r = 0.24;
  const shape = new THREE.Shape();
  shape.moveTo(-0.5 + r, -0.5);
  shape.lineTo(0.5 - r, -0.5);
  shape.absarc(0.5 - r, -0.5 + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(0.5, 0.5 - r);
  shape.absarc(0.5 - r, 0.5 - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-0.5 + r, 0.5);
  shape.absarc(-0.5 + r, 0.5 - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-0.5, -0.5 + r);
  shape.absarc(-0.5 + r, -0.5 + r, r, Math.PI, Math.PI * 1.5, false);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.06,
    bevelSegments: 10,
    curveSegments: 28,
  });
  bodyGeo.translate(0, 0, -0.08);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x16110f,
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });

  // face — the mark, paper + Paradise red
  const face = document.createElement("canvas");
  face.width = face.height = 512;
  const ctx = face.getContext("2d");
  if (ctx) {
    const s = 300 / MARK.height;
    const ox = 256 - (MARK.width * s) / 2;
    const oy = 256 - (MARK.height * s) / 2 + 4;
    const fill = (poly: string, color: string) => {
      ctx.beginPath();
      markPoints(poly).forEach(([x, y], i) =>
        i ? ctx.lineTo(ox + x * s, oy + y * s) : ctx.moveTo(ox + x * s, oy + y * s),
      );
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    fill(MARK.graphite, "#f2ece2");
    fill(MARK.red, "#e3231b");
  }
  const faceTex = new THREE.CanvasTexture(face);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 8;
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    transparent: true,
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    emissive: 0xffffff,
    emissiveMap: faceTex,
    emissiveIntensity: 0.28,
  });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), faceMat);
  faceMesh.position.z = 0.147;

  // ring
  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xd9d2c6, roughness: 0.22, metalness: 1 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.022, 14, 40), ringMat);
  ring.position.set(0, 0.6, 0);

  const tile = new THREE.Group();
  tile.add(new THREE.Mesh(bodyGeo, bodyMat), faceMesh, ring);
  scene.add(tile);

  return {
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.left = 0;
      camera.right = width;
      camera.top = 0;
      camera.bottom = -height;
      camera.updateProjectionMatrix();
    },
    render(x, y, theta, omega, size) {
      tile.position.set(x, -y, 0);
      tile.scale.setScalar(size);
      tile.rotation.set(0.12 + 0.03 * omega, -0.42 * theta + 0.075 * omega, theta);
      renderer.render(scene, camera);
    },
    dispose() {
      bodyGeo.dispose();
      bodyMat.dispose();
      faceMesh.geometry.dispose();
      faceMat.dispose();
      faceTex.dispose();
      ring.geometry.dispose();
      ringMat.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
