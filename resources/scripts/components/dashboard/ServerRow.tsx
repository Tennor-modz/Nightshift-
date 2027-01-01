import React, { useEffect, useRef, useState } from 'react';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowRight,
    faCalendarAlt,
    faClock,
    faHdd,
    faMemory,
    faMicrochip,
    faServer,
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { Server } from '@/api/server/getServer';
import getServerResourceUsage, { ServerPowerState, ServerStats } from '@/api/server/getServerResourceUsage';
import { bytesToString, mbToBytes } from '@/lib/formatters';
import GreyRowBox from '@/components/elements/GreyRowBox';
import styled from 'styled-components/macro';

const isAlarmState = (current: number, limit: number): boolean => limit > 0 && current / (limit * 1024 * 1024) >= 0.9;

type CardStatus = ServerPowerState | 'loading';

const StatusIndicatorBox = styled(GreyRowBox)<{ $status: CardStatus }>`
    position: relative;
    display: block;
    border-radius: 0.9rem;
    padding: 1rem 1rem 0.85rem;
    border: 1px solid
        ${({ $status }) =>
            $status === 'running'
                ? 'rgba(74, 222, 128, 0.3)'
                : $status === 'offline'
                ? 'rgba(248, 113, 113, 0.28)'
                : 'rgba(245, 158, 11, 0.28)'};
    background: ${({ $status }) =>
        $status === 'running'
            ? 'linear-gradient(150deg, rgba(20, 83, 45, 0.2), rgba(17, 24, 32, 0.95) 55%)'
            : $status === 'offline'
            ? 'linear-gradient(150deg, rgba(127, 29, 29, 0.16), rgba(17, 24, 32, 0.95) 55%)'
            : 'linear-gradient(150deg, rgba(245, 158, 11, 0.12), rgba(17, 24, 32, 0.95) 55%)'};
    box-shadow: 0 16px 38px rgba(0, 0, 0, 0.18);
    transition: transform 150ms ease, border-color 150ms ease, box-shadow 150ms ease;

    &:hover,
    &:focus-within {
        transform: translateY(-2px);
        box-shadow: 0 22px 46px rgba(0, 0, 0, 0.28);
        border-color: ${({ $status }) =>
            $status === 'running'
                ? 'rgba(74, 222, 128, 0.65)'
                : $status === 'offline'
                ? 'rgba(248, 113, 113, 0.6)'
                : 'rgba(245, 158, 11, 0.6)'};
    }
`;

type Timer = ReturnType<typeof setInterval>;

