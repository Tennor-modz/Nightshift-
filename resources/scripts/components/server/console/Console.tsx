import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ITerminalOptions, Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { SearchAddon } from 'xterm-addon-search';
import { SearchBarAddon } from 'xterm-addon-search-bar';
import { WebLinksAddon } from 'xterm-addon-web-links';
import { Unicode11Addon } from 'xterm-addon-unicode11';
import { ScrollDownHelperAddon } from '@/plugins/XtermScrollDownHelperAddon';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import { ServerContext } from '@/state/server';
import { usePermissions } from '@/plugins/usePermissions';
import { theme as th } from 'twin.macro';
import useEventListener from '@/plugins/useEventListener';
import { debounce } from 'debounce';
import { usePersistedState } from '@/plugins/usePersistedState';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import classNames from 'classnames';
import NightshiftConfig from '@/config';

import 'xterm/css/xterm.css';
import styles from './style.module.css';

const theme = {
    background: '#070b10',
    foreground: '#dce7ef',
    cursor: 'transparent',
    black: '#0b1017',
    red: '#f87171',
    green: '#86efac',
    yellow: '#fbbf24',
    blue: '#7dd3fc',
    magenta: '#c4b5fd',
    cyan: '#67e8f9',
    white: '#e2e8f0',
    brightBlack: '#64748b',
    brightRed: '#fca5a5',
    brightGreen: '#bbf7d0',
    brightYellow: '#fde68a',
    brightBlue: '#bae6fd',
    brightMagenta: '#ddd6fe',
    brightCyan: '#a5f3fc',
    brightWhite: '#ffffff',
    selection: 'rgba(245, 158, 11, 0.35)',
};

const terminalProps: ITerminalOptions = {
    disableStdin: true,
    cursorStyle: 'underline',
    allowTransparency: true,
    fontSize: typeof window !== 'undefined' && window.innerWidth < 640 ? 11.5 : 12.5,
    lineHeight: 1.35,
    scrollback: 5000,
    fontFamily: th('fontFamily.mono'),
    rows: 30,
    theme: theme,
};

const fallbackCopy = (text: string, done: () => void) => {
    try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        done();
    } catch (e) {
        console.error(e);
    }
};

