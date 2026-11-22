'use client'

import cncRoutes from '@public/img/catalog/cnc-routes.png'
import hydraulicPressBrakes from '@public/img/catalog/hydraulic-press-brakes.png'
import laserCleaning from '@public/img/catalog/laser-cleaning.png'
import laserMachines from '@public/img/catalog/laser-machines.png'
import laserMarkers from '@public/img/catalog/laser-markers.png'
import laserPipeCutting from '@public/img/catalog/laser-pipe-cutting.png'
import laserWelding from '@public/img/catalog/laser-welding.png'
import metalCutters from '@public/img/catalog/metall-cutters.png'
import accessories from '@public/img/catalog/accessories.png'
import rightArrowIcon from '@public/img/icons/right-arrow.svg'
import clsx from 'clsx'
import Image from 'next/image'
import Link from 'next/link'
import { FC, useCallback, useEffect, useMemo, useState } from 'react'

import {
	formatProductModelName,
	getAllProducts,
	getCategories,
	getSellableCharacteristics,
	getSeries,
	isAvailableCatalogProduct
} from '@api/product'

export const CATEGORY_IMAGES: Record<number, any> = {
	1: laserMachines,
	2: cncRoutes,
	3: laserMarkers,
	4: metalCutters,
	5: laserWelding,
	6: laserCleaning,
	7: laserPipeCutting,
	8: hydraulicPressBrakes
}

export const DEFAULT_CATEGORIES = [
	{ id: 1, name: 'Laser machines' },
	{ id: 2, name: 'CNC Routers' },
	{ id: 3, name: 'Laser markers' },
	{ id: 4, name: 'Metal Cutters' },
	{ id: 5, name: 'Laser welding' },
	{ id: 6, name: 'Laser cleaning' },
	{ id: 7, name: 'Laser pipe cutting' },
	{ id: 8, name: 'Hydraulic press brakes' }
]

export interface CatalogSeriesGroup {
	series: any
	products: any[]
}

/** Loads active catalog categories, series, non-accessory models, and sellable accessories. */
export const useCatalogData = (enabled = true) => {
	const [categories, setCategories] = useState<any[]>(DEFAULT_CATEGORIES)
	const [allSeries, setAllSeries] = useState<any[]>([])
	const [allProducts, setAllProducts] = useState<any[]>([])
	const [sellableCharacteristics, setSellableCharacteristics] = useState<any[]>([])
	const [isLoading, setIsLoading] = useState(false)
	const [hasLoaded, setHasLoaded] = useState(false)

	useEffect(() => {
		if (!enabled) return

		let mounted = true
		const loadData = async () => {
			setIsLoading(true)
			try {
				const [cats, seriesData, productsData, sellableChars] = await Promise.all([
					getCategories(),
					getSeries(),
					getAllProducts(),
					getSellableCharacteristics()
				])
				if (!mounted) return

				if (cats && cats.length > 0) {
					setCategories(cats)
				}
				if (seriesData && seriesData.length > 0) {
					setAllSeries(seriesData.filter((s: any) => s && s.isActive !== false))
				}
				if (productsData && productsData.length > 0) {
					setAllProducts(productsData.filter(isAvailableCatalogProduct))
				}
				if (sellableChars && sellableChars.length > 0) {
					setSellableCharacteristics(sellableChars)
				}
				setHasLoaded(true)
			} catch (error) {
				console.error('Failed to load catalog data', error)
			} finally {
				if (mounted) setIsLoading(false)
			}
		}

		loadData()
		return () => {
			mounted = false
		}
	}, [enabled])

	const productsBySeriesId = useMemo(() => {
		const map = new Map<number, any[]>()
		allProducts.forEach((product: any) => {
			const sid = Number(product?.seriesId)
			if (!sid) return
			const list = map.get(sid)
			if (list) list.push(product)
			else map.set(sid, [product])
		})
		return map
	}, [allProducts])

	const seriesGroupsByCategory = useMemo(() => {
		const map = new Map<number, CatalogSeriesGroup[]>()
		allSeries.forEach((series: any) => {
			const sid = Number(series?.id)
			const cid = Number(series?.categoryId)
			if (!sid || !cid) return
			const products = productsBySeriesId.get(sid) || []
			if (products.length === 0) return
			const groups = map.get(cid)
			const entry = { series, products }
			if (groups) groups.push(entry)
			else map.set(cid, [entry])
		})
		return map
	}, [allSeries, productsBySeriesId])

	const visibleCategories = useMemo(() => {
		if (!hasLoaded || allSeries.length === 0 || allProducts.length === 0) {
			return categories
		}
		return categories.filter((cat: any) => (seriesGroupsByCategory.get(Number(cat.id))?.length ?? 0) > 0)
	}, [categories, hasLoaded, allSeries.length, allProducts.length, seriesGroupsByCategory])

	const getSeriesForCategory = useCallback(
		(categoryId: number | string | null): CatalogSeriesGroup[] => {
			if (categoryId === null || categoryId === 'accessories') return []
			const numericId = typeof categoryId === 'number' ? categoryId : parseInt(categoryId, 10)
			return seriesGroupsByCategory.get(numericId) || []
		},
		[seriesGroupsByCategory]
	)

	return {
		categories: visibleCategories,
		sellableCharacteristics,
		isLoading,
		hasLoaded,
		getSeriesForCategory
	}
}

