import * as THREE from 'three';

export type Settings={width:number;depth:number;height:number;wall:number;cutoff:number;minDetail:number;ledHeight:number;ledX:number;ledY:number;wallDistance:number;grid:number;invert:boolean;mirror:boolean;mode:string;loose:string;cover:boolean; ribs:boolean};
export type Panel={name:string;geometry:THREE.BufferGeometry;solid:number;bounds:[number,number,number]};

// Inverse point-light projection: a desired point on the target plane is traced
// back through the point source and intersected with each lamp-wall plane.
export function buildPanels(mask:Uint8Array,mw:number,mh:number,s:Settings):Panel[]{
 const W=s.width/2,D=s.depth/2,H=s.height, z0=s.ledHeight;
 const walls=[{name:'Wall 1',axis:'y',v:-D,u0:-W,u1:W,nu:s.grid,nv:Math.max(12,Math.round(s.grid*H/s.width))},{name:'Wall 2',axis:'x',v:W,u0:-D,u1:D,nu:Math.max(12,Math.round(s.grid*s.depth/s.width)),nv:Math.max(12,Math.round(s.grid*H/s.width))},{name:'Wall 3',axis:'y',v:D,u0:-W,u1:W,nu:s.grid,nv:Math.max(12,Math.round(s.grid*H/s.width))},{name:'Wall 4',axis:'x',v:-W,u0:-D,u1:D,nu:Math.max(12,Math.round(s.grid*s.depth/s.width)),nv:Math.max(12,Math.round(s.grid*H/s.width))}];
 const out:Panel[]=[];
 for(let wi=0;wi<4;wi++){
  const wall=walls[wi], pos:number[]=[], norms:number[]=[], inds:number[]=[]; let solid=0;
  const cellU=(wall.u1-wall.u0)/wall.nu, cellZ=H/wall.nv;
  for(let j=0;j<wall.nv;j++) for(let i=0;i<wall.nu;i++){
   // Sample the desired wall shadow using inverse projection from the lamp's LED.
   const u=wall.u0+(i+.5)*cellU, z=(j+.5)*cellZ;
   const light= new THREE.Vector3(s.ledX,s.ledY,z0);
   const planePoint=wall.axis==='y'?new THREE.Vector3(u,wall.v,z):new THREE.Vector3(wall.v,u,z);
   const dir=planePoint.clone().sub(light);
   // Project the wall cell onto the virtual target plane behind the lamp.
   const targetDistance=s.wallDistance, wallDistance=wall.axis==='y'?Math.abs(wall.v-s.ledY):Math.abs(wall.v-s.ledX);
   const scale=targetDistance/Math.max(.1,wallDistance);
   const tx=(planePoint.x-light.x)*scale, ty=(planePoint.z-light.z)*scale;
   const tx0=(wall.u0-(wall.axis==='y'?light.x:light.y))*scale,tx1=(wall.u1-(wall.axis==='y'?light.x:light.y))*scale;
   const ty0=(0-light.z)*scale,ty1=(H-light.z)*scale;
   const nx=Math.round(((tx-Math.min(tx0,tx1))/Math.max(.001,Math.abs(tx1-tx0)))*(mw-1));
   const ny=Math.round((1-(ty-ty0)/Math.max(.001,ty1-ty0))*(mh-1));
   let on=nx>=0&&nx<mw&&ny>=0&&ny<mh&&mask[ny*mw+nx]>0;
   if(s.invert) on=!on;
   // Dark target pixels are solid; a small edge margin prevents fragile slivers.
   if(!on) continue; solid++;
   const t=Math.max(s.wall, s.minDetail), halfT=t/2;
   const x0=wall.u0+i*cellU,x1=x0+cellU,z1=j*cellZ,z2=z1+cellZ;
   const corners=wall.axis==='y'?[[x0,wall.v-halfT,z1],[x1,wall.v-halfT,z1],[x1,wall.v-halfT,z2],[x0,wall.v-halfT,z2],[x0,wall.v+halfT,z1],[x1,wall.v+halfT,z1],[x1,wall.v+halfT,z2],[x0,wall.v+halfT,z2]]:[[wall.v-halfT,x0,z1],[wall.v-halfT,x1,z1],[wall.v-halfT,x1,z2],[wall.v-halfT,x0,z2],[wall.v+halfT,x0,z1],[wall.v+halfT,x1,z1],[wall.v+halfT,x1,z2],[wall.v+halfT,x0,z2]];
   const base=pos.length/3; for(const c of corners)pos.push(c[0],c[1],c[2]);
   const faces=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]; for(const k of faces)inds.push(base+k);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(inds);g.computeVertexNormals();g.computeBoundingBox();out.push({name:wall.name,geometry:g,solid,bounds:[wall.u1-wall.u0,H,s.wall]});
 }
 return out;
}
export function makeFrame(s:Settings){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:'#78834b',roughness:.72,metalness:.04});const dark=new THREE.MeshStandardMaterial({color:'#30352a',roughness:.8});
 const add=(geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 add(new THREE.BoxGeometry(s.width+s.wall*2,s.depth+s.wall*2,2),dark,0,0,-1);
 add(new THREE.BoxGeometry(s.width+s.wall*2,s.depth+s.wall*2,1.4),mat,0,0,s.height+0.7);
 add(new THREE.CylinderGeometry(2.8,2.8,Math.max(2,s.ledHeight),20),dark,s.ledX,s.ledY,s.ledHeight/2);
 add(new THREE.SphereGeometry(3.2,16,12),new THREE.MeshBasicMaterial({color:'#fff1b5'}),s.ledX,s.ledY,s.ledHeight);
 return g;}
export function projectionCanvas(mask:Uint8Array,w:number,h:number,s:Settings){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d')!;const im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=mask[y*w+x];const k=(y*w+x)*4;im.data[k]=v?0:255;im.data[k+1]=v?0:255;im.data[k+2]=v?0:255;im.data[k+3]=255;}ctx.putImageData(im,0,0);return c;}
export function imageToMask(source:HTMLImageElement,cutoff:number,mode:string,minDetail:number){const max=512,ratio=Math.min(max/source.naturalWidth,max/source.naturalHeight,1),w=Math.max(1,Math.round(source.naturalWidth*ratio)),h=Math.max(1,Math.round(source.naturalHeight*ratio));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;x.drawImage(source,0,0,w,h);const data=x.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const r=data[i*4],g=data[i*4+1],b=data[i*4+2],a=data[i*4+3],lum=.2126*r+.7152*g+.0722*b;mask[i]=mode==='Transparent background'?a>16?1:0:mode==='Solid cut-out'?a>16&&lum<cutoff?1:0:lum<cutoff&&a>16?1:0;}return{mask,w,h};}
