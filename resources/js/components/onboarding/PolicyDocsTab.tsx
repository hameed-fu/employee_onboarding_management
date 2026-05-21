import { CheckSquare, FileText, CheckCircle2, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

type PolicyAck = {
    read: boolean;
    agree: boolean;
    signature: string;
};

type PolicyDocs = {
    handbook: PolicyAck;
    nda: PolicyAck;
    payroll: PolicyAck;
    itSecurity: PolicyAck;
    codeOfConduct: PolicyAck;
    leave: PolicyAck;
};

interface PolicyDocsTabProps {
    value: PolicyDocs;
    onChange: (value: PolicyDocs) => void;
}

const POLICY_LABELS: Record<keyof PolicyDocs, string> = {
    handbook: 'Employee Handbook',
    nda: 'Non-Disclosure Agreement',
    payroll: 'Payroll Policy',
    itSecurity: 'IT Security Policy',
    codeOfConduct: 'Code of Conduct',
    leave: 'Leave Policy',
};

const POLICY_DESCRIPTIONS: Record<keyof PolicyDocs, string> = {
    handbook: 'Company policies, benefits, and workplace guidelines',
    nda: 'Confidentiality and intellectual property agreement',
    payroll: 'Pay schedule, deductions, and compensation details',
    itSecurity: 'Password requirements, data protection, and acceptable use',
    codeOfConduct: 'Professional behavior and workplace ethics',
    leave: 'Vacation, sick leave, and PTO policies',
};

function PolicyItem({
    policy,
    label,
    description,
    onChange,
}: {
    policy: PolicyAck;
    label: string;
    description: string;
    onChange: (policy: PolicyAck) => void;
}) {
    const isComplete = policy.read && policy.agree && policy.signature.trim().length > 0;

    return (
        <div className={`rounded-lg border p-4 ${isComplete ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20' : ''}`}>
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">{label}</Label>
                        {isComplete && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
            </div>

            <div className="mt-4 space-y-3">
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id={`${label}-read`}
                        checked={policy.read}
                        onCheckedChange={(checked) => onChange({ ...policy, read: !!checked })}
                    />
                    <Label htmlFor={`${label}-read`} className="text-sm font-normal cursor-pointer">
                        I have read this policy
                    </Label>
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox
                        id={`${label}-agree`}
                        checked={policy.agree}
                        onCheckedChange={(checked) => onChange({ ...policy, agree: !!checked })}
                        disabled={!policy.read}
                    />
                    <Label htmlFor={`${label}-agree`} className={`text-sm font-normal cursor-pointer ${!policy.read ? 'text-muted-foreground' : ''}`}>
                        I agree to comply with this policy
                    </Label>
                </div>

                <div className="space-y-2">
                    <Label htmlFor={`${label}-signature`} className="text-xs">
                        Digital Signature (Type your full name)
                    </Label>
                    <Input
                        id={`${label}-signature`}
                        placeholder="John Doe"
                        value={policy.signature}
                        onChange={(e) => onChange({ ...policy, signature: e.target.value })}
                        disabled={!policy.agree}
                        className={!policy.agree ? 'opacity-50' : ''}
                    />
                </div>
            </div>
        </div>
    );
}

export default function PolicyDocsTab({ value, onChange }: PolicyDocsTabProps) {
    const handlePolicyChange = (field: keyof PolicyDocs) => (policy: PolicyAck) => {
        onChange({ ...value, [field]: policy });
    };

    const completedCount = Object.values(value).filter(
        (p) => p.read && p.agree && p.signature.trim().length > 0
    ).length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Read each policy, check the boxes to confirm you've read and agree, then sign with your full legal name.
                </p>
                <div className="text-sm font-medium">
                    {completedCount} / {Object.keys(value).length} completed
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(POLICY_LABELS).map(([key, label]) => {
                    const field = key as keyof PolicyDocs;
                    return (
                        <PolicyItem
                            key={field}
                            policy={value[field]}
                            label={label}
                            description={POLICY_DESCRIPTIONS[field]}
                            onChange={handlePolicyChange(field)}
                        />
                    );
                })}
            </div>

            <Separator className="my-6" />

            <div className="rounded-lg border bg-muted/50 p-4">
                <div className="flex items-center gap-2 text-sm">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Submission Agreement</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                    By signing above, I acknowledge that I have read, understood, and agree to comply with all the policies listed above. 
                    I understand that this is a legally binding acknowledgment of my responsibilities as an employee.
                </p>
            </div>
        </div>
    );
}