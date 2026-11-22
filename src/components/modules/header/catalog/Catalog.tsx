'use client'

import clsx from 'clsx'
import { FC, useEffect, useState } from 'react'

import styles from './Catalog.module.scss'
import {
	CatalogCategoryList,
	CatalogSeriesContent,
	useCatalogData
} from './catalogShared'

interface CatalogProps {
	onClose?: () => void
}

const Catalog: FC<CatalogProps> = ({ onClose }) => {
	const [selectedCategory, setSelectedCategory] = useState<number | string | null>(2)
	const {
		categories,
		sellableCharacteristics,
		isLoading,
		hasLoaded,
		getSeriesForCategory
	} = useCatalogData(true)

	useEffect(() => {
		if (!hasLoaded || selectedCategory === 'accessories' || categories.length === 0) return
		const exists = categories.some((c: any) => c.id === selectedCategory)
		if (!exists) {
			setSelectedCategory(categories[0].id)
		}
	}, [hasLoaded, categories, selectedCategory])

	const activeSeriesGroups = getSeriesForCategory(selectedCategory)

	return (
		<div className={clsx(styles.wrapper, selectedCategory !== null && styles.wrapperFull)}>
			<CatalogCategoryList
				styles={styles}
				categories={categories}
				selectedCategory={selectedCategory}
				onSelect={setSelectedCategory}
			/>

			{selectedCategory !== null && (
				<div className={styles.content}>
					<CatalogSeriesContent
						styles={styles}
						selectedCategory={selectedCategory}
						seriesGroups={activeSeriesGroups}
						sellableCharacteristics={sellableCharacteristics}
						isLoading={isLoading}
						onItemClick={onClose}
					/>
				</div>
			)}
		</div>
	)
}

export default Catalog
