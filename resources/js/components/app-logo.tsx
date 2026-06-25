import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square   items-center justify-center rounded dark:bg-white  ">
                <AppLogoIcon className="  fill-current text-white dark:text-black rounded-md" />
            </div>
            {/* <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    Employee Onboarding Management
                </span>
                <span className="text-xs text-muted-foreground">
                    EOM
                </span>
            </div> */}
        </>
    );
}
