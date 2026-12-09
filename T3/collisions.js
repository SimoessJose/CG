import * as THREE from 'three';
import { collidableObjects, doorPivots } from './gameState.js';

// A grade usa X/Z. Assim o mesmo índice atende ao raio vertical do chão,
// ao deslocamento horizontal e ao segmento percorrido por cada projétil.
const cellSize = 16;
const cells = new Map();
const doors = [];
let indexedCount = -1;

export function buildCollisionIndex() {
  cells.clear();
  doors.length = 0;
  // Ao girar, uma porta pode ocupar outra célula. Por isso suas malhas entram em toda consulta ao
  // índice.
  const moving = new Set();
  for (const pivot of doorPivots) pivot.traverse(mesh => moving.add(mesh));

  const bounds = new THREE.Box3();
  for (const mesh of collidableObjects) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (moving.has(mesh)) {
      doors.push(mesh);
      continue;
    }
    mesh.updateWorldMatrix(true, false);
    bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
    bounds.expandByScalar(0.00001);
    for (let x = Math.floor(bounds.min.x / cellSize); x <= Math.floor(bounds.max.x / cellSize); x++) {
      for (let z = Math.floor(bounds.min.z / cellSize); z <= Math.floor(bounds.max.z / cellSize); z++) {
        const key = x + ',' + z;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(mesh);
      }
    }
  }
  indexedCount = collidableObjects.length;
}

export function sceneCandidates(raycaster) {
  if (indexedCount !== collidableObjects.length) buildCollisionIndex();
  const { origin, direction } = raycaster.ray;
  const far = raycaster.far;
  if (!Number.isFinite(far) && (direction.x !== 0 || direction.z !== 0)) return collidableObjects;
  const distance = Number.isFinite(far) ? far : 0;
  const x0 = Math.floor(origin.x / cellSize);
  const z0 = Math.floor(origin.z / cellSize);
  const x1 = Math.floor((origin.x + direction.x * distance) / cellSize);
  const z1 = Math.floor((origin.z + direction.z * distance) / cellSize);
  if (x0 === x1 && z0 === z1) {
    return doors.concat(cells.get(x0 + ',' + z0) || []);
  }
  const nearby = new Set(doors);
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
    for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) {
      const cell = cells.get(x + ',' + z);
      if (cell) for (const mesh of cell) nearby.add(mesh);
    }
  }
  return Array.from(nearby);
}
