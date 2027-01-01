import React, { memo } from 'react';
import { ServerContext } from '@/state/server';
import Can from '@/components/elements/Can';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import isEqual from 'react-fast-compare';
import Spinner from '@/components/elements/Spinner';
import Features from '@feature/Features';
import Console from '@/components/server/console/Console';
import StatGraphs from '@/components/server/console/StatGraphs';
import PowerButtons from '@/components/server/console/PowerButtons';
import ServerDetailsBlock from '@/components/server/console/ServerDetailsBlock';
import { Alert } from '@/components/elements/alert';
import classNames from 'classnames';
import { capitalize } from '@/lib/strings';

export type PowerAction = 'start' | 'stop' | 'restart' | 'kill';

const ServerConsoleContainer = () => {
    const name = ServerContext.useStoreState((state) => state.server.data!.name);
    const description = ServerContext.useStoreState((state) => state.server.data!.description);
    const isInstalling = ServerContext.useStoreState((state) => state.server.isInstalling);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const eggFeatures = ServerContext.useStoreState((state) => state.server.data!.eggFeatures, isEqual);
    const isNodeUnderMaintenance = ServerContext.useStoreState((state) => state.server.data!.isNodeUnderMaintenance);
    const status = ServerContext.useStoreState((state) => state.status.value);

    const statusTone = !status || status === 'offline' ? 'is-offline' : status === 'running' ? 'is-running' : 'is-pending';
    const statusLabel = !status ? 'Offline' : capitalize(status);

    return (
        <ServerContentBlock title={'Console'}>
            {(isNodeUnderMaintenance || isInstalling || isTransferring) && (
                <Alert type={'warning'} className={'mb-4'}>
                    {isNodeUnderMaintenance
                        ? 'The node of this server is currently under maintenance and all actions are unavailable.'
                        : isInstalling
                        ? 'This server is currently running its installation process and most actions are unavailable.'
                        : 'This server is currently being transferred to another node and all actions are unavailable.'}
                </Alert>
            )}
            <div className={'nightshift-console-head'}>
                <div className={'nightshift-console-head-text'}>
                    <div className={'nightshift-console-head-row'}>
                        <h1 className={'nightshift-console-title'}>{name}</h1>
                        <span className={classNames('nightshift-status-pill', statusTone)}>
                            <i className={'nightshift-status-dot'} aria-hidden={'true'} />
                            {statusLabel}
                        </span>
                    </div>
                    {description && <p className={'nightshift-console-desc'}>{description}</p>}
                </div>
                <Can action={['control.start', 'control.stop', 'control.restart']} matchAny>
                    <PowerButtons className={'nightshift-power-buttons'} />
                </Can>
            </div>
            <div className={'nightshift-console-stack'}>
                <Spinner.Suspense>
                    <Console />
                </Spinner.Suspense>
                <ServerDetailsBlock />
            </div>
            <div className={'nightshift-charts'}>
                <Spinner.Suspense>
                    <StatGraphs />
                </Spinner.Suspense>
            </div>
            <Features enabled={eggFeatures} />
        </ServerContentBlock>
    );
};

export default memo(ServerConsoleContainer, isEqual);
