import { atmosphereOf } from '../data/atmospheres';
import { buildScene, type Scene } from './iso';
import { IsoScene } from './IsoScene';
import { dioramaBlocks, pedestalBlocks } from './dioramas';

const cache = new Map<string, Scene>();

function cachedScene(key: string, build: () => Scene): Scene {
  let scene = cache.get(key);
  if (!scene) {
    scene = build();
    cache.set(key, scene);
  }
  return scene;
}

export function Diorama({ zoneId }: { zoneId: string }) {
  const scene = cachedScene(`zone/${zoneId}`, () =>
    buildScene(dioramaBlocks(zoneId), atmosphereOf(zoneId).deep, [20, 0, 0]),
  );
  return <IsoScene scene={scene} className={`diorama diorama-${zoneId}`} />;
}

export function Pedestal({ zoneId }: { zoneId: string }) {
  const scene = cachedScene(`pedestal/${zoneId}`, () =>
    buildScene(pedestalBlocks(zoneId), atmosphereOf(zoneId).deep),
  );
  return <IsoScene scene={scene} className="pedestal" />;
}
