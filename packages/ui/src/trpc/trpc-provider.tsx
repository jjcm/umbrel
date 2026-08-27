import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {getQueryKey} from '@trpc/react-query'
import {useState} from 'react'

import {MS_PER_MINUTE} from '@/utils/date-time'
import {IS_DEV} from '@/utils/misc'

import {LoadingIndicator} from './loading-indicator'
import {links, trpcReact} from './trpc'

// The server embeds boot-critical public data (user exists, language,
// wallpaper, raid status) into the document so first render doesn't wait on
// the serial API round trips that otherwise gate it.
function seedBootData(queryClient: QueryClient) {
	try {
		const bootDataElement = document.getElementById('umbrel-boot-data')
		if (!bootDataElement?.textContent) return
		const bootData = JSON.parse(bootDataElement.textContent) as {
			userExists?: boolean
			language?: string | null
			wallpaper?: string
			raidMountFailure?: boolean
		}
		const seed = (procedure: unknown, value: unknown) => {
			if (value === undefined) return
			queryClient.setQueryData(getQueryKey(procedure as Parameters<typeof getQueryKey>[0], undefined, 'query'), value)
		}
		seed(trpcReact.user.exists, bootData.userExists)
		seed(trpcReact.user.language, bootData.language)
		seed(trpcReact.user.wallpaper, bootData.wallpaper)
		seed(trpcReact.hardware.raid.checkRaidMountFailure, bootData.raidMountFailure)
	} catch {
		// Fall back to fetching everything over the API
	}
}

export const TrpcProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [queryClient] = useState(() => {
		const queryClient = new QueryClient({
			defaultOptions: {queries: {staleTime: MS_PER_MINUTE}},
		})
		seedBootData(queryClient)
		return queryClient
	})

	const [trpcClient] = useState(() => trpcReact.createClient({links}))

	return (
		<trpcReact.Provider client={trpcClient} queryClient={queryClient}>
			<QueryClientProvider client={queryClient}>
				{children}
				{IS_DEV && <LoadingIndicator />}
			</QueryClientProvider>
		</trpcReact.Provider>
	)
}
