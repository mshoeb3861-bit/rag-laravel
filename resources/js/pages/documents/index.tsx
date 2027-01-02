import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock3,
    FileText,
    Loader2,
    MoreVertical,
    Search,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Spinner } from '@/components/ui/spinner';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    destroy as documentsDestroy,
    store as documentsStore,
} from '@/routes/documents';
import { dashboard } from '@/routes';
import type { DocumentItem, DocumentStatus } from '@/types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const statusConfig: Record<
    DocumentStatus,
    {
        label: string;
        className: string;
        icon: React.ElementType;
        pulse?: boolean;
    }
> = {
    pending: {
        label: 'Pending',
        className:
            'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
        icon: Clock3,
        pulse: true,
    },
    processing: {
        label: 'Processing',
        className:
            'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
        icon: Loader2,
        pulse: true,
    },
    ready: {
        label: 'Ready',
        className:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        icon: CheckCircle2,
    },
    failed: {
        label: 'Failed',
        className:
            'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
        icon: AlertCircle,
    },
};

function formatBytes(bytes: number): string {
    if (bytes === 0) {
        return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1,
    );

    return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

type Props = {
    documents?: DocumentItem[];
};

export default function Documents({ documents = [] }: Props) {
    const page = usePage();
    const currentTeam = page.props.currentTeam;

    const [file, setFile] = useState<File | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [progress, setProgress] = useState<number | null>(null);
    const [toDelete, setToDelete] = useState<DocumentItem | null>(null);
    const [deleting, setDeleting] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const isUploading = progress !== null;
    const hasActive = documents.some(
        (d) => d.status === 'pending' || d.status === 'processing',
    );

    // Keep statuses fresh while the queue processes uploads.
    useEffect(() => {
        if (!hasActive) {
            return;
        }

        const interval = setInterval(() => {
            router.reload({ only: ['documents'] });
        }, 4000);

        return () => clearInterval(interval);
    }, [hasActive]);

    const acceptFile = (candidate: File | null | undefined) => {
        if (!candidate) {
            return;
        }

        const isAllowed = /\.(pdf|txt)$/i.test(candidate.name);

        if (!isAllowed) {
            toast.error('Only PDF and TXT files are allowed.');
            return;
        }

        if (candidate.size > MAX_FILE_SIZE) {
            toast.error('The file must be 10 MB or smaller.');
            return;
        }

        setFile(candidate);
    };

    const upload = () => {
        if (!file || isUploading || !currentTeam) {
            return;
        }

        setProgress(0);

        router.post(
            documentsStore({ current_team: currentTeam.slug }).url,
            { file },
            {
                forceFormData: true,
                onProgress: (event) => {
                    const percentage = event?.percentage;

                    if (percentage) {
                        setProgress(Math.round(percentage));
                    }
                },
                onSuccess: () => {
                    setFile(null);
                    setProgress(null);
                },
                onError: (errors) => {
                    setProgress(null);
                    toast.error(
                        (errors.file as string | undefined) ??
                            'The upload could not be completed.',
                    );
                },
            },
        );
    };

    const confirmDelete = () => {
        if (!toDelete || !currentTeam) {
            return;
        }

        setDeleting(true);

        router.delete(
            documentsDestroy({
                current_team: currentTeam.slug,
                document: toDelete.id,
            }).url,
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleting(false);
                    setToDelete(null);
                },
            },
        );
    };

    const statusSummary = useMemo(() => {
        const ready = documents.filter((d) => d.status === 'ready').length;

        return { ready, total: documents.length };
    }, [documents]);

    return (
        <>
            <Head title="Documents" />
            <div className="mx-auto flex h-full w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-6">
                <header className="flex animate-in flex-col gap-1 duration-500 fade-in slide-in-from-bottom-2">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Documents
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Upload PDFs or text files — they are chunked, embedded
                        and become searchable knowledge for your assistant.
                    </p>
                </header>

                <section
                    className="animate-in rounded-2xl border bg-card delay-75 duration-500 fade-in slide-in-from-bottom-2"
                    style={{ animationFillMode: 'backwards' }}
                >
                    <div className="flex flex-col gap-4 p-5">
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => inputRef.current?.click()}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    inputRef.current?.click();
                                }
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOver(true);
                            }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setDragOver(false);
                                acceptFile(e.dataTransfer.files?.[0]);
                            }}
                            className={`group relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-all duration-200 ${
                                dragOver
                                    ? 'scale-[1.01] border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/60 hover:bg-muted/50'
                            } ${isUploading ? 'pointer-events-none opacity-50' : ''}`}
                        >
                            <input
                                ref={inputRef}
                                type="file"
                                accept=".pdf,.txt"
                                className="hidden"
                                onChange={(e) => {
                                    acceptFile(e.target.files?.[0]);
                                    e.target.value = '';
                                }}
                            />
                            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-200 group-hover:-translate-y-0.5">
                                <UploadCloud className="size-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium">
                                    Drag &amp; drop a file here, or{' '}
                                    <span className="text-primary underline-offset-4 group-hover:underline">
                                        browse
                                    </span>
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    PDF or TXT, up to 10 MB
                                </p>
                            </div>
                        </div>

                        {file && (
                            <div className="flex animate-in items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3 duration-300 fade-in slide-in-from-bottom-2">
                                <div className="flex min-w-0 items-center gap-3">
                                    <FileText className="size-5 shrink-0 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {file.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatBytes(file.size)}
                                        </p>
                                    </div>
                                </div>
                                {isUploading ? (
                                    <Spinner className="size-5" />
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setFile(null)}
                                        >
                                            Remove
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={upload}
                                            disabled={isUploading}
                                        >
                                            Upload
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {isUploading && (
                            <div className="flex animate-in flex-col gap-2 duration-300 fade-in">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Uploading…</span>
                                    <span>{progress ?? 0}%</span>
                                </div>
                                <Progress value={progress ?? 0} />
                            </div>
                        )}
                    </div>
                </section>

                <section className="flex flex-1 animate-in flex-col gap-3 rounded-2xl border bg-card p-5 delay-150 duration-500 fade-in slide-in-from-bottom-2">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold tracking-wide uppercase">
                            Your files
                        </h2>
                        <span className="text-xs text-muted-foreground">
                            {statusSummary.ready} of {statusSummary.total} ready
                        </span>
                    </div>

                    {documents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                                <Search className="size-6 text-muted-foreground" />
                            </div>
                            <div>
                                <p className="font-medium">No documents yet</p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Upload your first file above and ask
                                    questions about it on the Search page.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ScrollArea className="-mx-2 flex-1">
                            <ul className="flex flex-col gap-2 px-2 py-1">
                                {documents.map((doc, i) => {
                                    const config = statusConfig[doc.status];
                                    const StatusIcon = config.icon;

                                    return (
                                        <li
                                            key={doc.id}
                                            className="flex animate-in items-center gap-4 rounded-xl border px-4 py-3 transition-colors duration-200 fade-in slide-in-from-bottom-2 hover:bg-muted/50"
                                            style={{
                                                animationDelay: `${i * 40}ms`,
                                                animationFillMode: 'backwards',
                                            }}
                                        >
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <FileText className="size-5" />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">
                                                    {doc.title}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {formatBytes(doc.fileSize)}{' '}
                                                    ·{' '}
                                                    {formatDate(doc.createdAt)}
                                                    {doc.chunkCount > 0 &&
                                                        ` · ${doc.chunkCount} chunks`}
                                                    {doc.status === 'failed' &&
                                                        doc.failureReason &&
                                                        ` · ${doc.failureReason}`}
                                                </p>
                                            </div>

                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <span
                                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.className}`}
                                                    >
                                                        <StatusIcon
                                                            className={`size-3.5 ${
                                                                config.pulse
                                                                    ? 'animate-spin'
                                                                    : ''
                                                            }`}
                                                        />
                                                        {config.label}
                                                    </span>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    {doc.status === 'pending'
                                                        ? 'Waiting in the processing queue'
                                                        : doc.status ===
                                                            'processing'
                                                          ? 'Extracting, chunking and embedding…'
                                                          : doc.status ===
                                                              'ready'
                                                            ? 'Searchable'
                                                            : (doc.failureReason ??
                                                              'Processing failed')}
                                                </TooltipContent>
                                            </Tooltip>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 shrink-0 text-muted-foreground"
                                                    >
                                                        <MoreVertical className="size-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={() =>
                                                            setToDelete(doc)
                                                        }
                                                    >
                                                        <Trash2 className="size-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </li>
                                    );
                                })}
                            </ul>
                        </ScrollArea>
                    )}
                </section>
            </div>

            <Dialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete document?</DialogTitle>
                        <DialogDescription>
                            “{toDelete?.title}” and all of its chunks will be
                            permanently removed, and cached answers that rely on
                            it will be cleared. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="ghost">Cancel</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleting}
                        >
                            {deleting && <Spinner className="size-4" />}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Documents.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
        { title: 'Documents' },
    ],
});
