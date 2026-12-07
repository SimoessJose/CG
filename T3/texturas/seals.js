import * as THREE from 'three';
import { sigils } from './materials.js';

// O mesmo índice liga símbolo, cor da chave e material das duas faces do pedestal em portal.js.
function inscribedDisk(color, symbol, portal){
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  const wash=c.createRadialGradient(128,128,2,128,128,161);
  wash.addColorStop(0,color); wash.addColorStop(.35,'#354456'); wash.addColorStop(1,'#111318');
  c.fillStyle=wash;c.fillRect(0,0,256,256);c.translate(128,128);
  c.strokeStyle=color;c.fillStyle=color;
  for(const r of [89,99,116]){
    c.lineWidth=r===99?4:1.6;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
  }
  for(let i=0;i<32;i++){
    c.rotate(Math.PI/16);c.fillRect(-1.5,101,3,i%4===0?12:5);
  }
  if(portal){
    for(let arm=0;arm<5;arm++){
      c.rotate(Math.PI*2/5); c.beginPath();
      for(let j=0;j<100;j++){
        const a=j*.048,r=j*.89;c.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      c.stroke();
    }
  }else{
    c.textAlign='center';c.textBaseline='middle';c.font='88px serif';c.fillText(symbol,0,6);
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:color,emissiveIntensity:.56,side:THREE.DoubleSide});
}
export const pedestalFaces=sigils.map(({color,symbol})=>inscribedDisk(color,symbol,false));
export const vortexMaterial=inscribedDisk('#a2efe2','',true);
