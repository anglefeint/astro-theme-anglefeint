export const vertex = `attribute vec2 position; varying vec2 uv;
    void main(){ uv=position*.5+.5; gl_Position=vec4(position,0.,1.); }`;
export const fragment = `precision mediump float;
    varying vec2 uv;
    uniform sampler2D rain;
    uniform float liquid, time, repair, signalMotion;
    uniform vec2 pointer, size;
    uniform vec4 seamColor;
    float segment(vec2 p, vec2 a, vec2 b){
      vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
    }
    void main(){
      vec2 p=vec2(uv.x,1.-uv.y);
      float crack=1.;
      // One crooked seam and two staggered branches form four broad pieces.
      crack=min(crack,segment(p,vec2(.57,0.),vec2(.52,.28)));
      crack=min(crack,segment(p,vec2(.52,.28),vec2(.67,.59)));
      crack=min(crack,segment(p,vec2(.67,.59),vec2(.61,1.)));
      crack=min(crack,segment(p,vec2(.52,.28),vec2(1.,.23)));
      crack=min(crack,segment(p,vec2(.67,.59),vec2(0.,.64)));
      float split=p.y<.28 ? mix(.57,.52,p.y/.28) :
        p.y<.59 ? mix(.52,.67,(p.y-.28)/.31) : mix(.67,.61,(p.y-.59)/.41);
      float shard=p.x<split ? step(.64-p.x*.05/.67,p.y) :
        2.+step(.28-(p.x-.52)*.05/.48,p.y);
      float tilt=(shard-1.5)*.055;
      vec2 local=p-.5;
      vec2 tilted=vec2(local.x*cos(tilt)-local.y*sin(tilt),
        local.x*sin(tilt)+local.y*cos(tilt));
      vec2 broken=tilted-local;
      broken+=vec2(sin(shard*5.7+1.),cos(shard*3.1+2.))*.065;
      broken+=tilted*(.022+shard*.012);
      vec2 delta=p-pointer;
      delta.x*=size.x/size.y;
      float radius=length(delta);
      float wave=sin(radius*29.-time*2.7)*exp(-radius*3.2);
      vec2 bend=delta/(radius+.06)*wave*.055;
      bend+=vec2(sin(p.y*8.+time*.55+wave),cos(p.x*7.-time*.4))*.026;
      vec2 sampleUV=clamp(p+mix(broken,bend,liquid)*(1.-repair),.015,.985);
      vec3 code=texture2D(rain,sampleUV).rgb;
      float sheen=.5+.5*sin(p.x*8.+p.y*5.+shard*.9);
      float pixel=1./max(size.x,size.y);
      float rim=1.-smoothstep(pixel*.25,pixel*.85,crack);
      float shadow=1.-smoothstep(.002,.009,crack);
      vec3 glass=code*mix(.66,.62,liquid)+vec3(.065,.09,.08)*(sheen*.65+.18);
      glass*=1.-shadow*.48*(1.-liquid);
      glass+=seamColor.rgb*seamColor.a*rim*(1.-liquid)*(1.-repair);
      // A quiet data pulse follows the existing fracture, never a second overlay.
      float phase=mod(time,4.5);
      float packet=(1.-smoothstep(.015,.07,abs(p.y-(phase-1.)/1.5)))
        *step(1.,phase)*(1.-step(2.5,phase))*signalMotion;
      glass+=vec3(.25,1.,.48)*rim*(.18+packet*.8)*(1.-liquid)*(1.-repair);
      // Junction arrivals briefly excite only the sampled code, not the glass surface.
      float arrival=(phase-1.)/1.5;
      float gate=step(1.,phase)*(1.-step(2.5,phase))*signalMotion;
      float junctionA=exp(-abs(arrival-.28)*28.)*exp(-abs(p.x-.52)*16.);
      float junctionB=exp(-abs(arrival-.59)*28.)*exp(-abs(p.x-.67)*16.);
      float codeMask=smoothstep(.12,.5,code.g)*max(0.,code.g-code.r);
      glass+=vec3(.42,1.,.58)*(junctionA+junctionB)*codeMask*.65*gate*(1.-liquid)*(1.-repair);
      float silver=pow(max(0.,wave),7.)*exp(-radius*1.9);
      glass+=vec3(.45,.57,.51)*silver*liquid;
      float fold=pow(.5+.5*sin(p.x*15.+p.y*3.+wave*2.5+time*.55),12.);
      glass+=vec3(.26,.33,.3)*fold*liquid*exp(-radius*1.8);
      gl_FragColor=vec4(glass,1.);
    }`;
