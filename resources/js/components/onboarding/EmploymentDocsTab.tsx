import { Upload, FileText, X, CheckCircle2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type DocFile = {
    file: File | null;
    type?: string;
};

type EmploymentDocs = {
    offerLetter: DocFile;
    directDeposit: DocFile;
    w4: DocFile;
    i9: DocFile;
    localTax: DocFile;
};

interface EmploymentDocsTabProps {
    value: EmploymentDocs;
    onChange: (value: EmploymentDocs) => void;
}

const DOC_LABELS: Record<keyof EmploymentDocs, string> = {
    offerLetter: 'Offer Letter',
    directDeposit: 'Direct Deposit Form',
    w4: 'W-4 Tax Form',
    i9: 'I-9 Employment Eligibility',
    localTax: 'State/Local Tax Form',
};

const DOC_DESCRIPTIONS: Record<keyof EmploymentDocs, string> = {
    offerLetter: 'Your signed employment offer letter from HR',
    directDeposit: 'Bank account information for payroll',
    w4: 'Federal tax withholding certificate',
    i9: 'Employment eligibility verification form',
    localTax: 'State and local tax withholding forms',
};

export default function EmploymentDocsTab({ value, onChange }: EmploymentDocsTabProps) {
    const handleFileChange = (field: keyof EmploymentDocs) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        onChange({ ...value, [field]: { ...value[field], file } });
    };

    const clearFile = (field: keyof EmploymentDocs) => {
        onChange({ ...value, [field]: { file: null, type: '' } });
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="space-y-6">
            <div className="rounded-lg border bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                    <DollarSign className="h-4 w-4" />
                    Payroll Setup Documents
                </div>
                <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                    These documents are required for your first payroll. Please complete them before your start date.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(DOC_LABELS).map(([key, label]) => {
                    const field = key as keyof EmploymentDocs;
                    const doc = value[field];
                    const hasFile = doc.file !== null;

                    return (
                        <div
                            key={field}
                            className="rounded-lg border border-dashed p-4 transition-colors hover:bg-muted/50"
                        >
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">{label}</Label>
                                <p className="text-xs text-muted-foreground">
                                    {DOC_DESCRIPTIONS[field]}
                                </p>
                                {hasFile ? (
                                    <div className="flex items-center gap-2 pt-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                        <span className="text-sm text-muted-foreground">
                                            {doc.file?.name} ({formatFileSize(doc.file?.size || 0)})
                                        </span>
                                    </div>
                                ) : (
                                    <p className="text-xs text-amber-600 pt-2">No file uploaded</p>
                                )}
                            </div>

                            <div className="mt-3 flex items-center gap-2">
                                {hasFile ? (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => clearFile(field)}
                                        className="text-muted-foreground"
                                    >
                                        <X className="mr-1 h-3 w-3" />
                                        Remove
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <label className="cursor-pointer">
                                            <Upload className="mr-1 h-3 w-3" />
                                            Upload
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="hidden"
                                                onChange={handleFileChange(field)}
                                            />
                                        </label>
                                    </Button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}