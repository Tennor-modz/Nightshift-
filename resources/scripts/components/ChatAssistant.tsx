import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCommentDots, faPaperPlane, faTimes } from '@fortawesome/free-solid-svg-icons';

interface Topic {
    question: string;
    tags: string[];
    answer: string;
}

const TOPICS: Topic[] = [
    {
        question: 'How do I start, stop or restart my server?',
        tags: ['start', 'stop', 'restart', 'boot', 'power', 'kill', 'turn on', 'turn off', 'run', 'launch'],
        answer:
            'Open your server and stay on the Console tab.\n\n• Start — boots the server when it is offline.\n• Restart — asks the running server to restart cleanly.\n• Stop — sends a graceful shutdown.\n• Kill — only appears while the server is stopping; it force-stops it and can corrupt worlds, so use it as a last resort.\n\nThe badge next to the server name shows the live state: Running, Starting, Stopping or Offline.',
    },
    {
        question: 'How do I upload files?',
        tags: ['upload', 'file', 'files', 'jar', 'zip', 'world', 'plugin', 'plugins', 'mod', 'mods', 'addon', 'import', 'move files'],
        answer:
            'Open the server, go to the Files tab.\n\n1. Tap Upload (or Choose files in an empty folder).\n2. Pick the file or archive from your phone.\n3. Wait for the progress row to show a tick — the page reloads the folder.\n4. If you uploaded a .zip, tap Unarchive on it to unpack it in place.\n5. Restart the server so it picks the new files up.\n\nFiles are jailed to your server folder, so paths such as ../../ are refused. Very large archives are best uploaded as a .zip and then unpacked inside the panel.',
    },
    {
        question: 'How do I edit a config file?',
        tags: ['edit', 'config', 'configure', 'yaml', 'yml', 'json', 'properties', 'server.properties', 'change file', 'open file'],
        answer:
            'Files tab → tap the file → Edit.\n\nThe editor opens in the panel; save with the Save button (Ctrl/⌘+S works on a keyboard). Text files up to about 512 KB open in the editor, anything bigger or binary is offered as a download instead. After changing a config, restart the server from the Console so it reloads the file.',
    },
    {
        question: 'How do I run a command in the console?',
        tags: ['command', 'console', 'run', 'type', 'input', 'send', 'op', 'say', 'stop command'],
        answer:
            'Go to the Console tab and type into the command bar at the bottom of the terminal, then tap Send (or press Enter).\n\nAnything you send goes straight to the server process, for example a Minecraft /say hello or /op player. Your last 32 commands are kept, so the ↑ and ↓ keys on a keyboard bring history back.\n\nCopy log copies the whole console buffer to your clipboard, Clear wipes the screen only, and Latest scrolls back to the newest line.',
    },
    {
        question: 'Where do I find the server address and port?',
        tags: ['address', 'ip', 'port', 'connect', 'join', 'where', 'server ip', 'play'],
        answer:
            'The Console tab shows an Address card with the server IP and port — tap it to copy. That is the address you give players or put in your client. Your allocation never changes unless an administrator moves the server to another node.',
    },
    {
        question: 'How do I change the startup command or variables?',
        tags: ['startup', 'command', 'variable', 'variables', 'jar', 'java', 'memory', 'args', 'version', 'egg'],
        answer:
            'Open the Startup tab.\n\n• Startup Command is the command the node runs — edit it if you need different flags or a different jar name.\n• Service Variables hold things like the Java version, server jar and memory options; change them and press Save.\n\nRestart the server afterwards so the new startup values are used.',
    },
    {
        question: 'How do I create or restore a backup?',
        tags: ['backup', 'backups', 'restore', 'snapshot', 'save', 'rollback', 'download backup'],
        answer:
            'Backups tab → Create Backup.\n\nGive it a name and create it; the panel snapshots the whole server folder. From the list you can download a backup, restore it (this replaces current files) or delete it. Restoring while the server is running is blocked — stop the server first, restore, then start it again.',
    },
    {
        question: 'How do I schedule automatic restarts or backups?',
        tags: ['schedule', 'schedules', 'cron', 'automatic', 'auto', 'timer', 'every day', 'recurring'],
        answer:
            'Schedules tab → Create Schedule.\n\nPick how often it should run (for example every day at 04:00), then add tasks: send a command, restart, start, stop, or create a backup. A schedule can have several tasks and you can toggle it off without deleting it.',
    },
    {
        question: 'How do I create a database?',
        tags: ['database', 'databases', 'mysql', 'sql', 'db', 'sqlite'],
        answer:
            'Databases tab → Create Database.\n\nThe panel creates the database and a user for it, then shows the host, port, database name, username and password. Tap any value to copy it. Database limits come from your hosting plan; if the button is disabled you have reached the limit for this server.',
    },
    {
        question: 'How do I add someone to my server?',
        tags: ['user', 'users', 'subuser', 'invite', 'share', 'friend', 'staff', 'permission', 'permissions'],
        answer:
            'Users tab → Add User.\n\nEnter their email address and choose exactly what they may do (console, files, backups, startup, and so on). They need their own panel account first. You can edit or remove permissions at any time from the same tab.',
    },
    {
        question: 'How do I reinstall or wipe my server?',
        tags: ['reinstall', 'reset', 'wipe', 'fresh', 'clean', 'start over', 'factory'],
        answer:
            'Settings tab → Reinstall Server.\n\nReinstalling re-runs the install script and resets the server files to a fresh install — everything on the server is removed, so take a backup first. Your allocation, variables and databases stay as they are.',
    },
    {
        question: 'My server will not start — what should I check?',
        tags: ['broken', 'error', 'not starting', 'offline', 'crash', 'crashing', 'fail', 'failed', 'stuck', 'wont start', 'issue', 'problem'],
        answer:
            'Start with the Console tab and read the last lines — most failures are a missing jar, a wrong Java version or a bad config.\n\n• Offline and nothing in the console: the node may be restarting; try Start again.\n• "Java" or "unsupported class version": change the Java version in Startup.\n• Crash right after loading: check the latest plugin/mod you added and remove it.\n• Disk or memory alarms on the stat cards mean the server hit its limit — free space or raise the limit with your host.\n\nIf the panel shows a maintenance or installation banner, wait for it to finish before trying again.',
    },
    {
        question: 'How do I change my password or enable 2FA?',
        tags: ['password', 'account', 'email', 'two factor', '2fa', 'totp', 'security', 'login', 'authenticator'],
        answer:
            'Tap your avatar in the top bar → Account.\n\nThere you can change your email and password, and enable two-factor authentication with an authenticator app. Save the recovery codes somewhere safe — they are the only way back in if you lose the device.',
    },
    {
        question: 'How do I connect with SFTP or use an API key?',
        tags: ['sftp', 'ftp', 'api', 'api key', 'token', 'filezilla', 'winscp', 'external', 'access'],
        answer:
            'Settings tab → SFTP Details shows the host, port and username to use with an SFTP client (your panel password is the SFTP password).\n\nAPI keys live in your account area: create a key, give it a description, and use it as a Bearer token against the panel API. Treat keys like passwords and delete any you no longer use.',
    },
    {
        question: 'What do the stat cards and charts mean?',
        tags: ['stats', 'statistics', 'cpu', 'memory', 'ram', 'disk', 'network', 'graph', 'chart', 'usage', 'load', 'limit'],
        answer:
            'Under the console you get seven cards: Address, Uptime, CPU load, Memory, Disk, Network in and Network out.\n\nCPU, Memory and Disk show a thin bar along the bottom — it fills as you approach your limit and turns red past 90%. A hatched bar means the resource is unlimited for this server. The three charts below plot the last 20 samples of CPU, Memory and Network traffic.',
    },
    {
        question: 'How do I use this panel on my phone?',
        tags: ['phone', 'mobile', 'android', 'ios', 'touch', 'small screen', 'app'],
        answer:
            'The whole panel is touch-friendly: tap a server card to open it, use the Console tab to watch output and send commands, and the Files tab to upload straight from your phone picker.\n\nDrag-and-drop is disabled on touch screens by design, so always use the Upload button. If a page looks stale after an update, pull to refresh once.',
    },
];

