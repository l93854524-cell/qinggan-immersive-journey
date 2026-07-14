export const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const earthFragmentShader = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform sampler2D normalMap;
  uniform vec3 keyDirection;
  uniform vec3 greenColor;
  uniform float greenIntensity;
  uniform float nightIntensity;
  uniform float ambientIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 dayColor = texture2D(dayMap, vUv).rgb;
    vec3 nightColor = texture2D(nightMap, vUv).rgb;
    vec3 normalDetail = texture2D(normalMap, vUv).rgb * 2.0 - 1.0;
    vec3 normal = normalize(vNormal + normalDetail * 0.075);
    float light = dot(normal, normalize(keyDirection));
    float daylight = smoothstep(-0.18, 0.34, light);
    float diffuse = ambientIntensity + max(light, 0.0) * 0.86;

    float landSignal = smoothstep(0.01, 0.13, dayColor.g - dayColor.b * 0.72);
    float asiaLongitude = smoothstep(0.43, 0.52, vUv.x) * (1.0 - smoothstep(0.78, 0.88, vUv.x));
    float asiaLatitude = smoothstep(0.26, 0.38, vUv.y) * (1.0 - smoothstep(0.72, 0.84, vUv.y));
    float asiaMask = landSignal * asiaLongitude * asiaLatitude;
    vec3 highlightedDay = mix(dayColor, dayColor * 0.72 + greenColor * 0.5, asiaMask * greenIntensity);

    float citySignal = smoothstep(0.28, 0.82, max(nightColor.r, max(nightColor.g, nightColor.b)));
    float duskBand = 1.0 - smoothstep(0.18, 0.72, daylight);
    vec3 cities = nightColor * citySignal * duskBand * nightIntensity;
    vec3 surface = highlightedDay * diffuse * mix(0.28, 1.0, daylight) + cities;

    float viewFresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 3.2);
    surface += vec3(0.04, 0.12, 0.25) * viewFresnel * 0.22;
    gl_FragColor = vec4(surface, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 glowColor;
  uniform vec3 violetColor;
  uniform float intensity;
  uniform float power;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), power);
    float violetMix = smoothstep(0.45, 1.0, fresnel);
    vec3 color = mix(glowColor, violetColor, violetMix * 0.38);
    gl_FragColor = vec4(color * intensity * fresnel, fresnel * intensity * 0.72);
    #include <colorspace_fragment>
  }
`;
