precision highp float;
attribute vec3 samplePoint;
uniform float time;
uniform float size;
varying vec3 radiance;
varying float softness;

void main() {
  float id = samplePoint.x, d = samplePoint.y, z = samplePoint.z;
  float a = id * 6.2831853 + .017*time*(z-.35);
  float phase = fract(d + (.016+.017*z)*time);
  float r = .28 + 1.03*phase;
  float fade = smoothstep(.0,.21,phase) * (1.-smoothstep(.59,1.,phase));
  float bokeh = pow(z,35.);
  vec2 p = vec2(cos(a),sin(a)) * r;
  float field = 1.-smoothstep(.75,1.,max(abs(p.x),abs(p.y)));
  gl_Position = vec4(p,0.,1.);
  float specular = pow(fract(id*477.),8.);
  vec3 tint = mix(vec3(.10,.34,1.),vec3(.79,.89,1.),specular);
  if (p.y>.1 && p.x>-.06 && z>.58) tint = mix(tint,vec3(1.,.67,.38),.68);
  radiance = tint * field * fade * (.36+.69*specular) * (1.-.62*bokeh);
  softness = .24+.7*bokeh;
  gl_PointSize = max(1.3,size*(1.3 + 2.2*z + 10.*bokeh));
}
