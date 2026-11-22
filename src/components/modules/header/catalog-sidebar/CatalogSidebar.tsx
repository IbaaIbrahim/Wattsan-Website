'use client'

import Button from '@components/ui/button/Button'
import FormAutocomplete from '@components/ui/inputs/form-autocomplete/FormAutocomplete'
import Logo from '@components/ui/logo/Logo'
import leftArrowIcon from '@public/img/icons/arrow-left.svg'
import closeIcon from '@public/img/icons/close.svg'
import config from '@public/img/icons/config.svg'
import clsx from 'clsx'
import Image from 'next/image'
import { FC, useState } from 'react'

import { PAGES } from '../../../../config/pages.url.config'
import {
	CatalogCategoryList,
	CatalogSeriesContent,
	useCatalogData
} from '../catalog/catalogShared'

import styles from './CatalogSidebar.module.scss'

const CatalogSidebar: FC<{
	open: boolean
	onToggle: (open: boolean) => void
}> = ({ open, onToggle }) => {
	const [selectedCategory, setSelectedCategory] = useState<number | string | null>(null)
	const {
		categories,
		sellableCharacteristics,
		isLoading,
		getSeriesForCategory
	} = useCatalogData(open)

	const handleOverlayClick = () => {
		onToggle(false)
		setSelectedCategory(null)
	}

	const currentCategoryId = typeof selectedCategory === 'number' ? selectedCategory : parseInt(selectedCategory as string, 10)
	const activeSeriesGroups = getSeriesForCategory(selectedCategory)
	const activeCategoryObj = categories.find((c: any) => c.id === currentCategoryId)

	return (
		<div className={clsx(open && styles.open)}>
			<div
				className={styles.overlay}
				onClick={handleOverlayClick}
			/>
			<div className={styles.sidebar}>
				<div className={styles.header}>
					<Logo size='m' />
					<Button
						className={styles.closeButton}
						leftAddon={
							<Image
								src={closeIcon}
								alt=''
							/>
						}
						size='s'
						view='default'
						onClick={handleOverlayClick}
					>
						Catalog
					</Button>
				</div>

				<div
					className={clsx(
						styles.mobileSidebarContent,
						selectedCategory !== null && styles.mobileSidebarContentShow
					)}
				>
					<Button
						className={styles.backButton}
						size='m'
						view='default'
						leftAddon={
							<Image
								src={leftArrowIcon}
								alt=''
							/>
						}
						onClick={() => setSelectedCategory(null)}
					>
						{selectedCategory === 'accessories' ? 'Accessories' : activeCategoryObj?.name?.trim() || 'Back'}
					</Button>

					<CatalogSeriesContent
						styles={styles}
						selectedCategory={selectedCategory}
						seriesGroups={activeSeriesGroups}
						sellableCharacteristics={sellableCharacteristics}
						isLoading={isLoading}
						titleText='Series & Work areas'
						emptyText='No models found for this category.'
						showAllAccessoriesLink={true}
						onItemClick={handleOverlayClick}
					/>
				</div>

				<div
					className={clsx(
						styles.sidebarContent,
						selectedCategory !== null && styles.sidebarContentHide
					)}
				>
					<div className={styles.form}>
						<FormAutocomplete
							name='catalogSearch'
							value=''
							placeholder='Search items'
							size='m'
						/>
						<Button
							size='s'
							block={true}
							view='bordered'
							href={PAGES.configurator}
							leftAddon={
								<div className={styles.configuratorButtonIcon}>
									<Image
										src={config}
										alt=''
									/>
								</div>
							}
							onClick={handleOverlayClick}
						>
							Configurator
						</Button>
					</div>

					<div className={styles.content}>
						<CatalogCategoryList
							styles={styles}
							categories={categories}
							selectedCategory={selectedCategory}
							onSelect={setSelectedCategory}
						/>

						{selectedCategory !== null && (
							<div className={styles.hideMobile}>
								<CatalogSeriesContent
									styles={styles}
									selectedCategory={selectedCategory}
									seriesGroups={activeSeriesGroups}
									sellableCharacteristics={sellableCharacteristics}
									isLoading={isLoading}
									emptyText='No models available.'
									onItemClick={handleOverlayClick}
								/>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}

export default CatalogSidebar
