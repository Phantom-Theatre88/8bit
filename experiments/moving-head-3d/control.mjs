export const ranges={pan:540,tilt:270};
export const byte=v=>Math.max(0,Math.min(255,Math.round(Number(v)||0)));
export function angle(coarse,fine,bits,axis){return ((bits===16?(byte(coarse)*256+byte(fine))/65535:byte(coarse)/255)-.5)*ranges[axis];}
export function makeState(){return {bits:16,axis:'pan',pan:{coarse:128,fine:0},tilt:{coarse:128,fine:0}};}
export function setByte(state,kind,v){state[state.axis][kind]=byte(v);return state;}
export function angles(state){return Object.fromEntries(['pan','tilt'].map(a=>[a,angle(state[a].coarse,state[a].fine,state.bits,a)]));}
export function advance(position,target,dt,speed=90){return position+Math.sign(target-position)*Math.min(Math.abs(target-position),speed*Math.max(0,Math.min(.05,dt)));}
