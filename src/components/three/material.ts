// Art-directed sapphire, edge reflections and etched circuitry in object space.
// Computing the micro-detail here avoids large maps and a postprocessing pass.
export const vertexShader = /* glsl */ `
  varying vec3 p;
  varying vec3 worldNormal;
  varying vec3 n;
  void main(){
    p = position;
    n = normal;
    worldNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

export const fragmentShader = /* glsl */ `
  varying vec3 p;
  varying vec3 worldNormal;
  varying vec3 n;
  uniform float width;
  uniform float height;
  uniform float layer;

  float stroke(float d, float w){
    float t = max(.001, fwidth(d)*.62);
    return 1.-smoothstep(w-t,w+t,abs(d));
  }
  float beam(float d, float scale){
    return exp(-abs(d)*scale);
  }
  float segment(vec2 p, vec2 a, vec2 b){
    vec2 v = b-a;
    return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
  }
  float box2(vec2 p, vec2 b, float r){
    vec2 q = abs(p)-b+r;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
  }
  float symbol(vec2 q){
    q *= mat2(.881,.473,-.473,.881);
    vec2 s = vec2(abs(q.x),abs(q.y));
    float brackets = segment(s,vec2(.56,.38),vec2(.93,0.));
    float slash = segment(q,vec2(.24,-.56),vec2(-.24,.56));
    return min(brackets, slash);
  }
  const vec3 cyan = vec3(.16,.74,1.);
  const vec3 blue = vec3(.05,.33,1.);
  const vec3 ice = vec3(.66,.94,1.);
  const vec3 violet = vec3(.32,.15,.91);

  vec3 lid(vec2 q){
    vec2 a = abs(q);
    vec2 b = vec2(max(a.x,a.y),min(a.x,a.y));
    float t = -box2(q, vec2(width), .125);
    float r = length(q);
    float ray = q.x*.72 + q.y*.48;
    vec3 c = mix(vec3(.018,.048,.16),vec3(.14,.34,.80),clamp(.31-q.y*.26+q.x*.36,0.,1.));
    c += blue*.5*beam(t-.055,6.) + cyan*.31*beam(t-.06,25.);
    c += ice*.135*beam(ray+.21,3.5) + violet*.24*beam(ray-.84,4.);
    c += cyan*.24*beam(q.x-.86,3.)*smoothstep(.15,1.45,-q.y);
    c += blue*.18*beam(r-.92,3.);
    c += vec3(.31,.65,1.)*(stroke(t-.09,.006)*.68+stroke(t-.14,.003)*.34);
    c += ice*stroke(t-.037,.009)*.85;
    // Photolithographic grid and four etched corner marks
    vec2 grid = abs(fract(q*17.+.5)-.5);
    c += vec3(.056,.105,.18)*(1.-smoothstep(.02,.15,length(grid)))*smoothstep(.65,1.18,r);
    float plus = min(segment(a,vec2(1.12,1.19),vec2(1.26,1.19)),segment(a,vec2(1.19,1.12),vec2(1.19,1.26)));
    c += stroke(plus,.009)*ice*.92;
    float mark = b.x-1.25;
    c += cyan * stroke(mark, .017) * (1.-smoothstep(.37,.38,b.y)) * stroke(fract(b.y*19.+.5)-.5,.085)*.8;
    float d = symbol(q);
    c += beam(max(0.,d-.06),10.)*vec3(.16,.32,.59);
    c += beam(max(0.,d-.07),26.)*cyan*.25;
    c = mix(c,vec3(.96,1.,1.),stroke(d,.081));
    return c;
  }

  vec3 circuit(vec2 q, float glass){
    vec2 a = abs(q);
    vec2 b = vec2(max(a.x,a.y),min(a.x,a.y));
    float t = -box2(q,vec2(width),.09);
    vec3 c = mix(vec3(.025,.075,.19),vec3(.017,.19,.49),glass);
    c += cyan*.25*beam(t-.04,8.) + blue*.45*beam(t-.14,7.);
    c += (stroke(t-.09,.006)+stroke(t-.15,.006))*.8*ice;
    float slope = b.x + b.y;
    float track = floor(b.y*11.);
    float trace = fract((b.y+max(0.,b.x-1.08-track*.008)*.9)*11.);
    float power = 1.-smoothstep(.51,1.37,b.x);
    c += cyan*(.33+.42*glass)*stroke(trace-.5,.052)*smoothstep(.12,.18,t);
    c += ice*stroke(b.x-1.182,.022)*stroke(trace-.5,.19);
    c += blue*stroke(fract(slope*9.)-.5,.024)*.5;
    c += (cyan*.72+blue*.62)*power;
    c += vec3(.65)*power*power;
    return c;
  }

  vec3 wall(vec3 q, float glass){
    float y = q.y/height;
    float x = abs(n.z)>abs(n.x) ? q.x : -q.z;
    float edge = width-abs(x);
    float nearEnd = smoothstep(width-.36,width,abs(x));
    float side = abs(n.x);
    float f = x/width;
    float shine = beam(f+.8,17.)*.35 + beam(f-.67,9.)*.21 + beam(f+.64,68.)*.45;
    vec3 c = mix(vec3(.016,.052,.15),vec3(.068,.036,.16),side);
    c += vec3(.015,.082,.24)*(.7+.5*sin(f*3.6+side*4.+y*.39));
    c += blue*(shine*.49+nearEnd*.33) + violet*side*beam(f-.5,3.)*.46;
    float inside = layer>0.5 ? -y : y;
    c += blue*(.45+shine)*beam(inside-.94,4.) + cyan*.43*beam(inside-.78,13.);
    c += cyan*.36*beam(y-.93,12.);
    c += ice*stroke(y-.83,.016)* .66 + cyan*.58*stroke(y+.77,.012);
    c += blue*stroke(y+.53,.012)*.68;
    c += vec3(.1,.34,.64)*beam(edge-.094,17.);
    if (glass>.5) {
      c = mix(vec3(.014,.20,.6),vec3(.046,.25,.73),side);
      c += blue*shine + cyan*.16;
      c += ice*.64*(beam(y-.72,6.)+beam(y+.79,4.));
      c += ice*(.04+.87*nearEnd+shine*.8)*(.63+.37*y);
      c += (.65+.25*sin(x*38.))*cyan*stroke(fract(x*15.)-.5,.04);
      c -= vec3(.01,.12,.2)*stroke(y,.27);
    } else {
      // Status lights, cooling slots and a milled channel
      float led = length(vec2((mod(x+.065,.13)-.065),q.y-.019));
      float field = smoothstep(-1.28,-1.16,x)*(1.-smoothstep(-.86,-.81,x));
      float bar = box2(vec2(x+.15,q.y-.019),vec2(.39,.027),.022);
      c += field*(ice*stroke(led,.028)+cyan*beam(led,18.)*1.4);
      c += cyan*beam(bar,23.)*.4+ice*.94*stroke(bar,.009);
      c += vec3(.078,.32,.60)*stroke(bar+.014,.01);
      float slots = stroke(fract((x-q.y*.175)*16.)-.5,.19)*stroke(q.y-.02,.077);
      c *= 1.-.93*slots*smoothstep(.37,.4,x)*(1.-smoothstep(1.15,1.18,x));
      c += cyan*.6*stroke(y+.67,.014)*smoothstep(.35,1.,x);
    }
    return c;
  }

  void main(){
    vec3 view = normalize(worldNormal);
    vec3 normal = normalize(n);
    float glass = 1.-smoothstep(0.,.2,abs(layer));
    vec3 c;
    if (layer>1.5) {
      float s = max(max(abs(normal.x),abs(normal.y)),abs(normal.z));
      vec3 base = vec3(.038,.145,.41)+blue*(.3+.24*normal.y);
      c = base*(.65+.38*normal.y-.27*normal.x) + cyan*beam(dot(p,vec3(.6,.8,.39)),24.)*.35;
      c += ice*(1.-smoothstep(.72,1.,s))*.78;
      c += vec3(.08,.45,1.)*pow(1.-abs(view.z),3.);
      vec3 d = vec3(width)-abs(p);
      float edge = max(min(d.x,d.y),min(max(d.x,d.y),d.z));
      c += cyan*.68*beam(edge-.012,65.);
    } else {
      bool top = normal.y>.7;
      if(top) c = layer>.5 ? lid(p.xz) : circuit(p.xz,glass);
      else c = wall(p,glass);
      float rounding = 1.-max(max(abs(normal.x),abs(normal.y)),abs(normal.z));
      float sheen = smoothstep(.0001,.18,rounding);
      vec3 reflection = reflect(vec3(0.,0.,-1.),view);
      float studio = pow(max(dot(reflection,normalize(vec3(.24,.83,.52))),0.),9.);
      float spec = .48+.3*sin(2.*p.x+p.z)+.34*sin(p.z*5.+p.x*.24);
      c += sheen*(vec3(.13,.41,.78)+ice*studio+spec*ice*.75);
      c += ice*pow(1.-abs(view.z),4.)*.95;
    }
    gl_FragColor = vec4(c,1.);
  }
`
