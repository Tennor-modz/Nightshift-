import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVolumeMute, faVolumeUp } from '@fortawesome/free-solid-svg-icons';

const TRACK = 'https://files.catbox.moe/6lbudj.mp3';
const STORAGE_KEY = 'nightshift:bg-audio-muted';
const VOLUME = 0.35;

/**
 * Nightshift background ambience.
 *
 * Browsers refuse to start audio without a gesture, so the track is attempted on mount and
 * retried on the first tap/key press. The toggle is always available so a visitor can silence it.
 */
const NightshiftAudio = () => {
    const ref = useRef<HTMLAudioElement>(null);
    const [muted, setMuted] = useState(false);
    const [waiting, setWaiting] = useState(false);

    const startPlayback = useCallback(() => {
        const audio = ref.current;
        if (!audio || audio.muted) {
            return Promise.resolve();
        }

        return audio.play().then(
            () => setWaiting(false),
            () => setWaiting(true)
        );
    }, []);

    useEffect(() => {
        const stored = window.localStorage.getItem(STORAGE_KEY) === '1';
        setMuted(stored);

        const audio = ref.current;
        if (!audio) {
            return;
        }

        audio.volume = VOLUME;
        audio.muted = stored;

        if (!stored) {
            startPlayback();
        }

        const onGesture = () => {
            startPlayback();
        };

        window.addEventListener('pointerdown', onGesture, true);
        window.addEventListener('keydown', onGesture, true);
        window.addEventListener('touchstart', onGesture, true);

        return () => {
            window.removeEventListener('pointerdown', onGesture, true);
            window.removeEventListener('keydown', onGesture, true);
            window.removeEventListener('touchstart', onGesture, true);
        };
    }, [startPlayback]);

    const toggle = () => {
        const audio = ref.current;
        const next = !muted;

        setMuted(next);
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');

        if (!audio) {
            return;
        }

        audio.muted = next;
        if (next) {
            audio.pause();
        } else {
            startPlayback();
        }
    };

    return (
        <>
            <audio ref={ref} src={TRACK} loop preload={'auto'} />
            <button
                type={'button'}
                className={`nightshift-audio-toggle${muted ? ' is-muted' : ''}${waiting && !muted ? ' is-waiting' : ''}`}
                onClick={toggle}
                aria-pressed={!muted}
                aria-label={muted ? 'Turn background sound on' : 'Mute background sound'}
                title={muted ? 'Background sound is off — tap to play' : 'Background sound is on — tap to mute'}
            >
                <FontAwesomeIcon icon={muted ? faVolumeMute : faVolumeUp} />
            </button>
        </>
    );
};

export default NightshiftAudio;
