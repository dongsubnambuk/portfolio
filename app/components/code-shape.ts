// Shared by the opening linework and the WebGL extrusion. Units are in model space.
export const extent = 4.6;
export const pose = { x: -.42, y: -.36, z: .055 };
export const plates = [
  { z: .36, depth: .26, bevel: .055 },
  { z: .09, depth: .11, bevel: .032 },
  { z: -.13, depth: .11, bevel: .032 },
  { z: -.35, depth: .11, bevel: .032 },
  { z: -.59, depth: .16, bevel: .042 },
];

type Point = [number, number];
const left: Point[] = [
  [-4.26,.24],[-2.61,2.04],[-2,1.48],[-3.35,0],
  [-2,-1.48],[-2.61,-2.04],[-4.26,-.24],
];
const slash: Point[] = [[-1.46,-2.94],[.67,2.94],[1.46,2.94],[-.67,-2.94]];
export const glyphs = [left, slash, left.map(([x,y]): Point => [-x,y])];

// Orthographic projection in the same XYZ rotation order as Three.js.
export function outline(points: Point[], depth: number) {
  const {sin, cos} = Math;
  return "M"+points.map(([x,y])=>{
    const u = x*cos(pose.z)-y*sin(pose.z);
    const v = x*sin(pose.z)+y*cos(pose.z);
    const px = u*cos(pose.y)+depth*sin(pose.y);
    const py = v*cos(pose.x)-(depth*cos(pose.y)-u*sin(pose.y))*sin(pose.x);
    return Math.round((extent+px)*100)+" "+Math.round((extent-py)*100);
  }).join(" ")+"Z";
}
