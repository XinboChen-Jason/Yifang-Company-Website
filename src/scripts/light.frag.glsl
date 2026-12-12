precision mediump float;
varying vec3 radiance;
varying float softness;

void main() {
  vec2 distanceFromCentre = gl_PointCoord*2. - 1.;
  float r = dot(distanceFromCentre,distanceFromCentre);
  float core = max(0.,1.-r);
  float energy = core*core * mix(1.,core*core,softness);
  gl_FragColor = vec4(radiance * energy, 1.);
}
