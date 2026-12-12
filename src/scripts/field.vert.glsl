precision highp float;
attribute vec3 samplePoint;
uniform float time;
uniform float pitch;
uniform float size;
uniform float light;
varying vec3 radiance;
varying float softness;
const float tau = 6.28318530718;

mat2 rotate(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c,s,-s,c);
}

// Slices of a corrugated, nearly closed torus. The grid follows the surface
// through folds, so its projected density draws the white curves of light.
void main() {
  float t = time * .245;
  float a = samplePoint.x * tau;
  float b = samplePoint.y * tau;
  float grain = samplePoint.z;
  float wave = sin(3.*a - .73*t + .7*sin(2.*b + t));
  float pleat = cos(2.*a + 3.*b - 1.3*t + .7*cos(3.*a+t));
  float r = .464 + .044*wave + .039*pleat;
  float bend = b + .5*sin(2.*a + .88*t) + .26*cos(3.*a - t);
  float radius = .505 + r*cos(bend) + .052*sin(3.*a + .81*t)
               + .039*cos(4.*a - 2.*b - .67*t)
               + .026*sin(9.*a + 2.*b + t);
  float theta = a + .14*sin(b + 2.*a + .5*t) + .18*sin(.47*t);
  vec3 p = vec3(radius*cos(theta),radius*sin(theta),
    .54*sin(bend) + .22*sin(2.*a + .54*t) + .082*wave + .034*cos(6.*a-2.*b+t));
  p.yz = rotate(1.18 + .14*cos(.66*t) + pitch) * p.yz;
  p.xz = rotate(.24 + .23*sin(.75*t)) * p.xz;
  p.xy = rotate(.83+.22*sin(t*.43)) * p.xy;
  p.y *= 1.11;
  float front = smoothstep(-.68,.7,p.z);
  p.xy *= 1. + .155*p.z;
  float strand = .5+.5*cos(bend - 1.55 + .18*sin(3.*a+t));
  float seam = pow(strand, 20.);
  float glint = pow(.5+.5*sin(2.*a+2.*b+1.1*t), 9.);
  float warm = smoothstep(.03,.55,p.y)*smoothstep(-.2,.5,p.x);
  vec3 blue = mix(vec3(.07,.24,.84),vec3(.13,.41,1.),strand);
  vec3 ice = mix(vec3(.59,.83,1.),vec3(1.,.65,.35),warm);
  vec3 colour = mix(blue,ice,min(1., .09*glint + .85*seam + .70*warm));
  float intensity = (.205+.54*front*front) * (.70+.60*grain) + .14*glint;
  radiance = colour * intensity * (.86+.69*seam) * light;
  softness = mix(.28,.04,front);
  gl_Position = vec4(.595*p.xy,0.,1.);
  gl_PointSize = max(1.4, size * (1.75 + .94*front + .45*grain + .67*seam));
}
