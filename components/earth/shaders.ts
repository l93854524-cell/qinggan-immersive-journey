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
    vec3 dayColor = clearDayColor;
    vec3 nightColor = texture2D(nightMap, vUv).rgb;
    vec3 normalDetail = texture2D(normalMap, vUv).rgb * 2.0 - 1.0;
    vec3 normal = normalize(vNormal + normalDetail * 0.075);
    float light = dot(normal, normalize(keyDirection));
    float daylight = smoothstep(-twilightSoftness, 0.38, light);
    float diffuse = 0.6 + ambientIntensity * 0.18 + max(light, 0.0) * 0.24;

    float oceanSignal = smoothstep(0.025, 0.14, clearDayColor.b - clearDayColor.r * 0.55);
    float polarSignal = smoothstep(0.58, 0.92, min(clearDayColor.r, min(clearDayColor.g, clearDayColor.b)));
    float desertSignal = smoothstep(0.06, 0.26, clearDayColor.r - clearDayColor.b) *
      smoothstep(0.12, 0.58, clearDayColor.g);
    float clearLuma = dot(clearDayColor, vec3(0.2126, 0.7152, 0.0722));
    float oceanDetail = smoothstep(0.025, 0.58, clearDayColor.b + clearLuma * 0.45);
    vec3 deepCobaltOcean = vec3(0.002, 0.014, 0.09);
    vec3 cobaltOcean = vec3(0.006, 0.075, 0.31);
    vec3 oceanTint = mix(deepCobaltOcean, cobaltOcean, clamp(oceanDetail * 0.52 + daylight * 0.2, 0.0, 1.0));
    vec3 detailedOcean = oceanTint * (0.66 + clearDayColor * 0.58);
    dayColor = mix(dayColor, detailedOcean, oceanSignal * min(oceanLift * 1.08, 0.72));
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

    float textureDifference = length(cloudyDayColor - clearDayColor);
    float cloudyBrightness = max(cloudyDayColor.r, max(cloudyDayColor.g, cloudyDayColor.b));
    float embeddedCloudMask = smoothstep(0.08, 0.42, textureDifference) *
      smoothstep(0.38, 0.82, cloudyBrightness);
    float whiteCloudMass = smoothstep(0.14, 0.7, embeddedCloudMask) *
      smoothstep(0.42, 0.9, cloudyBrightness);
    float cloudWhite = embeddedCloudMask;
    float landSignal = (1.0 - oceanSignal) *
      (1.0 - polarSignal * polarLatitude) *
      (1.0 - cloudWhite);
    vec3 sourceDetail = clearDayColor / max(clearLuma, 0.08);
    sourceDetail = clamp(sourceDetail, vec3(0.58), vec3(1.42));
    float vegetationSignal = smoothstep(-0.015, 0.16, clearDayColor.g - clearDayColor.r * 0.72);
    vec3 forestTone = vec3(0.045, 0.16, 0.075);
    vec3 mossTone = vec3(0.26, 0.47, 0.22);
    vec3 naturalLand = mix(forestTone, mossTone, smoothstep(0.07, 0.5, clearLuma));
    naturalLand *= mix(vec3(0.88, 0.84, 0.76), sourceDetail, 0.62);
    float naturalLandMix = landSignal * mix(0.12, 0.3, vegetationSignal);
    dayColor = mix(dayColor, naturalLand, naturalLandMix);
    float asiaLongitude = smoothstep(0.43, 0.52, vUv.x) * (1.0 - smoothstep(0.78, 0.88, vUv.x));
    float asiaLatitude = smoothstep(0.26, 0.38, vUv.y) * (1.0 - smoothstep(0.72, 0.84, vUv.y));
    float asiaMask = landSignal * asiaLongitude * asiaLatitude;
    float australiaLongitude = smoothstep(0.76, 0.82, vUv.x) *
      (1.0 - smoothstep(0.95, 0.995, vUv.x));
    float australiaLatitude = smoothstep(0.17, 0.25, vUv.y) *
      (1.0 - smoothstep(0.48, 0.55, vUv.y));
    float australiaLand = (1.0 - oceanSignal) * (1.0 - cloudWhite);
    float australiaMask = australiaLand * australiaLongitude * australiaLatitude;
    float sideLitAsia = asiaMask * smoothstep(-0.16, 0.56, light);
    float greenRegionMask = max(sideLitAsia, australiaMask * 0.78);
    float regionalLift = greenRegionMask * min(greenIntensity, 0.42);
    vec3 highlightedDay = mix(
      dayColor,
      dayColor * 0.82 + greenColor * 0.38,
      regionalLift
    );
    float australiaTreatment = australiaMask * 0.58;
    vec3 australiaNatural = naturalLand * vec3(0.88, 1.12, 0.88) +
      clearDayColor * vec3(0.1, 0.08, 0.045);
    highlightedDay = mix(highlightedDay, australiaNatural, australiaTreatment);
    vec3 embeddedCloudColor = mix(
      vec3(0.72, 0.83, 0.93),
      vec3(0.985, 0.997, 1.0),
      smoothstep(0.32, 0.86, cloudyBrightness)
    );
    highlightedDay = mix(
      highlightedDay,
      embeddedCloudColor,
      max(embeddedCloudMask * 0.52, whiteCloudMass) * embeddedCloudMix * 0.96
    );

    float cityLuminance = max(nightColor.r, max(nightColor.g, nightColor.b));
    float citySignal = smoothstep(0.08, 0.46, cityLuminance);
    float chinaLongitude = smoothstep(0.69, 0.72, vUv.x) *
      (1.0 - smoothstep(0.86, 0.89, vUv.x));
    float chinaLatitude = smoothstep(0.58, 0.63, vUv.y) *
      (1.0 - smoothstep(0.79, 0.83, vUv.y));
    float eastChinaLongitude = smoothstep(0.76, 0.79, vUv.x) *
      (1.0 - smoothstep(0.86, 0.89, vUv.x));
    float eastChinaLatitude = smoothstep(0.6, 0.64, vUv.y) *
      (1.0 - smoothstep(0.77, 0.81, vUv.y));
    float chinaMask = max(chinaLongitude * chinaLatitude * 0.72,
      eastChinaLongitude * eastChinaLatitude) * (1.0 - oceanSignal);
    float japanLongitude = smoothstep(0.85, 0.865, vUv.x) *
      (1.0 - smoothstep(0.915, 0.93, vUv.x));
    float japanLatitude = smoothstep(0.64, 0.675, vUv.y) *
      (1.0 - smoothstep(0.78, 0.81, vUv.y));
    float japanMask = japanLongitude * japanLatitude;
    float chinaCitySignal = smoothstep(0.04, 0.18, cityLuminance);
    float broadChinaLights = mix(citySignal, max(citySignal, chinaCitySignal), chinaMask);
    float japanShoulder = 1.0 - exp(-broadChinaLights * 1.15);
    float compressedJapan = mix(broadChinaLights, japanShoulder, japanMask * 0.82);
    float duskBand = 0.34 + 0.66 * (1.0 - smoothstep(0.18, 0.72, daylight));
    vec3 warmCities = nightColor * vec3(1.52, 0.94, 0.38);
    float chinaGain = mix(1.0, 2.35, chinaMask);
    float japanGain = mix(1.0, 0.76, japanMask);
    vec3 cities = warmCities * compressedJapan * chinaGain * japanGain * duskBand * nightIntensity;
    vec3 nightBlue = mix(vec3(0.012, 0.075, 0.23), highlightedDay * vec3(0.2, 0.38, 0.68), 0.64);
    float sideLightBoost = smoothstep(0.12, 0.82, light) * 0.22;
    vec3 litDay = highlightedDay * (diffuse + sideLightBoost);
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
