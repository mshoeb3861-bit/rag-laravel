import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Clock,
    Coins,
    Database,
    FileText,
    Files,
    HardDrive,
    Loader,
    MessageSquare,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
    Area,
    Bar,
    CartesianGrid,
    ComposedChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import PendingInvitationsModal from '@/components/pending-invitations-modal';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { dashboard } from '@/routes';
import type { DashboardDocument, DashboardStats } from '@/types/dashboard';
import type { DashboardInvitation } from '@/types';

type Props = {
    pendingInvitations?: DashboardInvitation[];
    stats?: DashboardStats;
};

function formatBytes(bytes: number): string {
    if (bytes <= 0) {
        return '0 B';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1,
    );

    return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatCost(cost: number): string {
    if (cost > 0 && cost < 0.01) {
        return `$${cost.toFixed(5)}`;
    }

    return `$${cost.toFixed(2)}`;
}

function formatTokens(tokens: number): string {
    return tokens.toLocaleString();
}

function formatDay(day: string): string {
    const date = new Date(`${day}T00:00:00`);

    return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
    });
}

const documentStatusMeta: Record<
    DashboardDocument['status'],
    { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string }
> = {
    ready: { label: 'Ready', variant: 'default', className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-transparent' },
    processing: { label: 'Processing', variant: 'outline', className: 'text-amber-600 dark:text-amber-400' },
    pending: { label: 'Pending', variant: 'outline', className: 'text-muted-foreground' },
    failed: { label: 'Failed', variant: 'destructive', className: '' },
};

const usageOperationMeta: Record<string, { label: string; className: string }> = {
    chat: { label: 'Answer', className: 'text-blue-600 dark:text-blue-400' },
    embedding: { label: 'Embedding', className: 'text-muted-foreground' },
    cache_hit: { label: 'Cache Hit', className: 'text-emerald-600 dark:text-emerald-400' },
    mcp: { label: 'MCP', className: 'text-purple-600 dark:text-purple-400' },
};

function StatCard({
    icon,
    label,
    value,
    hint,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    hint?: string;
}) {
    return (
        <Card className="gap-2">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-0">
                <CardDescription className="text-xs font-medium tracking-wide uppercase">
                    {label}
                </CardDescription>
                <div className="text-muted-foreground">{icon}</div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-semibold tabular-nums">{value}</div>
                {hint && (
                    <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
                )}
            </CardContent>
        </Card>
    );
}

function DocumentStatusBadge({ status }: { status: DashboardDocument['status'] }) {
    const meta = documentStatusMeta[status];

    return (
        <Badge variant={meta.variant} className={meta.className}>
            {status === 'processing' && <Loader className="size-3 animate-spin" />}
            {status === 'failed' && <AlertCircle className="size-3" />}
            {meta.label}
        </Badge>
    );
}

export default function Dashboard({
    pendingInvitations = [],
    stats,
}: Props) {
    const [showInvitations, setShowInvitations] = useState(
        pendingInvitations.length > 0,
    );

    return (
        <>
            <Head title="Dashboard" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Your knowledge base and AI usage at a glance.
                    </p>
                </div>

                {stats && (
                    <>
                        <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                            <StatCard
                                icon={<Files className="size-4" />}
                                label="Documents"
                                value={formatTokens(stats.documents.total)}
                                hint={`${stats.documents.ready} ready · ${stats.documents.processing} processing · ${stats.documents.failed} failed`}
                            />
                            <StatCard
                                icon={<Database className="size-4" />}
                                label="Chunks Indexed"
                                value={formatTokens(stats.chunks)}
                                hint="Searchable text pieces"
                            />
                            <StatCard
                                icon={<HardDrive className="size-4" />}
                                label="Storage Used"
                                value={formatBytes(stats.storageBytes)}
                                hint="Uploaded file size"
                            />
                            <StatCard
                                icon={<MessageSquare className="size-4" />}
                                label="Questions Asked"
                                value={formatTokens(stats.queries)}
                                hint={`${formatTokens(stats.embeddingCalls)} embedding calls`}
                            />
                            <StatCard
                                icon={<Zap className="size-4" />}
                                label="Cache Hit Rate"
                                value={`${stats.cacheHitRate}%`}
                                hint="Repeat questions served free"
                            />
                            <StatCard
                                icon={<Coins className="size-4" />}
                                label="Estimated Cost"
                                value={formatCost(stats.totalCost)}
                                hint={`${formatTokens(stats.totalTokens)} tokens billed`}
                            />
                        </div>

                        <div className="grid gap-4 lg:grid-cols-7">
                            <Card className="lg:col-span-4">
                                <CardHeader>
                                    <CardTitle>AI usage — last 14 days</CardTitle>
                                    <CardDescription>
                                        Daily questions and estimated spend
                                        (bars = questions, area = cost).
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="h-64 pr-2 pl-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={stats.daily}>
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                className="stroke-muted"
                                            />
                                            <XAxis
                                                dataKey="day"
                                                tickFormatter={formatDay}
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                minTickGap={24}
                                            />
                                            <YAxis
                                                yAxisId="left"
                                                allowDecimals={false}
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                width={32}
                                            />
                                            <YAxis
                                                yAxisId="right"
                                                orientation="right"
                                                tickFormatter={(value: number) =>
                                                    value === 0
                                                        ? '$0'
                                                        : `$${value.toFixed(value < 0.01 ? 4 : 2)}`
                                                }
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                width={56}
                                            />
                                            <Tooltip
                                                cursor={{ opacity: 0.1 }}
                                                contentStyle={{
                                                    borderRadius: 8,
                                                    fontSize: 12,
                                                }}
                                                labelFormatter={(label) =>
                                                    formatDay(String(label))
                                                }
                                                formatter={(value, name) =>
                                                    name === 'queries'
                                                        ? [String(value), 'Questions']
                                                        : [
                                                            formatCost(Number(value)),
                                                            'Cost',
                                                        ]
                                                }
                                            />
                                            <Area
                                                yAxisId="right"
                                                type="monotone"
                                                dataKey="cost"
                                                stroke="currentColor"
                                                className="text-emerald-500"
                                                fill="currentColor"
                                                fillOpacity={0.15}
                                                strokeWidth={2}
                                            />
                                            <Bar
                                                yAxisId="left"
                                                dataKey="queries"
                                                className="fill-blue-500/60"
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={28}
                                            />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>

                            <Card className="lg:col-span-3">
                                <CardHeader>
                                    <CardTitle>Token breakdown</CardTitle>
                                    <CardDescription>
                                        Where your tokens go.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex h-64 flex-col justify-center gap-4">
                                    <TokenBar
                                        label="Prompt (context) tokens"
                                        value={stats.promptTokens}
                                        total={Math.max(stats.totalTokens, 1)}
                                        className="bg-blue-500"
                                    />
                                    <TokenBar
                                        label="Completion (answer) tokens"
                                        value={stats.completionTokens}
                                        total={Math.max(stats.totalTokens, 1)}
                                        className="bg-emerald-500"
                                    />
                                    <div className="text-muted-foreground grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <div className="text-foreground font-medium tabular-nums">
                                                {formatTokens(stats.promptTokens)}
                                            </div>
                                            <div className="text-xs">
                                                prompt tokens
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-foreground font-medium tabular-nums">
                                                {formatTokens(
                                                    stats.completionTokens,
                                                )}
                                            </div>
                                            <div className="text-xs">
                                                completion tokens
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground text-xs">
                                        Models: gpt-4o-mini for answers ·
                                        text-embedding-3-small for vectors.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent documents</CardTitle>
                                    <CardDescription>
                                        Latest uploads and their processing
                                        state.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {stats.recentDocuments.length === 0 ? (
                                        <p className="text-muted-foreground py-8 text-center text-sm">
                                            No documents uploaded yet.
                                        </p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>File</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead className="text-right">
                                                        Chunks
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Size
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Uploaded
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {stats.recentDocuments.map(
                                                    (document) => (
                                                        <TableRow key={document.id}>
                                                            <TableCell className="max-w-56 truncate font-medium">
                                                                <span className="flex items-center gap-2">
                                                                    <FileText className="text-muted-foreground size-4 shrink-0" />
                                                                    <span className="truncate">
                                                                        {
                                                                            document.title
                                                                        }
                                                                    </span>
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <DocumentStatusBadge
                                                                    status={
                                                                        document.status
                                                                    }
                                                                />
                                                            </TableCell>
                                                            <TableCell className="text-right tabular-nums">
                                                                {
                                                                    document.chunkCount
                                                                }
                                                            </TableCell>
                                                            <TableCell className="text-right tabular-nums">
                                                                {formatBytes(
                                                                    document.fileSize,
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-muted-foreground text-right">
                                                                {
                                                                    document.createdAt
                                                                }
                                                            </TableCell>
                                                        </TableRow>
                                                    ),
                                                )}
                                            </TableBody>
                                        </Table>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent AI calls</CardTitle>
                                    <CardDescription>
                                        Every API call with its token usage and
                                        cost.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {stats.recentUsage.length === 0 ? (
                                        <p className="text-muted-foreground flex items-center justify-center gap-2 py-8 text-center text-sm">
                                            <Clock className="size-4" />
                                            No AI activity yet — ask a question
                                            or upload a document.
                                        </p>
                                    ) : (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>
                                                        Operation
                                                    </TableHead>
                                                    <TableHead>Model</TableHead>
                                                    <TableHead className="text-right">
                                                        Tokens
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Cost
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        When
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {stats.recentUsage.map((log) => {
                                                    const meta =
                                                        usageOperationMeta[
                                                            log.operation
                                                        ] ?? {
                                                            label: log.operation,
                                                            className: 'text-muted-foreground',
                                                        };

                                                    return (
                                                        <TableRow key={log.id}>
                                                            <TableCell>
                                                                <span
                                                                    className={`text-xs font-medium ${meta.className}`}
                                                                >
                                                                    {meta.label}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-muted-foreground max-w-40 truncate text-xs">
                                                                {log.model}
                                                            </TableCell>
                                                            <TableCell className="text-right tabular-nums">
                                                                {formatTokens(
                                                                    log.totalTokens,
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-right tabular-nums">
                                                                {formatCost(
                                                                    log.cost,
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-muted-foreground text-right">
                                                                {log.createdAt}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

function TokenBar({
    label,
    value,
    total,
    className,
}: {
    label: string;
    value: number;
    total: number;
    className: string;
}) {
    const percent = Math.round((value / total) * 100);

    return (
        <div>
            <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{label}</span>
                <span className="tabular-nums">{percent}%</span>
            </div>
            <div className="bg-muted h-2 overflow-hidden rounded-full">
                <div
                    className={`h-full rounded-full transition-all ${className}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
    ],
});
