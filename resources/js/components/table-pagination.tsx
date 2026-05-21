import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

interface LinkProps {
    url: string | null;
    label: string;
    active: boolean;
}

interface TablePaginationProps {
    total: number;
    from: number | null;
    to: number | null;
    links: LinkProps[];
}

export default function TablePagination({ total, from, to, links }: TablePaginationProps) {
    return (
        <div className="flex items-center justify-between px-4 py-3">
            <div className="text-sm text-muted-foreground">
                Showing {from} to {to} of {total} results
            </div>
            <div className="flex items-center gap-1">
                {links.map((link, index) => {
                    if (link.label === '&laquo; Previous' || link.label === 'Previous') {
                        return link.url ? (
                            <Button key={index} variant="outline" size="sm" asChild>
                                <Link href={link.url}>Previous</Link>
                            </Button>
                        ) : (
                            <Button key={index} variant="outline" size="sm" disabled>
                                Previous
                            </Button>
                        );
                    }

                    if (link.label === 'Next &raquo;' || link.label === 'Next') {
                        return link.url ? (
                            <Button key={index} variant="outline" size="sm" asChild>
                                <Link href={link.url}>Next</Link>
                            </Button>
                        ) : (
                            <Button key={index} variant="outline" size="sm" disabled>
                                Next
                            </Button>
                        );
                    }

                    if (link.url) {
                        return (
                            <Button
                                key={index}
                                variant={link.active ? 'default' : 'outline'}
                                size="sm"
                                asChild
                            >
                                <Link href={link.url}>{link.label}</Link>
                            </Button>
                        );
                    }

                    return (
                        <Button key={index} variant="ghost" size="sm" disabled>
                            {link.label}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}