export const CatalogCategoryList: FC<{
	styles: Record<string, string>
	categories: any[]
	selectedCategory: number | string | null
	onSelect: (category: number | string) => void
}> = ({ styles, categories, selectedCategory, onSelect }) => (
	<div
		className={clsx(
			styles.equipmentMenu,
			selectedCategory !== null && styles.equipmentMenuSelected
		)}
	>
		{categories.map((cat: any) => {
			const catId = cat.id
			const image = CATEGORY_IMAGES[catId] || cncRoutes
			const isActive = selectedCategory === catId

			return (
				<button
					key={catId}
					className={clsx(
						styles.equipmentButton,
						isActive && styles.equipmentButtonActive
					)}
					onClick={() => onSelect(catId)}
				>
					<div className={styles.equipmentButtonImage}>
						<Image
							src={image}
							alt={cat.name}
							fill={true}
						/>
					</div>
					{cat.name.trim()}
					<Image
						src={rightArrowIcon}
						alt=''
					/>
				</button>
			)
		})}

		<div className={styles.divider} />

		<button
			className={clsx(
				styles.equipmentButton,
				selectedCategory === 'accessories' && styles.equipmentButtonActive
			)}
			onClick={() => onSelect('accessories')}
		>
			<div className={styles.equipmentButtonImage}>
				<Image
					src={accessories}
					alt='Accessories'
					fill={true}
				/>
			</div>
			Accessories
			<Image
				src={rightArrowIcon}
				alt=''
			/>
		</button>
	</div>
)

export const CatalogSeriesContent: FC<{
	styles: Record<string, string>
	selectedCategory: number | string | null
	seriesGroups: CatalogSeriesGroup[]
	sellableCharacteristics: any[]
	isLoading: boolean
	titleText?: string
	emptyText?: string
	showAllAccessoriesLink?: boolean
	onItemClick?: () => void
}> = ({
	styles,
	selectedCategory,
	seriesGroups,
	sellableCharacteristics,
	isLoading,
	titleText = 'Series & Work Areas',
	emptyText = 'No series available in this category.',
	showAllAccessoriesLink = false,
	onItemClick
}) => (
	<>
		<div className={styles.contentTitle}>
			{selectedCategory === 'accessories' ? 'Accessories' : titleText}
		</div>

		{selectedCategory === 'accessories' ? (
			<div className={styles.productTags}>
				{showAllAccessoriesLink ? (
					<Link
						href='/accessories'
						className={styles.tag}
						onClick={onItemClick}
					>
						All Accessories
					</Link>
				) : sellableCharacteristics.length > 0 ? (
					sellableCharacteristics.map((char: any) => (
						<div
							key={char.id}
							className={styles.tag}
							title={char.name}
						>
							{char.name} {char.unit ? char.unit : ''}
						</div>
					))
				) : (
					<span className={styles.emptyState}>
						No sellable accessories available
					</span>
				)}
			</div>
		) : seriesGroups.length > 0 ? (
			<div className={styles.seriesListContainer}>
				{seriesGroups.map(({ series, products }) => (
					<div key={series.id} className={styles.seriesGroup}>
						<div className={styles.seriesTitle}>
							{series.name} Series
						</div>
						<div className={styles.productTags}>
							{products.map((prod: any) => (
								<Link
									key={prod.id}
									href={`/product/${prod.id}`}
									className={styles.tag}
									onClick={onItemClick}
								>
									{formatProductModelName(prod.name)}
								</Link>
							))}
						</div>
					</div>
				))}
			</div>
		) : (
			<div className={styles.emptyState}>
				{isLoading ? 'Loading models...' : emptyText}
			</div>
		)}
	</>
)
