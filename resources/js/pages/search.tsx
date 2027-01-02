import { Head, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    Compass,
    FileSearch,
    Globe,
    Loader2,
    Sparkles,
    Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { store as searchStore } from '@/routes/search';
import { dashboard } from '@/routes';
import type { SearchAnswer } from '@/types';

const MAX_LENGTH = 500;

const suggestions = [
    'Summarize the key points of my documents',
    'What deadlines are mentioned?',
    'What are the main risks or warnings?',
];

const sourceConfig = {
    documents: {
        label: 'From your documents',
        icon: FileSearch,
        className:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    cache: {
        label: 'Cached answer',
        icon: Zap,
        className:
            'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
    },
    mcp: {
        label: 'External lookup',
        icon: Globe,
        className:
            'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400',
    },
} as const;

type Phase = 'idle' | 'loading' | 'answered' | 'not_found' | 'error';

export default function Search() {
    const page = usePage();
    const currentTeam = page.props.currentTeam;

    const [question, setQuestion] = useState('');
    const [phase, setPhase] = useState<Phase>('idle');
    const [result, setResult] = useState<SearchAnswer | null>(null);
    const [error, setError] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const trimmed = question.trim();
    const canSubmit =
        trimmed.length >= 3 &&
        trimmed.length <= MAX_LENGTH &&
        phase !== 'loading';

    const ask = async () => {
        const value = trimmed;

        if (value.length < 3 || value.length > MAX_LENGTH) {
            setError('Your question must be between 3 and 500 characters.');
            setPhase('error');
            return;
        }

        setPhase('loading');
        setError(null);
        setResult(null);

        try {
            const response = await fetch(
                currentTeam
                    ? searchStore({ current_team: currentTeam.slug }).url
                    : '/search',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') ?? '',
                    },
                    body: JSON.stringify({ question: value }),
                },
            );

            if (response.status === 429) {
                setError(
                    'You are searching a little too fast — please wait a moment and try again.',
                );
                setPhase('error');
                return;
            }

            if (response.status === 422) {
                const data = await response.json();
                setError(
                    (data?.errors?.question as string | undefined) ??
                        'Your question must be between 3 and 500 characters.',
                );
                setPhase('error');
                return;
            }

            if (!response.ok) {
                setError(
                    'Something went wrong on our side. Please try again in a moment.',
                );
                setPhase('error');
                return;
            }

            const data: SearchAnswer = await response.json();

            if (!data.answer) {
                setPhase('not_found');
                return;
            }

            setResult(data);
            setPhase('answered');
        } catch {
            setError(
                'Could not reach the server. Check your connection and try again.',
            );
            setPhase('error');
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            void ask();
        }
    };

    const source = result?.source
        ? sourceConfig[result.source as keyof typeof sourceConfig]
        : null;

    return (
        <>
            <Head title="Search" />
            <div className="mx-auto flex h-full w-full max-w-3xl flex-col p-4 md:p-6">
                <header className="flex animate-in flex-col items-center gap-2 pt-6 pb-8 text-center duration-500 fade-in slide-in-from-bottom-2">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Sparkles className="size-6" />
                    </div>
                    <h1 className="bg-gradient-to-r from-foreground via-foreground to-foreground/60 bg-clip-text text-3xl font-semibold tracking-tight text-transparent">
                        Ask your documents
                    </h1>
                    <p className="max-w-md text-sm text-muted-foreground">
                        Answers are generated only from the files you uploaded —
                        nothing is invented.
                    </p>
                </header>

                <div
                    className="flex animate-in flex-col gap-3 rounded-2xl border bg-card p-3 shadow-sm ring-1 ring-transparent transition-shadow delay-75 duration-500 fade-in slide-in-from-bottom-2 focus-within:ring-2 focus-within:ring-primary/20"
                    style={{ animationFillMode: 'backwards' }}
                >
                    <Textarea
                        ref={textareaRef}
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g. What does the contract say about termination?"
                        className="max-h-40 min-h-16 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                        disabled={phase === 'loading'}
                        maxLength={MAX_LENGTH}
                    />
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {trimmed.length}/{MAX_LENGTH}
                        </span>
                        <Button
                            size="icon"
                            onClick={() => void ask()}
                            disabled={!canSubmit}
                            className="rounded-full transition-transform duration-200 active:scale-90"
                            aria-label="Search"
                        >
                            {phase === 'loading' ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <ArrowUp />
                            )}
                        </Button>
                    </div>
                </div>

                {phase === 'idle' && (
                    <div className="mt-6 flex animate-in flex-wrap justify-center gap-2 delay-150 duration-500 fade-in slide-in-from-bottom-2">
                        {suggestions.map((suggestion) => (
                            <Button
                                key={suggestion}
                                variant="outline"
                                size="sm"
                                className="rounded-full text-muted-foreground transition-colors hover:text-foreground"
                                onClick={() => setQuestion(suggestion)}
                            >
                                {suggestion}
                            </Button>
                        ))}
                    </div>
                )}

                {phase === 'loading' && (
                    <div className="mt-6 flex animate-in flex-col gap-4 rounded-2xl border bg-card p-5 duration-300 fade-in">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1">
                                <span
                                    className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]"
                                    style={{ animationDuration: '1s' }}
                                />
                                <span
                                    className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]"
                                    style={{ animationDuration: '1s' }}
                                />
                                <span
                                    className="size-1.5 animate-bounce rounded-full bg-primary"
                                    style={{ animationDuration: '1s' }}
                                />
                            </span>
                            Searching your documents…
                        </div>
                        <div className="flex flex-col gap-2.5">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-11/12" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    </div>
                )}

                {phase === 'answered' && result && source && (
                    <div className="mt-6 flex animate-in flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm duration-500 fade-in slide-in-from-bottom-3">
                        <div className="flex items-start justify-between gap-3">
                            <Badge
                                variant="outline"
                                className={`gap-1.5 ${source.className}`}
                            >
                                <source.icon className="size-3.5" />
                                {source.label}
                            </Badge>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap text-foreground/90">
                            {result.answer}
                        </p>
                        {result.sources.length > 0 && (
                            <div className="border-t pt-3">
                                <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    Sources
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {result.sources.map((item) => (
                                        <span
                                            key={item.title}
                                            className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"
                                        >
                                            <FileSearch className="size-3.5 shrink-0" />
                                            <span className="truncate">
                                                {item.title}
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {phase === 'not_found' && (
                    <div className="mt-6 flex animate-in flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 p-8 text-center duration-500 fade-in slide-in-from-bottom-3">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                            <Compass className="size-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-medium">No answer found</p>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                Your documents don&apos;t seem to contain an
                                answer to that question — try rephrasing it or
                                uploading a related file.
                            </p>
                        </div>
                    </div>
                )}

                {phase === 'error' && error && (
                    <Alert
                        variant="destructive"
                        className="mt-6 animate-in duration-500 fade-in slide-in-from-bottom-3"
                    >
                        <AlertTitle>Search failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
            </div>
        </>
    );
}

Search.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        { title: 'Search' },
    ],
});