const SUGGESTIONS = [
    'How do I upload files?',
    'How do I start my server?',
    'How do I run a command?',
    'Create a backup',
    'My server will not start',
];

const normalise = (value: string) =>
    value
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const findAnswer = (input: string): string | null => {
    const query = normalise(input);
    if (!query.length) {
        return null;
    }

    let best: { topic: Topic; score: number } | null = null;

    for (const topic of TOPICS) {
        let score = 0;
        const words = query.split(' ');

        for (const tag of topic.tags) {
            if (query.includes(tag)) {
                score += tag.includes(' ') ? 3 : 2;
            } else if (words.some((word) => word.length > 3 && tag.startsWith(word))) {
                score += 1;
            }
        }

        if (score > 0 && (!best || score > best.score)) {
            best = { topic, score };
        }
    }

    return best ? best.topic.answer : null;
};

interface Message {
    id: number;
    from: 'bot' | 'user';
    text: string;
}

let messageId = 0;
const nextId = () => ++messageId;

const ChatAssistant = () => {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: nextId(),
            from: 'bot',
            text: 'Hi — I am the Trashcore assistant. Ask me how the panel works: starting servers, uploading files, console commands, backups, databases and more.',
        },
    ]);
    const listRef = useRef<HTMLDivElement>(null);

    const answered = useMemo(() => new Set(messages.filter((m) => m.from === 'user').map((m) => normalise(m.text))), [messages]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages, typing, open]);

    const ask = (question: string) => {
        const text = question.trim();
        if (!text.length || typing) {
            return;
        }

        setMessages((prev) => [...prev, { id: nextId(), from: 'user', text }]);
        setInput('');
        setTyping(true);

        window.setTimeout(() => {
            const answer = findAnswer(text);
            setMessages((prev) => [
                ...prev,
                {
                    id: nextId(),
                    from: 'bot',
                    text:
                        answer ||
                        'I do not have a guide for that yet. Try asking about starting a server, uploading files, the console, backups, schedules, databases, users, startup variables, SFTP or your account — or open a ticket with the Trashcore team.',
                },
            ]);
            setTyping(false);
        }, 450);
    };

    return (
        <>
            {open && (
                <section className={'nightshift-chat'} role={'dialog'} aria-label={'Trashcore panel assistant'}>
                    <header className={'nightshift-chat-head'}>
                        <div>
                            <strong>Trashcore assistant</strong>
                            <span>Panel help · instant answers</span>
                        </div>
                        <button
                            type={'button'}
                            className={'nightshift-chat-close'}
                            onClick={() => setOpen(false)}
                            aria-label={'Close assistant'}
                        >
                            <FontAwesomeIcon icon={faTimes} />
                        </button>
                    </header>
                    <div className={'nightshift-chat-log'} ref={listRef}>
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`nightshift-chat-msg is-${message.from === 'user' ? 'user' : 'bot'}`}
                            >
                                {message.text}
                            </div>
                        ))}
                        {typing && <div className={'nightshift-chat-msg is-bot is-typing'}>Thinking…</div>}
                    </div>
                    <div className={'nightshift-chat-chips'}>
                        {SUGGESTIONS.filter((s) => !answered.has(normalise(s)))
                            .slice(0, 3)
                            .map((suggestion) => (
                                <button key={suggestion} type={'button'} onClick={() => ask(suggestion)}>
                                    {suggestion}
                                </button>
                            ))}
                    </div>
                    <form
                        className={'nightshift-chat-form'}
                        onSubmit={(event) => {
                            event.preventDefault();
                            ask(input);
                        }}
                    >
                        <input
                            type={'text'}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder={'Ask about the panel…'}
                            aria-label={'Ask the panel assistant'}
                            autoComplete={'off'}
                        />
                        <button type={'submit'} disabled={!input.trim() || typing} aria-label={'Send question'}>
                            <FontAwesomeIcon icon={faPaperPlane} />
                        </button>
                    </form>
                </section>
            )}
            <button
                type={'button'}
                className={`nightshift-chat-toggle${open ? ' is-open' : ''}`}
                onClick={() => setOpen((prev) => !prev)}
                aria-label={open ? 'Close panel assistant' : 'Open panel assistant'}
                title={'Ask about the panel'}
            >
                <FontAwesomeIcon icon={open ? faTimes : faCommentDots} />
            </button>
        </>
    );
};

export default ChatAssistant;
