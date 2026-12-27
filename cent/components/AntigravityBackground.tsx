"use client";

import { useEffect, useRef } from "react";

export default function AntigravityBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let particles: {x:number;y:number;vx:number;vy:number;size:number}[] = [];
    let width = 0, height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width*dpr; canvas.height = height*dpr;
      canvas.style.width = width+"px"; canvas.style.height = height+"px";
      ctx.setTransform(dpr,0,0,dpr,0,0);
      particles = Array.from({length:Math.min(105,Math.floor(width*height/11500))},()=>({x:Math.random()*width,y:Math.random()*height,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,size:Math.random()*1.5+.6}));
    };
    const animate = () => {
      ctx.clearRect(0,0,width,height);
      for(let i=0;i<particles.length;i++){
        const p=particles[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fillStyle="rgba(184,223,44,.35)";ctx.fill();
        for(let j=i+1;j<particles.length;j++){
          const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,dist=dx*dx+dy*dy;
          if(dist<10500){ctx.strokeStyle="rgba(184,223,44,"+(0.13*(1-dist/10500))+")";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
        }
      }
      frame=requestAnimationFrame(animate);
    };
    resize(); animate(); window.addEventListener("resize",resize);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={canvasRef} className="cw-antigravity" aria-hidden="true"/>;
}
