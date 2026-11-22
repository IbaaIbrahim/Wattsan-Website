import { AuthProvider } from '@components/modules/auth/auth-provider'
import { Modal } from '@components/ui/modal/Modal'
import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import { ReactNode } from 'react'

import Layout from '../components/layouts/Layout'
import '../styles/globals.scss'
import { ToastContainer } from 'react-toastify'
import { EMBED_INIT_SCRIPT } from '@/utils/embed'

export const metadata: Metadata = {
	title: 'Wattsan'
}

const roboto_init = Roboto({
	subsets: ['latin'],
	weight: ['400', '500', '700'],
	variable: '--font-roboto'
})

export default function RootLayout({
	children
}: Readonly<{
	children: ReactNode
}>) {
	return (
		<html suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: EMBED_INIT_SCRIPT }} />
				<meta
					name='robots'
					content='noindex, nofollow'
				/>
				<meta
					name='googlebot'
					content='noindex, nofollow'
				/>
				<title>Wattsan-cnc</title>
				<link rel='preconnect' href='https://fonts.googleapis.com' />
				<link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
				<link
					href='https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600;700;800;900&display=swap'
					rel='stylesheet'
				/>
			</head>
			<body className={`${roboto_init.variable} roboto`}>
				<AuthProvider>
					<Layout>{children}</Layout>
					<Modal />
					<ToastContainer />
				</AuthProvider>
			</body>
		</html>
	)
}
