import AuthForm from '@/components/auth/AuthForm'
import Link from 'next/link'

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ type?: string }>
}) {
    const params = await searchParams
    const userType = params.type === 'braider' ? 'braider' : 'customer'

    return (
        <div className="min-h-screen bg-[#faf8f5] px-6 py-16">
            <div className="mx-auto flex max-w-md flex-col items-center gap-6">
                <Link href="/" className="text-[15px] font-semibold text-[#141414] hover:underline">
                    ← Back to BraidBook
                </Link>
                <AuthForm mode="login" defaultUserType={userType} />
            </div>
        </div>
    )
}