export default () => {
    const TERMINAL_PRELUDE = `\u001b[1m\u001b[33m${NightshiftConfig.TERMINAL_PRELUDE} \u001b[0m`;
    const ref = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const terminal = useMemo(() => new Terminal({ ...terminalProps }), []);
    const fitAddon = new FitAddon();
    const searchAddon = new SearchAddon();
    const searchBar = new SearchBarAddon({ searchAddon });
    const webLinksAddon = new WebLinksAddon();
    const unicode11Addon = new Unicode11Addon();
    const scrollDownHelperAddon = new ScrollDownHelperAddon();
    const { connected, instance } = ServerContext.useStoreState((state) => state.socket);
    const [canSendCommands] = usePermissions(['control.console']);
    const serverId = ServerContext.useStoreState((state) => state.server.data!.id);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const [history, setHistory] = usePersistedState<string[]>(`${serverId}:command_history`, []);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [copied, setCopied] = useState(false);
    // SearchBarAddon has hardcoded z-index: 999 :(
    const zIndex = `
    .xterm-search-bar__addon {
        z-index: 10;
    }`;

    const handleConsoleOutput = (line: string, prelude = false) =>
        terminal.writeln((prelude ? TERMINAL_PRELUDE : '') + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m');

    const handleTransferStatus = (status: string) => {
        switch (status) {
            // Sent by either the source or target node if a failure occurs.
            case 'failure':
                terminal.writeln(TERMINAL_PRELUDE + 'Transfer has failed.\u001b[0m');
                return;
        }
    };

    const handleDaemonErrorOutput = (line: string) =>
        terminal.writeln(
            TERMINAL_PRELUDE + '\u001b[1m\u001b[41m' + line.replace(/(?:\r\n|\r|\n)$/im, '') + '\u001b[0m'
        );

    const handlePowerChangeEvent = (state: string) =>
        terminal.writeln(TERMINAL_PRELUDE + 'Server marked as ' + state + '...\u001b[0m');

    const submitCommand = () => {
        const input = inputRef.current;
        if (!input || !instance || !input.value.trim().length) {
            return;
        }

        const command = input.value;
        setHistory((prevHistory) => [command, ...(prevHistory || [])].slice(0, 32));
        setHistoryIndex(-1);
        instance.send('send command', command);
        input.value = '';
    };

    const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowUp') {
            const newIndex = Math.min(historyIndex + 1, history!.length - 1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';

            // By default up arrow will also bring the cursor to the start of the line,
            // so we'll preventDefault to keep it at the end.
            e.preventDefault();
        }

        if (e.key === 'ArrowDown') {
            const newIndex = Math.max(historyIndex - 1, -1);

            setHistoryIndex(newIndex);
            e.currentTarget.value = history![newIndex] || '';
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            submitCommand();
        }
    };

    const copyLog = () => {
        const buffer = terminal.buffer.active;
        const lines: string[] = [];

        for (let i = 0; i < buffer.length; i++) {
            const line = buffer.getLine(i);
            if (line) {
                lines.push(line.translateToString(true));
            }
        }

        const text = lines.join('\n').replace(/\s+$/, '');
        if (!text.length) {
            return;
        }

        const done = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        };

        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
            fallbackCopy(text, done);
        }
    };

    const clearLog = () => {
        terminal.clear();
        handleConsoleOutput('Console cleared on screen. Server output is still streaming.', true);
    };

    const jumpToLatest = () => {
        terminal.scrollToBottom();
    };

    useEffect(() => {
        if (connected && ref.current && !terminal.element) {
            terminal.loadAddon(fitAddon);
            terminal.loadAddon(searchAddon);
            terminal.loadAddon(searchBar);
            terminal.loadAddon(webLinksAddon);
            terminal.loadAddon(unicode11Addon);
            terminal.loadAddon(scrollDownHelperAddon);

            terminal.open(ref.current);

            // Activate Unicode 11 for proper emoji and special character width handling
            terminal.unicode.activeVersion = '11';

            fitAddon.fit();
            searchBar.addNewStyle(zIndex);

            // Add support for capturing keys
            terminal.attachCustomKeyEventHandler((e: KeyboardEvent) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
                    document.execCommand('copy');
                    return false;
                } else if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                    e.preventDefault();
                    searchBar.show();
                    return false;
                } else if (e.key === 'Escape') {
                    searchBar.hidden();
                }
                return true;
            });
        }
    }, [terminal, connected]);

    useEventListener(
        'resize',
        debounce(() => {
            if (terminal.element) {
                fitAddon.fit();
            }
        }, 100)
    );

    useEffect(() => {
        const listeners: Record<string, (s: string) => void> = {
            [SocketEvent.STATUS]: handlePowerChangeEvent,
            [SocketEvent.CONSOLE_OUTPUT]: handleConsoleOutput,
            [SocketEvent.INSTALL_OUTPUT]: handleConsoleOutput,
            [SocketEvent.TRANSFER_LOGS]: handleConsoleOutput,
            [SocketEvent.TRANSFER_STATUS]: handleTransferStatus,
            [SocketEvent.DAEMON_MESSAGE]: (line) => handleConsoleOutput(line, true),
            [SocketEvent.DAEMON_ERROR]: handleDaemonErrorOutput,
        };

        if (connected && instance) {
            // Do not clear the console if the server is being transferred.
            if (!isTransferring) {
                terminal.clear();
            }

            Object.keys(listeners).forEach((key: string) => {
                instance.addListener(key, listeners[key]);
            });
            instance.send(SocketRequest.SEND_LOGS);
        }

        return () => {
            if (instance) {
                Object.keys(listeners).forEach((key: string) => {
                    instance.removeListener(key, listeners[key]);
                });
            }
        };
    }, [connected, instance]);

    return (
        <div className={'nightshift-console'}>
            <div className={'nightshift-console-bar'}>
                <div className={'nightshift-console-bar-left'}>
                    <span className={classNames('nightshift-console-live', { 'is-live': connected })}>
                        {connected ? 'Live' : 'Connecting'}
                    </span>
                    <span className={'nightshift-console-bar-title'}>server console</span>
                </div>
                <div className={'nightshift-console-bar-actions'}>
                    <button
                        type={'button'}
                        className={classNames('nightshift-console-action', { 'is-done': copied })}
                        onClick={copyLog}
                        title={'Copy the console output'}
                    >
                        {copied ? 'Copied' : 'Copy log'}
                    </button>
                    <button
                        type={'button'}
                        className={'nightshift-console-action'}
                        onClick={clearLog}
                        title={'Clear the on-screen console'}
                    >
                        Clear
                    </button>
                    <button
                        type={'button'}
                        className={'nightshift-console-action'}
                        onClick={jumpToLatest}
                        title={'Scroll to the newest output'}
                    >
                        Latest
                    </button>
                </div>
            </div>
            <div className={'nightshift-console-stage'}>
                <SpinnerOverlay visible={!connected} size={'large'} />
                <div className={styles.container}>
                    <div className={'h-full'}>
                        <div id={styles.terminal} ref={ref} />
                    </div>
                </div>
            </div>
            {canSendCommands && (
                <div className={'nightshift-console-input'}>
                    <span className={'nightshift-console-prompt'} aria-hidden={'true'}>
                        &rsaquo;
                    </span>
                    <input
                        ref={inputRef}
                        className={classNames('peer', styles.command_input)}
                        type={'text'}
                        placeholder={'Send a command…'}
                        aria-label={'Console command input.'}
                        disabled={!instance || !connected}
                        onKeyDown={handleCommandKeyDown}
                        autoCorrect={'off'}
                        autoCapitalize={'none'}
                        autoComplete={'off'}
                        spellCheck={false}
                        enterKeyHint={'send'}
                    />
                    <button
                        type={'button'}
                        className={'nightshift-console-send'}
                        onClick={submitCommand}
                        disabled={!instance || !connected}
                        aria-label={'Send command'}
                    >
                        Send
                    </button>
                </div>
            )}
        </div>
    );
};
