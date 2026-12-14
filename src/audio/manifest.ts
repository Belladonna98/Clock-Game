/**
 * Eigene Musikdateien: public/audio/audio-manifest.json
 * Fehlt eine Datei, spielt automatisch die prozedurale Musik.
 */
import { useSyncExternalStore } from 'react';
import type { Rarity, ShopItem } from '../game/shopCatalog';
import { audio } from './engine';

interface ManifestTrack { name?: string; file?: string; price?: number; rarity?: string; id?: string; }
interface Manifest { standard?: ManifestTrack | null; shop?: ManifestTrack[]; }

const RARITIES: Rarity[] = ['gewoehnlich', 'selten', 'episch', 'legendaer'];
let customItems: ShopItem[] = [];
const listeners = new Set<() => void>();

const url = (file: string) => `${import.meta.env.BASE_URL}audio/${file.replace(/^\/+/, '')}`;

export async function loadAudioManifest() {
  try {
    const res = await fetch(url('audio-manifest.json'), { cache: 'no-cache' });
    if (!res.ok) return;
    const m = (await res.json()) as Manifest;
    if (m.standard?.file) audio.registerFile('music-wiegenlied', url(m.standard.file));
    customItems = (m.shop ?? [])
      .filter((t) => t.file && t.name)
      .map((t, i) => {
        const id = `music-custom-${t.id ?? i}`;
        audio.registerFile(id, url(t.file!));
        return {
          id,
          category: 'music' as const,
          name: t.name!,
          description: 'Eigener Musiktitel',
          rarity: RARITIES.includes(t.rarity as Rarity) ? (t.rarity as Rarity) : 'selten',
          price: Math.max(0, Math.round(Number(t.price) || 0)),
          file: t.file,
        };
      });
    listeners.forEach((l) => l());
  } catch {
    /* kein Manifest -> nur prozedurale Musik */
  }
}

export function useCustomItems(): ShopItem[] {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => customItems);
}
