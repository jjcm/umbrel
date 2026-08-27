import {Suspense} from 'react'
import {Outlet} from 'react-router-dom'

import {CmdkMenu, CmdkProvider} from '@/components/cmdk'
import {DesktopContextMenu} from '@/modules/desktop/desktop-context-menu'
import {Dock, DockBottomPositioner} from '@/modules/desktop/dock'
import {FloatingIslandContainer} from '@/modules/floating-island/container'
import {AppsProvider} from '@/providers/apps'
import {AvailableAppsProvider} from '@/providers/available-apps'
import {Wallpaper} from '@/providers/wallpaper'
import {Notifications} from '@/routes/notifications'

import {Desktop} from './desktop'

// The entire authenticated desktop surface, split out of the entry bundle so
// public routes (login, onboarding) don't pay for it before first paint.
export default function DesktopRoot() {
	return (
		<>
			<Wallpaper />
			{/* Get any notifications from umbreld and render them as alert dialogs */}
			<Notifications />
			<AvailableAppsProvider>
				<AppsProvider>
					<CmdkProvider>
						<DesktopContextMenu>
							<Desktop />
						</DesktopContextMenu>
						<CmdkMenu />
					</CmdkProvider>
					<Suspense>
						<Outlet />
					</Suspense>
					<FloatingIslandContainer />
					<DockBottomPositioner>
						<Dock />
					</DockBottomPositioner>
				</AppsProvider>
			</AvailableAppsProvider>
		</>
	)
}
