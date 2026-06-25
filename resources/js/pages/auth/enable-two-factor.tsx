import { Form, Head, router, setLayoutProps } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { enable } from '@/routes/two-factor';

type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function EnableTwoFactor({
    canManageTwoFactor = false,
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState(false);
    const prevEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (twoFactorEnabled) {
            fetchRecoveryCodes();
        }
    }, []);

    useEffect(() => {
        if (twoFactorEnabled && !prevEnabled.current) {
            setShowSetupModal(false);
        }
        prevEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled]);

    setLayoutProps({
        title: twoFactorEnabled
            ? 'Two-factor authentication enabled'
            : 'Enable two-factor authentication',
        description: twoFactorEnabled
            ? 'Your account is now protected with two-factor authentication'
            : 'Set up two-factor authentication to secure your account',
    });

    if (!canManageTwoFactor) {
        return (
            <>
                <Head title="Two-factor authentication unavailable" />
                <p>Two-factor authentication is not available for your account.</p>
            </>
        );
    }

    if (twoFactorEnabled) {
        return (
            <>
                <Head title="Two-factor authentication enabled" />
                <div className="space-y-6">
                    <p>Your account is now protected with two-factor authentication.</p>
                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                    <Button onClick={() => router.visit('/dashboard')}>
                        Continue to Dashboard
                    </Button>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Enable two-factor authentication" />
            <div className="space-y-6">
                <p>To continue, you need to enable two-factor authentication on your account.</p>

                {hasSetupData ? (
                    <Button onClick={() => setShowSetupModal(true)}>
                        Continue setup
                    </Button>
                ) : (
                    <Form
                        {...enable.form()}
                        onSuccess={() => setShowSetupModal(true)}
                    >
                        {({ processing }) => (
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Enable 2FA
                            </Button>
                        )}
                    </Form>
                )}

                <TwoFactorSetupModal
                    isOpen={showSetupModal}
                    onClose={() => {
                        setShowSetupModal(false);
                        clearSetupData();
                    }}
                    requiresConfirmation={requiresConfirmation}
                    twoFactorEnabled={twoFactorEnabled}
                    qrCodeSvg={qrCodeSvg}
                    manualSetupKey={manualSetupKey}
                    clearSetupData={clearSetupData}
                    fetchSetupData={fetchSetupData}
                    errors={errors}
                />
            </div>
        </>
    );
}
