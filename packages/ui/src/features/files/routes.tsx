import {lazy} from 'react'
import {Navigate, RouteObject} from 'react-router-dom'

import {BASE_ROUTE_PATH, HOME_PATH} from '@/features/files/constants'

const Files = lazy(() => import('@/features/files'))
const AppsListing = lazy(() =>
	import('@/features/files/components/listing/apps-listing').then((m) => ({default: m.AppsListing})),
)
const DirectoryListing = lazy(() =>
	import('@/features/files/components/listing/directory-listing').then((m) => ({default: m.DirectoryListing})),
)
const RecentsListing = lazy(() =>
	import('@/features/files/components/listing/recents-listing').then((m) => ({default: m.RecentsListing})),
)
const SearchListing = lazy(() =>
	import('@/features/files/components/listing/search-listing').then((m) => ({default: m.SearchListing})),
)
const TrashListing = lazy(() =>
	import('@/features/files/components/listing/trash-listing').then((m) => ({default: m.TrashListing})),
)

export const filesRoutes: RouteObject[] = [
	{
		path: 'files',
		element: <Files />,
		children: [
			// if the user navigates to /files, redirect to /files/<HOME_PATH>
			{
				index: true,
				element: <Navigate to={`${BASE_ROUTE_PATH}${HOME_PATH}`} replace />,
			},
			// "Recents" and not "Recents/*" because folders aren't tracked in the recents by the server
			{
				path: 'Recents',
				element: <RecentsListing />,
			},
			{
				// "Search" and not "Search/*" because folders aren't tracked in the search by the server
				path: 'Search',
				element: <SearchListing />,
			},
			{
				// "Apps" and not "Apps/*" because we want to allow uploads, new folders, etc. in "Apps/<app-data>/*""
				// which would instead be rendered by the DirectoryListing component
				path: 'Apps',
				element: <AppsListing />,
			},
			{
				// "Trash/*" and not "Trash" because we want to disable new folder, upload, etc.
				// in the entire Trash directory and its subdirectories
				path: 'Trash/*',
				element: <TrashListing />,
			},
			{
				path: '*',
				element: <DirectoryListing />,
			},
		],
	},
]
