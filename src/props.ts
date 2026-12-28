import * as THREE from 'three';
import { canvasTexture } from './arena.ts';

/** Món đồ nhận dạng của từng người. bone: gắn vào xương nào, tọa độ tính từ gốc xương đó, mét. */
type Prop = { bone: 'head' | 'chest' | 'hips'; make(): THREE.Object3D };
const metal = (color: number, glow: number) => new THREE.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.28, emissive: glow, emissiveIntensity: 0.6, side: THREE.DoubleSide });
const matte = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide });
const add = (to: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  to.add(mesh);
  return mesh;
};

/** Khăn võ đỏ buộc ngang trán, hai đuôi khăn thả sau gáy. */
function headband() {
  const group = new THREE.Group();
  const red = matte(0xd11f26);
  const ring = add(group, new THREE.CylinderGeometry(1, 1.02, 0.036, 48, 1, true).scale(0.092, 1, 0.115), red, 0, 0.105, -0.004);
  ring.rotation.x = 0.16;
  add(group, new THREE.SphereGeometry(0.017, 12, 8).scale(1.3, 1, 0.8), red, 0, 0.09, -0.128);
  for (const [x, turn, long] of [[-0.02, -0.28, 0.24], [0.02, 0.22, 0.3]]) {
    const tail = add(group, new THREE.PlaneGeometry(0.04, long, 1, 8).translate(0, -long / 2, 0), red, x, 0.09, -0.131);
    const at = tail.geometry.getAttribute('position');
    for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin(at.getY(i) * 22) * 0.014 + at.getY(i) * 0.25);
    tail.geometry.computeVertexNormals();
    tail.rotation.z = turn;
  }
  return group;
}

/** Vương miện vàng đội lệch. */
function crown() {
  const [points, sides] = [6, 72];
  const at: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const spike = 1 - Math.abs((((i * points) / sides) % 1) * 2 - 1);
    at.push(Math.sin(a) * 0.068, 0, Math.cos(a) * 0.068, Math.sin(a) * 0.08, 0.034 + spike * 0.05, Math.cos(a) * 0.08);
    if (i) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  const gold = metal(0xffc22e, 0x7a4a00);
  const group = new THREE.Group();
  add(group, shape, gold);
  add(group, new THREE.TorusGeometry(0.069, 0.0065, 8, 48).rotateX(Math.PI / 2), gold);
  const gems = [0xe5262f, 0x2f7bff].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, emissive: c, emissiveIntensity: 0.35 }));
  for (let k = 0; k < points; k++) {
    const a = ((k + 0.5) / points) * Math.PI * 2;
    add(group, new THREE.SphereGeometry(0.0095, 12, 8), gold, Math.sin(a) * 0.081, 0.087, Math.cos(a) * 0.081);
    add(group, new THREE.SphereGeometry(0.0105, 12, 8), gems[k % 2], Math.sin(a) * 0.073, 0.022, Math.cos(a) * 0.073);
  }
  group.position.set(0.012, 0.174, -0.012);
  group.rotation.set(-0.1, 0, -0.14);
  return group;
}

/** Vòng hào quang trên đầu. */
function halo() {
  const group = new THREE.Group();
  const ring = add(group, new THREE.TorusGeometry(0.092, 0.0095, 10, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.95, 0.12) }), 0, 0.27, -0.01);
  ring.castShadow = false;
  ring.rotation.x = 0.42;
  return group;
}

/** Tai nghe chụp đầu có micro, viền đèn xanh tím. */
function headset() {
  const group = new THREE.Group();
  const black = matte(0x1b1d25);
  const light = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.3, 1.7) });
  add(group, new THREE.TorusGeometry(0.117, 0.012, 10, 40, Math.PI).scale(1, 1.22, 1.6), black, 0, 0.055, -0.01);
  for (const s of [-1, 1]) {
    add(group, new THREE.CylinderGeometry(0.041, 0.045, 0.034, 28).rotateZ(Math.PI / 2), black, s * 0.112, 0.035, -0.008);
    add(group, new THREE.TorusGeometry(0.031, 0.0045, 8, 28).rotateY(Math.PI / 2), light, s * 0.131, 0.035, -0.008);
  }
  const arm = new THREE.CatmullRomCurve3([[0.118, 0.01, 0.015], [0.112, -0.03, 0.065], [0.075, -0.052, 0.112], [0.035, -0.048, 0.132]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  add(group, new THREE.TubeGeometry(arm, 20, 0.0035, 6), black);
  add(group, new THREE.SphereGeometry(0.0105, 12, 8), black, 0.033, -0.048, 0.133);
  return group;
}

/** Dấu gân xanh kiểu truyện tranh, luôn quay về phía người xem. */
function anger() {
  const map = canvasTexture(128, 128, (c) => {
    c.lineCap = 'round';
    for (const [width, color] of [[24, '#5a0606'], [14, '#ff2a1f']] as const) {
      c.lineWidth = width;
      c.strokeStyle = color;
      for (let k = 0; k < 4; k++) {
        c.save();
        c.translate(64, 64);
        c.rotate((k * Math.PI) / 2);
        c.beginPath();
        c.moveTo(13, -46);
        c.quadraticCurveTo(14, -14, 46, -13);
        c.stroke();
        c.restore();
      }
    }
  });
  const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  mark.position.set(0.105, 0.2, 0.05);
  mark.scale.setScalar(0.105);
  return mark;
}

/** Kính đen gác trên tóc. */
function shades() {
  const group = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: 0x08090c, roughness: 0.12, metalness: 0.3, side: THREE.DoubleSide });
  const lens = new THREE.Shape();
  lens.moveTo(-0.034, 0.019);
  lens.lineTo(0.034, 0.019);
  lens.bezierCurveTo(0.036, -0.014, 0.022, -0.027, 0, -0.027);
  lens.bezierCurveTo(-0.022, -0.027, -0.036, -0.014, -0.034, 0.019);
  for (const x of [-0.038, 0.038]) add(group, new THREE.ExtrudeGeometry(lens, { depth: 0.004, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 }), black, x, 0, 0);
  add(group, new THREE.BoxGeometry(0.02, 0.005, 0.005), metal(0xffc22e, 0x7a4a00), 0, 0.011, 0.003);
  for (const x of [-0.069, 0.069]) add(group, new THREE.BoxGeometry(0.004, 0.006, 0.12), metal(0xffc22e, 0x7a4a00), x * 1.12, 0.008, -0.058);
  group.position.set(0, 0.15, 0.092);
  group.rotation.x = -0.62;
  return group;
}

