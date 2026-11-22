'use client'

import { AuthProvider } from '@components/modules/auth/auth-provider'
import MobileNavigation from '@components/modules/mobile-navigation/MobileNavigation'
import { uiStore } from '@store/uiStore'
import { resolveEmbedMode } from '@/utils/embed'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'
import Footer from '@components/modules/footer/Footer'
import Header from '../modules/header/Header'

import styles from './Layout.module.scss'

const EmbedModeSync = () => {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const modeParam = searchParams.get('mode')

	useEffect(() => {
		const isEmbed = resolveEmbedMode(modeParam, uiStore.get.isEmbedMode())
		uiStore.set.isEmbedMode(isEmbed)
	}, [modeParam, pathname])

	return null
}

const Layout = ({ children }: { children: React.ReactNode }) => {
	const pathname = usePathname()
	const isEmbedMode = uiStore.use.isEmbedMode()
	const isConfiguratorPage =
		pathname === '/configurator' ||
		pathname?.includes('accessories') ||
		pathname?.includes('summary')

	return (
		<AuthProvider>
			<Suspense fallback={null}>
				<EmbedModeSync />
			</Suspense>
			{!isEmbedMode && (
				<header className={styles.header} data-site-header='true'>
					<Header />
				</header>
			)}
			<main className={styles.content}>{children}</main>
			{!isEmbedMode && !isConfiguratorPage && <Footer />}
			{!isEmbedMode && <MobileNavigation />}
		</AuthProvider>
	)
}

export default Layout
