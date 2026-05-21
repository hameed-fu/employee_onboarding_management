import { Upload, FileText, X, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type DocFile = {
    file: File | null;
    type?: string;
};

type PersonalDocs = {
    resume: DocFile;
    coverLetter: DocFile;
    transcriptUG: DocFile;
    transcriptPG: DocFile;
    govId1: DocFile;
    govId2: DocFile;
    passport: DocFile;
    workHistory: DocFile;
};

interface PersonalDocsTabProps {
    value: PersonalDocs;
    onChange: (value: PersonalDocs) => void;
}

const DOC_LABELS: Record<keyof PersonalDocs, string> = {
    resume: 'Resume / CV',
    coverLetter: 'Cover Letter',
    transcriptUG: 'Undergraduate Transcript',
    transcriptPG: 'Postgraduate Transcript',
    govId1: 'Government ID (Front)',
    govId2: 'Government ID (Back)',
    passport: 'Passport',
    workHistory: 'Work Experience Letter',
};

export default function PersonalDocsTab({ value, onChange }: PersonalDocsTabProps) {
    const handleFileChange = (field: keyof PersonalDocs) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        onChange({ ...value, [field]: { ...value[field], file } });
    };

    const clearFile = (field: keyof PersonalDocs) => {
        onChange({ ...value, [field]: { file: null, type: '' } });
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
                Upload your personal documents. Accepted formats: PDF, JPG, PNG. Max file size: 10MB.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(DOC_LABELS).map(([key, label]) => {
                    const field = key as keyof PersonalDocs;
                    const doc = value[field];
                    const hasFile = doc.file !== null;

                    return (
                        <div
                            key={field}
                            className="rounded-lg border border-dashed p-4 transition-colors hover:bg-muted/50"
                        >
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">{label}</Label>
                                    {hasFile ? (
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                            <span className="text-sm text-muted-foreground">
                                                {doc.file?.name} ({formatFileSize(doc.file?.size || 0)})
                                            </span>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-muted-foreground">No file uploaded</p>
                                    )}
                                </div>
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