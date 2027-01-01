import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import useFitText from 'use-fit-text';
import CopyOnClick from '@/components/elements/CopyOnClick';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    icon: IconDefinition;
    children: React.ReactNode;
    className?: string;
    progress?: number | null;
}

export default ({ title, copyOnClick, icon, className, children, progress }: StatBlockProps) => {
    const { fontSize, ref } = useFitText({ minFontSize: 9, maxFontSize: 500 });
    const showTrack = progress !== undefined;
    const percent = typeof progress === 'number' ? Math.min(100, Math.max(0, progress)) : null;

    return (
        <CopyOnClick text={copyOnClick}>
            <div
                className={classNames('nightshift-stat', className, {
                    'is-alarm': percent !== null && percent >= 90,
                })}
            >
                <div className={'nightshift-stat-top'}>
                    <span className={'nightshift-stat-icon'} aria-hidden={'true'}>
                        <Icon icon={icon} />
                    </span>
                    <span className={'nightshift-stat-title'}>{title}</span>
                </div>
                <div className={'nightshift-stat-value'} ref={ref} style={{ fontSize }}>
                    {children}
                </div>
                {showTrack && (
                    <div className={classNames('nightshift-stat-track', { 'is-unlimited': percent === null })}>
                        {percent !== null && (
                            <div
                                className={classNames('nightshift-stat-fill', { 'is-warn': percent >= 80 })}
                                style={{ width: `${percent}%` }}
                            />
                        )}
                    </div>
                )}
            </div>
        </CopyOnClick>
    );
};
