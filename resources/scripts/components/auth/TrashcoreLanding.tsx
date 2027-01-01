import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBolt, faDatabase, faFolderOpen, faTerminal } from '@fortawesome/free-solid-svg-icons';

interface Props {
    onGetStarted: () => void;
}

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

const TrashcoreLanding = ({ onGetStarted }: Props) => (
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
                <p className={'nightshift-landing-eyebrow'}>Game server control panel</p>
                <h1 className={'nightshift-landing-title'}>
                    Every Trashcore server,
                    <br />
                    one clean control surface.
                </h1>
                <p className={'nightshift-landing-lead'}>
                    Trashcore Panels is the control panel behind every Trashcore game server. Start and stop instances,
                    watch the console live, edit files, manage databases, backups and schedules — from a phone, a
                    tablet or a desktop.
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
    </div>
);

export default TrashcoreLanding;
