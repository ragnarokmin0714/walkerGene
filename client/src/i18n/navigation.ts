import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'

/** 自動帶上目前語系的 Link 與路由工具，站內連結一律用這裡的版本 */
export const { Link, usePathname, useRouter, getPathname } = createNavigation(routing)
