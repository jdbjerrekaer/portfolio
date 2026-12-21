import { Reveal, stagger } from "@/components/Reveal";
import { resolveAssetSrc } from "@/lib/utils/paths";
import styles from "./page.module.scss";

const clips = [
  {
    src: "/videos/karate/rotterdam-2018-semifinal.mp4",
    poster: "/videos/karate/rotterdam-2018-semifinal.jpg",
    caption: "Semifinal highlights, 6th Rotterdam Open (Kyokushinkai Tezuka Cup), 2018",
  },
  {
    src: "/videos/karate/scotland-3rd-place-v4.mp4",
    poster: "/videos/karate/scotland-3rd-place-v4.jpg",
    caption: "Fight for 3rd place, Scottish Open 2018, highlights (I’m aka, red)",
  },
  {
    src: "/videos/karate/shiro-fight-v2.mp4",
    poster: "/videos/karate/shiro-fight-v2.jpg",
    caption: "Tournament fight highlights, ending on my knockdown (I’m shiro, white)",
  },
  {
    src: "/videos/karate/scs-2016.mp4",
    poster: "/videos/karate/scs-2016.jpg",
    caption: "Fight at the 22nd Sabaki Challenge Spirit, the Ashihara Karate world cup, 2016",
  },
  {
    src: "/videos/karate/japan.mp4",
    poster: "/videos/karate/japan.jpg",
    caption: "All Japan Shin Kyokushin tournament, Ehime regional qualifier, 2015 (I’m in red)",
  },
];

const [lead, ...rest] = clips;

function Clip({ clip, index }: { clip: (typeof clips)[number]; index: number }) {
  return (
    <figure className={`${styles.karateClip} reveal-item`} style={stagger(index)}>
      <video
        className={styles.karateVideo}
        src={resolveAssetSrc(clip.src)}
        poster={resolveAssetSrc(clip.poster)}
        controls
        playsInline
        preload="none"
        aria-label={clip.caption}
      />
      <figcaption className={styles.karateCaption}>{clip.caption}</figcaption>
    </figure>
  );
}

export function KarateClips() {
  return (
    <Reveal id="karate" className={styles.karate}>
      <div className={`${styles.subhead} reveal-item`}>
        <h3>Bareknuckle full-contact karate</h3>
      </div>
      <div className={styles.karateGrid}>
        <Clip clip={lead} index={1} />
        <div className={styles.karateMore}>
          {rest.map((clip, index) => <Clip key={clip.src} clip={clip} index={index + 2} />)}
        </div>
      </div>
    </Reveal>
  );
}
