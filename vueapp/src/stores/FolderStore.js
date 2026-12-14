 import { isRootName, toPathSegments, joinPath, 
		  normalizePath, toApiParentPath, hasPath, 
		  findNodeByPath, hasFilesInSubtree } 		from '@/helpers/fileFolderHelpers'

export const useFolderStore = defineStore('FolderStore', () =>
{
	const rootNodeName = "/"

	// STATE ------------------------------------------------------------------

	const selectedFolder 	= useLocalStorage('selectedFolder', '/uploads')
	const folderTree 		= ref([])
	const newRootFolder 	= ref('')
	const editingPath 		= ref(null)
	const renamingPath 		= ref(null)

	// GETTERS ----------------------------------------------------------------

	const rootParentPath = computed(() => rootNodeName)

	const rootNode = computed(() =>
	{
		const nodes = Array.isArray(folderTree.value) ? folderTree.value : []
		return nodes.find(node =>
		{
			const name = node?.name ?? node?.Name
			return isRootName(name)
		})
	})

	const rootChildren = computed(() =>
	{
		if (!rootNode.value)
			return Array.isArray(folderTree.value) ? folderTree.value : []

		const children = rootNode.value?.children ?? rootNode.value?.Children ?? []
		return Array.isArray(children) ? children : []
	})

	const displaySelectedFolder = computed(() =>
	{
		if (!selectedFolder.value) return ""

		const segments = toPathSegments(selectedFolder.value)
		return "/" + segments.join("/")
	})

	// ACTIONS ----------------------------------------------------------------

	const load = async () =>
	{
		const res = await apiGet("/content/folders")
		folderTree.value = Array.isArray(res.data) ? res.data : []

		if (selectedFolder.value && !hasPath(rootChildren.value, selectedFolder.value, rootParentPath.value))
			selectedFolder.value = ""
	}

	const addFolder = async (parentPath, name) =>
	{
		const trimmedName = String(name ?? "").trim()
		if (!trimmedName) 
		{
			const toast = useToastStore()
        	toast.showInfo('Please use a valid folderName')
			return
		}

		const apiParentPath = toApiParentPath(parentPath)
		await apiPost("/content/folders", { parentPath: apiParentPath, name: trimmedName })
		await load()

		selectedFolder.value = joinPath(parentPath, trimmedName)
	}

	const renameFolder = async (currentPath, parentPath, oldName, newName) =>
	{
		const trimmed = String(newName ?? "").trim()
		if (!trimmed || trimmed === oldName) return

		const apiParentPath = toApiParentPath(parentPath)
		const oldPathFull   = normalizePath(currentPath)
		const newPathFull   = joinPath(parentPath, trimmed)

		await apiPut("/content/renamefolder", { parentPath: apiParentPath, oldName, newName: trimmed })
		await load()

		if (selectedFolder.value === oldPathFull)
			selectedFolder.value = newPathFull
		else if (selectedFolder.value.startsWith(oldPathFull + "/"))
			selectedFolder.value = newPathFull + selectedFolder.value.slice(oldPathFull.length)
	}

	const deleteFolder = async (parentPath, name) =>
	{
		const folderName = String(name ?? "").trim()
		if (!folderName) return false

		const apiParentPath = toApiParentPath(parentPath)
		const currentPath = joinPath(parentPath, folderName)
		const nodeToDelete = findNodeByPath(rootChildren.value, currentPath, rootParentPath.value)

		if (nodeToDelete && hasFilesInSubtree(nodeToDelete))
			return false

		const result = await apiDelete("/content/folders", 
		{
			parentPath: apiParentPath,
			name: folderName
		})

		if (!result?.success)
			return false

		await load()

		if (selectedFolder.value === currentPath)
			selectedFolder.value = ""
		else if (selectedFolder.value.startsWith(currentPath + "/"))
			selectedFolder.value = ""

		if (editingPath.value && (editingPath.value === currentPath || editingPath.value.startsWith(currentPath + "/")))
			editingPath.value = null

		if (renamingPath.value && (renamingPath.value === currentPath || renamingPath.value.startsWith(currentPath + "/")))
			renamingPath.value = null

		return true
	}

	const canDeleteFolder = (parentPath, name) =>
	{
		const folderName = String(name ?? "").trim()
		if (!folderName) return false

		const currentPath = joinPath(parentPath, folderName)
		const nodeToDelete = findNodeByPath(rootChildren.value, currentPath, rootParentPath.value)
		if (!nodeToDelete) return false

		return !hasFilesInSubtree(nodeToDelete)
	}

	const selectFolder = (path) => selectedFolder.value = normalizePath(path)

	// EXPOSE PUBLIC API -------------------------------------------------------

	return {
		// state
		folderTree,
		newRootFolder,
		editingPath,
		selectedFolder,
		renamingPath,

		// getters
		rootParentPath,
		rootChildren,
		displaySelectedFolder,

		// actions
		load,
		addFolder,
		renameFolder,
		deleteFolder,
		canDeleteFolder,
		selectFolder
	}
})
