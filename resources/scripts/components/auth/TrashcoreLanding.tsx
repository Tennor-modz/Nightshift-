import React, { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faDatabase, faFolderOpen, faTerminal } from '@fortawesome/free-solid-svg-icons';

interface Props {
    onGetStarted: () => void;
}

const TOUR_VIDEO = 'https://files.catbox.moe/8oif5z.mp4';

/** A flat coil: three turns of a spiral that reads as a spring when it spins. */
const buildSpring = (turns = 3, inner = 11, outer = 27, cx = 32, cy = 32) => {
    const steps = turns * 40;
    const points: string[] = [];

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = t * turns * Math.PI * 2;
        const radius = inner + (outer - inner) * t;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
    }

    return points.join(' ');
};

const features = [
    {
        icon: faTerminal,
        title: 'Live console',
        copy: 'Follow server output as it happens, send commands and copy the whole log in one tap.',
    },
    {
        icon: faFolderOpen,
        title: 'File manager',
        copy: 'Browse, edit, upload and unpack files straight from the panel, on any device.',
    },
    {
        icon: faDatabase,
        title: 'Databases & backups',
        copy: 'Create databases, snapshot worlds and schedule restarts or backups on a timer.',
    },
    {
        icon: faBolt,
        title: 'Power control',
        copy: 'Start, restart, stop or kill a server in one tap — no SSH, no waiting on a laptop.',
    },
];

const TrashcoreLanding = ({ onGetStarted }: Props) => {
    const [playing, setPlaying] = useState(false);
    const spring = useMemo(() => buildSpring(), []);

    useEffect(() => {
        if (!playing) {
            return;
        }

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setPlaying(false);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [playing]);

    return (
        <div className={'nightshift-landing'}>
            <div className={'nightshift-landing-glow'} aria-hidden={'true'} />

            <div className={'nightshift-landing-inner'}>
                <header className={'nightshift-landing-brand'}>
                    <span className={'nightshift-landing-mark'} aria-hidden={'true'}>
                        ↯
                    </span>
                    <div className={'nightshift-landing-brand-text'}>
                        <strong>trashcore</strong>
                        <span>panels</span>
                    </div>
                </header>

                <main className={'nightshift-landing-main'}>
                    <div className={'nightshift-landing-grid'}>
                        <div className={'nightshift-landing-copy'}>
                            <p className={'nightshift-landing-eyebrow'}>Game server control panel</p>
                            <h1 className={'nightshift-landing-title'}>
                                Every Trashcore server,
                                <br />
                                one clean control surface.
                            </h1>
                            <p className={'nightshift-landing-lead'}>
                                Trashcore Panels is the control panel behind every Trashcore game server. Start and
                                stop instances, watch the console live, edit files, manage databases, backups and
                                schedules — from a phone, a tablet or a desktop.
                            </p>

                            <div className={'nightshift-landing-cta'}>
                                <button type={'button'} className={'nightshift-cta-button'} onClick={onGetStarted}>
                                    Get Started
                                    <span aria-hidden={'true'}>&rarr;</span>
                                </button>
                                <p className={'nightshift-landing-signin'}>
                                    Already hosting with us?{' '}
                                    <button type={'button'} onClick={onGetStarted}>
                                        Sign in
                                    </button>
                                </p>
                            </div>
                        </div>

                        <div className={'nightshift-showcase'}>
                            <video
                                className={'nightshift-showcase-video'}
                                src={TOUR_VIDEO}
                                muted
                                loop
                                autoPlay
                                playsInline
                                preload={'metadata'}
                                aria-hidden={'true'}
                            />
                            <div className={'nightshift-showcase-fade'} aria-hidden={'true'} />
                            <button
                                type={'button'}
                                className={'nightshift-showcase-play'}
                                onClick={() => setPlaying(true)}
                                aria-label={'Play the Trashcore Panels tour'}
                            >
                                <svg className={'nightshift-spring'} viewBox={'0 0 64 64'} aria-hidden={'true'}>
                                    <path d={spring} />
                                </svg>
                                <span className={'nightshift-showcase-play-icon'} aria-hidden={'true'} />
                            </button>
                            <p className={'nightshift-showcase-caption'}>See the panel in motion</p>
                        </div>
                    </div>

                    <ul className={'nightshift-landing-features'}>
                        {features.map((feature) => (
                            <li key={feature.title} className={'nightshift-landing-feature'}>
                                <span className={'nightshift-landing-feature-icon'} aria-hidden={'true'}>
                                    <FontAwesomeIcon icon={feature.icon} />
                                </span>
                                <div>
                                    <h2>{feature.title}</h2>
                                    <p>{feature.copy}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </main>

                <footer className={'nightshift-landing-footer'}>Nightshift by Trashcore &copy; 2026</footer>
            </div>

            {playing && (
                <div className={'nightshift-video-modal'} role={'dialog'} aria-modal={'true'} aria-label={'Trashcore Panels tour'}>
                    <div className={'nightshift-video-modal-inner'}>
                        <button
                            type={'button'}
                            className={'nightshift-video-close'}
                            onClick={() => setPlaying(false)}
                            aria-label={'Close video'}
                        >
                            Close
                        </button>
                        <video className={'nightshift-video-full'} src={TOUR_VIDEO} controls autoPlay playsInline />
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrashcoreLanding;
