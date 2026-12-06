import { sceneGlsl } from '../../../../styles/scene-rgb';

/*
 * Zero University's money-clipping shaders, copied from the original page: a waving sheet lit by a matcap (vertex `Dx`,
 * fragment `Ox`); `#include <colorspace_fragment>` added because this renderer converts colour in the material.
 */
export const CLIP_VERT = /* glsl */ `    

    precision highp float;

    uniform float uWaviness;
    uniform float uTime;
    uniform float uSeed;

    varying vec2 vUv;
    varying vec2 vMatcapUv;

    void main() {
        vUv = uv;

        float s = uSeed * 6.283;
        float p1 = uTime * 1.2 + uv.x * 5.0 + uv.y * 3.0 + s;
        float p2 = uTime * 1.8 + uv.x * 3.0 - uv.y * 4.0 + s * 1.7;
        float p3 = uTime * 0.7 + uv.y * 6.0 + s * 2.3;
        float waveZ = uWaviness * (
            sin(p1) * 3.0 + sin(p2) * 2.0 + sin(p3) * 1.5
        );

        vec3 displaced = vec3(position.x, position.y, position.z + waveZ);

        float dzdx = uWaviness * (cos(p1) * 5.0 * 3.0 + cos(p2) * 3.0 * 2.0);
        float dzdy = uWaviness * (cos(p1) * 3.0 * 3.0 - cos(p2) * 4.0 * 2.0 + cos(p3) * 6.0 * 1.5);
        vec3 surfNormal = normalize(vec3(-dzdx, -dzdy, 1.0));

        vec3 viewNormal = normalize(normalMatrix * surfNormal);
        vMatcapUv = viewNormal.xy * 0.5 + 0.5;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
    }
`;

export const CLIP_FRAG = /* glsl */ `    

    precision highp float;

    uniform sampler2D uTexture;
    uniform sampler2D uMatcap;
    uniform float uOpacity;
    uniform float uMatcapStrength;
    uniform float uBrightness;
    uniform float uSeed;

    uniform vec2 uTexOffset;
    uniform vec2 uTexScale;

    varying vec2 vUv;
    varying vec2 vMatcapUv;

    float tearHash(float p) {
        p = fract(p * 0.1031);
        p *= p + 33.33;
        p *= p + p;
        return fract(p);
    }

    float tearNoise(float p) {
        float i = floor(p);
        float f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(tearHash(i), tearHash(i + 1.0), f);
    }

    float tearFbm(float p) {
        return tearNoise(p) * 0.5
             + tearNoise(p * 2.0 + 5.7) * 0.3
             + tearNoise(p * 4.0 + 11.3) * 0.2;
    }

    void main() {
        
        float tearDepth = 0.12;
        float seed = uSeed * 13.7;

        float tearBottom = tearFbm(vUv.x * 35.0 + seed) * tearDepth;
        float tearTop = tearFbm(vUv.x * 35.0 + seed + 100.0) * tearDepth;

        if (vUv.y < tearBottom || vUv.y > 1.0 - tearTop) {
            discard;
        }

        vec2 mcUv = gl_FrontFacing ? vMatcapUv : vec2(1.0 - vMatcapUv.x, 1.0 - vMatcapUv.y);
        vec3 matcapColor = texture2D(uMatcap, mcUv).rgb;
        vec3 lighting = mix(vec3(1.0), matcapColor, uMatcapStrength) * uBrightness;

        if (!gl_FrontFacing) {
            vec3 backBase = vec3(${sceneGlsl('stackPaperBack')});
            gl_FragColor = vec4(backBase * lighting, uOpacity);
            #include <colorspace_fragment>
            return;
        }

        vec2 atlasUv = vUv * uTexScale + uTexOffset;
        vec4 texColor = texture2D(uTexture, atlasUv);
        gl_FragColor = vec4(texColor.rgb * lighting, texColor.a * uOpacity);
        #include <colorspace_fragment>
    }
`;
