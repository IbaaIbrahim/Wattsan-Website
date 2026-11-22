import { redirect } from 'next/navigation'
import { PAGES } from '../../../config/pages.url.config'

export default function Offers() {
	redirect(PAGES.account)
}