export default ({ server, className }: { server: Server; className?: string }) => {
    const interval = useRef<Timer>(null) as React.MutableRefObject<Timer>;
    const [isSuspended, setIsSuspended] = useState(server.status === 'suspended');
    const [stats, setStats] = useState<ServerStats | null>(null);

    const getStats = () =>
        getServerResourceUsage(server.uuid)
            .then((data) => setStats(data))
            .catch((error) => console.error(error));

    useEffect(() => {
        setIsSuspended(stats?.isSuspended || server.status === 'suspended');
    }, [stats?.isSuspended, server.status]);

    useEffect(() => {
        if (isSuspended || server.isNodeUnderMaintenance) return;

        getStats().then(() => {
            interval.current = setInterval(() => getStats(), 30000);
        });

        return () => {
            interval.current && clearInterval(interval.current);
        };
    }, [isSuspended, server.isNodeUnderMaintenance]);

    const alarms = { memory: false, disk: false };
    if (stats) {
        alarms.memory = isAlarmState(stats.memoryUsageInBytes, server.limits.memory);
        alarms.disk = isAlarmState(stats.diskUsageInBytes, server.limits.disk);
    }

    const diskLimit = server.limits.disk !== 0 ? bytesToString(mbToBytes(server.limits.disk)) : 'Unlimited';
    const memoryLimit = server.limits.memory !== 0 ? bytesToString(mbToBytes(server.limits.memory)) : 'Unlimited';
    const status: CardStatus = stats?.status || (server.status === 'suspended' ? 'offline' : 'loading');
    const statusLabel =
        server.isNodeUnderMaintenance
            ? 'Maintenance'
            : status === 'loading'
            ? 'Checking'
            : status.charAt(0).toUpperCase() + status.slice(1);
    const uptime = stats
        ? stats.status === 'running'
            ? formatUptime(stats.uptime)
            : stats.status === 'offline'
            ? 'Offline'
            : '—'
        : status === 'offline'
        ? 'Offline'
        : '—';
    const createdAt = Number.isNaN(server.createdAt.getTime()) ? 'Unknown' : formatDate(server.createdAt);

    const cpuPercent = stats ? Math.min(100, Math.max(0, stats.cpuUsagePercent)) : undefined;
    const memoryPercent =
        stats && server.limits.memory > 0
            ? (stats.memoryUsageInBytes / (server.limits.memory * 1024 * 1024)) * 100
            : undefined;
    const diskPercent =
        stats && server.limits.disk > 0
            ? (stats.diskUsageInBytes / (server.limits.disk * 1024 * 1024)) * 100
            : undefined;

    return (
        <StatusIndicatorBox className={className} $status={status}>
            <Link
                to={`/server/${server.id}`}
                className={'nightshift-server-card-link'}
                aria-label={`Open ${server.name}`}
            />
            <div className='nightshift-server-card-header'>
                <div className='nightshift-server-card-identity'>
                    <span className='nightshift-server-card-icon'>
                        <FontAwesomeIcon icon={faServer} />
                    </span>
                    <div className='min-w-0'>
                        <p className='nightshift-server-card-name'>{server.name}</p>
                        <p className='nightshift-server-card-node'>{server.node || 'Server node'}</p>
                    </div>
                </div>
                <div className='nightshift-server-card-actions'>
                    <span
                        className={`nightshift-server-status ${
                            status === 'running'
                                ? 'nightshift-server-status-running'
                                : status === 'offline'
                                ? 'nightshift-server-status-offline'
                                : 'nightshift-server-status-pending'
                        }`}
                    >
                        <span className='nightshift-server-status-dot' />
                        {statusLabel}
                    </span>
                    <span className='nightshift-server-open' aria-hidden='true'>
                        <FontAwesomeIcon icon={faArrowRight} />
                    </span>
                </div>
            </div>
            {!!server.description && <p className='nightshift-server-card-description'>{server.description}</p>}
            <div className='nightshift-server-card-stats'>
                <ServerMetric icon={faClock} label='Uptime' value={uptime} />
                <ServerMetric
                    icon={faMicrochip}
                    label='CPU'
                    value={stats ? `${stats.cpuUsagePercent.toFixed(2)}%` : '—'}
                    percent={cpuPercent}
                />
                <ServerMetric
                    icon={faMemory}
                    label='RAM'
                    value={stats ? `${bytesToString(stats.memoryUsageInBytes)} / ${memoryLimit}` : '—'}
                    percent={memoryPercent}
                    alarm={alarms.memory}
                />
                <ServerMetric
                    icon={faHdd}
                    label='Disk'
                    value={stats ? `${bytesToString(stats.diskUsageInBytes)} / ${diskLimit}` : '—'}
                    percent={diskPercent}
                    alarm={alarms.disk}
                />
            </div>
            <div className='nightshift-server-card-foot'>
                <span className='nightshift-server-card-created'>
                    <FontAwesomeIcon icon={faCalendarAlt} /> Created {createdAt}
                </span>
                <span className='nightshift-server-card-cta'>
                    Open server <FontAwesomeIcon icon={faArrowRight} />
                </span>
            </div>
        </StatusIndicatorBox>
    );
};

const ServerMetric = ({
    icon,
    label,
    value,
    percent,
    alarm = false,
}: {
    icon: IconDefinition;
    label: string;
    value: string;
    percent?: number;
    alarm?: boolean;
}) => (
    <div className={`nightshift-server-metric${alarm ? ' nightshift-server-metric-alarm' : ''}`}>
        <div className='nightshift-server-metric-head'>
            <FontAwesomeIcon icon={icon} />
            <span>{label}</span>
        </div>
        <strong>{value}</strong>
        {typeof percent === 'number' && (
            <div className='nightshift-server-meter'>
                <i style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
            </div>
        )}
    </div>
);

const formatUptime = (milliseconds: number): string => {
    const totalMinutes = Math.floor(milliseconds / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
};

const formatDate = (date: Date): string =>
    date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