/** Dây chuyền vàng to bản, từng mắt lồng nhau. */
function chain() {
  const half = [[0, -0.135, 0.158], [0.03, -0.108, 0.155], [0.058, -0.066, 0.14], [0.079, -0.026, 0.115], [0.088, 0.004, 0.075], [0.084, 0.018, 0.03], [0.06, 0.026, -0.012], [0, 0.028, -0.03]];
  const loop = new THREE.CatmullRomCurve3([...half, ...half.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(([x, y, z]) => new THREE.Vector3(x, y, z)), true);
  const links = 52;
  const mesh = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0088, 0.0033, 6, 14).scale(1.35, 1, 1), metal(0xffc22e, 0x7a4a00), links);
  const link = new THREE.Object3D();
  for (let i = 0; i < links; i++) {
    loop.getPointAt(i / links, link.position);
    link.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), loop.getTangentAt(i / links));
    link.rotateX(i % 2 ? 0.75 : -0.75);
    link.updateMatrix();
    mesh.setMatrixAt(i, link.matrix);
  }
  mesh.frustumCulled = false;
  return mesh;
}

/** Bầu rượu đeo bên hông. */
function gourd() {
  const group = new THREE.Group();
  const outline = [[0, -0.075], [0.03, -0.072], [0.054, -0.045], [0.056, -0.015], [0.036, 0.018], [0.022, 0.032], [0.034, 0.05], [0.036, 0.068], [0.024, 0.088], [0.012, 0.102], [0.0115, 0.112]];
  const curve = new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40);
  add(group, new THREE.LatheGeometry(curve, 28), new THREE.MeshStandardMaterial({ color: 0xc8752a, roughness: 0.35 }));
  add(group, new THREE.CylinderGeometry(0.0125, 0.01, 0.022, 14), matte(0x6b1b14), 0, 0.12, 0);
  add(group, new THREE.TorusGeometry(0.025, 0.0055, 8, 24).rotateX(Math.PI / 2), matte(0xc81f22), 0, 0.032, 0);
  add(group, new THREE.TorusGeometry(0.05, 0.004, 8, 24, Math.PI), matte(0xc81f22), -0.025, 0.036, 0).rotation.set(0, 0, 0.5);
  group.position.set(0.225, -0.04, 0.03);
  group.rotation.set(0.1, 0, 0.16);
  return group;
}

/** Xấp tiền thò ra khỏi túi quần sau. */
function cash() {
  const map = canvasTexture(128, 64, (c) => {
    c.fillStyle = '#3f9d5a';
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = '#d9f2c4';
    c.lineWidth = 4;
    c.strokeRect(6, 6, 116, 52);
    c.beginPath();
    c.arc(64, 32, 15, 0, 7);
    c.stroke();
  });
  const note = new THREE.MeshStandardMaterial({ map, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.15 });
  const group = new THREE.Group();
  for (let k = 0; k < 6; k++) add(group, new THREE.PlaneGeometry(0.15, 0.07).rotateZ(Math.PI / 2).translate(0, 0.06, 0), note, (k - 2.5) * 0.006, 0, -k * 0.003).rotation.set(-0.12, 0, (2.5 - k) * 0.17);
  group.position.set(-0.085, 0.02, -0.15);
  return group;
}

export const PROPS = {
  headband: { bone: 'head', make: headband },
  crown: { bone: 'head', make: crown },
  halo: { bone: 'head', make: halo },
  headset: { bone: 'head', make: headset },
  anger: { bone: 'head', make: anger },
  shades: { bone: 'head', make: shades },
  chain: { bone: 'chest', make: chain },
  gourd: { bone: 'hips', make: gourd },
  cash: { bone: 'hips', make: cash },
} satisfies Record<string, Prop>;
export type PropName = keyof typeof PROPS;
