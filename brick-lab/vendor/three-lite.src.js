// The parts of three.js that Brick Lab uses. Built into three-lite.min.js with:
//   npx esbuild three-lite.src.js --bundle --minify --format=esm --outfile=three-lite.min.js
// (run inside a folder where `npm i three esbuild` was done, with this file copied there).
export {
  Scene, PerspectiveCamera, WebGLRenderer, Color, HemisphereLight, DirectionalLight, AmbientLight,
  Mesh, Group, BoxGeometry, CylinderGeometry, PlaneGeometry, EdgesGeometry,
  MeshStandardMaterial, MeshBasicMaterial, LineBasicMaterial, ShadowMaterial, LineSegments,
  Shape, ExtrudeGeometry, Raycaster, Vector2, Vector3, InstancedMesh, Matrix4, PCFSoftShadowMap, SRGBColorSpace,
} from 'three';
export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

