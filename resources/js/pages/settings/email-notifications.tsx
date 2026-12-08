import { Head, router, useForm } from '@inertiajs/react';
import { Bell, BellOff, Mail, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import EmailNotificationController from '@/actions/App/Http/Controllers/Settings/EmailNotificationController';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { FormField } from '@/components/forms/form-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { edit } from '@/routes/email-notifications';

type RecipientType = 'to' | 'cc' | 'bcc';

type RecipientItem = {
    id: number;
    email: string;
    type: RecipientType;
    created_at: string | null;
};

type Props = {
    enabled: boolean;
    canEnable: boolean;
    recipients: RecipientItem[];
    maxRecipients: number;
};

const TYPE_BADGE_VARIANT: Record<RecipientType, 'default' | 'secondary' | 'outline'> = {
    to: 'default',
    cc: 'secondary',
    bcc: 'outline',
};

export default function EmailNotifications({
    enabled,
    canEnable,
    recipients,
    maxRecipients,
}: Props) {
    const [toggling, setToggling] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const recipientForm = useForm<{ email: string; type: RecipientType }>({
        email: '',
        type: 'to',
    });

    const handleToggle = (nextEnabled: boolean) => {
        if (toggling) return;
        if (nextEnabled && !canEnable) return;

        setToggling(true);
        router.patch(
            EmailNotificationController.toggle.url(),
            { enabled: nextEnabled },
            {
                preserveScroll: true,
                onFinish: () => setToggling(false),
            },
        );
    };

    const handleAddRecipient = (e: FormEvent) => {
        e.preventDefault();
        recipientForm.post(EmailNotificationController.storeRecipient.url(), {
            preserveScroll: true,
            onSuccess: () => recipientForm.setData('email', ''),
        });
    };

    const handleRemoveRecipient = (recipient: RecipientItem) => {
        if (deletingId !== null) return;

        setDeletingId(recipient.id);
        router.delete(
            EmailNotificationController.destroyRecipient.url({ recipient: recipient.id }),
            {
                preserveScroll: true,
                onFinish: () => setDeletingId(null),
            },
        );
    };

    return (
        <>
            <Head title="Email notifications — Settings" />
            <h1 className="sr-only">Email notification settings</h1>

            <SectionCard>
                <SectionCardHeader
                    title="Automatic incident email alerts"
                    description="Notify configured Care Center email addresses whenever a student files a new incident report."
                />
                <SectionCardContent>
                    <div className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Label
                                    htmlFor="incident-email-toggle"
                                    className="cursor-pointer text-xs font-semibold sm:text-sm"
                                >
                                    Send email on new incident report
                                </Label>
                                {enabled ? (
                                    <Badge variant="default" className="gap-1 text-[11px]">
                                        <Bell className="size-3" />
                                        Enabled (ON)
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary" className="gap-1 text-[11px]">
                                        <BellOff className="size-3" />
                                        Disabled (OFF)
                                    </Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground text-xs leading-relaxed">
                                {!canEnable
                                    ? 'Add at least one TO email recipient below before enabling automatic email notifications.'
                                    : enabled
                                      ? 'All configured TO, CC, and BCC recipients will be notified whenever a new report is filed.'
                                      : 'Turn this on to automatically alert configured recipients when students submit incident reports.'}
                            </p>
                        </div>

                        <Switch
                            id="incident-email-toggle"
                            checked={enabled}
                            disabled={toggling || (!enabled && !canEnable)}
                            onCheckedChange={handleToggle}
                            aria-label="Toggle automatic incident email notifications"
                            data-test="incident-email-toggle"
                        />
                    </div>
                </SectionCardContent>
            </SectionCard>

            <SectionCard>
                <SectionCardHeader
                    title="Notification recipients"
                    description={`Configure who receives incident alert emails (${recipients.length}/${maxRecipients}). At least one TO address is required.`}
                />
                <SectionCardContent className="space-y-4">
                    <form
                        onSubmit={handleAddRecipient}
                        className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end"
                    >
                        <FormField
                            label="Email address"
                            htmlFor="recipient-email"
                            error={recipientForm.errors.email}
                            className="sm:col-span-6"
                        >
                            <Input
                                id="recipient-email"
                                type="email"
                                required
                                value={recipientForm.data.email}
                                onChange={(e) => recipientForm.setData('email', e.target.value)}
                                placeholder="counselor@cvnhs.edu.ph"
                                className="h-8 text-xs"
                                disabled={
                                    recipientForm.processing || recipients.length >= maxRecipients
                                }
                            />
                        </FormField>

                        <FormField
                            label="Recipient type"
                            htmlFor="recipient-type"
                            error={recipientForm.errors.type}
                            className="sm:col-span-3"
                        >
                            <Select
                                value={recipientForm.data.type}
                                onValueChange={(value) =>
                                    recipientForm.setData('type', value as RecipientType)
                                }
                            >
                                <SelectTrigger
                                    id="recipient-type"
                                    size="sm"
                                    className="h-8 w-full text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="to">TO (Primary)</SelectItem>
                                    <SelectItem value="cc">CC (Copy)</SelectItem>
                                    <SelectItem value="bcc">BCC (Blind Copy)</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormField>

                        <div className="sm:col-span-3">
                            <Button
                                type="submit"
                                size="sm"
                                className="h-8 w-full gap-1.5 text-xs"
                                disabled={
                                    recipientForm.processing ||
                                    recipientForm.data.email.trim() === '' ||
                                    recipients.length >= maxRecipients
                                }
                            >
                                {recipientForm.processing ? (
                                    <Spinner />
                                ) : (
                                    <Plus className="size-3.5" />
                                )}
                                Add Email
                            </Button>
                        </div>
                    </form>

                    {recipients.length === 0 ? (
                        <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed py-8 text-center text-xs">
                            <Mail className="size-5 opacity-60" />
                            <p>No notification email recipients configured yet.</p>
                        </div>
                    ) : (
                        <ul className="divide-y rounded-lg border">
                            {recipients.map((recipient) => (
                                <li
                                    key={recipient.id}
                                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <Badge
                                            variant={TYPE_BADGE_VARIANT[recipient.type]}
                                            className="w-11 justify-center text-[10px] font-semibold uppercase"
                                        >
                                            {recipient.type}
                                        </Badge>
                                        <span className="truncate font-mono text-xs">
                                            {recipient.email}
                                        </span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 w-7 p-0"
                                        disabled={deletingId === recipient.id}
                                        onClick={() => handleRemoveRecipient(recipient)}
                                        aria-label={`Remove ${recipient.email}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    )}
                </SectionCardContent>
            </SectionCard>
        </>
    );
}

EmailNotifications.layout = {
    breadcrumbs: [
        {
            title: 'Email notifications',
            href: edit(),
        },
    ],
};
