import { Component, useCallback, useEffect, useId, useMemo, useRef, useState, lazy, Suspense, type ReactNode } from 'react';
import { ui, type Lang } from '../i18n/ui';
import { BREATH_MS, chestFrames, headBreathFrames, waistY, GREETING_MS, REDUCED_GREETING_MS, gestureTimeline, greetingFrames, greetingPhaseAt, phaseStarts, parseRig, type AvatarRig, type GreetingPhase, type MovingJoint } from '../lib/avatar-motion';
import SceneFallback from './ice/SceneFallback';
import AvatarHand, { handOpeningFrames } from './AvatarHand';
import AvatarSleeve, { sleeveFrames } from './AvatarSleeve';
import SoleShadow from './SoleShadow';
import AvatarJointSurface from './AvatarJointSurface';
import { isHistoryNavigation } from '../lib/navigation';
import '../styles/avatar-interaction.css';

const HeroBricks = lazy(() => import('./ice/HeroBricks'));
const rigBase = '/images/avatar/rig/';
const layerNames = ['body', 'head', 'upper-arm', 'forearm', 'hand'];

class IceBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? <SceneFallback /> : this.props.children; }
}

export default function Avatar({ lang }: { lang: Lang }) {
  const t = ui[lang];
  const [rig, setRig] = useState<AvatarRig | null>(null);
  const [resourceFailed, setResourceFailed] = useState(false);
  const [backgroundPaused, setBackgroundPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [historyNavigation] = useState(isHistoryNavigation);
  const [pageVisible, setPageVisible] = useState(true);
  const [phase, setPhase] = useState<GreetingPhase>('idle');
  const [accepted, setAccepted] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneSettled, setSceneSettled] = useState(false);
  const [sceneTimedOut, setSceneTimedOut] = useState(false);
  const [dark, setDark] = useState(false);
  const [sleeveReady, setSleeveReady] = useState(false);
  const sleeveLoaded = useRef(false);
  const sleevePose = useRef<SVGGElement>(null);
  const sleeveFit = useRef<SVGGElement>(null);
  const sleeveMotion = useMemo(() => rig && sleeveReady ? sleeveFrames(rig) : null, [rig, sleeveReady]);
  const clipId = useId();
  const chest = useRef<SVGGElement>(null);
  const headBreath = useRef<SVGGElement>(null);
  const headLook = useRef<SVGGElement>(null);
  const handPose = useRef<SVGGElement>(null);
  const breathing = useRef<Animation[]>([]);
  const person = useRef<HTMLButtonElement>(null);
  const shoulder = useRef<SVGGElement>(null);
  const elbow = useRef<SVGGElement>(null);
  const wrist = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const phaseRef = useRef<GreetingPhase>('idle');
  const mounted = useRef(false);
  const animations = useRef<Animation[]>([]);
  const sequence = useRef(0);
  const suspended = useRef(false);
  const printing = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const ready = preferencesReady && (!!rig || resourceFailed);
  // Intentional finite gestures remain available while ambient motion is paused.
  // The optional WebGL scene is never a character readiness dependency.
  const canTrigger = ready && visible && pageVisible;
  const current = useRef({ canTrigger, reduced, resourceFailed, greeting: t.greeting });
  current.current = { canTrigger, reduced, resourceFailed, greeting: t.greeting };
  const onSceneSettled = useCallback(() => setSceneSettled(true), []);
  const onSleeveReady = useCallback(() => {
    sleeveLoaded.current = true;
    if (phaseRef.current === 'idle') setSleeveReady(true);
  }, []);

  const resetPose = useCallback(() => {
    for (const joint of [shoulder, elbow, wrist, head]) if (joint.current) joint.current.style.transform = '';
  }, []);
  const releaseResources = useCallback(() => {
    timers.current.forEach(clearTimeout); timers.current = [];
    for (const animation of animations.current) animation.cancel();
    animations.current = [];
    resetPose();
  }, [resetPose]);
  const changePhase = useCallback((next: GreetingPhase) => {
    phaseRef.current = next;
    if (mounted.current) {
      setPhase(next);
      if (next === 'idle' && sleeveLoaded.current) setSleeveReady(true);
    }
  }, []);
  const cancelGesture = useCallback(() => {
    sequence.current++;
    releaseResources();
    changePhase('idle');
  }, [releaseResources, changePhase]);

  useEffect(() => {
    mounted.current = true;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { cancelGesture(); setReduced(media.matches); };
    update(); media.addEventListener('change', update);
    try {
      setBackgroundPaused(localStorage.getItem('ice-paused') === 'true');
      localStorage.removeItem('mingyang:ice-play:v1');
    } catch { /* Storage is optional. */ }
    setPreferencesReady(true);
    const pausePreference = (event: Event) => setBackgroundPaused((event as CustomEvent<boolean>).detail);
    const storedPreference = (event: StorageEvent) => { if (event.key === 'ice-paused') setBackgroundPaused(event.newValue === 'true'); };
    window.addEventListener('ice-pause-change', pausePreference);
    window.addEventListener('storage', storedPreference);
    const theme = () => setDark(document.documentElement.dataset.theme === 'dark');
    theme(); window.addEventListener('ice-theme-change', theme);
    const observer = new IntersectionObserver(([entry]) => {
      const shown = entry.isIntersecting && entry.intersectionRatio >= .2;
      if (!shown) cancelGesture();
      setVisible(shown);
    }, { threshold: [0, .2] });
    if (person.current) observer.observe(person.current);
    const onVisibility = () => {
      const shown = !document.hidden && !printing.current && !suspended.current;
      if (!shown) cancelGesture();
      setPageVisible(shown);
    };
    onVisibility(); document.addEventListener('visibilitychange', onVisibility);
    const pageHide = () => { suspended.current = true; setPageVisible(false); cancelGesture(); };
    const pageShow = () => { suspended.current = false; onVisibility(); theme(); };
    window.addEventListener('pagehide', pageHide); window.addEventListener('pageshow', pageShow);
    const beforePrint = () => { printing.current = true; setPageVisible(false); cancelGesture(); };
    const afterPrint = () => { printing.current = false; onVisibility(); };
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      mounted.current = false;
      observer.disconnect(); media.removeEventListener('change', update);
      window.removeEventListener('ice-theme-change', theme);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('ice-pause-change', pausePreference);
      window.removeEventListener('storage', storedPreference);
      window.removeEventListener('pagehide', pageHide); window.removeEventListener('pageshow', pageShow);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
      cancelGesture();
    };
  }, [cancelGesture]);

  useEffect(() => {
    // The character gets the first available frame. Once the ice scene starts,
    // keep it mounted even if a visitor greets during environment preparation.
    if (sceneReady || !ready || !visible || !pageVisible || phase !== 'idle') return;
    const timer = window.setTimeout(() => setSceneReady(true), 450);
    return () => clearTimeout(timer);
  }, [ready, visible, pageVisible, phase, sceneReady]);

  useEffect(() => {
    if (!sceneReady || sceneSettled || !visible || !pageVisible) return;
    const timeout = setTimeout(() => { setSceneTimedOut(true); setSceneSettled(true); }, 10000);
    return () => clearTimeout(timeout);
  }, [sceneReady, sceneSettled, visible, pageVisible]);

  // Back may restore a deep scroll position. Decode cached layers immediately
  // so scrolling back to the person has no new network or decode dependency.
  const prepareRig = visible || historyNavigation;
  useEffect(() => {
    if (!prepareRig || rig || resourceFailed) return;
    let disposed = false;
    const controller = new AbortController();
    async function prepare() {
      try {
        const metadata = fetch(`${rigBase}rig.json`, { signal: controller.signal }).then(async response => {
          if (!response.ok) throw new Error('Avatar rig unavailable');
          return parseRig(await response.json());
        });
        const layers = layerNames.map(async name => {
          const image = new Image(); image.src = `${rigBase}${name}.webp`; await image.decode();
        });
        const [nextRig] = await Promise.all([metadata, ...layers] as const);
        if (!disposed) setRig(nextRig);
      } catch { if (!disposed) setResourceFailed(true); }
    }
    void prepare();
    return () => { disposed = true; controller.abort(); };
  }, [prepareRig, rig, resourceFailed]);

  useEffect(() => {
    if (!rig || reduced || !chest.current?.animate || !headBreath.current) return;
    const layers = [[chest.current, chestFrames], [headBreath.current, headBreathFrames]] as const;
    for (const [node, frames] of layers) {
      const animation = node.animate(frames, { duration: BREATH_MS, iterations: Infinity });
      animation.id = 'avatar-breath:' + node.dataset.breath;
      animation.pause();
      animation.currentTime = 0;
      breathing.current.push(animation);
    }
    return () => {
      breathing.current.forEach(animation => animation.cancel());
      breathing.current = [];
    };
  }, [rig, reduced]);

  useEffect(() => {
    const active = visible && pageVisible && !reduced && !backgroundPaused;
    for (const animation of breathing.current) {
      if (active) animation.play();
      else animation.pause();
    }
    if (!active && headLook.current) headLook.current.style.transform = '';
  }, [rig, visible, pageVisible, reduced, backgroundPaused]);

  const sayHello = useCallback(() => {
    if (phaseRef.current !== 'idle' || !current.current.canTrigger || suspended.current || printing.current || document.hidden) return;
    // Lock before React state, announcements or any .animate call can race.
    changePhase('preparing');
    const ticket = ++sequence.current;
    setAccepted(count => count + 1); setAnnouncement('');
    const showPhase = (next: GreetingPhase) => {
      if (sequence.current !== ticket || !mounted.current) return;
      changePhase(next);
      if (next === 'waving') setAnnouncement(current.current.greeting);
    };
    const finish = () => {
      if (sequence.current !== ticket || !mounted.current) return;
      // Remove effects and restore every joint before unlocking input.
      releaseResources(); changePhase('idle');
    };
    if (current.current.reduced || current.current.resourceFailed || !shoulder.current?.animate || !elbow.current || !wrist.current || !head.current) {
      resetPose();
      for (const [time, next] of [[80, 'raising'], [160, 'waving'], [320, 'recovering']] as const) {
        timers.current.push(setTimeout(() => showPhase(next), time));
      }
      timers.current.push(setTimeout(finish, REDUCED_GREETING_MS));
      return;
    }
    try {
      const joints = { shoulder, elbow, wrist, head };
      const start = document.timeline.currentTime;
      const created: Animation[] = [];
      animations.current = created;
      const playTrack = (node: SVGGElement, id: string, frames: Keyframe[], duration: number) => {
        const animation = node.animate(frames, { duration, fill: 'forwards' });
        animation.id = id;
        // Each promise is handled even if a later joint fails to initialize.
        void animation.finished.catch(() => {});
        created.push(animation);
        if (typeof start === 'number') animation.startTime = start;
      };
      for (const name of Object.keys(joints) as MovingJoint[]) {
        playTrack(joints[name].current!, `avatar-greeting:${name}`, greetingFrames(name), gestureTimeline[name].duration);
      }
      if (handPose.current) {
        playTrack(handPose.current, 'avatar-hand:opening', handOpeningFrames(), GREETING_MS);
      }
      if (sleevePose.current && sleeveFit.current && sleeveMotion) {
        playTrack(sleevePose.current, 'avatar-sleeve:bend', sleeveMotion.tiles, gestureTimeline.elbow.duration);
        playTrack(sleeveFit.current, 'avatar-sleeve:fit', sleeveMotion.fit, gestureTimeline.elbow.duration);
      }
      const clock = created[0];
      const trackPhase = () => {
        if (sequence.current !== ticket || !mounted.current) return;
        const elapsed = typeof clock.currentTime === 'number' ? clock.currentTime : 0;
        const next = greetingPhaseAt(elapsed);
        if (phaseRef.current !== next) showPhase(next);
        const nextBoundary = phaseStarts.find(time => time > elapsed);
        if (nextBoundary !== undefined) {
          timers.current.push(setTimeout(trackPhase, Math.max(16, nextBoundary - elapsed)));
        }
      };
      // Native timelines interpolate between these three semantic boundaries.
      // Read their actual clock after waking; unlock only via all joint and finger promises.
      timers.current.push(setTimeout(trackPhase, phaseStarts[0]));
      timers.current.push(setTimeout(() => { if (sequence.current === ticket) cancelGesture(); }, GREETING_MS + 2000));
      void Promise.all(created.map(animation => animation.finished)).then(finish).catch(() => {
        if (sequence.current === ticket) cancelGesture();
      });
    } catch { cancelGesture(); }
  }, [cancelGesture, changePhase, releaseResources, resetPose, sleeveMotion]);

  const layer = (name: string) => <image href={`${rigBase}${name}.webp`} x="0" y="0" width="720" height="960" />;
  const origin = (joint: keyof AvatarRig['joints']) => ({ transformOrigin: `${rig!.joints[joint][0]}px ${rig!.joints[joint][1]}px` });
  const moving = phase !== 'idle';
  const mountScene = sceneReady && !sceneTimedOut;
  return <div className={`avatar-exhibit ${reduced || !canTrigger ? 'is-still' : ''}`} data-ambient data-state={phase} data-greeting-count={accepted} data-rig={rig ? 'ready' : resourceFailed ? 'fallback' : 'loading'} data-action-ready={ready} data-scene-settled={sceneSettled}>
    <div className="brick-stage" aria-hidden="true">{mountScene ? <IceBoundary onFailure={onSceneSettled}><Suspense fallback={<SceneFallback />}><HeroBricks paused={backgroundPaused || reduced || !visible || !pageVisible || moving} dark={dark} onSettled={onSceneSettled} /></Suspense></IceBoundary> : <SceneFallback />}</div>
    <div className="person-wrap" onPointerMove={event => {
      if (!current.current.canTrigger || reduced || backgroundPaused || event.pointerType !== 'mouse' || !headLook.current) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      const degrees = Math.max(-1.5, Math.min(1.5, ((event.clientX - bounds.left) / bounds.width - .5) * 3));
      headLook.current.style.transform = `rotate(${degrees}deg)`;
    }} onPointerLeave={() => { if (headLook.current) headLook.current.style.transform = ''; }}>
      <button ref={person} className="person-button" onClick={sayHello} aria-label={t.greet} aria-busy={moving} disabled={!ready} onKeyDown={event => {
        if ((event.key === 'Enter' || event.key === ' ') && (event.repeat || phaseRef.current !== 'idle')) event.preventDefault();
      }}>
        <SoleShadow />
        <img className={`avatar-image ${rig ? 'rig-replaced' : ''}`} src="/images/avatar/front-960.webp" srcSet="/images/avatar/front-480.webp 360w, /images/avatar/front-960.webp 720w" sizes="(max-width: 600px) 280px, 390px" width="720" height="960" fetchPriority="high" alt={lang === 'en' ? 'Mingyang’s ice-blue-haired character in a black hoodie' : '冰蓝发、黑色连帽衫的明阳公仔'} draggable={false} />
        {rig && <svg className="avatar-rig" viewBox="0 0 720 960" width="720" height="960" aria-hidden="true" data-moving={moving}>
          <defs>
            <clipPath id={clipId + '-lower'}><rect x="0" y={waistY} width="720" height={960 - waistY} /></clipPath>
            <clipPath id={clipId + '-upper'}><rect x="0" y="0" width="720" height={waistY + 1} /></clipPath>
          </defs>
          <g data-part="body" clipPath={`url(#${clipId}-lower)`}>{layer('body')}</g>
          <g ref={chest} data-breath="chest" style={{ transformOrigin: `360px ${waistY}px` }}>
            <AvatarJointSurface joint="shoulder" at={rig.joints.shoulder} />
            <g clipPath={`url(#${clipId}-upper)`}>{layer('body')}</g>
            <g ref={shoulder} data-joint="shoulder" style={origin('shoulder')}>
              {!sleeveReady && <><AvatarJointSurface joint="elbow" at={rig.joints.elbow} />{layer('upper-arm')}</>}
              <g ref={elbow} data-joint="elbow" style={origin('elbow')}>
                <g ref={wrist} data-joint="wrist" style={origin('wrist')}><AvatarHand poseRef={handPose} moving={moving} /></g>
                {!sleeveReady && layer('forearm')}
              </g>
              <g ref={sleeveFit} style={origin('shoulder')}>
                <AvatarSleeve poseRef={sleevePose} enabled={sleeveReady} onReady={onSleeveReady} />
              </g>
            </g>
          </g>
          <g ref={headBreath} data-breath="head" style={origin('neck')}>
            <g ref={headLook} data-head-look="" style={origin('neck')}>
              <g ref={head} data-joint="head" style={origin('neck')}>{layer('head')}</g>
            </g>
          </g>
        </svg>}
      </button>
    </div>
    <span className="avatar-announcement sr-only" role="status" aria-live="polite">{announcement}</span>
  </div>;
}
