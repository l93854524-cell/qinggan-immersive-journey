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
  uniform sampler2D clearDayMap;
  uniform sampler2D nightMap;
  uniform sampler2D normalMap;
  uniform vec3 keyDirection;
  uniform vec3 greenColor;
  uniform float greenIntensity;
  uniform float nightIntensity;
  uniform float ambientIntensity;
  uniform float oceanLift;
  uniform float twilightSoftness;
  uniform float polarSuppression;
  uniform float desertSuppression;
  uniform float embeddedCloudMix;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 cloudyDayColor = texture2D(dayMap, vUv).rgb;
    vec3 clearDayColor = texture2D(clearDayMap, vUv).rgb;
    vec3 dayColor = mix(clearDayColor, cloudyDayColor, embeddedCloudMix);
    vec3 nightColor = texture2D(nightMap, vUv).rgb;
    vec3 normalDetail = texture2D(normalMap, vUv).rgb * 2.0 - 1.0;
    vec3 normal = normalize(vNormal + normalDetail * 0.075);
    float light = dot(normal, normalize(keyDirection));
    float daylight = smoothstep(-twilightSoftness, 0.38, light);
    float diffuse = 0.6 + ambientIntensity * 0.18 + max(light, 0.0) * 0.24;

    float oceanSignal = smoothstep(0.025, 0.14, clearDayColor.b - clearDayColor.r * 0.55);
    float polarSignal = smoothstep(0.58, 0.92, min(dayColor.r, min(dayColor.g, dayColor.b)));
    float desertSignal = smoothstep(0.06, 0.26, clearDayColor.r - clearDayColor.b) *
      smoothstep(0.12, 0.58, clearDayColor.g);
    vec3 oceanTint = mix(vec3(0.006, 0.055, 0.19), vec3(0.008, 0.19, 0.49), daylight);
    dayColor = mix(dayColor, oceanTint, oceanSignal * oceanLift * 0.72);
    float polarLatitude = smoothstep(0.72, 0.94, abs(vUv.y * 2.0 - 1.0));
    dayColor = mix(
      dayColor,
      dayColor * vec3(0.75, 0.82, 0.9),
      polarSignal * polarLatitude * polarSuppression
    );
    dayColor = mix(
      dayColor,
      dayColor * vec3(0.42, 0.72, 0.46) + vec3(0.01, 0.2, 0.07),
      desertSignal * desertSuppression * 0.92
    );

    float cloudWhite = smoothstep(0.5, 0.86, min(dayColor.r, min(dayColor.g, dayColor.b)));
    float landSignal = smoothstep(0.01, 0.13, clearDayColor.g - clearDayColor.b * 0.72) * (1.0 - cloudWhite);
    dayColor = mix(
      dayColor,
      dayColor * vec3(0.58, 1.18, 0.72) + vec3(0.005, 0.045, 0.018),
      landSignal * 0.42
    );
    float asiaLongitude = smoothstep(0.43, 0.52, vUv.x) * (1.0 - smoothstep(0.78, 0.88, vUv.x));
    float asiaLatitude = smoothstep(0.26, 0.38, vUv.y) * (1.0 - smoothstep(0.72, 0.84, vUv.y));
    float asiaMask = landSignal * asiaLongitude * asiaLatitude;
    float australiaLongitude = smoothstep(0.78, 0.84, vUv.x) *
      (1.0 - smoothstep(0.94, 0.99, vUv.x));
    float australiaLatitude = smoothstep(0.2, 0.29, vUv.y) *
      (1.0 - smoothstep(0.46, 0.53, vUv.y));
    float australiaLand = (1.0 - oceanSignal) * (1.0 - cloudWhite);
    float australiaMask = australiaLand * australiaLongitude * australiaLatitude;
    float greenRegionMask = max(asiaMask, australiaMask * 0.86);
    vec3 highlightedDay = mix(
      dayColor,
      dayColor * 0.68 + greenColor * 0.58,
      greenRegionMask * greenIntensity
    );

    float citySignal = smoothstep(0.08, 0.46, max(nightColor.r, max(nightColor.g, nightColor.b)));
    float duskBand = 0.34 + 0.66 * (1.0 - smoothstep(0.18, 0.72, daylight));
    vec3 warmCities = nightColor * vec3(1.52, 0.94, 0.38);
    vec3 cities = warmCities * citySignal * duskBand * nightIntensity;
    vec3 nightBlue = mix(vec3(0.012, 0.075, 0.23), highlightedDay * vec3(0.2, 0.38, 0.68), 0.64);
    vec3 litDay = highlightedDay * diffuse;
    vec3 surface = mix(nightBlue, litDay, daylight) + cities;
    float surfaceLuma = dot(surface, vec3(0.2126, 0.7152, 0.0722));
    surface = mix(vec3(surfaceLuma), surface, 1.16);

    float viewFresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 3.2);
    surface += vec3(0.04, 0.12, 0.25) * viewFresnel * 0.22;
    float sunlitRim = viewFresnel * smoothstep(-0.3, 0.72, dot(normalize(vNormal), normalize(keyDirection)));
    surface += mix(vec3(0.12, 0.48, 0.9), vec3(0.82, 0.97, 1.0), sunlitRim) * sunlitRim * 0.42;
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
  uniform vec3 lightDirection;
  uniform float backlightBias;
  uniform float layerOpacity;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    float fresnel = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), power);
    float directional = smoothstep(-0.45, 0.75, dot(normal, normalize(lightDirection)));
    float backlight = mix(0.34, 1.0, directional) * backlightBias + (1.0 - backlightBias);
    float violetMix = smoothstep(0.45, 1.0, fresnel);
    vec3 color = mix(glowColor, violetColor, violetMix * 0.38);
    gl_FragColor = vec4(
      color * intensity * fresnel * backlight * layerOpacity,
      fresnel * intensity * 0.58 * backlight * layerOpacity
    );
    #include <colorspace_fragment>
  }
`;
