import type { CSSProperties } from 'react';
import type { Scene } from './iso';

interface IsoSceneProps {
  scene: Scene;
  className?: string;
}

/** Pinta una escena ya calculada. Es decorativa: el texto vive en el HTML. */
export function IsoScene({ scene, className }: IsoSceneProps) {
  return (
    <svg className={className} viewBox={scene.viewBox} aria-hidden="true" focusable="false">
      {scene.blocks.map((block, i) => (
        <g key={i} className={block.cls} style={block.vars as CSSProperties | undefined}>
          {block.faces.map((face, j) => (
            // El trazo del mismo color tapa las costuras del antialiasing.
            <polygon key={j} className={face.inner ? 'inner' : undefined} points={face.points} fill={face.fill} stroke={face.fill} strokeWidth={0.6} strokeLinejoin="round" />
          ))}
        </g>
      ))}
    </svg>
  );
}
